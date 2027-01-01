import "server-only";
import { z } from "zod";
const endpoint=()=>String(process.env.NEXT_PUBLIC_SUPABASE_URL||process.env.SUPABASE_URL||"").replace(/\/$/,"");
const anon=()=>String(process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY||"");
const image=z.string().url().max(1800).refine(u=>/^https:\/\//.test(u)&&!new URL(u).username&&!new URL(u).password);
export const snapshotSchema=z.object({
 name:z.string().trim().min(1).max(48),
 theme:z.enum(["Silver","Sand","Noir"]),
 template:z.enum(["Editorial","Gallery","Boutique","Catalogue","Mosaic","Glass"]),
 accent:z.string().regex(/^#[0-9a-f]{6}$/i),
 about:z.string().max(500),
 contact:z.string().max(160).optional(),
 products:z.array(z.object({id:z.string().regex(/^item-[0-9]+$/),title:z.string().trim().min(1).max(200),image,category:z.string().max(50).optional(),price:z.number().finite().min(.01).max(1000000),currency:z.string().regex(/^[A-Z]{3}$/),description:z.string().max(1200).optional(),images:z.array(image).max(3).optional()})).min(1).max(100)
}).refine(x=>new Set(x.products.map(p=>p.id)).size===x.products.length);
export const slugOk=(s:string)=>/^[a-z0-9][a-z0-9-]{2,78}[a-z0-9]$/.test(s);
export async function storeRest(token:string,path:string,init:RequestInit={}){
 const key=anon();if(!endpoint()||!key||!token)throw new Error("Store service unavailable");
 return fetch(endpoint()+"/rest/v1/ynot_business_storefronts"+path,{...init,cache:"no-store",headers:{apikey:key,Authorization:"Bearer "+token,"Content-Type":"application/json",...init.headers},signal:AbortSignal.timeout(10000)});
}
export async function ownerFromToken(token:string){
 if(!token||!anon()||!endpoint())return null;
 const h={apikey:anon(),Authorization:"Bearer "+token,"Content-Type":"application/json"};
 const a=await fetch(endpoint()+"/auth/v1/user",{headers:h,cache:"no-store",signal:AbortSignal.timeout(7000)});
 if(!a.ok)return null;
 const user=await a.json();if(!user.id||user.is_anonymous||!user.email_confirmed_at)return null;
 const m=await fetch(endpoint()+"/rest/v1/rpc/ynot_member_preferences",{method:"POST",headers:h,body:"{}",cache:"no-store",signal:AbortSignal.timeout(7000)});
 if(!m.ok)return null;
 const member=await m.json();return member.uid===user.id&&member.status==="approved"?String(user.id):null;
}
export async function readPublicStore(slug:string){
 if(!slugOk(slug))return null;
 const r=await fetch(endpoint()+"/rest/v1/rpc/ynot_read_storefront_preview",{method:"POST",headers:{apikey:anon(),"Content-Type":"application/json"},body:JSON.stringify({p_slug:slug}),cache:"no-store",signal:AbortSignal.timeout(10000)});
 if(!r.ok){console.error("Storefront reader status",r.status);throw new Error("Unable to load store")}
 const snapshot=await r.json();if(!snapshot)return null;
 const parsed=snapshotSchema.safeParse(snapshot);return parsed.success?parsed.data:null;
}
