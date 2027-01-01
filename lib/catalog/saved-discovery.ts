import "server-only";
import {unstable_cache} from "next/cache";
import {dynamicLuminaPrice} from "@/lib/commerce/engine";
const PAGE_SIZE=60;
const CACHED_SOURCE="ynot-saved-catalogue";
type SearchVariant={id?:string;label:string;available?:boolean};
type SavedRow={ynot_id:string;source_product_id?:string;original_title?:string;cleaned_title?:string;title:string;brand?:string;source_brand?:string;category?:string;country?:string;image_url:string;image_urls?:unknown;ynot_price:number|string;currency:string;best_source_url:string;last_seen_at?:string;intent_tags?:string[];enriched_description?:string};
const CURRENCIES:Record<string,string>={FR:"EUR",DE:"EUR",ES:"EUR",IT:"EUR",BE:"EUR",NL:"EUR",GB:"GBP",US:"USD",CA:"CAD",AU:"AUD"};
const size=(n:number)=>Math.max(1,Math.min(750,Number.isFinite(n)?Math.floor(n):PAGE_SIZE));
const https=(v:unknown):v is string=>typeof v==="string"&&v.startsWith("https://");
const words=(s:string)=>s.toLowerCase().replace(/(?:under|below|less than|up to|max|over|above|more than|at least|min)\s*(?:€|eur|£|gbp|\$|usd)?\s*\d+(?:[.,]\d+)?/gi," ").match(/[\p{L}\p{N}]+/gu)?.filter(w=>w.length>1&&!["please","find","show","me","the","for","with","and","some","want","need","looking","products","product"].includes(w)).slice(0,12)||[];
const singular=(w:string)=>w.endsWith("ies")?w.slice(0,-3)+"y":w.length>4&&w.endsWith("s")&&!w.endsWith("ss")?w.slice(0,-1):w;
const categories:Record<string,string[]>={home:["home","office"],fashion:["fashion"],beauty:["beauty"],tech:["tech"],fitness:["fitness"],kitchen:["kitchen"],outdoor:["outdoors"],pets:["pets"],travel:["travel"],sports:["fitness","outdoors"],jewelry:["fashion","gifts","general"],kids:["general","gifts"],auto:["general"],electric:["general","tech","outdoors"]};
export function savedDiscoveryParams(terms:string[],category:string,offset:number,country="FR",limit=PAGE_SIZE){
 const params=new URLSearchParams({select:"ynot_id,source_product_id,original_title,cleaned_title,title,brand,source_brand,category,country,image_url,image_urls,ynot_price,currency,best_source_url,last_seen_at,intent_tags,enriched_description",active:"eq.true",country:"eq."+country,currency:"eq."+(CURRENCIES[country]||"EUR"),ynot_price:"gt.0",order:"routing_score.desc.nullslast,ynot_id.asc",offset:String(offset),limit:String(size(limit)+1)});
 if(categories[category])params.set("category","in.("+categories[category].join(",")+")");
 else if(/^(?:office|outdoors|garden|sports|music|gaming|photography|cleaning|appliances|tools|automotive|baby|crafts|gifts|health|general)$/.test(category))params.set("category","eq."+category);
 const groups=[...new Set(terms.map(s=>words(s).map(singular).join(" ")).filter(Boolean))].slice(0,6);
 if(groups.length){
  // Each full query is an alternative; every word must match a product field.
  const clauses=groups.map(group=>{const parts=group.split(" ").map(w=>"or(title.ilike.*"+w+"*,original_title.ilike.*"+w+"*,brand.ilike.*"+w+"*)");return parts.length===1?parts[0]:"and("+parts.join(",")+")"});
  params.set("or","("+clauses.join(",")+")");
 }else if(terms.some(t=>t.trim()))return null;
 return params;
}
export function mapSavedDiscovery(rows:SavedRow[],offset:number,country="FR",limit=PAGE_SIZE,canonical=false){
 const products=rows.slice(0,size(limit)).flatMap(row=>{
  // Reuse the upstream ID when available so later pages do not repeat it.
  // The merchant link is the final authority for availability.
  const id=canonical?row.ynot_id:row.source_product_id||row.ynot_id,title=String(row.original_title||row.cleaned_title||row.title||"").trim(),price=Number(row.ynot_price);
  const images=[...new Set([row.image_url,...(Array.isArray(row.image_urls)?row.image_urls:[])].filter(https))];
  if(!id||!title||!Number.isFinite(price)||price<=0||row.currency!==(CURRENCIES[country]||"EUR")||!images.length||!https(row.best_source_url))return [];
  return [{id,ynotId:row.ynot_id,sourceProductId:row.source_product_id,title,brand:row.source_brand||row.brand||"Independent store",price,currency:row.currency,country:row.country||country,category:row.category||"general",image:images[0],images,url:row.best_source_url,source:canonical?"ynot-canonical-catalog":CACHED_SOURCE,tags:Array.isArray(row.intent_tags)?row.intent_tags:[],variants:[] as SearchVariant[],lastSeenAt:row.last_seen_at,description:row.enriched_description||"Saved catalogue discovery. Check the merchant for current price and availability."}];
 });
 return {products,nextOffset:rows.length>size(limit)?offset+size(limit):null};
}

