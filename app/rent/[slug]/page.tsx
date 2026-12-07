import RentalStoreApp from "../RentalStoreApp";
import {notFound} from "next/navigation";

export const dynamic="force-dynamic";
async function read(path:string){const base=String(process.env.NEXT_PUBLIC_SUPABASE_URL||process.env.SUPABASE_URL||"").replace(/\/$/,"");const key=process.env.SUPABASE_SECRET_KEY||process.env.SUPABASE_SERVICE_ROLE_KEY||"";if(!base||!key)throw Error("Storefront unavailable");const r=await fetch(base+"/rest/v1/"+path,{headers:{apikey:key,...(key.startsWith("sb_")?{}:{Authorization:"Bearer "+key})},cache:"no-store",signal:AbortSignal.timeout(10000)});if(!r.ok)throw Error("Storefront unavailable");return r.json()}
export default async function Storefront({params}:{params:Promise<{slug:string}>}){const {slug}=await params;if(!/^[a-z0-9][a-z0-9-]{2,62}$/.test(slug))notFound();const rows=await read("ynot_rent_businesses?slug=eq."+slug+"&published=eq.true&select=id,name,category,city,description&limit=1");const b=rows[0];if(!b)notFound();const products=await read("ynot_rent_equipment?business_id=eq."+b.id+"&active=eq.true&select=id,name,description,image_url,daily_cents&limit=100");return <RentalStoreApp business={b} products={products}/>}
