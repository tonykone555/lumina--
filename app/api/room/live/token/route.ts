import {NextRequest,NextResponse} from "next/server";
export const runtime="nodejs";
export const dynamic="force-dynamic";
const headers={"Cache-Control":"no-store, private"};
export async function POST(req:NextRequest){
 // Testers use their own key; never expose or mint tokens against YNOT's shared billing account.
 if(req.headers.get("origin")!==req.nextUrl.origin)return NextResponse.json({error:"Invalid origin"},{status:403,headers});
 let body:any;try{body=await req.json()}catch{return NextResponse.json({error:"Invalid request"},{status:400,headers})}
 const key=typeof body.key==="string"?body.key.trim():"";
 if(!key||key.length>512||/[\r\n]/.test(key))return NextResponse.json({error:"Enter your own Decart API key."},{status:400,headers});
 try{
  const response=await fetch("https://api.decart.ai/v1/client/tokens",{method:"POST",headers:{"x-api-key":key,"Content-Type":"application/json"},body:JSON.stringify({expiresIn:120,allowedModels:["lucy-2.6"],allowedOrigins:[req.nextUrl.origin],constraints:{realtime:{maxSessionDuration:60}}}),cache:"no-store",signal:AbortSignal.timeout(15000)});
  if(!response.ok)return NextResponse.json({error:"Decart refused the token request (HTTP "+response.status+"). Check your key, model access and balance."},{status:response.status===401||response.status===403?401:502,headers});
  const data=await response.json();if(typeof data.apiKey!=="string"||!data.apiKey.startsWith("ek_"))return NextResponse.json({error:"Decart did not return a scoped client token."},{status:502,headers});
  return NextResponse.json({apiKey:data.apiKey},{headers});
 }catch{return NextResponse.json({error:"Could not reach Decart. Try again."},{status:502,headers})}
}
