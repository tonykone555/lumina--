import { NextRequest, NextResponse } from "next/server";

const ADMIN_PATH = "/admin/growth";


const ACCESS_PATH="/ynot-access";
const DIRECTORY_PATH="/ynot-access/users";
const ACCESS_COOKIE="__Host-ynot-private";
const ACCESS_SECONDS=60*60*24;
const enc=new TextEncoder();
const base=()=>String(process.env.NEXT_PUBLIC_SUPABASE_URL||process.env.SUPABASE_URL||"").replace(/\/$/,"");
const anon=()=>String(process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY||"");
const service=()=>String(process.env.SUPABASE_SECRET_KEY||process.env.SUPABASE_SERVICE_ROLE_KEY||"");
function same(a:string,b:string){const x=enc.encode(a),y=enc.encode(b);let diff=x.length^y.length;for(let i=0;i<Math.max(x.length,y.length);i++)diff|=(x[i]||0)^(y[i]||0);return diff===0}
async function signature(payload:string,secret:string){
 const key=await crypto.subtle.importKey("raw",enc.encode(secret),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
 return Array.from(new Uint8Array(await crypto.subtle.sign("HMAC",key,enc.encode("ynot-account-v2:"+payload))),b=>b.toString(16).padStart(2,"0")).join("");
}
async function accessUser(token:string,secret:string):Promise<string|null>{
 const [until,uid,nonce,mac,...rest]=token.split(".");
 if(rest.length||!/^\d{10}$/.test(until||"")||!/^[a-f0-9-]{36}$/.test(uid||"")||!/^[a-f0-9]{32}$/.test(nonce||"")||!/^[a-f0-9]{64}$/.test(mac||""))return null;
 const now=Math.floor(Date.now()/1000),expiry=Number(until);
 return expiry>now&&expiry<=now+ACCESS_SECONDS&&same(mac,await signature(until+"."+uid+"."+nonce,secret))?uid:null;
}
function safeNext(value:string|null){if(!value||value.length>1500||!value.startsWith("/")||value.startsWith("//")||value.includes("\\")||/[\u0000-\u0020]/.test(value))return "/";try{const u=new URL(value,"https://ynotworld.app");if(u.origin!=="https://ynotworld.app"||u.pathname===ACCESS_PATH)return "/";return u.pathname+u.search}catch{return "/"}}
function escapeHtml(s:string){return String(s??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}
function privateHeaders(){return {"Cache-Control":"private, no-store, max-age=0","X-Robots-Tag":"noindex, nofollow","X-Content-Type-Options":"nosniff","Referrer-Policy":"no-referrer"}}
function html(body:string,script="",status=200){
 const nonce=Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,"0")).join("");
 const style="*{box-sizing:border-box}html{color-scheme:dark}body{margin:0;min-height:100vh;min-height:100dvh;display:grid;place-items:center;background:radial-gradient(ellipse at 50% 12%,#363936 0,#171918 65%);color:#f4f3ef;font-family:Arial,Helvetica,sans-serif;padding:24px}.gate{width:min(100%,400px);padding:36px 26px;border:1px solid #ffffff25;border-radius:26px;background:#ffffff08;box-shadow:0 24px 80px #0005;text-align:center}.brand{font-size:27px;font-weight:600;letter-spacing:.28em;margin-left:.28em}.tag{font-size:10px;letter-spacing:.22em;color:#a6aaa2;margin:16px 0 32px}h1{font-size:26px;font-weight:400;letter-spacing:-.03em;margin:0 0 12px}p{font-size:14px;line-height:1.55;color:#b9bdb6}form{display:grid;gap:12px;margin:26px 0 0}label{font-size:12px;text-align:left;color:#c5c8c0}input,button{width:100%;min-height:48px;border-radius:25px;padding:12px 18px;font:inherit}input{background:#12141255;color:#fff;border:1px solid #ffffff30;outline:none}input:focus{border-color:#d6e2d5}button{border:0;background:#e6e9df;color:#1c211d;font-weight:600;cursor:pointer}.secondary{background:transparent;color:#e6e9df;border:1px solid #ffffff35;margin-top:12px}.foot{margin:24px 0 0;font-size:10px;letter-spacing:.15em}.notice{font-size:11px;color:#a6aaa2;margin-top:20px}.directory{width:min(100%,1000px);padding:24px;background:#ffffff09;border:1px solid #ffffff25;border-radius:20px}.directory header{display:flex;justify-content:space-between;align-items:center;gap:10px}.directory a{color:#e6e9df}.tablewrap{overflow:auto}table{width:100%;border-collapse:collapse;font-size:13px}th,td{text-align:left;padding:13px 10px;border-bottom:1px solid #ffffff20;white-space:nowrap}th{color:#a6aaa2;font-weight:400}.nav{display:flex;gap:18px;margin-top:20px}button:disabled{opacity:.5}";
 return new NextResponse('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="robots" content="noindex,nofollow"><title>YNOT — Account access</title><style>'+style+'</style></head><body>'+body+(script?'<script nonce="'+nonce+'">'+script+'</script>':'')+'</body></html>',{status,headers:{...privateHeaders(),"Content-Type":"text/html; charset=utf-8","Content-Security-Policy":"default-src 'none'; script-src 'nonce-"+nonce+"'; style-src 'unsafe-inline'; connect-src 'self' "+base()+"; form-action 'self'; base-uri 'none'; frame-ancestors 'none'"}});
}
const jsValue=(s:string)=>JSON.stringify(s).replace(/</g,"\\u003c");
function accessPage(next:string){
 const body='<main class="gate"><div class="brand">YNOT</div><div class="tag">A WORLD OF OBJECTS</div><h1>Sign in to your world.</h1><p>Connect your YNOT account to enter.</p><form id="login"><label for="email">Email address</label><input id="email" type="email" autocomplete="email" required maxlength="254" placeholder="you@example.com"><label for="password">Account password</label><input id="password" type="password" autocomplete="current-password" maxlength="160" placeholder="Your password"><button id="submit" type="submit">Sign in</button></form><button id="google" class="secondary" type="button">Continue with Google</button><button id="magic" class="secondary" type="button">Email me a sign-in link</button><p id="message" role="status" aria-live="polite"></p><p class="notice">YNOT records your account name, email and last successful sign-in for access administration. Passwords are never stored in the visitor directory.</p><p class="foot">YNOTWORLD.APP</p></main>';
 const script='const BASE='+jsValue(base())+',KEY='+jsValue(anon())+',NEXT='+jsValue(next)+';'+"\nconst $=id=>document.getElementById(id);\nconst msg=s=>{$(\"message\").textContent=s};\nconst headers={apikey:KEY,\"Content-Type\":\"application/json\"};\nconst busy=v=>[\"submit\",\"google\",\"magic\"].forEach(id=>$(id).disabled=v);\nfunction remember(){try{sessionStorage.setItem(\"ynot-private-return\",NEXT)}catch{}}\nasync function enter(session){\n const res=await fetch(\"/ynot-access\",{method:\"POST\",headers:{\"Content-Type\":\"application/json\"},body:JSON.stringify({access_token:session.access_token,next:sessionStorage.getItem(\"ynot-private-return\")||NEXT})});\n const data=await res.json();if(!res.ok)throw Error(data.error||\"Unable to enter.\");\n try{localStorage.setItem(\"ynot-supabase-session-v1\",JSON.stringify({...session,user:data.user,expires_at:session.expires_at||Date.now()/1000+Number(session.expires_in||3600)}));sessionStorage.removeItem(\"ynot-private-return\")}catch{}\n location.replace(data.next||\"/\");\n}\n$(\"login\").addEventListener(\"submit\",async e=>{e.preventDefault();busy(true);msg(\"Signing in…\");try{\n const password=$(\"password\").value;if(!password)throw Error(\"Enter your password or request a sign-in link.\");\n const r=await fetch(BASE+\"/auth/v1/token?grant_type=password\",{method:\"POST\",headers,body:JSON.stringify({email:$(\"email\").value.trim(),password})});const data=await r.json();if(!r.ok)throw Error(\"Email or password is incorrect, or email is not confirmed.\");$(\"password\").value=\"\";await enter(data)\n}catch(e){msg(e.message||\"Unable to sign in.\");busy(false)}});\n$(\"google\").addEventListener(\"click\",()=>{remember();location.assign(BASE+\"/auth/v1/authorize?\"+new URLSearchParams({provider:\"google\",redirect_to:location.origin+\"/\",scopes:\"openid email profile\"}))});\n$(\"magic\").addEventListener(\"click\",async()=>{if(!$(\"email\").reportValidity())return;busy(true);msg(\"Sending sign-in link…\");try{remember();const r=await fetch(BASE+\"/auth/v1/otp\",{method:\"POST\",headers,body:JSON.stringify({email:$(\"email\").value.trim(),create_user:true,email_redirect_to:location.origin+\"/\"})});if(!r.ok)throw Error(\"Unable to send a sign-in link. Try again later.\");msg(\"Check your email for a secure sign-in link.\")}catch(e){msg(e.message)}finally{busy(false)}});\nconst hash=new URLSearchParams(location.hash.slice(1));if(hash.get(\"access_token\")){busy(true);msg(\"Finishing your sign-in…\");const session={access_token:hash.get(\"access_token\"),refresh_token:hash.get(\"refresh_token\"),expires_in:Number(hash.get(\"expires_in\")||3600)};history.replaceState(null,\"\",location.pathname+location.search);enter(session).catch(e=>{msg(e.message||\"Unable to finish sign-in.\");busy(false)})}else if(hash.get(\"error\")){msg(\"Sign-in could not be completed. Try again.\");history.replaceState(null,\"\",location.pathname+location.search)}\n";
 return html(body,script);
}
async function directory(req:NextRequest,uid:string){
 const token=req.cookies.get("ynot-admin-session")?.value||"";
 if(!token){const u=new URL(ACCESS_PATH,req.url);u.searchParams.set("next",DIRECTORY_PATH);return NextResponse.redirect(u)}
 const h={apikey:anon(),Authorization:"Bearer "+token,"Content-Type":"application/json"};
 const auth=await fetch(base()+"/auth/v1/user",{headers:h,cache:"no-store"});
 if(!auth.ok){const u=new URL(ACCESS_PATH,req.url);u.searchParams.set("next",DIRECTORY_PATH);return NextResponse.redirect(u)}
 const current=await auth.json();if(current.id!==uid)return new NextResponse("Administrator access required",{status:403,headers:privateHeaders()});
 const page=Math.min(10000,Math.max(0,Number(req.nextUrl.searchParams.get("page"))||0)|0),offset=page*100;
 const response=await fetch(base()+"/rest/v1/rpc/ynot_read_site_directory",{method:"POST",headers:h,body:JSON.stringify({p_offset:offset}),cache:"no-store"});
 if(!response.ok)return new NextResponse(response.status===403?"Administrator access required":"Visitor directory unavailable",{status:response.status===403?403:503,headers:privateHeaders()});
 const data=await response.json(),rows=Array.isArray(data.rows)?data.rows:[],total=String(data.total||0);
 const table=rows.map((r:{display_name:string;email:string;provider:string;last_login_at:string})=>"<tr><td>"+escapeHtml(r.display_name||"—")+"</td><td>"+escapeHtml(r.email)+"</td><td>"+escapeHtml(r.provider)+"</td><td>"+escapeHtml(new Date(r.last_login_at).toISOString().replace("T"," ").slice(0,16)+" UTC")+"</td></tr>").join("");
 return html('<main class="directory"><header><div class="brand">YNOT</div><a href="/">Back to World</a></header><h1>Connected accounts</h1><p>'+escapeHtml(total)+' unique accounts since the entrance was enabled. Last successful sign-in, not live online status.</p><div class="tablewrap"><table><thead><tr><th>Name</th><th>Email</th><th>Sign-in method</th><th>Last sign-in</th></tr></thead><tbody>'+table+'</tbody></table></div><div class="nav">'+(page?'<a href="?page='+(page-1)+'">Previous</a>':'')+(Number(total)>offset+100?'<a href="?page='+(page+1)+'">Next</a>':'')+'</div></main>');
}
async function privateGate(req:NextRequest):Promise<NextResponse|null>{
 const secret=process.env.YNOT_SITE_PASSWORD;
 if(!secret||!base()||!anon())return process.env.NODE_ENV==="production"?new NextResponse("Private site is not configured.",{status:503,headers:privateHeaders()}):null;
 const path=req.nextUrl.pathname;
 if(path===ACCESS_PATH){
  const next=safeNext(req.nextUrl.searchParams.get("next"));
  if(req.method==="GET"||req.method==="HEAD")return accessPage(next);
  if(req.method!=="POST")return new NextResponse("Method not allowed",{status:405,headers:privateHeaders()});
  const fail=(error:string,status:number)=>NextResponse.json({error},{status,headers:privateHeaders()});
  try{
   const origin=req.headers.get("origin");if(origin!==req.nextUrl.origin)return fail("Forbidden",403);
   if(Number(req.headers.get("content-length")||0)>16384)return fail("Request too large",413);
   const form=await req.json(),token=String(form.access_token||"");
   if(!token||token.length>12000)return fail("Invalid session",401);
   const auth=await fetch(base()+"/auth/v1/user",{headers:{apikey:anon(),Authorization:"Bearer "+token},cache:"no-store"});
   const user=await auth.json().catch(()=>({}));if(!auth.ok||!user.id||!user.email||!user.email_confirmed_at||user.is_anonymous)return fail("A verified YNOT account is required.",401);
   const logged=await fetch(base()+"/rest/v1/rpc/ynot_record_site_login",{method:"POST",headers:{apikey:anon(),Authorization:"Bearer "+token,"Content-Type":"application/json"},body:"{}",cache:"no-store"});
   if(!logged.ok)return fail("Access service unavailable. Please try again.",503);
   const payload=String(Math.floor(Date.now()/1000)+ACCESS_SECONDS)+"."+user.id+"."+Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,"0")).join("");
   const res=NextResponse.json({next:safeNext(String(form.next||"/")),user},{headers:privateHeaders()});
   res.cookies.set(ACCESS_COOKIE,payload+"."+await signature(payload,secret),{httpOnly:true,secure:true,sameSite:"lax",path:"/",maxAge:ACCESS_SECONDS});
   res.cookies.set("ynot-admin-session",token,{httpOnly:true,secure:true,sameSite:"lax",path:"/",maxAge:60*60});
   return res;
  }catch{return fail("Access service unavailable. Please try again.",503)}
 }
 const uid=await accessUser(req.cookies.get(ACCESS_COOKIE)?.value||"",secret);
 if(uid){
  if(path===DIRECTORY_PATH)return directory(req,uid);
  return null;
 }
 if(req.method!=="GET"&&req.method!=="HEAD"||path.startsWith("/api/")||path.startsWith("/_next/"))return new NextResponse("Sign in required",{status:401,headers:privateHeaders()});
 const url=new URL(ACCESS_PATH,req.url);url.searchParams.set("next",safeNext(path+req.nextUrl.search));
 const res=NextResponse.redirect(url,307);for(const [k,v] of Object.entries(privateHeaders()))res.headers.set(k,v);return res;
}

