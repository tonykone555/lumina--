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
 const style="*{box-sizing:border-box}html{color-scheme:dark}body{margin:0;min-height:100vh;min-height:100dvh;display:grid;place-items:center;background:radial-gradient(ellipse at 50% 12%,#363936 0,#171918 65%);color:#f4f3ef;font-family:Arial,Helvetica,sans-serif;padding:24px}.gate{width:min(100%,400px);padding:36px 26px;border:1px solid #ffffff25;border-radius:26px;background:#ffffff08;box-shadow:0 24px 80px #0005;text-align:center}.brand{font-size:27px;font-weight:600;letter-spacing:.28em;margin-left:.28em}.tag{font-size:10px;letter-spacing:.22em;color:#a6aaa2;margin:16px 0 32px}h1{font-size:26px;font-weight:400;letter-spacing:-.03em;margin:0 0 12px}p{font-size:14px;line-height:1.55;color:#b9bdb6}form{display:grid;gap:12px;margin:26px 0 0}label{font-size:12px;text-align:left;color:#c5c8c0}input,button{width:100%;min-height:48px;border-radius:25px;padding:12px 18px;font:inherit}input{background:#12141255;color:#fff;border:1px solid #ffffff30;outline:none}input:focus{border-color:#d6e2d5}button{border:0;background:#e6e9df;color:#1c211d;font-weight:600;cursor:pointer}.secondary{background:transparent;color:#e6e9df;border:1px solid #ffffff35;margin-top:12px}.foot{margin:24px 0 0;font-size:10px;letter-spacing:.15em}.notice{font-size:11px;color:#a6aaa2;margin-top:20px}.directory{width:min(100%,1000px);padding:24px;background:#ffffff09;border:1px solid #ffffff25;border-radius:20px}.directory header{display:flex;justify-content:space-between;align-items:center;gap:10px}.directory a{color:#e6e9df}.tablewrap{overflow:auto}table{width:100%;border-collapse:collapse;font-size:13px}th,td{text-align:left;padding:13px 10px;border-bottom:1px solid #ffffff20;white-space:nowrap}th{color:#a6aaa2;font-weight:400}.nav{display:flex;gap:18px;margin-top:20px}button:disabled{opacity:.5}"+"\n/* Editorial entrance. No shopping catalogue/API data is public here: only\n   nine explicitly curated merchant CDN preview photographs. */\nbody:has(.entry){padding:0;display:block;background:#222521}\n.entry{position:relative;min-height:100vh;min-height:100svh;display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);align-items:center;gap:40px;padding:104px clamp(28px,6.5vw,110px) 90px;isolation:isolate;overflow:hidden}\n.entry-wall{position:absolute;inset:-9%;z-index:-3;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));grid-template-rows:repeat(3,minmax(200px,1fr));gap:7px;transform:rotate(-5deg) scale(1.09);background:#55564c}\n.entry-tile{min-width:0;min-height:0;margin:0;overflow:hidden;background:#a5a298}\n.entry-tile img{width:100%;height:100%;object-fit:cover;display:block;filter:saturate(.77)}\n.tile-0{grid-column:span 2;grid-row:span 2}.tile-3{grid-row:span 2}\n.entry-shade{position:absolute;inset:0;z-index:-2;background:linear-gradient(90deg,rgba(18,21,19,.58),rgba(22,25,22,.34) 48%,rgba(16,18,16,.72)),linear-gradient(0deg,#11171378,transparent 58%,#1117135e)}\n.entry-head,.entry-footer{position:absolute;left:clamp(28px,6.5vw,110px);right:clamp(28px,6.5vw,110px);display:flex;align-items:center;justify-content:space-between;gap:14px}\n.entry-head{top:calc(30px + env(safe-area-inset-top,0px))}.entry-footer{bottom:calc(24px + env(safe-area-inset-bottom,0px));font-size:10px;letter-spacing:.13em;color:#e6e9e1aa}\n.entry-mark{font-size:32px;font-weight:600;letter-spacing:-.09em;color:#fff}.entry-mark span{color:#d8e6ab}\n.entry-edition{font-size:10px;letter-spacing:.16em;color:#f2f4ea;display:flex;align-items:center;gap:8px}.entry-edition i,.gate-dot{display:inline-block;width:7px;height:7px;background:#d8e6ab;border-radius:50%}\n.entry-editorial{align-self:center;max-width:660px;color:#fff;text-shadow:0 2px 24px #0004}\n.entry-kicker,.gate-eyebrow{font-size:10px;letter-spacing:.19em;font-weight:500;display:flex;align-items:center;gap:9px}\n.entry-editorial h2{font-size:clamp(50px,7vw,112px);font-weight:400;line-height:.96;letter-spacing:-.075em;margin:24px 0}\n.entry-editorial p{max-width:310px;font-size:16px;line-height:1.55;color:#f3f5ece0}\n.entry-colors{display:flex;gap:5px;margin-top:27px}.entry-colors i{width:23px;height:4px;background:#b9c9b0}.entry-colors i:nth-child(2){background:#d9cfba}.entry-colors i:nth-child(3){background:#999d97}.entry-colors i:nth-child(4){background:#cbbb8a}\n.entry-gate.gate{justify-self:end;width:min(100%,440px);padding:36px 32px;text-align:left;border-radius:28px;background:rgba(30,34,31,.85);backdrop-filter:blur(28px) saturate(.8);-webkit-backdrop-filter:blur(28px) saturate(.8);border:1px solid #ffffff36;box-shadow:0 30px 90px #0006}\n.entry-gate .gate-eyebrow{color:#d8e6ab;margin-bottom:20px}.entry-gate h1{font-size:clamp(38px,4.2vw,58px);letter-spacing:-.07em;line-height:.98;font-weight:400;margin:0 0 14px}\n.entry-gate .entry-lead{font-size:14px;color:#d4d7d0;margin:0 0 25px}\n.entry-gate button,.entry-gate input{border-radius:13px;font-size:14px;min-height:50px}\n.entry-gate .google-entry{display:flex;align-items:center;gap:12px;background:#fafbf8;color:#202421;border:1px solid #fff;justify-content:center;position:relative;font-weight:600}\n.entry-arrow{position:absolute;right:17px;font-size:18px;color:#60665e}\n.entry-divider{display:flex;align-items:center;gap:12px;margin:22px 0;color:#b9c0b6}.entry-divider span{height:1px;flex:1;background:#ffffff25}.entry-divider small{font-size:11px;white-space:nowrap}\n.entry-gate form{margin:0;gap:10px}.entry-gate label{font-size:12px;color:#e2e4dd}\n.entry-gate input{background:#ffffff09;border:1px solid #ffffff29;color:#fff;padding:14px 15px}.entry-gate input::placeholder{color:#c3c6bd83}\n.entry-gate input:focus-visible,.entry-gate button:focus-visible{outline:2px solid #d8e6ab;outline-offset:3px}\n.password-field{position:relative}.password-field input{padding-right:65px}.entry-gate #show-password{position:absolute;right:5px;top:3px;bottom:3px;min-height:0;width:auto;padding:0 10px;background:transparent;color:#cbd2c8;font-size:11px}\n.entry-gate .entry-submit{display:flex;align-items:center;justify-content:space-between;background:#d8e6ab;color:#232920;font-weight:600;margin-top:6px;padding:13px 18px}.entry-submit span{font-size:20px}\n.entry-gate .entry-magic{background:transparent;color:#e3e7d9;text-decoration:underline;text-underline-offset:4px;font-weight:400;font-size:12px;min-height:34px;margin-top:9px;padding:8px}\n.entry-gate #message{margin:8px 0;color:#e0eab9;line-height:1.4;font-size:12px}.entry-gate #message:empty{display:none}.entry-gate .notice{font-size:10px;line-height:1.5;color:#b1b8ad;margin:14px 0 0}\n@media(max-width:760px){.entry{grid-template-columns:1fr;gap:19px;padding:calc(77px + env(safe-area-inset-top,0px)) 18px calc(58px + env(safe-area-inset-bottom,0px));align-content:center}.entry-head,.entry-footer{left:22px;right:22px}.entry-head{top:calc(20px + env(safe-area-inset-top,0px))}.entry-wall{inset:-5%;grid-template-columns:repeat(3,minmax(0,1fr));grid-template-rows:repeat(4,minmax(130px,1fr));transform:rotate(-5deg) scale(1.09)}.entry-shade{background:linear-gradient(180deg,#1215124d,#14171566 30%,#121512c9 80%)}.entry-editorial{display:none}.entry-gate.gate{justify-self:center;padding:27px 24px;border-radius:23px;background:rgba(28,32,29,.88)}.entry-gate h1{font-size:46px}.entry-gate .gate-eyebrow{margin-bottom:14px}.entry-gate .entry-lead{margin-bottom:20px}.entry-footer{font-size:9px}.entry-gate input{font-size:16px}}\n@media(prefers-reduced-motion:no-preference){.entry-gate{animation:ynot-entry .48s ease-out both}@keyframes ynot-entry{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}}\n"+"\n/* Neutral light-grey frosted glass, with readable dark typography. */\n.entry-gate.gate{color-scheme:light;color:#242629;background:linear-gradient(145deg,rgba(244,245,246,.87),rgba(213,215,217,.78));border:1px solid rgba(255,255,255,.68);box-shadow:0 24px 80px #10121438,inset 0 1px 0 #ffffffb3;backdrop-filter:blur(32px) saturate(.62);-webkit-backdrop-filter:blur(32px) saturate(.62)}\n.entry-gate h1{color:#202225}\n.entry-gate .gate-eyebrow{color:#50565b}\n.entry-gate .gate-dot{background:#777e83}\n.entry-gate .entry-lead{color:#505459}\n.entry-gate .google-entry{background:rgba(255,255,255,.82);color:#242629;border:1px solid #ffffffb0;box-shadow:0 2px 6px #0000000a}\n.entry-gate .entry-arrow{color:#575c60}\n.entry-gate .entry-divider{color:#53585c}.entry-gate .entry-divider span{background:#30353a24}\n.entry-gate label{color:#393d41}\n.entry-gate input{background:#ffffff55;border:1px solid #363b4029;color:#242629}\n.entry-gate input::placeholder{color:#62676c}\n.entry-gate input:focus-visible,.entry-gate button:focus-visible{outline:2px solid #50565b;outline-offset:3px}\n.entry-gate #show-password{color:#505459}\n.entry-gate .entry-submit{background:linear-gradient(135deg,#4a4e52,#303337);color:#fff;border:1px solid #ffffff24;box-shadow:0 3px 12px #24262925}\n.entry-gate .entry-magic{color:#353a3f}\n.entry-gate #message{color:#30353a}\n.entry-gate .notice{color:#53585c}\n.entry-mark span{color:#e2e4e6}.entry-edition i{background:#e2e4e6}\n.entry-shade{background:linear-gradient(90deg,rgba(24,25,26,.48),rgba(36,37,39,.18) 48%,rgba(28,29,30,.38)),linear-gradient(0deg,#18191b55,transparent 58%,#18191b36)}\n@media(max-width:760px){.entry-gate.gate{background:linear-gradient(145deg,rgba(244,245,246,.89),rgba(214,216,218,.83))}.entry-shade{background:linear-gradient(180deg,#1d1e2040,#24262830 35%,#22242672)}}\n"+"\n.waiting-entry{grid-template-columns:1fr;justify-items:center;min-height:100svh;background:#b9bdc1}.wait-backdrop{position:absolute;inset:0;z-index:-1;background:radial-gradient(ellipse at 18% 0%,#f0f1f3,transparent 58%),radial-gradient(ellipse at 95% 100%,#7f878d,transparent 65%),#bac0c4}.waiting-entry .entry-head,.waiting-entry .entry-footer{color:#303337}.waiting-entry .entry-mark,.waiting-entry .entry-edition{color:#303337}.waiting-entry .entry-mark span{color:#5d6368}.waiting-entry .entry-edition i{background:#62696d}.wait-card.entry-gate.gate{justify-self:center;max-width:440px}.wait-icon{font-size:44px;color:#444a4e;margin:8px 0 16px}.wait-status{display:inline-block;border:1px solid #30333725;border-radius:20px;font-size:10px;letter-spacing:.13em;padding:9px 13px;color:#454b50;margin-bottom:20px}.wait-opt{display:flex;align-items:flex-start;gap:12px;line-height:1.55}.wait-opt input{width:18px!important;min-height:18px!important;height:18px!important;margin:2px 0;flex:none;accent-color:#383d42}.entry-gate a.wait-continue{display:flex;align-items:center;justify-content:space-between;margin-top:12px;text-decoration:none}.member-directory{width:min(100%,1250px)}.member-directory h1{margin-top:24px}.member-metrics{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:18px 0}.member-metrics div{border:1px solid #ffffff20;background:#ffffff09;padding:16px;border-radius:13px}.member-metrics span{display:block;color:#a6aaa2;font-size:11px}.member-metrics strong{display:block;font-size:26px;font-weight:400;margin-top:8px}.member-status{background:#ffffff16;border-radius:15px;padding:5px 9px}.review-actions{display:flex;gap:6px;margin:0}.review-actions button{width:auto;min-height:34px;padding:7px 12px;border-radius:9px;font-size:12px}.member-directory td span{color:#b9bdb6}@media(max-width:600px){.member-directory{padding:16px}.member-metrics div{padding:10px}.member-metrics strong{font-size:22px}}\n";
 return new NextResponse('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="robots" content="noindex,nofollow"><title>YNOT — Account access</title><style>'+style+'</style></head><body>'+body+(script?'<script nonce="'+nonce+'">'+script+'</script>':'')+'</body></html>',{status,headers:{...privateHeaders(),"Content-Type":"text/html; charset=utf-8","Content-Security-Policy":"default-src 'none'; script-src 'nonce-"+nonce+"'; style-src 'unsafe-inline'; img-src https://cdn.shopify.com; connect-src 'self' "+base()+"; form-action 'self'; base-uri 'none'; frame-ancestors 'none'"}});
}
const jsValue=(s:string)=>JSON.stringify(s).replace(/</g,"\\u003c");
function accessPage(next:string){
 const body="<main class=\"entry\"><div class=\"entry-wall\" aria-hidden=\"true\"><figure class=\"entry-tile tile-0\"><img src=\"https://cdn.shopify.com/s/files/1/0819/5594/6830/files/303_0d71734a-ad93-4a92-a10b-fb734200f21d.png?width=760\" alt=\"\"  decoding=\"async\" referrerpolicy=\"no-referrer\"></figure><figure class=\"entry-tile tile-1\"><img src=\"https://cdn.shopify.com/s/files/1/0680/5635/1020/files/Radilum_Horizon_Obelisk_Alabaster_Floor_Lamp_14.jpg?width=760\" alt=\"\"  decoding=\"async\" referrerpolicy=\"no-referrer\"></figure><figure class=\"entry-tile tile-2\"><img src=\"https://cdn.shopify.com/s/files/1/0609/3094/9367/files/sculptural-green-round-sofa-with-asymmetrical-curve-back-for-open-living-main-pr-3112.webp?width=760\" alt=\"\"  decoding=\"async\" referrerpolicy=\"no-referrer\"></figure><figure class=\"entry-tile tile-3\"><img src=\"https://cdn.shopify.com/s/files/1/0715/0105/4265/files/Dorel_Square_Walnut_Dining_Table_with_Sculptural_Base_Modern_Pedestal_Design_13.jpg?width=760\" alt=\"\"  decoding=\"async\" referrerpolicy=\"no-referrer\"></figure><figure class=\"entry-tile tile-4\"><img src=\"https://cdn.shopify.com/s/files/1/0613/3107/9307/files/DEQ25WES72521-225197_c1f715a68bdd06b240ead43c0edb2f53_dtl_1.jpg?width=760\" alt=\"\"  decoding=\"async\" referrerpolicy=\"no-referrer\"></figure><figure class=\"entry-tile tile-5\"><img src=\"https://cdn.shopify.com/s/files/1/0609/3094/9367/files/sculptural-sintered-stone-side-table-with-mirrored-metal-base-main-product-image-5115.webp?width=760\" alt=\"\"  decoding=\"async\" referrerpolicy=\"no-referrer\"></figure><figure class=\"entry-tile tile-6\"><img src=\"https://cdn.shopify.com/s/files/1/0613/3107/9307/files/DEQ25WES28202-364963_f7442c07b0e31eb3e26467f89fce7f05_dtl_1.jpg?width=760\" alt=\"\" loading=\"lazy\" decoding=\"async\" referrerpolicy=\"no-referrer\"></figure><figure class=\"entry-tile tile-7\"><img src=\"https://cdn.shopify.com/s/files/1/0198/5990/files/wesley-ceramic-side-table-ochre-beside-bed-angled-view.webp?width=760\" alt=\"\" loading=\"lazy\" decoding=\"async\" referrerpolicy=\"no-referrer\"></figure><figure class=\"entry-tile tile-8\"><img src=\"https://cdn.shopify.com/s/files/1/0990/8309/2313/files/charles-eames-inspired-mid-century-iconic-lounge-chair-ottoman-walnut-wood-tan-brown-4378660.jpg?width=760\" alt=\"\" loading=\"lazy\" decoding=\"async\" referrerpolicy=\"no-referrer\"></figure></div><div class=\"entry-shade\" aria-hidden=\"true\"></div><header class=\"entry-head\"><div class=\"entry-mark\">YNOT<span>.</span></div><div class=\"entry-edition\"><i></i> PRIVATE ACCESS</div></header><section class=\"entry-editorial\"><div class=\"entry-kicker\">THE ART OF DISCOVERY</div><h2>Objects.<br>Without limits.</h2><p>A world of design, ideas and unexpected discoveries.</p><div class=\"entry-colors\"><i></i><i></i><i></i><i></i></div></section><section class=\"gate entry-gate\" aria-label=\"YNOT sign in\"><div class=\"gate-eyebrow\"><span class=\"gate-dot\"></span> YOUR WORLD AWAITS</div><h1>Discover<br>differently.</h1><p class=\"entry-lead\">Sign in to enter YNOT World.</p><button id=\"google\" class=\"google-entry\" type=\"button\"><svg width=\"20\" height=\"20\" viewBox=\"0 0 48 48\" aria-hidden=\"true\"><path fill=\"#4285F4\" d=\"M43.6 24.5c0-1.4-.1-2.7-.4-4H24v7.6h11a9.4 9.4 0 0 1-4.1 6.1v5h6.6c3.9-3.6 6.1-8.8 6.1-14.7z\"/><path fill=\"#34A853\" d=\"M24 44c5.5 0 10.1-1.8 13.5-4.9l-6.6-5a12.3 12.3 0 0 1-6.9 1.9c-5.3 0-9.8-3.6-11.4-8.4H5.8v5.2A20 20 0 0 0 24 44z\"/><path fill=\"#FBBC05\" d=\"M12.6 27.6a12 12 0 0 1 0-7.2v-5.2H5.8a20 20 0 0 0 0 17.6z\"/><path fill=\"#EA4335\" d=\"M24 12c3 0 5.7 1 7.8 3l5.8-5.8A19.2 19.2 0 0 0 24 4 20 20 0 0 0 5.8 15.2l6.8 5.2C14.2 15.6 18.7 12 24 12z\"/></svg><span>Continue with Google</span><span class=\"entry-arrow\">↗</span></button><div class=\"entry-divider\"><span></span><small>or continue with email</small><span></span></div><form id=\"login\"><label for=\"email\">Email address</label><input id=\"email\" type=\"email\" autocomplete=\"email\" required maxlength=\"254\" placeholder=\"you@example.com\"><label for=\"password\">Password</label><div class=\"password-field\"><input id=\"password\" type=\"password\" autocomplete=\"current-password\" maxlength=\"160\" placeholder=\"Your password\"><button id=\"show-password\" type=\"button\" aria-label=\"Show password\" aria-pressed=\"false\">Show</button></div><button id=\"submit\" class=\"entry-submit\" type=\"submit\">Enter YNOT <span>→</span></button></form><button id=\"magic\" class=\"entry-magic\" type=\"button\">Email me a sign-in link</button><p id=\"message\" role=\"status\" aria-live=\"polite\"></p><p class=\"notice\">For access administration, YNOT records your account name, email and last successful sign-in. Your password is never stored in the visitor directory.</p></section><footer class=\"entry-footer\"><span>YNOTWORLD.APP</span><span>DESIGNED FOR THE CURIOUS.</span></footer></main>";
 const script='const BASE='+jsValue(base())+',KEY='+jsValue(anon())+',NEXT='+jsValue(next)+';'+"\nconst $=id=>document.getElementById(id);\nconst msg=s=>{$(\"message\").textContent=s};\nconst headers={apikey:KEY,\"Content-Type\":\"application/json\"};\nconst busy=v=>[\"submit\",\"google\",\"magic\"].forEach(id=>$(id).disabled=v);\nfunction remember(){try{sessionStorage.setItem(\"ynot-private-return\",NEXT)}catch{}}\nasync function enter(session){\n const res=await fetch(\"/ynot-access\",{method:\"POST\",headers:{\"Content-Type\":\"application/json\"},body:JSON.stringify({access_token:session.access_token,next:sessionStorage.getItem(\"ynot-private-return\")||NEXT})});\n const data=await res.json();if(!res.ok)throw Error(data.error||\"Unable to enter.\");\n try{localStorage.setItem(\"ynot-supabase-session-v1\",JSON.stringify({...session,user:data.user,expires_at:session.expires_at||Date.now()/1000+Number(session.expires_in||3600)}));sessionStorage.removeItem(\"ynot-private-return\")}catch{}\n location.replace(data.next||\"/\");\n}\n$(\"login\").addEventListener(\"submit\",async e=>{e.preventDefault();busy(true);msg(\"Signing in…\");try{\n const password=$(\"password\").value;if(!password)throw Error(\"Enter your password or request a sign-in link.\");\n const r=await fetch(BASE+\"/auth/v1/token?grant_type=password\",{method:\"POST\",headers,body:JSON.stringify({email:$(\"email\").value.trim(),password})});const data=await r.json();if(!r.ok)throw Error(\"Email or password is incorrect, or email is not confirmed.\");$(\"password\").value=\"\";await enter(data)\n}catch(e){msg(e.message||\"Unable to sign in.\");busy(false)}});\n$(\"google\").addEventListener(\"click\",()=>{remember();location.assign(BASE+\"/auth/v1/authorize?\"+new URLSearchParams({provider:\"google\",redirect_to:location.origin+\"/\",scopes:\"openid email profile\"}))});\n$(\"magic\").addEventListener(\"click\",async()=>{if(!$(\"email\").reportValidity())return;busy(true);msg(\"Sending sign-in link…\");try{remember();const r=await fetch(BASE+\"/auth/v1/otp\",{method:\"POST\",headers,body:JSON.stringify({email:$(\"email\").value.trim(),create_user:true,email_redirect_to:location.origin+\"/\"})});if(!r.ok)throw Error(\"Unable to send a sign-in link. Try again later.\");msg(\"Check your email for a secure sign-in link.\")}catch(e){msg(e.message)}finally{busy(false)}});\nconst hash=new URLSearchParams(location.hash.slice(1));if(hash.get(\"access_token\")){busy(true);msg(\"Finishing your sign-in…\");const session={access_token:hash.get(\"access_token\"),refresh_token:hash.get(\"refresh_token\"),expires_in:Number(hash.get(\"expires_in\")||3600)};history.replaceState(null,\"\",location.pathname+location.search);enter(session).catch(e=>{msg(e.message||\"Unable to finish sign-in.\");busy(false)})}else if(hash.get(\"error\")){msg(\"Sign-in could not be completed. Try again.\");history.replaceState(null,\"\",location.pathname+location.search)}\n";
 return html(body,script+"\n$(\"show-password\").addEventListener(\"click\",()=>{const p=$(\"password\"),b=$(\"show-password\"),show=p.type===\"password\";p.type=show?\"text\":\"password\";b.textContent=show?\"Hide\":\"Show\";b.setAttribute(\"aria-label\",show?\"Hide password\":\"Show password\");b.setAttribute(\"aria-pressed\",String(show))});\n"+"\n;(async()=>{const params=new URLSearchParams(location.search);\nif(params.get(\"switch\")===\"1\"){try{localStorage.removeItem(\"ynot-supabase-session-v1\");sessionStorage.removeItem(\"ynot-private-return\")}catch{}return}\nif(hash.get(\"access_token\")||hash.get(\"error\"))return;\ntry{const saved=JSON.parse(localStorage.getItem(\"ynot-supabase-session-v1\")||\"null\");if(!saved?.refresh_token)return;busy(true);msg(\"Restoring your YNOT account…\");let session=saved;\nif(Number(saved.expires_at||0)<Date.now()/1000+120){const r=await fetch(BASE+\"/auth/v1/token?grant_type=refresh_token\",{method:\"POST\",headers,body:JSON.stringify({refresh_token:saved.refresh_token})});if(!r.ok)throw Error(\"Reconnect your account.\");session=await r.json()}\nawait enter(session)}catch(e){msg(\"Please reconnect your account.\");busy(false)}\n})()\n");
}

