import {NextRequest,NextResponse} from "next/server";
import {GET as checkAdmin} from "../../../admin/me/route";
export const runtime="nodejs";
export const dynamic="force-dynamic";
const headers={"Cache-Control":"no-store, private"};
async function approved(req:NextRequest){const result=await checkAdmin(req);return (await result.json())?.admin===true}
export async function GET(req:NextRequest){
 // Report configuration availability only, never the secret or its value.
 const configured=Boolean(process.env.XMAX_API_KEY?.trim());
 try{return NextResponse.json({provider:"xmax",configured,authorized:await approved(req)},{headers})}catch{return NextResponse.json({provider:"xmax",configured,authorized:false},{headers})}
}
export async function POST(req:NextRequest){
 if(req.headers.get("origin")!==req.nextUrl.origin)return NextResponse.json({error:"Invalid origin"},{status:403,headers});
 try{if(!await approved(req))return NextResponse.json({error:"Sign in with an approved YNOT administrator account to start Room Live."},{status:403,headers})}catch{return NextResponse.json({error:"Could not verify admin access."},{status:503,headers})}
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