function deny(req: NextRequest) {
  const url = req.nextUrl.clone();
  url.pathname = "/";
  url.searchParams.set("admin", "denied");
  return NextResponse.redirect(url);
}
function serviceHeaders(key:string){return{apikey:key,...(key.startsWith("sb_")?{}:{Authorization:`Bearer ${key}`}),"Content-Type":"application/json"}}

async function captureCreatorReferral(req:NextRequest){
  const ref=String(req.nextUrl.searchParams.get("ref")||"").toLowerCase().replace(/[^a-z0-9_-]/g,"").slice(0,40);
  if(!ref)return null;
  const supabaseUrl=process.env.NEXT_PUBLIC_SUPABASE_URL||process.env.SUPABASE_URL;
  const serviceKey=process.env.SUPABASE_SECRET_KEY||process.env.SUPABASE_SERVICE_ROLE_KEY;
  if(!supabaseUrl||!serviceKey)return null;
  const base=supabaseUrl.replace(/\/$/,""),h=serviceHeaders(serviceKey);
  try{
    const lookup=await fetch(`${base}/rest/v1/ynot_creators?referral_code=eq.${encodeURIComponent(ref)}&status=eq.active&select=id,referral_code&limit=1`,{headers:h,cache:"no-store"});
    if(!lookup.ok)return null;
    const rows=await lookup.json(),creator=rows?.[0];if(!creator?.id)return null;
    const productId=String(req.nextUrl.searchParams.get("product")||"").slice(0,500),source=String(req.nextUrl.searchParams.get("utm_source")||req.nextUrl.searchParams.get("source")||"creator_link").slice(0,100);
    await fetch(`${base}/rest/v1/ynot_creator_clicks`,{method:"POST",headers:{...h,Prefer:"return=minimal"},body:JSON.stringify([{creator_id:creator.id,referral_code:creator.referral_code,product_id:productId||null,landing_path:(req.nextUrl.pathname+req.nextUrl.search).slice(0,500),user_agent:String(req.headers.get("user-agent")||"").slice(0,500),referrer:String(req.headers.get("referer")||"").slice(0,500),source}]),cache:"no-store"});
    const response=NextResponse.next(),cookie={httpOnly:true,sameSite:"lax" as const,secure:process.env.NODE_ENV==="production",path:"/",maxAge:60*60*24*30};
    response.cookies.set("ynot-creator-id",creator.id,cookie);
    response.cookies.set("ynot-creator-ref",creator.referral_code,cookie);
    if(productId)response.cookies.set("ynot-creator-product",productId,cookie);
    return response;
  }catch{return null}
}

