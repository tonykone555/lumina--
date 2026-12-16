import {NextRequest,NextResponse} from "next/server";
export const runtime="nodejs";
export async function POST(req:NextRequest){
 const origin=req.headers.get("origin");
 if(!origin||origin!==req.nextUrl.origin)return NextResponse.json({error:"Forbidden"},{status:403});
 const key=process.env.GEMINI_API_KEY||process.env.GOOGLE_API_KEY;
 if(!key)return NextResponse.json({error:"Gemini is not configured"},{status:503});
 const model=process.env.GEMINI_LIVE_MODEL||"gemini-2.5-flash-native-audio-preview-12-2025";
 try{
 const response=await fetch("https://generativelanguage.googleapis.com/v1beta/auth_tokens",{method:"POST",signal:AbortSignal.timeout(15000),headers:{"Content-Type":"application/json","x-goog-api-key":key},body:JSON.stringify({uses:1,expireTime:new Date(Date.now()+15*60000).toISOString(),newSessionExpireTime:new Date(Date.now()+60000).toISOString()})});
 if(!response.ok){console.warn("YNOT Live token provider rejected request",{status:response.status,model});return NextResponse.json({error:"Gemini Live session unavailable",upstreamStatus:response.status},{status:502,headers:{"Cache-Control":"no-store"}})}
 const data=await response.json();if(typeof data.name!=="string"||!data.name){console.warn("YNOT Live token missing from provider response");return NextResponse.json({error:"Gemini Live session unavailable"},{status:502})}
 return NextResponse.json({token:data.name,model,apiVersion:"v1beta"},{headers:{"Cache-Control":"no-store"}});
 }catch(error){console.warn("YNOT Live token request failed",{kind:error instanceof Error?error.name:"unknown"});return NextResponse.json({error:"Gemini Live session unavailable"},{status:502,headers:{"Cache-Control":"no-store"}})}
}
