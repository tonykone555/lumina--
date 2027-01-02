import {NextResponse} from "next/server";
import {createHash,timingSafeEqual} from "node:crypto";
export const runtime="nodejs";
export const dynamic="force-dynamic";
export const maxDuration=120;
const response=(body:unknown,status=200)=>NextResponse.json(body,{status,headers:{"Cache-Control":"no-store","X-Robots-Tag":"noindex, nofollow"}});
const hash=(v:string)=>createHash("sha256").update(v).digest();
const token=()=>process.env.YNOT_STUDIO_RENDER_BRIDGE_TOKEN?.trim();
const key=()=>process.env.GEMINI_API_KEY?.trim();
const dbBase=()=>String(process.env.NEXT_PUBLIC_SUPABASE_URL||process.env.SUPABASE_URL||"").replace(/\/$/,"");
const dbKey=()=>String(process.env.YNOT_STUDIO_QUOTA_PUBLISHABLE_KEY||process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY||"");
const allowedRatios=new Set(["1:1","2:3","3:2","3:4","4:3","4:5","5:4","9:16","16:9","21:9"]);
type Part={text:string}|{inlineData:{mimeType:"image/jpeg";data:string}};
const validPart=(p:any):p is Part=>{
 if(typeof p?.text==="string")return p.text.length>0&&p.text.length<=9000;
 const d=p?.inlineData?.data;
 if(p?.inlineData?.mimeType!=="image/jpeg"||typeof d!=="string"||d.length<8||d.length>1_800_000||!/^[A-Za-z0-9+/=]+$/.test(d))return false;
 const bytes=Buffer.from(d,"base64");return bytes[0]===255&&bytes[1]===216&&bytes[2]===255
};
async function reserve(){
 const db=dbBase(),publicKey=dbKey(),proof=token();if(!db||!publicKey||!proof)return null;
 try{const r=await fetch(db+"/rest/v1/rpc/ynot_take_studio_ai_request_v2",{method:"POST",headers:{apikey:publicKey,...(publicKey.startsWith("sb_")?{}:{Authorization:"Bearer "+publicKey}),"Content-Type":"application/json"},body:JSON.stringify({p_token:proof}),cache:"no-store",signal:AbortSignal.timeout(8000)});if(!r.ok)return null;return (await r.json())===true}catch{return null}
}
export async function POST(request:Request){
 const t=token(),sent=request.headers.get("x-ynot-render-bridge")??"";
 if(!t||t.length<32||!sent||sent.length>200||!timingSafeEqual(hash(sent),hash(t)))return response({error:"Unauthorised render connection."},401);
 if(!key())return response({error:"Gemini is not configured on YNOTWorld."},503);
 if(Number(request.headers.get("content-length")||"0")>3_700_000)return response({error:"The images are too large."},413);
 let input:any;try{const raw=await request.text();if(raw.length>3_700_000)return response({error:"The images are too large."},413);input=JSON.parse(raw)}catch{return response({error:"Invalid request."},400)}
 if(!["analyse","prepare","render"].includes(input?.action)||!Array.isArray(input.parts)||input.parts.length>24||!input.parts.every(validPart)||input.parts.filter((p:Part)=>"inlineData" in p).length>10||input.parts.reduce((n:number,p:Part)=>n+("text" in p?p.text.length:0),0)>12000)return response({error:"Invalid render request."},400);
 const reserved=await reserve();if(reserved===null)return response({error:"The render allowance could not be verified. No credits were used."},503);if(!reserved)return response({error:"Studio's daily AI limit has been reached. Try again tomorrow."},429);
 const analysis=input.action==="analyse",model=analysis?"gemini-2.5-flash":"gemini-3.1-flash-image";
 const ratio=allowedRatios.has(input.aspectRatio)?input.aspectRatio:undefined;
 const generationConfig=analysis?{responseMimeType:"application/json",maxOutputTokens:1400}:{responseModalities:["IMAGE"],imageConfig:{imageSize:"1K",...(ratio?{aspectRatio:ratio}:{})}};
 try{
  const r=await fetch("https://generativelanguage.googleapis.com/v1beta/models/"+model+":generateContent",{method:"POST",headers:{"Content-Type":"application/json","x-goog-api-key":key()!},body:JSON.stringify({contents:[{role:"user",parts:input.parts}],generationConfig}),cache:"no-store",signal:AbortSignal.timeout(100000)});
  if(!r.ok){const status=r.status;return response({error:status===429?"Gemini quota or billing limit reached.":status===401||status===403?"Gemini credentials or billing need attention.":status===404?"The selected Gemini model is unavailable.":"Gemini could not complete the request.",providerStatus:status},status===429?429:502)}
  const result=await r.json(),parts=(result?.candidates?.[0]?.content?.parts??[]).filter((p:any)=>!p.thought);
  if(analysis){const text=parts.filter((p:any)=>typeof p.text==="string").map((p:any)=>p.text).join("");if(!text||text.length>22000)return response({error:"Gemini did not return detected objects."},502);return response({candidates:[{content:{parts:[{text}]}}]})}
  const out=parts.find((p:any)=>p.inlineData?.data&&["image/png","image/jpeg","image/webp"].includes(p.inlineData.mimeType))?.inlineData;
  if(!out||typeof out.data!=="string"||out.data.length>3_900_000)return response({error:"Gemini did not return a usable room image."},502);
  return response({candidates:[{content:{parts:[{inlineData:out}]}}]});
 }catch{return response({error:"Gemini rendering timed out. Your catalogue layout is still available."},502)}
}