// The production environment previously supplied a publishable key as its
// server key. Use a scoped, authenticated Edge reader for these two indexes,
// keeping RLS and the site's private membership gate intact.
async function catalogueRows(source:"primary"|"view",params:URLSearchParams,limit:number){
 const url=(process.env.NEXT_PUBLIC_SUPABASE_URL||process.env.SUPABASE_URL||"").replace(/\/$/,"");
 const bridge=process.env.YNOT_CATALOG_READ_TOKEN;
 if(!url)throw Error("YNOT_CATALOGUE_NOT_CONFIGURED");
 const timeout=limit>300?16000:limit>100?10000:7000;
 let response:Response;
 if(bridge){
  const publicKey=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY||"";
  response=await fetch(url+"/functions/v1/ynot-catalog-read-v1",{method:"POST",headers:{"Content-Type":"application/json","x-ynot-catalog-token":bridge,...(publicKey?{apikey:publicKey}:{})},body:JSON.stringify({source,query:params.toString()}),cache:"no-store",signal:AbortSignal.timeout(timeout)});
 }else{
  const key=process.env.SUPABASE_SECRET_KEY||process.env.SUPABASE_SERVICE_ROLE_KEY;
  if(!key||key.startsWith("sb_publishable_"))throw Error("YNOT_CATALOGUE_SERVER_CREDENTIAL_REQUIRED");
  response=await fetch(url+"/rest/v1/"+(source==="primary"?"ynot_catalog_products":"view_ynot_products")+"?"+params.toString(),{headers:{apikey:key,...(key.startsWith("sb_")?{}:{Authorization:"Bearer "+key})},cache:"no-store",signal:AbortSignal.timeout(timeout)});
 }
 if(!response.ok)throw Error("YNOT_CATALOGUE_READ_"+source+"_"+response.status);
 const rows=await response.json();if(!Array.isArray(rows))throw Error("YNOT_CATALOGUE_INVALID_RESPONSE");
 return rows;
}

const cachedRows=unstable_cache(async(terms:string[],category:string,offset:number,country:string,limit:number,canonical:boolean)=>{
 const params=savedDiscoveryParams(terms,category,offset,country,limit);if(!params)return mapSavedDiscovery([],offset,country,limit,canonical);
 const rows:SavedRow[]=await catalogueRows("primary",params,limit);
 return mapSavedDiscovery(rows,offset,country,limit,canonical);
},["ynot-saved-discovery-v4"],{revalidate:180});
export function searchSavedDiscovery(terms:string[],category:string,offset:number,limit=PAGE_SIZE){return cachedRows(terms,category,Math.max(0,Math.min(100000,Math.floor(offset))),"FR",size(limit),false);}

export async function searchYnotCatalogue(input:{query:string;terms?:string[];country?:string;category?:string;cursor?:string;limit?:number;bulk?:boolean}){
 const query=input.query.trim().slice(0,300),country=(input.country||"FR").toUpperCase(),category=input.category||"all",limit=Math.min(input.bulk?300:100,size(input.limit??PAGE_SIZE));
 if(!CURRENCIES[country])throw Error("UNSUPPORTED_CATALOGUE_COUNTRY");
 let offset=0;
 if(input.cursor){try{
  const c=JSON.parse(Buffer.from(input.cursor,"base64url").toString("utf8"));
  if(c.v!==1||c.query!==query||c.country!==country||c.category!==category||!Number.isSafeInteger(c.offset)||c.offset<0||c.offset>100000)throw Error("invalid");
  offset=c.offset;
 }catch{throw Error("INVALID_YNOT_CONTINUATION")}}
 const page=await cachedRows(input.terms?.length?input.terms:query?[query]:[],category,offset,country,limit,true);
 const next=page.nextOffset===null?"":Buffer.from(JSON.stringify({v:1,query,country,category,offset:page.nextOffset})).toString("base64url");
 return{query,country,category,source:"ynot-canonical-catalog",products:page.products,pagination:{has_next_page:!!next,cursor:next},availability:"catalogued; verify current merchant availability"};
}


