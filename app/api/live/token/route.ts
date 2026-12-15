import {NextRequest,NextResponse} from "next/server";
export const runtime="nodejs";
export async function POST(req:NextRequest){
 const origin=req.headers.get("origin");
 if(!origin||origin!==req.nextUrl.origin)return NextResponse.json({error:"Forbidden"},{status:403});
 const key=process.env.GEMINI_API_KEY||process.env.GOOGLE_API_KEY;
 if(!key)return NextResponse.json({error:"Gemini is not configured"},{status:503});
 const model=process.env.GEMINI_LIVE_MODEL||"gemini-2.5-flash-native-audio-preview-12-2025";
 const response=await fetch("https://generativelanguage.googleapis.com/v1alpha/auth_tokens",{method:"POST",headers:{"Content-Type":"application/json","x-goog-api-key":key},body:JSON.stringify({uses:1,expireTime:new Date(Date.now()+15*60000).toISOString(),newSessionExpireTime:new Date(Date.now()+60000).toISOString()})});
 if(!response.ok)return NextResponse.json({error:"Gemini Live session unavailable",upstreamStatus:response.status},{status:502});
 const data=await response.json();
 return NextResponse.json({token:data.name,model},{headers:{"Cache-Control":"no-store"}});
}
