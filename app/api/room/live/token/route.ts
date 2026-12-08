import {NextRequest,NextResponse} from "next/server";
import {GET as checkAdmin} from "../../../admin/me/route";
export const runtime="nodejs";
export const dynamic="force-dynamic";
const headers={"Cache-Control":"no-store, private"};
export async function POST(req:NextRequest){
 // Shared Xmax billing is restricted to verified, approved YNOT administrators.
 if(req.headers.get("origin")!==req.nextUrl.origin)return NextResponse.json({error:"Invalid origin"},{status:403,headers});
 let body:any;try{body=await req.json()}catch{return NextResponse.json({error:"Invalid request"},{status:400,headers})}
 const provider=body.provider==="xmax"?"xmax":"decart";
 let key=typeof body.key==="string"?body.key.trim():"";
 if(provider==="xmax"&&!key){
  try{const check=await checkAdmin(req);const result=await check.json();if(!result?.admin)return NextResponse.json({error:"Sign in with an approved YNOT admin account to use the configured Xmax key, or enter your own key."},{status:403,headers})}catch{return NextResponse.json({error:"Could not verify admin access."},{status:503,headers})}
  key=process.env.XMAX_API_KEY?.trim()||"";
  if(!key)return NextResponse.json({error:"Xmax is not configured for this deployment."},{status:503,headers});
 }
 if(!key||key.length>512||/[\r\n]/.test(key))return NextResponse.json({error:"Enter a valid API key."},{status:400,headers});
 if(provider==="xmax"){
  if(!key.startsWith("uk-"))return NextResponse.json({error:"Enter a valid Xmax permanent API key (uk-). It will only be exchanged for a limited temporary key."},{status:400,headers});
  try{const response=await fetch("https://api.xmax.ai/open/api/v1/temporary-api-key",{method:"POST",headers:{"X-Api-Key":key,"X-Platform":"web","Content-Type":"application/json"},body:JSON.stringify({expireSeconds:180,pointsLimit:300,temporaryApiKeySessionLimit:1}),cache:"no-store",signal:AbortSignal.timeout(15000)});const d=await response.json().catch(()=>({}));if(!response.ok||typeof d?.data?.temporaryApiKey!=="string"||!d.data.temporaryApiKey.startsWith("tk-"))return NextResponse.json({error:"Xmax refused the temporary key request (HTTP "+response.status+"). Check the API key, account balance and permissions."},{status:502,headers});return NextResponse.json({apiKey:d.data.temporaryApiKey},{headers});}catch{return NextResponse.json({error:"Could not reach Xmax. Try again."},{status:502,headers})}
 }
 try{
  const response=await fetch("https://api.decart.ai/v1/client/tokens",{method:"POST",headers:{"x-api-key":key,"Content-Type":"application/json"},body:JSON.stringify({expiresIn:120,allowedModels:["lucy-2.6"],allowedOrigins:[req.nextUrl.origin],constraints:{realtime:{maxSessionDuration:60}}}),cache:"no-store",signal:AbortSignal.timeout(15000)});
  if(!response.ok)return NextResponse.json({error:"Decart refused the token request (HTTP "+response.status+"). Check your key, model access and balance."},{status:response.status===401||response.status===403?401:502,headers});
  const data=await response.json();if(typeof data.apiKey!=="string"||!data.apiKey.startsWith("ek_"))return NextResponse.json({error:"Decart did not return a scoped client token."},{status:502,headers});
  return NextResponse.json({apiKey:data.apiKey},{headers});
 }catch{return NextResponse.json({error:"Could not reach Decart. Try again."},{status:502,headers})}
}
