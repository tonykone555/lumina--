import type {MetadataRoute} from "next";
import {listSeoProductsPage} from "@/lib/commerce/catalog-store";
export const dynamic="force-dynamic";
export default async function sitemap():Promise<MetadataRoute.Sitemap>{
 const base="https://ynotworld.app";
 const pages:MetadataRoute.Sitemap=[{url:base+"/ai-shopping",changeFrequency:"weekly",priority:.8},{url:base+"/shopping",changeFrequency:"daily",priority:.8}];
 let cursor:string|undefined;
 while(pages.length<50000){
  const products=await listSeoProductsPage(cursor);
  if(!products.length)break;
  for(const p of products){
   if(p.ynot_id&&Number.isFinite(Number(p.ynot_price))&&Number(p.ynot_price)>0&&/^[A-Z]{3}$/.test(String(p.currency||""))&&[p.image_url,...(Array.isArray(p.image_urls)?p.image_urls:[])].some(v=>typeof v==="string"&&v.startsWith("https://"))){
    pages.push({url:base+"/shopping/"+encodeURIComponent(String(p.ynot_id)),changeFrequency:"daily",priority:.7});
    if(pages.length===50000)break;
   }
  }
  const next=String(products[products.length-1].ynot_id);
  if(next===cursor)break;
  cursor=next;
 }
 return pages;
}