// The existing YNOT View index contains a separate collection of real
// France-market catalogue discoveries. Prices in this index are source
// prices, so use the same YNOT retail engine used for live discovery.
type ViewRow={id:string;source_product_id?:string;title:string;brand?:string;price:number|string;currency:string;image_url:string;product_url:string;primary_section?:string;raw?:{country?:string;tags?:string[];description?:string;descriptionHtml?:string;variants?:unknown[];[key:string]:unknown};last_seen_at?:string};
const sectionCategory:Record<string,string>={"Home":"home","Tech":"tech","Phone Accessories":"tech","Fitness":"fitness","Watches":"jewelry","Accessories":"fashion","Jewelry":"jewelry","Beauty":"beauty","Bags":"fashion"};
const viewSections:Record<string,string[]>={home:["Home"],tech:["Tech","Phone Accessories"],fitness:["Fitness"],fashion:["Accessories","Bags","Watches","Jewelry"],jewelry:["Jewelry","Watches","Accessories"],beauty:["Beauty"],travel:["Bags","Accessories"],kitchen:["Home"],outdoor:["Home"],sports:["Fitness"]};
// Preserve actual merchant media in the secondary index, not just its thumbnail.
function indexedImageUrls(raw:unknown):string[]{
 const out:string[]=[];const visit=(v:unknown,depth:number)=>{
  if(depth>6||out.length>=24)return;
  if(https(v)){if(!/\.(?:mp4|webm|mov|m3u8)(?:[?#]|$)/i.test(v)&&!out.includes(v))out.push(v);return}
  if(Array.isArray(v)){for(const part of v.slice(0,30))visit(part,depth+1);return}
  if(!v||typeof v!=="object")return;
  const item=v as Record<string,unknown>;
  if(/video|model_3d|external_video/i.test(String(item.mediaContentType||item.type||item.mimeType||"")))return;
  for(const name of ["images","image_urls","imageUrls","image","image_url","featured_image","featuredImage","media","previewImage","src","url","originalSrc","edges","nodes","node"])if(name in item)visit(item[name],depth+1);
 };
 if(raw&&typeof raw==="object"){const r=raw as Record<string,unknown>;for(const name of ["images","image_urls","imageUrls","image","featured_image","featuredImage","media"])visit(r[name],0)}
 return out;
}
const viewRows=unstable_cache(async(terms:string[],category:string,offset:number,limit:number)=>{
 const params=new URLSearchParams({select:"id,source_product_id,title,brand,price,currency,image_url,product_url,primary_section,raw,last_seen_at",active:"eq.true",source:"eq.shopify-global-catalog",currency:"eq.EUR","raw->>country":"eq.FR",price:"gt.0",order:"offer_score.desc.nullslast,id.asc",offset:String(offset),limit:String(size(limit)+1)});
 if(viewSections[category])params.set("primary_section","in.("+viewSections[category].map(s=>'"'+s+'"').join(",")+")");
 const groups=[...new Set(terms.map(s=>words(s).map(singular).join(" ")).filter(Boolean))].slice(0,6);
 if(groups.length){const clauses=groups.map(group=>{const parts=group.split(" ").map(w=>"or(title.ilike.*"+w+"*,brand.ilike.*"+w+"*)");return parts.length===1?parts[0]:"and("+parts.join(",")+")"});params.set("or","("+clauses.join(",")+")")}
 else if(terms.some(t=>t.trim()))return {products:[],nextOffset:null};
 const rows:ViewRow[]=await catalogueRows("view",params,limit);
 const products:ReturnType<typeof mapSavedDiscovery>["products"]=rows.slice(0,size(limit)).flatMap(row=>{
  const id=row.source_product_id||row.id,title=String(row.title||"").trim(),cost=Number(row.price),cat=sectionCategory[row.primary_section||""]||"general";
  const images=[...new Set([row.image_url,...indexedImageUrls(row.raw)].filter(https))];
  if(!id||!title||!images.length||!https(row.product_url)||!Number.isFinite(cost)||cost<=0||row.currency!=="EUR"||row.raw?.country!=="FR")return [];
  const price=dynamicLuminaPrice({sourceId:"shopify-global-catalog",productId:id,title,category:cat==="beauty"?"skin":cat,price:cost,currency:"EUR",shipping:0,stockConfidence:.75,returnPolicyScore:.7,regionMatch:.75});
  if(!Number.isFinite(price)||price<=0)return [];
  return [{id,ynotId:row.id,sourceProductId:row.source_product_id,title,brand:row.brand||"Independent store",price,currency:"EUR",country:"FR",category:cat,image:images[0],images,url:row.product_url,source:"ynot-view-index",tags:Array.isArray(row.raw?.tags)?row.raw.tags:[],variants:Array.isArray(row.raw?.variants)?row.raw.variants.flatMap((v:any)=>v&&typeof (v.label||v.title)==="string"?[{id:typeof v.id==="string"?v.id:undefined,label:String(v.label||v.title),available:v.available!==false}]:[]):[],lastSeenAt:row.last_seen_at,description:typeof row.raw?.description==="string"?row.raw.description:typeof row.raw?.descriptionHtml==="string"?row.raw.descriptionHtml:"Indexed discovery. Check the merchant for current price and availability."}];
 });
 return{products,nextOffset:rows.length>size(limit)?offset+size(limit):null};
},["ynot-view-discovery-v4"],{revalidate:180});
export function searchViewDiscovery(terms:string[],category:string,offset:number,limit=300){return viewRows(terms,category,Math.max(0,Math.min(100000,Math.floor(offset))),size(limit))}

