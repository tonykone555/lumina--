import "server-only";
import {unstable_cache} from "next/cache";
const PAGE_SIZE=60;
const CACHED_SOURCE="ynot-saved-catalogue";
type SavedRow={ynot_id:string;source_product_id?:string;original_title?:string;title:string;brand?:string;image_url:string;image_urls?:unknown;ynot_price:number|string;currency:string;best_source_url:string;last_seen_at?:string};
const https=(v:unknown):v is string=>typeof v==="string"&&v.startsWith("https://");
const words=(s:string)=>s.toLowerCase().replace(/(?:under|below|less than|up to|max|over|above|more than|at least|min)\s*(?:€|eur|£|gbp|\$|usd)?\s*\d+(?:[.,]\d+)?/gi," ").match(/[\p{L}\p{N}]+/gu)?.filter(w=>w.length>1&&!["please","find","show","me","the","for","with","and","some","want","need","looking","products","product"].includes(w)).slice(0,12)||[];
const singular=(w:string)=>w.endsWith("ies")?w.slice(0,-3)+"y":w.length>4&&w.endsWith("s")&&!w.endsWith("ss")?w.slice(0,-1):w;
const categories:Record<string,string[]>={home:["home","office"],fashion:["fashion"],beauty:["beauty"],tech:["tech"],fitness:["fitness"],kitchen:["kitchen"],outdoor:["outdoors"],pets:["pets"],travel:["travel"],sports:["fitness","outdoors"],jewelry:["fashion","gifts","general"],kids:["general","gifts"],auto:["general"],electric:["general","tech","outdoors"]};
export function savedDiscoveryParams(terms:string[],category:string,offset:number){
 const params=new URLSearchParams({select:"ynot_id,source_product_id,original_title,title,brand,image_url,image_urls,ynot_price,currency,best_source_url,last_seen_at",active:"eq.true",country:"eq.FR",currency:"eq.EUR",ynot_price:"gt.0",order:"routing_score.desc.nullslast,ynot_id.asc",offset:String(offset),limit:String(PAGE_SIZE+1)});
 if(categories[category])params.set("category","in.("+categories[category].join(",")+")");
 const groups=[...new Set(terms.map(s=>words(s).map(singular).join(" ")).filter(Boolean))].slice(0,6);
 if(groups.length){
  // Each full query is an alternative; every word must match a product field.
  const clauses=groups.map(group=>{const parts=group.split(" ").map(w=>"or(title.ilike.*"+w+"*,original_title.ilike.*"+w+"*,brand.ilike.*"+w+"*)");return parts.length===1?parts[0]:"and("+parts.join(",")+")"});
  params.set("or","("+clauses.join(",")+")");
 }else if(terms.some(t=>t.trim()))return null;
 return params;
}
export function mapSavedDiscovery(rows:SavedRow[],offset:number){
 const products=rows.slice(0,PAGE_SIZE).flatMap(row=>{
  // Reuse the upstream ID when available so later pages do not repeat it.
  // The merchant link is the final authority for availability.
  const id=row.source_product_id||row.ynot_id,title=String(row.original_title||row.title||"").trim(),price=Number(row.ynot_price);
  const images=[...new Set([row.image_url,...(Array.isArray(row.image_urls)?row.image_urls:[])].filter(https))];
  if(!id||!title||!Number.isFinite(price)||price<=0||row.currency!=="EUR"||!images.length||!https(row.best_source_url))return [];
  return [{id,title,brand:row.brand||"Independent store",price,currency:"EUR",image:images[0],images,url:row.best_source_url,source:CACHED_SOURCE,description:"Saved catalogue discovery. Visit the merchant to confirm the current price, availability and delivery before buying."}];
 });
 return {products,nextOffset:rows.length>PAGE_SIZE?offset+PAGE_SIZE:null};
}
const cachedRows=unstable_cache(async(terms:string[],category:string,offset:number)=>{
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL||process.env.SUPABASE_URL,key=process.env.SUPABASE_SECRET_KEY||process.env.SUPABASE_SERVICE_ROLE_KEY;
 if(!url||!key)throw Error("SAVED_CATALOGUE_NOT_CONFIGURED");
 const params=savedDiscoveryParams(terms,category,offset);if(!params)return mapSavedDiscovery([],offset);
 const r=await fetch(url.replace(/\/$/,"")+"/rest/v1/ynot_catalog_products?"+params.toString(),{headers:{apikey:key,Authorization:"Bearer "+key},cache:"no-store",signal:AbortSignal.timeout(3500)});
 if(!r.ok)throw Error("SAVED_CATALOGUE_UNAVAILABLE");
 const rows=await r.json();if(!Array.isArray(rows))throw Error("SAVED_CATALOGUE_RESPONSE");
 return mapSavedDiscovery(rows,offset);
},["ynot-saved-discovery-v1"],{revalidate:180});
export function searchSavedDiscovery(terms:string[],category:string,offset:number){return cachedRows(terms,category,Math.max(0,Math.min(100000,Math.floor(offset))));}