export async function middleware(req: NextRequest) {
  const blocked=await privateGate(req);if(blocked)return blocked;
  if(req.nextUrl.pathname==="/"){
    const tracked=await captureCreatorReferral(req);
    if(tracked)return tracked;
    return NextResponse.next();
  }
  if (!req.nextUrl.pathname.startsWith(ADMIN_PATH)) return NextResponse.next();

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_ANON_KEY;
  if (!supabaseUrl || !serviceKey || !anonKey) return deny(req);

  const bearer = req.cookies.get("ynot-admin-session")?.value || req.cookies.get("sb-access-token")?.value || req.cookies.get("supabase-auth-token")?.value;
  if (!bearer) return deny(req);

  const userRes = await fetch(`${supabaseUrl.replace(/\/$/, "")}/auth/v1/user`, {
    headers: { apikey: anonKey, Authorization: `Bearer ${bearer}` },
    cache: "no-store",
  });
  if (!userRes.ok) return deny(req);
  const user = await userRes.json();
  if (!user?.id) return deny(req);

  const access = await fetch(
    `${supabaseUrl.replace(/\/$/, "")}/rest/v1/ynot_admin_access_requests?auth_user_id=eq.${encodeURIComponent(user.id)}&status=eq.approved&select=id&limit=1`,
    { headers: { apikey: serviceKey, ...(serviceKey.startsWith("sb_") ? {} : { Authorization: `Bearer ${serviceKey}` }) }, cache: "no-store" }
  );
  if (!access.ok) return deny(req);
  const rows = await access.json();
  return Array.isArray(rows) && rows.length ? NextResponse.next() : deny(req);
}

export const config = { matcher: ["/:path*"] };
