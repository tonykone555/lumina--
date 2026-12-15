import type {MetadataRoute} from "next";
import {listSelectedCommerceProducts} from "@/lib/commerce/catalog-store";
export const dynamic="force-dynamic";
export default async function sitemap():Promise<MetadataRoute.Sitemap>{
 const base="https://ynotworld.app";
 const pages:MetadataRoute.Sitemap=[{url:base+"/ai-shopping",changeFrequency:"weekly",priority:.8}];
 try{
 const products=await listSelectedCommerceProducts(5000);
 return [...pages,...products.filter((p:any)=>p.ynot_id&&Number(p.ynot_price)>0&&/^[A-Z]{3}$/.test(String(p.currency||""))&&[p.image_url,...(Array.isArray(p.image_urls)?p.image_urls:[])].some(v=>typeof v==="string"&&v.startsWith("https://"))).map((p:any)=>({url:base+"/shopping/"+encodeURIComponent(String(p.ynot_id)),changeFrequency:"daily" as const,priority:.7}))];
 }catch{return pages}
}
