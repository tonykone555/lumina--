import {NextRequest,NextResponse} from "next/server";
export const runtime="nodejs";
export const dynamic="force-dynamic";
const base=()=>String(process.env.NEXT_PUBLIC_SUPABASE_URL||process.env.SUPABASE_URL||"").replace(/\/$/,"");
const key=()=>String(process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY||"");
const reply=(body:unknown,status=200)=>NextResponse.json(body,{status,headers:{"Cache-Control":"private, no-store"}});
async function account(req:NextRequest,patch=false){
 const token=req.headers.get("authorization")?.replace(/^Bearer\s+/i,"")||req.cookies.get("ynot-admin-session")?.value||"";
 if(!token)return reply({error:"SIGN_IN_REQUIRED"},401);
 if(!base()||!key())return reply({error:"ACCOUNT_SERVICE_UNAVAILABLE"},503);
 let args:Record<string,string>={};
 if(patch){
  if(req.headers.get("origin")!==req.nextUrl.origin)return reply({error:"FORBIDDEN"},403);
  const body=await req.json().catch(()=>({}));
  if(typeof body.name==="string"){const n=body.name.trim().slice(0,30);if(n.length<2)return reply({error:"NAME_TOO_SHORT"},400);args.p_name=n}
  if(typeof body.avatar==="string"){if(body.avatar.length>2000000||body.avatar&&!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(body.avatar))return reply({error:"INVALID_AVATAR"},400);args.p_avatar=body.avatar}
 }
 try{
  const r=await fetch(base()+"/rest/v1/rpc/ynot_my_account",{method:"POST",headers:{apikey:key(),Authorization:"Bearer "+token,"Content-Type":"application/json"},body:JSON.stringify(args),cache:"no-store"});
  if(!r.ok)return reply({error:r.status===401||r.status===403?"INVALID_SESSION":"ACCOUNT_UNAVAILABLE"},r.status===401||r.status===403?401:503);
  const data=await r.json();if(!data?.id)return reply({error:"ACCOUNT_UNAVAILABLE"},503);
  return reply({account:data});
 }catch{return reply({error:"ACCOUNT_UNAVAILABLE"},503)}
}
export async function GET(req:NextRequest){return account(req)}
export async function PATCH(req:NextRequest){return account(req,true)}
