import { NextRequest, NextResponse } from "next/server";

const ADMIN_PATH = "/admin/growth";

const ACCESS_PATH="/ynot-access";
const ACCESS_COOKIE="__Host-ynot-private";
const ACCESS_SECONDS=60*60*24*7;
const enc=new TextEncoder();
function same(a:string,b:string){const x=enc.encode(a),y=enc.encode(b);let diff=x.length^y.length;for(let i=0;i<Math.max(x.length,y.length);i++)diff|=(x[i]||0)^(y[i]||0);return diff===0}
async function signature(payload:string,password:string){
 const key=await crypto.subtle.importKey("raw",enc.encode(password),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
 return Array.from(new Uint8Array(await crypto.subtle.sign("HMAC",key,enc.encode("ynot-site-session:"+payload))),b=>b.toString(16).padStart(2,"0")).join("");
}
async function validAccess(token:string,password:string){
 const [until,nonce,mac,...rest]=token.split(".");
 if(rest.length||!/^\d{10}$/.test(until||"")||! /^[a-f0-9]{32}$/.test(nonce||"")||! /^[a-f0-9]{64}$/.test(mac||""))return false;
 const now=Math.floor(Date.now()/1000),expiry=Number(until);
 return expiry>now&&expiry<=now+ACCESS_SECONDS&&same(mac,await signature(until+"."+nonce,password));
}
function safeNext(value:string|null){if(!value||value.length>1500||!value.startsWith("/")||value.startsWith("//")||value.includes("\\")||/[\u0000-\u0020]/.test(value))return "/";try{const u=new URL(value,"https://ynotworld.app");if(u.origin!=="https://ynotworld.app"||u.pathname===ACCESS_PATH)return "/";return u.pathname+u.search}catch{return "/"}}
function escapeHtml(s:string){return s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}
function privateHeaders(){return {"Cache-Control":"private, no-store, max-age=0","X-Robots-Tag":"noindex, nofollow","X-Content-Type-Options":"nosniff","Referrer-Policy":"no-referrer"}}
function accessPage(next:string,wrong=false,status=200){
 return new NextResponse(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="robots" content="noindex,nofollow"><title>YNOT — Private access</title><style> *{box-sizing:border-box}html{color-scheme:dark}body{margin:0;min-height:100vh;min-height:100dvh;display:grid;place-items:center;background:radial-gradient(ellipse at 50% 25%,#363936 0,#171918 65%);color:#f4f3ef;font-family:Arial,Helvetica,sans-serif;padding:24px}.gate{width:min(100%,390px);padding:38px 28px;border:1px solid #ffffff25;border-radius:26px;background:#ffffff08;box-shadow:0 24px 80px #0005;text-align:center}.brand{font-size:27px;font-weight:600;letter-spacing:.28em;margin-left:.28em}.tag{font-size:10px;letter-spacing:.22em;color:#a6aaa2;margin:16px 0 32px}h1{font-size:24px;font-weight:400;letter-spacing:-.03em;margin:0 0 12px}p{font-size:14px;line-height:1.55;color:#b9bdb6}form{display:grid;gap:12px;margin:26px 0 0}label{font-size:12px;text-align:left;color:#c5c8c0}input,button{width:100%;height:50px;border-radius:25px;padding:0 18px;font:inherit}input{background:#12141255;color:#fff;border:1px solid #ffffff30;outline:none}input:focus{border-color:#d6e2d5}button{border:0;background:#e6e9df;color:#1c211d;font-weight:600;cursor:pointer}.error{color:#f5aca6;font-size:13px}.foot{margin:24px 0 0;font-size:10px;letter-spacing:.15em}</style></head><body><main class="gate"><div class="brand">YNOT</div><div class="tag">A WORLD OF OBJECTS</div><h1>Private access</h1><p>Enter your access password to explore YNOT World.</p>${wrong?'<p class="error" role="alert">Incorrect password.</p>':''}<form method="post" action="${ACCESS_PATH}"><input type="hidden" name="next" value="${escapeHtml(next)}"><label for="password">Access password</label><input id="password" name="password" type="password" autocomplete="current-password" maxlength="160" required autofocus><button type="submit">Enter YNOT</button></form><p class="foot">YNOTWORLD.APP</p></main></body></html>`,{status,headers:{...privateHeaders(),"Content-Type":"text/html; charset=utf-8","Content-Security-Policy":"default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'"}});
}
async function privateGate(req:NextRequest):Promise<NextResponse|null>{
 const password=process.env.YNOT_SITE_PASSWORD;
 // Fail closed on production if the secret was not configured correctly.
 if(!password){return process.env.NODE_ENV==="production"?new NextResponse("Private site is not configured.",{status:503,headers:privateHeaders()}):null}
 const path=req.nextUrl.pathname;
 if(path===ACCESS_PATH){
  const next=safeNext(req.nextUrl.searchParams.get("next"));
  if(req.method==="GET"||req.method==="HEAD")return accessPage(next);
  if(req.method!=="POST")return new NextResponse("Method not allowed",{status:405,headers:privateHeaders()});
  try{
   const origin=req.headers.get("origin");if(origin&&origin!==req.nextUrl.origin)return new NextResponse("Forbidden",{status:403,headers:privateHeaders()});
   if(Number(req.headers.get("content-length")||0)>4096)return new NextResponse("Request too large",{status:413,headers:privateHeaders()});
   const form=await req.formData(),dest=safeNext(String(form.get("next")||"/")),candidate=String(form.get("password")||"");
   if(candidate.length>160||!same(candidate,password))return accessPage(dest,true,401);
   const payload=String(Math.floor(Date.now()/1000)+ACCESS_SECONDS)+"."+Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,"0")).join("");
   const res=NextResponse.redirect(new URL(dest,req.url),303);
   res.cookies.set(ACCESS_COOKIE,payload+"."+await signature(payload,password),{httpOnly:true,secure:true,sameSite:"lax",path:"/",maxAge:ACCESS_SECONDS});
   for(const [k,v] of Object.entries(privateHeaders()))res.headers.set(k,v);
   return res;
  }catch{return accessPage(next,true,401)}
 }
 if(await validAccess(req.cookies.get(ACCESS_COOKIE)?.value||"",password))return null;
 if(req.method!=="GET"&&req.method!=="HEAD"||path.startsWith("/api/")||path.startsWith("/_next/"))return new NextResponse("Private access required",{status:401,headers:privateHeaders()});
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
