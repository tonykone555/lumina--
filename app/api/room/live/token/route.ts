import {NextRequest,NextResponse} from "next/server";
import {timingSafeEqual} from "node:crypto";
export const runtime="nodejs";
export const dynamic="force-dynamic";
const headers={"Cache-Control":"no-store, private"};
function approved(req:NextRequest){const expected=process.env.ROOM_LIVE_PILOT_ACCESS?.trim()||"";const actual=req.headers.get("x-room-live-access")||"";return expected.length>=32&&actual.length===expected.length&&timingSafeEqual(Buffer.from(actual),Buffer.from(expected));}
export async function GET(req:NextRequest){
 // Report configuration availability only, never the secret or its value.
 const configured=Boolean(process.env.XMAX_API_KEY?.trim()&&process.env.ROOM_LIVE_PILOT_ACCESS?.trim());
 try{return NextResponse.json({provider:"xmax",configured,authorized:await approved(req)},{headers})}catch{return NextResponse.json({provider:"xmax",configured,authorized:false},{headers})}
}
export async function POST(req:NextRequest){
 if(req.headers.get("origin")!==req.nextUrl.origin)return NextResponse.json({error:"Invalid origin"},{status:403,headers});
 try{if(!await approved(req))return NextResponse.json({error:"Open your private Room Live test link to start."},{status:403,headers})}catch{return NextResponse.json({error:"Could not verify pilot access."},{status:503,headers})}
 const key=process.env.XMAX_API_KEY?.trim();
 if(!key)return NextResponse.json({error:"Xmax is not configured for this deployment. Check Vercel production settings."},{status:503,headers});
 if(!key.startsWith("uk-")||/[\r\n]/.test(key))return NextResponse.json({error:"Xmax configuration is invalid. Check the permanent key in Vercel."},{status:503,headers});
 try{
  const response=await fetch("https://api.xmax.ai/open/api/v1/temporary-api-key",{method:"POST",headers:{"X-Api-Key":key,"X-Platform":"web","Content-Type":"application/json"},body:JSON.stringify({expireSeconds:180,pointsLimit:300,temporaryApiKeySessionLimit:1}),cache:"no-store",signal:AbortSignal.timeout(15000)});
  const d=await response.json().catch(()=>({}));
  if(!response.ok||typeof d?.data?.temporaryApiKey!=="string"||!d.data.temporaryApiKey.startsWith("tk-"))return NextResponse.json({error:"Xmax refused the temporary key request (HTTP "+response.status+"). Check the configured key, account balance and permissions."},{status:502,headers});
  return NextResponse.json({apiKey:d.data.temporaryApiKey},{headers});
 }catch{return NextResponse.json({error:"Could not reach Xmax. Try again."},{status:502,headers})}
}
