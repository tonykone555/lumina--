"use client";

type AuthUser={id:string;email?:string;user_metadata?:Record<string,unknown>;app_metadata?:Record<string,unknown>;email_confirmed_at?:string};
const base=()=>String(process.env.NEXT_PUBLIC_SUPABASE_URL||"").replace(/\/$/,"");
const key=()=>String(process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY||"");
const TOKEN_KEY="ynot-supabase-session-v1";
const PROD_SITE="https://ynotworld.app";
let syncedAdminToken="";
const RETURN_KEY="ynot-auth-return-v1";
let refreshInFlight:Promise<YnotSession|null>|null=null;
function authReturn(){try{const p=sessionStorage.getItem(RETURN_KEY);return p==="/worlds"?p:null}catch{return null}}
export type YnotSession={access_token:string;refresh_token:string;expires_at?:number;expires_in?:number;user:AuthUser};
function headers(token?:string){return{apikey:key(),"Content-Type":"application/json",...(token?{Authorization:`Bearer ${token}`}:{})}}
function siteUrl(){return PROD_SITE}
export function readSession():YnotSession|null{try{return JSON.parse(localStorage.getItem(TOKEN_KEY)||"null") as YnotSession|null}catch{return null}}
export function saveSession(session:YnotSession|null){if(session)localStorage.setItem(TOKEN_KEY,JSON.stringify(session));else{localStorage.removeItem(TOKEN_KEY);syncedAdminToken=""}window.dispatchEvent(new CustomEvent("ynot:auth-changed",{detail:session}))}
export function authConfigured(){return Boolean(base()&&key())}
export async function exchangeHash(){if(typeof window==="undefined")return null;if(/\.vercel\.app$/i.test(location.hostname)&&location.hash){location.replace(`${PROD_SITE}${location.pathname==="/worlds"?"/worlds":"/"}${location.search}${location.hash}`);return null}if(!location.hash)return null;const p=new URLSearchParams(location.hash.slice(1)),access_token=p.get("access_token"),refresh_token=p.get("refresh_token");if(!access_token||!refresh_token)return null;const r=await fetch(`${base()}/auth/v1/user`,{headers:headers(access_token)}),user=await r.json();if(!r.ok)throw new Error(user?.msg||"Unable to finish sign in");const session={access_token,refresh_token,user,expires_at:Date.now()/1000+Number(p.get("expires_in")||3600)} as YnotSession;saveSession(session);history.replaceState(null,"",location.pathname+location.search);const destination=authReturn();try{sessionStorage.removeItem(RETURN_KEY)}catch{}if(destination&&location.pathname!==destination){location.replace(destination)}return session}
export async function refreshSession(force=false):Promise<YnotSession|null>{
 const current=readSession();if(!current?.refresh_token)return null;
 if(refreshInFlight)return refreshInFlight;
 if(!force&&(current.expires_at||0)>Date.now()/1000+90)return current;
 const run=async()=>{try{
 const r=await fetch(`${base()}/auth/v1/token?grant_type=refresh_token`,{method:"POST",headers:headers(),body:JSON.stringify({refresh_token:current.refresh_token}),cache:"no-store"});
 const data=await r.json().catch(()=>({}));const latest=readSession();
 if(!latest||latest.refresh_token!==current.refresh_token)return latest;
 if(!r.ok){if(["refresh_token_not_found","refresh_token_already_used","session_not_found","session_expired","user_not_found"].includes(String(data.error_code||data.code||""))){saveSession(null);return null}return null}
 const session={...data,expires_at:Date.now()/1000+Number(data.expires_in||3600)} as YnotSession;saveSession(session);return session;
 }catch{return null}};
 refreshInFlight=run();try{return await refreshInFlight}finally{refreshInFlight=null}
}
async function syncAdminSession(session:YnotSession|null){if(!session?.access_token||syncedAdminToken===session.access_token)return;if(typeof window==="undefined")return;try{const r=await fetch("/api/auth/admin-session",{method:"POST",headers:{"Content-Type":"application/json",Authorization:`Bearer ${session.access_token}`},credentials:"same-origin",cache:"no-store"});if(r.ok)syncedAdminToken=session.access_token}catch{}}
export async function googleSignIn(){if(!authConfigured())throw new Error("Google sign in is not configured");const masonry=location.pathname==="/worlds"||location.pathname.startsWith("/worlds/");try{if(masonry)sessionStorage.setItem(RETURN_KEY,"/worlds");else sessionStorage.removeItem(RETURN_KEY)}catch{}const params=new URLSearchParams({provider:"google",redirect_to:`${siteUrl()}${masonry?"/worlds":"/"}`,scopes:"openid email profile"});location.assign(`${base()}/auth/v1/authorize?${params.toString()}`)}
export async function emailSignIn(email:string){const r=await fetch(`${base()}/auth/v1/otp`,{method:"POST",headers:headers(),body:JSON.stringify({email,email_redirect_to:`${siteUrl()}/`,create_user:true})});if(!r.ok){const data=await r.json().catch(()=>({}));throw new Error(data?.msg||data?.message||"Unable to send sign-in email")}}
export async function passwordSignIn(email:string,password:string){const r=await fetch(`${base()}/auth/v1/token?grant_type=password`,{method:"POST",headers:headers(),body:JSON.stringify({email,password})}),data=await r.json().catch(()=>({}));if(!r.ok)throw new Error(data?.error_description||data?.msg||data?.message||"Email or password is incorrect");const session={...data,expires_at:Date.now()/1000+Number(data.expires_in||3600)} as YnotSession;saveSession(session);await syncAdminSession(session);return session}
export async function createPasswordAccount(input:{email:string;password:string;name:string;avatar?:string}){const r=await fetch("/api/auth/register",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(input)}),data=await r.json().catch(()=>({}));if(!r.ok)throw new Error(String(data?.error||"Unable to create account").replaceAll("_"," "));return passwordSignIn(input.email,input.password)}
export async function signOut(){const s=readSession();if(s?.access_token)await fetch(`${base()}/auth/v1/logout`,{method:"POST",headers:headers(s.access_token)}).catch(()=>{});await fetch("/api/auth/admin-session",{method:"DELETE",credentials:"same-origin"}).catch(()=>{});saveSession(null);location.replace("/ynot-access")}
async function doAuthedFetch(input:string,init:RequestInit,session:YnotSession|null){return fetch(input,{...init,credentials:init.credentials||"same-origin",headers:{...(init.headers||{}),...(session?.access_token?{Authorization:`Bearer ${session.access_token}`}:{})}})}
export async function authedFetch(input:string,init:RequestInit={}){let session=await refreshSession();await syncAdminSession(session);let response=await doAuthedFetch(input,init,session);if(response.status!==401)return response;session=await refreshSession(true);if(!session)return response;await syncAdminSession(session);response=await doAuthedFetch(input,init,session);return response}