const WAIT_PATH="/ynot-access/waiting";
type Membership={uid:string;status:"approved"|"pending"|"declined"|"revoked";daily:boolean};
const authHeaders=(token:string)=>({apikey:anon(),Authorization:"Bearer "+token,"Content-Type":"application/json"});
async function membership(token:string,uid:string,preference?:boolean):Promise<Membership|null>{
 if(!token||!uid)return null;
 try{const response=await fetch(base()+"/rest/v1/rpc/ynot_member_preferences",{method:"POST",headers:authHeaders(token),body:JSON.stringify(preference===undefined?{}:{p_daily:preference}),cache:"no-store",signal:AbortSignal.timeout(7000)});
 if(!response.ok)return null;const m=await response.json();return m?.uid===uid&&["approved","pending","declined","revoked"].includes(m.status)?m:null}catch{return null}
}
function redirectPrivate(req:NextRequest,path:string,status=303){const out=NextResponse.redirect(new URL(path,req.url),status);for(const [k,v] of Object.entries(privateHeaders()))out.headers.set(k,v);return out}
function clearEntrance(out:NextResponse){for(const name of [ACCESS_COOKIE,"ynot-admin-session"])out.cookies.set(name,"",{httpOnly:true,secure:true,sameSite:"lax",path:"/",maxAge:0});return out}
function signInRedirect(req:NextRequest,dest:string){const url=new URL(ACCESS_PATH,req.url);url.searchParams.set("next",safeNext(dest));return redirectPrivate(req,url.pathname+url.search,307)}
function waitingPage(m:Membership){
 const pending=m.status==="pending";
 const title=pending?"You're on the list.":m.status==="approved"?"You're in.":"Access unavailable.";
 const message=pending?"Your access request has been received. We’ll email you when your account is approved.":m.status==="approved"?"Your access is approved. Discover your world.":"This account does not currently have permission to enter YNOT.";
 const body='<main class="entry waiting-entry"><div class="wait-backdrop" aria-hidden="true"></div><header class="entry-head"><div class="entry-mark">YNOT<span>.</span></div><div class="entry-edition"><i></i> MEMBERSHIP</div></header><section class="gate entry-gate wait-card"><div class="gate-eyebrow"><span class="gate-dot"></span> PRIVATE ACCESS</div><div class="wait-icon" aria-hidden="true">'+(pending?'◷':m.status==="approved"?'✓':'—')+'</div><h1>'+title+'</h1><p class="entry-lead">'+message+'</p><div class="wait-status">'+(pending?"AWAITING APPROVAL":m.status.toUpperCase())+'</div><form method="post" action="'+WAIT_PATH+'"><input type="hidden" name="action" value="preferences"><label class="wait-opt"><input type="checkbox" name="daily" value="1" '+(m.daily?'checked':'')+'> <span>Send me YNOT Daily — a selection of new product discoveries. Optional; you can unsubscribe at any time.</span></label><button class="entry-magic" type="submit">Save email preference</button></form><a class="button entry-submit wait-continue" href="'+(m.status==="approved"?"/":WAIT_PATH)+'">'+(m.status==="approved"?"Enter YNOT":"Check my access")+' <span>→</span></a><form method="post" action="'+WAIT_PATH+'"><button class="entry-magic" name="action" value="switch" type="submit">Sign out / use another account</button></form><p class="notice">Access is reviewed by the YNOT team. No browsing is available until your request is approved.</p></section><footer class="entry-footer"><span>YNOTWORLD.APP</span><span>DESIGNED FOR THE CURIOUS.</span></footer></main>';
 return html(body,pending?'const check=async()=>{try{const r=await fetch("/ynot-access/waiting?status=1",{cache:"no-store"});if(r.redirected){location.replace("/ynot-access?next=%2Fynot-access%2Fwaiting");return}if(!r.ok)return;const d=await r.json();if(d.status==="approved")location.replace("/");else if(d.status!=="pending")location.reload()}catch{}};setInterval(()=>{if(!document.hidden)void check()},20000);document.addEventListener("visibilitychange",()=>{if(!document.hidden)void check()});':'');
}
async function approvalEmail(result:any,token:string){
 if(result.status!=="approved"||!["queued","failed"].includes(result.notification))return;
 let sent=false;
 try{
  const key=process.env.RESEND_API_KEY;
  if(key&&result.email&&result.reviewed){
   const response=await fetch("https://api.resend.com/emails",{method:"POST",headers:{Authorization:"Bearer "+key,"Content-Type":"application/json","Idempotency-Key":"ynot-approval-"+result.id+"-"+String(result.reviewed).replace(/[^a-zA-Z0-9]/g,"")},body:JSON.stringify({from:"YNOT World <access@ynotworld.app>",to:[result.email],subject:"You're in — welcome to YNOT World",text:"Your YNOT access request has been approved. Sign in at https://ynotworld.app to discover your world.",html:'<div style="background:#edf0f1;padding:32px;font-family:Arial,sans-serif;color:#242629"><h2>YNOT.</h2><h1>Discover differently.</h1><p>Your access request has been approved. Welcome to YNOT World.</p><p><a href="https://ynotworld.app" style="display:inline-block;background:#303337;color:white;padding:14px 24px;border-radius:12px;text-decoration:none">Enter YNOT</a></p><p>DESIGNED FOR THE CURIOUS.</p></div>'}),signal:AbortSignal.timeout(8000)});
   sent=response.ok;
  }
 }catch{}
 try{await fetch(base()+"/rest/v1/rpc/ynot_mark_approval_email",{method:"POST",headers:authHeaders(token),body:JSON.stringify({p_user:result.id,p_reviewed:result.reviewed,p_result:sent?"sent":"failed"}),cache:"no-store",signal:AbortSignal.timeout(5000)})}catch{}
}
async function directory(req:NextRequest,uid:string,token:string){
 const h=authHeaders(token);
 if(req.method==="POST"){
  if(req.headers.get("origin")!==req.nextUrl.origin)return new NextResponse("Forbidden",{status:403,headers:privateHeaders()});
  try{
   const form=await req.formData(),target=String(form.get("user")||""),action=String(form.get("action")||"");
   if(!/^[a-f0-9-]{36}$/i.test(target)||!["approved","declined","revoked","pending"].includes(action))return new NextResponse("Invalid action",{status:400,headers:privateHeaders()});
   const r=await fetch(base()+"/rest/v1/rpc/ynot_review_member",{method:"POST",headers:h,body:JSON.stringify({p_user:target,p_status:action}),cache:"no-store",signal:AbortSignal.timeout(7000)});
   if(!r.ok)return new NextResponse("Review not permitted",{status:403,headers:privateHeaders()});
   const result=await r.json();await approvalEmail(result,token);return redirectPrivate(req,DIRECTORY_PATH);
  }catch{return new NextResponse("Review unavailable",{status:503,headers:privateHeaders()})}
 }
 if(req.method!=="GET"&&req.method!=="HEAD")return new NextResponse("Method not allowed",{status:405,headers:privateHeaders()});
 const page=Math.min(10000,Math.max(0,Number(req.nextUrl.searchParams.get("page"))||0)|0),offset=page*100;
 const response=await fetch(base()+"/rest/v1/rpc/ynot_member_directory",{method:"POST",headers:h,body:JSON.stringify({p_offset:offset}),cache:"no-store",signal:AbortSignal.timeout(7000)});
 if(!response.ok)return new NextResponse(response.status===403?"Administrator access required":"Visitor directory unavailable",{status:response.status===403?403:503,headers:privateHeaders()});
 const data=await response.json(),rows=Array.isArray(data.rows)?data.rows:[],total=Number(data.total)||0;
 const table=rows.map((r:any)=>{
 const status=String(r.access_status),user=escapeHtml(String(r.user_id));
 const btn=(action:string,label:string)=>'<button name="action" value="'+action+'" type="submit">'+label+'</button>';
 const controls=status==="administrator"?'Protected admin':'<form class="review-actions" method="post" action="'+DIRECTORY_PATH+'"><input type="hidden" name="user" value="'+user+'">'+(status==="approved"?btn("revoked","Revoke")+(r.approval_email_status==="failed"||r.approval_email_status==="queued"?btn("approved","Retry email"):""):btn("approved","Approve")+(status==="pending"?btn("declined","Decline"):""))+'</form>';
 const date=(v:any)=>v?escapeHtml(String(v).replace("T"," ").slice(0,16)+" UTC"):"—";
 return '<tr><td><strong>'+escapeHtml(r.display_name||"—")+'</strong><br><span>'+escapeHtml(r.email)+'</span></td><td><span class="member-status">'+escapeHtml(status)+'</span></td><td>'+date(r.requested_at)+'</td><td>'+date(r.last_login_at)+'</td><td>'+(r.daily_email?"Opted in":"No")+'</td><td>'+escapeHtml(r.approval_email_status||"not_sent")+'</td><td>'+controls+'</td></tr>';
 }).join("");
 return html('<main class="directory member-directory"><header><div class="brand">YNOT</div><a href="/">Back to World</a></header><h1>Membership control</h1><div class="member-metrics"><div><span>Pending requests</span><strong>'+Number(data.pending||0)+'</strong></div><div><span>Approved members</span><strong>'+Number(data.approved||0)+'</strong></div><div><span>Recorded accounts</span><strong>'+total+'</strong></div></div><p>Approve requests to grant access, or revoke access at any time. Approval email status is reported separately.</p><div class="tablewrap"><table><thead><tr><th>Account</th><th>Status</th><th>Requested</th><th>Last sign-in</th><th>Daily email</th><th>Approval email</th><th>Review</th></tr></thead><tbody>'+table+'</tbody></table></div><div class="nav">'+(page?'<a href="?page='+(page-1)+'">Previous</a>':'')+(total>offset+100?'<a href="?page='+(page+1)+'">Next</a>':'')+'</div></main>');
}
async function privateGate(req:NextRequest):Promise<NextResponse|null>{
 const secret=process.env.YNOT_SITE_PASSWORD;
 if(!secret||!base()||!anon())return process.env.NODE_ENV==="production"?new NextResponse("Private site is not configured.",{status:503,headers:privateHeaders()}):null;
 const path=req.nextUrl.pathname;
 if(path===ACCESS_PATH){
  const next=safeNext(req.nextUrl.searchParams.get("next"));
  if(req.method==="GET"||req.method==="HEAD")return req.nextUrl.searchParams.get("switch")==="1"?clearEntrance(accessPage(next)):accessPage(next);
  if(req.method!=="POST")return new NextResponse("Method not allowed",{status:405,headers:privateHeaders()});
  const fail=(error:string,status:number)=>NextResponse.json({error},{status,headers:privateHeaders()});
  try{
   if(req.headers.get("origin")!==req.nextUrl.origin)return fail("Forbidden",403);
   if(Number(req.headers.get("content-length")||0)>16384)return fail("Request too large",413);
   const form=await req.json(),token=String(form.access_token||"");
   if(!token||token.length>12000)return fail("Invalid session",401);
   const auth=await fetch(base()+"/auth/v1/user",{headers:authHeaders(token),cache:"no-store"});
   const user=await auth.json().catch(()=>({}));if(!auth.ok||!user.id||!user.email||!user.email_confirmed_at||user.is_anonymous)return fail("A verified YNOT account is required.",401);
   const logged=await fetch(base()+"/rest/v1/rpc/ynot_record_site_login",{method:"POST",headers:authHeaders(token),body:"{}",cache:"no-store"});
   if(!logged.ok)return fail("Access service unavailable. Please try again.",503);
   const m=await membership(token,user.id);if(!m)return fail("Unable to check access. Please try again.",503);
   const payload=String(Math.floor(Date.now()/1000)+ACCESS_SECONDS)+"."+user.id+"."+Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,"0")).join("");
   const res=NextResponse.json({next:m.status==="approved"?safeNext(String(form.next||"/")):WAIT_PATH,status:m.status,user},{headers:privateHeaders()});
   res.cookies.set(ACCESS_COOKIE,payload+"."+await signature(payload,secret),{httpOnly:true,secure:true,sameSite:"lax",path:"/",maxAge:ACCESS_SECONDS});
   res.cookies.set("ynot-admin-session",token,{httpOnly:true,secure:true,sameSite:"lax",path:"/",maxAge:60*60});
   return res;
  }catch{return fail("Access service unavailable. Please try again.",503)}
 }
 const uid=await accessUser(req.cookies.get(ACCESS_COOKIE)?.value||"",secret),token=req.cookies.get("ynot-admin-session")?.value||"";
 if(uid&&token){
  const m=await membership(token,uid);
  if(m){
   if(path===WAIT_PATH){
    if(req.method==="POST"){
     if(req.headers.get("origin")!==req.nextUrl.origin)return new NextResponse("Forbidden",{status:403,headers:privateHeaders()});
     const form=await req.formData(),action=String(form.get("action")||"");
     if(action==="switch")return clearEntrance(redirectPrivate(req,ACCESS_PATH+"?switch=1"));
     if(action==="preferences"){const saved=await membership(token,uid,form.get("daily")==="1");return saved?redirectPrivate(req,WAIT_PATH):new NextResponse("Preference unavailable",{status:503,headers:privateHeaders()})}
     return new NextResponse("Invalid action",{status:400,headers:privateHeaders()});
    }
    if(req.method!=="GET"&&req.method!=="HEAD")return new NextResponse("Method not allowed",{status:405,headers:privateHeaders()});
    if(req.nextUrl.searchParams.get("status")==="1")return NextResponse.json({status:m.status},{headers:privateHeaders()});
    return waitingPage(m);
   }
   if(m.status==="approved"){
    if(path===DIRECTORY_PATH)return directory(req,uid,token);
    return null;
   }
   if(req.method!=="GET"&&req.method!=="HEAD"||path.startsWith("/api/")||path.startsWith("/_next/"))return NextResponse.json({error:"APPROVAL_REQUIRED"},{status:403,headers:privateHeaders()});
   return redirectPrivate(req,WAIT_PATH,307);
  }
 }
 if(req.method!=="GET"&&req.method!=="HEAD"||path.startsWith("/api/")||path.startsWith("/_next/"))return NextResponse.json({error:"SIGN_IN_REQUIRED"},{status:401,headers:privateHeaders()});
 return signInRedirect(req,path+req.nextUrl.search);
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
