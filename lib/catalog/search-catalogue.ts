import {NextRequest,NextResponse} from "next/server";
import {unstable_cache} from "next/cache";
import {checkoutMode} from "@/lib/commerce/checkout";
import {dynamicLuminaPrice} from "@/lib/commerce/engine";
import {searchChannel3} from "@/lib/catalog/channel3";
import {searchYnotCatalogue} from "@/lib/catalog/saved-discovery";

type P={id:string;title:string;brand:string;price:number|null;currency?:string;image:string;images?:string[];videos?:string[];url?:string;tags?:string[];source?:string;description?:string;variants?:unknown[];[k:string]:unknown};
type Intent={min?:number;max?:number;currency:string;explicitCurrency:boolean};
const CURRENCY:Record<string,string>={US:"USD",GB:"GBP",FR:"EUR",DE:"EUR",ES:"EUR",IT:"EUR",BE:"EUR",CA:"CAD",AU:"AUD"};
function structuredText(value:any,depth=0):string{
 if(value==null||depth>5)return"";
 if(typeof value==="string"||typeof value==="number")return String(value);
 if(Array.isArray(value))return value.map(v=>structuredText(v,depth+1)).filter(Boolean).join(" ");
 if(typeof value==="object"){
  for(const key of ["html","plain","text","value","description","body","content"]){
   const out=structuredText(value?.[key],depth+1);if(out)return out;
  }
  return Object.values(value).map(v=>structuredText(v,depth+1)).filter(Boolean).join(" ");
 }
 return"";
}
function clean(s:any){return structuredText(s).replace(/<script[\s\S]*?<\/script>/gi," ").replace(/<style[\s\S]*?<\/style>/gi," ").replace(/<[^>]+>/g," ").replace(/&nbsp;/gi," ").replace(/&amp;/gi,"&").replace(/&quot;/gi,'"').replace(/&#39;/gi,"'").replace(/\s+/g," ").trim()}
function catalogueDescription(value:any){
 const raw=structuredText(value).replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi," ").replace(/<\/(?:p|li|div|tr|dd|ul|ol)>|<br\s*\/?>/gi,"\n").slice(0,30000);
 return raw.split(/\n+/).map(clean).filter(Boolean).join("\n");
}
function catalogueColourTags(product:any):string[]{
 const tags=Array.isArray(product?.tags)?product.tags.filter((t:any)=>typeof t==="string").map(clean):[];
 for(const value of [product?.color,product?.colour,product?.colorway,product?.colourway]){
  if(typeof value==="string"&&value.trim())tags.push("colour: "+clean(value));
 }
 return [...new Set<string>(tags)].slice(0,80);
}
function catalogueVariantLabel(v:any){
 const label=clean(v?.title||v?.name||v?.label||"");
 const attributes:string[]=[];
 for(const key of ["color","colour","colorway","colourway"])if(typeof v?.[key]==="string"&&v[key].trim())attributes.push(clean(v[key]));
 for(const group of [v?.selected_options,v?.selectedOptions,v?.options,v?.option_values,v?.optionValues]){
  if(Array.isArray(group))for(const opt of group){
   if(typeof opt==="string"){if(opt.trim())attributes.push(clean(opt));continue}
   const name=clean(opt?.name||opt?.option_name||opt?.option?.name||opt?.type||"");
   const value=clean(opt?.value?.name||opt?.value||opt?.option_value||opt?.name||"");
   if(value&&(/colou?r|couleur|coloris|farbe|colore|kleur|size|taille|finish|material/i.test(name)||!name))attributes.push(value);
  }else if(group&&typeof group==="object")for(const [key,value] of Object.entries(group)){if(/colou?r|couleur|coloris|farbe|colore|kleur|size|taille|finish|material/i.test(key)&&typeof value==="string")attributes.push(clean(value))}
 }
 const values=[...new Set(attributes.filter(a=>a&&!label.toLowerCase().includes(a.toLowerCase())))];
 return [label,...values].filter(Boolean).join(" / ")||"Option";
}
function mediaValues(value:any,depth=0):any[]{
 if(value==null||depth>5)return[];
 if(Array.isArray(value))return value.flatMap(v=>mediaValues(v,depth+1));
 if(typeof value==="string")return[value];
 if(typeof value!=="object")return[];
 const direct=(value.url||value.src||value.image?.url||value.previewImage?.url||value.preview_image?.url||value.originalSource?.url||value.sources?.[0]?.url)?[value]:[];
 return[
  ...direct,
  ...mediaValues(value.nodes,depth+1),
  ...mediaValues(value.edges?.map?.((e:any)=>e?.node),depth+1),
  ...mediaValues(value.items,depth+1),
  ...mediaValues(value.media,depth+1),
  ...mediaValues(value.images,depth+1)
 ];
}
function stripPrice(s:string){return s.replace(/(?:under|below|less than|up to|max|over|above|more than|at least|min)\s*(?:€|eur|£|gbp|\$|usd)?\s*\d+(?:[.,]\d+)?/ig," ").replace(/\s+/g," ").trim()||s}
function intent(q:string,country:string):Intent{const l=q.toLowerCase(),upper=l.match(/(?:under|below|less than|up to|max)\s*(?:€|eur|£|gbp|\$|usd)?\s*(\d+(?:[.,]\d+)?)/),lower=l.match(/(?:over|above|more than|at least|min)\s*(?:€|eur|£|gbp|\$|usd)?\s*(\d+(?:[.,]\d+)?)/),currency=/£|gbp/.test(l)?"GBP":/\$|usd/.test(l)?"USD":/€|eur/.test(l)?"EUR":CURRENCY[country]||"EUR";return{min:lower?Number(lower[1].replace(",",".")):undefined,max:upper?Number(upper[1].replace(",",".")):undefined,currency,explicitCurrency:/€|eur|£|gbp|\$|usd/.test(l)}}
function mediaUrl(m:any){if(typeof m==="string")return m;return m?.url||m?.src||m?.image?.url||m?.previewImage?.url||m?.preview_image?.url||m?.originalSource?.url||m?.sources?.[0]?.url||""}
function mediaKind(m:any){return String(m?.media_type||m?.type||m?.content_type||m?.mime_type||m?.kind||"").toLowerCase()}
const uniq=(xs:any[])=>[...new Set<string>(xs.flat(Infinity).map(mediaUrl).filter((x):x is string=>typeof x==="string"&&/^https?:\/\//i.test(x)))];
function videoMedia(values:any[]){return uniq(values.filter((m:any)=>/video|external_video/.test(mediaKind(m))||/\.(mp4|webm|mov|m4v)(?:\?|$)/i.test(mediaUrl(m))))}
function imageMedia(values:any[]){return uniq(values.filter((m:any)=>!/video|external_video/.test(mediaKind(m))&&!/\.(mp4|webm|mov|m4v)(?:\?|$)/i.test(mediaUrl(m))))}
function category(p:P){const s=`${p.title} ${(p.tags||[]).join(" ")}`.toLowerCase();if(/dress|shirt|shoe|bag|jewel|apparel|clothing|hoodie|jeans/.test(s))return"fashion";if(/fitness|gym|training|running|sport|protein|creatine/.test(s))return"fitness";if(/skin|beauty|serum|cream|spf/.test(s))return"skin";if(/hair|scalp|shampoo/.test(s))return"hair";if(/home|decor|furniture|sofa|chair|table|lamp|rug|bed/.test(s))return"home";if(/tech|phone|audio|headphone|charger|gaming|smart|laptop|monitor|camera/.test(s))return"tech";return"default"}
function retail(p:P){const cost=Number(p.price);if(!Number.isFinite(cost)||cost<=0)return p;const cat=category(p);const price=dynamicLuminaPrice({sourceId:p.source||"discovery",productId:p.id,title:p.title,category:cat,price:cost,currency:p.currency||"EUR",shipping:0,stockConfidence:.75,returnPolicyScore:.7,regionMatch:.75});const variants=Array.isArray(p.variants)?p.variants.map((v:any)=>{const variantCost=Number(v?.price);if(!Number.isFinite(variantCost)||variantCost<=0)return v;const variantPrice=dynamicLuminaPrice({sourceId:p.source||"discovery",productId:String(v?.id||p.id),title:`${p.title} ${clean(v?.label||v?.title||"")}`,category:cat,price:variantCost,currency:v?.currency||p.currency||"EUR",shipping:0,stockConfidence:.75,returnPolicyScore:.7,regionMatch:.75});return{...v,supplierPrice:variantCost,retailPrice:variantPrice,price:variantPrice,pricingMode:"ynot-retail"}}):p.variants;return{...p,variants,supplierPrice:cost,retailPrice:price,price,pricingMode:"ynot-retail",checkout:checkoutMode(p)}}
function safe(list:P[],i:Intent){return list.filter(p=>p.id&&p.title&&p.image&&p.url&&p.url!=="#"&&p.price!=null).map(retail).filter(p=>(i.min==null||Number(p.price)>=i.min)&&(i.max==null||Number(p.price)<=i.max)&&(!i.explicitCurrency||!p.currency||p.currency===i.currency))}
function words(q:string){const stop=new Set(["find","show","the","and","for","with","some","something","product","products","please","want","need"]);return stripPrice(q).toLowerCase().split(/[^a-z0-9]+/).filter(w=>w.length>2&&!stop.has(w))}
function key(p:P){return clean(p.title).toLowerCase().replace(/[^a-z0-9]+/g," ").trim()+"|"+clean(p.brand).toLowerCase()}
function relevance(p:P,q:string){const ws=words(q),text=`${p.title} ${p.brand} ${p.description||""} ${(p.tags||[]).join(" ")}`.toLowerCase();let n=0;for(const w of ws)if(text.includes(w))n+=10;const title=clean(p.title).toLowerCase();if(ws.length&&ws.every(w=>title.includes(w)))n+=30;return n}
function mix(shopify:P[],channel3:P[],q:string,limit=180){const seen=new Set<string>(),all=[...shopify,...channel3].filter(p=>{const k=key(p);if(!k||seen.has(k))return false;seen.add(k);return true});return all.sort((a,b)=>relevance(b,q)-relevance(a,q)).slice(0,limit)}
// Global Catalog Agent Identity credentials, not a merchant's Admin API token.
let globalCatalogToken:{value:string;expiresAt:number}|null=null;
let globalCatalogTokenRequest:Promise<string>|null=null;
async function catalogueBearer():Promise<string|null>{
 const clientId=process.env.SHOPIFY_CATALOG_CLIENT_ID;
 const clientSecret=process.env.SHOPIFY_CATALOG_CLIENT_SECRET;
 if(!clientId&&!clientSecret)return null;
 if(!clientId||!clientSecret)throw Error("SHOPIFY_CATALOG_AUTH_INCOMPLETE");
 if(globalCatalogToken&&globalCatalogToken.expiresAt>Date.now()+60000)return globalCatalogToken.value;
 if(!globalCatalogTokenRequest){
  globalCatalogTokenRequest=(async()=>{
   const response=await fetch("https://api.shopify.com/auth/access_token",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({client_id:clientId,client_secret:clientSecret,grant_type:"client_credentials"}),cache:"no-store",signal:AbortSignal.timeout(8000)});
   if(!response.ok){console.warn("YNOT Global Catalog authentication failed",{status:response.status});throw Error("SHOPIFY_CATALOG_AUTH_FAILED")}
   const data=await response.json();const value=typeof data.access_token==="string"?data.access_token:"";
   if(!value)throw Error("SHOPIFY_CATALOG_AUTH_FAILED");
   let expiresAt=Date.now()+45*60000;
   try{const claims=JSON.parse(Buffer.from(value.split(".")[1],"base64url").toString("utf8"));if(Number.isFinite(claims.exp))expiresAt=claims.exp*1000}catch{}
   if(expiresAt<=Date.now()+1000)throw Error("SHOPIFY_CATALOG_TOKEN_EXPIRED");
   globalCatalogToken={value,expiresAt};return value;
  })().finally(()=>{globalCatalogTokenRequest=null});
 }
 return globalCatalogTokenRequest;
}
// Respect the upstream rate limit; never discard a continuation because of a 429.
let shopifyBlockedUntil=0;
export class CatalogueRateLimitError extends Error {
 readonly retryAfterMs:number;
 constructor(retryAfterMs:number){super("SHOPIFY_RATE_LIMITED");this.retryAfterMs=Math.max(1000,retryAfterMs)}
}
function rateDelay(value:string|null):number{
 if(value!==null&&value.trim()!==""){const seconds=Number(value);if(Number.isFinite(seconds)&&seconds>=0)return Math.max(1000,Math.ceil(seconds*1000));const date=Date.parse(value);if(Number.isFinite(date))return Math.max(1000,date-Date.now())}
 return 60000;
}
async function shopify(q:string,country:string,cursor?:string,signal?:AbortSignal,priceTier?:"low"|"medium"|"high"){const payload={jsonrpc:"2.0",method:"tools/call",id:1,params:{name:"search_catalog",arguments:{meta:{"ucp-agent":{profile:process.env.SHOPIFY_CATALOG_PROFILE_URL||"https://shopify.dev/ucp/agent-profiles/2026-08-25/valid-with-capabilities.json"}},catalog:{query:stripPrice(q),filters:{available:true,ships_to:{country},...(priceTier?{price_tier:[priceTier]}:{})},context:{address_country:country,currency:CURRENCY[country]||"EUR",intent:q},pagination:{limit:50,...(cursor?{cursor}:{})}}}}};let r:Response|null=null,raw:any=null,c:any=null;
 for(let attempt=0;attempt<2;attempt++){
  if(signal?.aborted)throw new Error("CATALOG_REQUEST_ABORTED");
  if(shopifyBlockedUntil>Date.now())throw new CatalogueRateLimitError(shopifyBlockedUntil-Date.now());
  try{
   const token=await catalogueBearer();
   r=await fetch("https://catalog.shopify.com/api/ucp/mcp",{method:"POST",headers:{"Content-Type":"application/json",...(token?{Authorization:"Bearer "+token}:{})},body:JSON.stringify(payload),cache:"no-store",signal:signal?AbortSignal.any([signal,AbortSignal.timeout(12000)]):AbortSignal.timeout(12000)});
   if(r.status===429){const delay=rateDelay(r.headers.get("retry-after"));shopifyBlockedUntil=Math.max(shopifyBlockedUntil,Date.now()+delay);throw new CatalogueRateLimitError(delay)}
   if(r.status===401&&token&&globalCatalogToken?.value===token)globalCatalogToken=null;
   raw=await r.json().catch(()=>null);c=raw?.result?.structuredContent;
   const rpcError=raw?.error|| (raw?.result?.isError?raw.result:null);
   if(rpcError&&(Number(rpcError.code)===429||/rate.limit|too many requests|throttl/i.test(JSON.stringify(rpcError).slice(0,2000)))){const delay=rateDelay(r.headers.get("retry-after"));shopifyBlockedUntil=Math.max(shopifyBlockedUntil,Date.now()+delay);throw new CatalogueRateLimitError(delay)}
   if(r.ok&&Array.isArray(c?.products)){
    const restrictions=Array.isArray(c.messages)?c.messages.map((m:any)=>m?.code).filter((code:unknown)=>code==="pagination_limit_clamped"||code==="pagination_depth_capped"):[];
    if(restrictions.length)console.info("YNOT Global Catalog provider limits",{authenticated:!!token,requested:payload.params.arguments.catalog.pagination.limit,received:c.products.length,hasNext:!!c.pagination?.has_next_page,codes:restrictions});
    break;
   }
  }catch(error){if(error instanceof CatalogueRateLimitError)throw error}
  if(attempt===0)await new Promise(resolve=>setTimeout(resolve,600));
 }
 if(!r?.ok||!Array.isArray(c?.products)){console.warn("YNOT catalogue provider failure",{status:r?.status??0,code:raw?.error?.code??null});throw new Error("SHOPIFY_UNAVAILABLE")};const products:P[]=c.products.map((x:any)=>{const pr=x?.price_range?.min||x?.variants?.[0]?.price,rawMedia=mediaValues([x?.media,x?.images,x?.image_urls,x?.image,x?.featured_image,x?.featuredImage]),images=imageMedia(rawMedia),videos=videoMedia(rawMedia),variants=(x?.variants||[]).map((v:any)=>{const vm=mediaValues([v?.media,v?.images,v?.image_urls,v?.image_url,v?.image,v?.featured_image,v?.featuredImage]),vi=imageMedia(vm),vv=videoMedia(vm);return{id:String(v.id||""),label:catalogueVariantLabel(v),price:v?.price?Number(v.price.amount)/100:null,currency:v?.price?.currency||pr?.currency,url:v.url||x.url||v.checkout_url||v?.seller?.url,available:v.available!==false&&v?.availability?.available!==false,image:vi[0]||images[0]||"",images:vi,videos:vv}});const allImages=uniq([images,variants.map((v:any)=>v.images||[]),variants.map((v:any)=>v.image||"")]);const rating=Number(x?.rating??x?.average_rating??x?.review_rating??x?.aggregateRating?.ratingValue)||null,reviewCount=Number(x?.review_count??x?.reviews_count??x?.rating_count??x?.aggregateRating?.reviewCount??x?.aggregateRating?.ratingCount)||0;return{id:String(x.id||""),title:clean(x.title),brand:clean(x?.seller?.name||x?.variants?.[0]?.seller?.name||"Shopify merchant"),price:pr?Number(pr.amount)/100:null,currency:pr?.currency||"USD",image:allImages[0]||images[0]||"",images:allImages,videos:uniq([videos,variants.map((v:any)=>v.videos)]).slice(0,8),url:x.url||x?.variants?.find((v:any)=>v.url||v.checkout_url)?.url||x?.variants?.find((v:any)=>v.checkout_url)?.checkout_url||x?.variants?.[0]?.seller?.url||"#",description:catalogueDescription(x.description)||catalogueDescription(x.descriptionHtml),variants,tags:catalogueColourTags(x),source:"shopify-global-catalog",rating,reviewCount,shipFromCountry:clean(x?.ship_from_country||x?.shipping_origin_country||x?.origin_country||x?.seller?.country||x?.merchant?.country),shipFromPostalCode:clean(x?.ship_from_postal_code||x?.shipping_origin_postal_code||x?.seller?.postal_code||x?.seller?.postalCode||x?.merchant?.postal_code||x?.merchant?.postalCode||x?.seller?.address?.postal_code||x?.seller?.address?.postalCode||x?.merchant?.address?.postal_code||x?.merchant?.address?.postalCode),shipFromCity:clean(x?.ship_from_city||x?.shipping_origin_city||x?.seller?.city||x?.merchant?.city||x?.seller?.address?.city||x?.merchant?.address?.city),shipFromState:clean(x?.ship_from_state||x?.shipping_origin_state||x?.seller?.state||x?.seller?.province||x?.merchant?.state||x?.merchant?.province||x?.seller?.address?.state||x?.seller?.address?.province||x?.merchant?.address?.state||x?.merchant?.address?.province),shippingCost:Number(x?.shipping_cost?.amount??x?.shipping?.cost?.amount??x?.shipping_price?.amount??NaN),deliveryDaysMin:Number(x?.delivery_estimate?.min_days??x?.shipping?.min_delivery_days??x?.delivery?.min_days??NaN),deliveryDaysMax:Number(x?.delivery_estimate?.max_days??x?.shipping?.max_delivery_days??x?.delivery?.max_days??NaN)}});const next=typeof c.pagination?.cursor==="string"?c.pagination.cursor:"";return{products,pagination:{...c.pagination,has_next_page:c.pagination?.has_next_page===true&&!!next&&next!==cursor,cursor:c.pagination?.has_next_page===true&&next!==cursor?next:""}}}
// Cache only successful public catalogue first pages. Never cache provider errors
// or stale continuation pages. Price and shopper constraints are applied afterwards.
type CatalogTier="low"|"medium"|"high";
const cachedFirstShopifyPage=unstable_cache(
 async (q:string,country:string,tier:CatalogTier|undefined,profile:string,identified:boolean)=>{
  return shopify(q,country,undefined,undefined,tier);
 },
 ["ynot-shopify-first-page-v3"],
 {revalidate:600}
);
function exactShopify(q:string,country:string,cursor?:string,signal?:AbortSignal,tier?:CatalogTier){
 if(signal?.aborted)throw Error("CATALOG_REQUEST_ABORTED");
 if(cursor)return shopify(q,country,cursor,signal,tier);
 return cachedFirstShopifyPage(q,country,tier,process.env.SHOPIFY_CATALOG_PROFILE_URL||"default",!!(process.env.SHOPIFY_CATALOG_CLIENT_ID&&process.env.SHOPIFY_CATALOG_CLIENT_SECRET));
}
// Expand real product nouns while preserving explicit colour, material and model modifiers.
const productAliases:string[][]=[
 ["sofa","couch","settee","loveseat","canape","canapé"],
 ["armchair","accent chair","fauteuil","sillon","sillón"],
 ["pendant light","hanging lamp","pendant lamp","suspension luminaire","lampara colgante","lámpara colgante"],
 ["floor lamp","standing lamp","lampadaire","lampara de pie","lámpara de pie"],
 ["table lamp","desk lamp","lampe de table","lampara de mesa","lámpara de mesa"],
 ["coffee table","cocktail table","table basse","mesa de centro"],
 ["sideboard","buffet cabinet","credenza","buffet meuble","aparador"],
 ["wardrobe","closet","armoire","armario"],
 ["mirror","wall mirror","miroir","espejo"],
 ["bookshelf","bookcase","bibliotheque","bibliothèque","estanteria","estantería"],
 ["sneaker","trainer","basket","zapatilla"],
 ["handbag","purse","sac a main","sac à main","bolso"],
 ["dress","robe","vestido"],["jacket","veste","chaqueta"],
 ["trousers","pants","pantalon","pantalones"],["hoodie","hooded sweatshirt","sweat a capuche","sweat à capuche","sudadera"],
 ["headphone","headset","casque audio","auricular"],["earbud","in ear headphone","ecouteur","écouteur"],
 ["phone","smartphone","mobile phone","telephone","téléphone","movil","móvil"],
 ["perfume","fragrance","parfum"],["moisturizer","moisturiser","hydrating cream","creme hydratante","crème hydratante"],
 ["necklace","collier","collar"],["earring","boucle d oreille","pendiente"],
 ["dumbbell","hand weight","haltere","haltère","mancuerna"],
 ["pergola","gazebo"],["suitcase","luggage","valise","maleta"],
 ["backpack","rucksack","sac a dos","sac à dos","mochila"],
 ["air fryer","airfryer","friteuse sans huile","freidora de aire"],
 ["coffee machine","coffee maker","machine a cafe","machine à café","cafetera"],
 ["electric bike","ebike","e-bike","electric bicycle","velo electrique","vélo électrique","bicicleta electrica"]
];
const searchNorm=(s:string)=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g," ").trim();
const searchTypos:Record<string,string>={soffa:"sofa",couchs:"couches",miror:"mirror",mirrorss:"mirrors",chiar:"chair",furnitures:"furniture",lightening:"lighting",headfone:"headphone",headfones:"headphones",sneekers:"sneakers",pendantlight:"pendant light",coffeetable:"coffee table",lampshade:"lamp shade"};
export function queryVariants(q:string,limit=6){
 const base=stripPrice(q).trim();const normalized=searchNorm(base);
 const corrected=normalized.split(" ").map(w=>searchTypos[w]||w).join(" ");
 const core=corrected.replace(/^(?:(?:please|find|show|me|a|an|some|i|want|need|looking|for|cherche|trouve|moi|un|une|busco)\s+)+/,"").trim()||corrected;
 const variants=[base,core];
 if(/\bmacbook\b/i.test(core)){const specific=/\b(?:air|pro|m[1-9]|\d{4})\b/i.test(core);if(!/\bapple\b/i.test(core))variants.push(core.replace(/\bmacbook\b/i,"apple macbook"));if(!specific){for(const model of ["macbook air","macbook pro","refurbished macbook"])variants.push(core.replace(/\bmacbook\b/i,model));}}
 for(const group of productAliases){
  const found=group.map(searchNorm).sort((a,b)=>b.length-a.length).find(word=>new RegExp("\\b"+word+"(?:s|es)?\\b").test(core));
  if(!found)continue;
  const pattern=new RegExp("\\b"+found+"(?:s|es)?\\b");
  for(const name of group){const alias=searchNorm(name);if(alias!==found)variants.push(core.replace(pattern,alias))}
  break;
 }
 // Only grammatical changes; never append "parts" or "replacement" unless requested.
 if(limit>6){
  const families:[RegExp,string[]][]=[
   [/\b(?:laptops?|notebooks?|portable computers?)\b/i,["laptop","notebook computer","portable computer","ordinateur portable"]],
   [/\b(?:sofas?|couch(?:es)?|settees?)\b/i,["sofa","couch","settee","canapé"]],
   [/\b(?:headphones?|headsets?)\b/i,["headphones","headset","casque audio"]],
   [/\b(?:desks?|writing tables?)\b/i,["desk","writing desk","bureau"]],
   [/\b(?:smartphones?|mobile phones?)\b/i,["smartphone","mobile phone","téléphone portable"]],
   [/\b(?:pendant lights?|hanging lamps?)\b/i,["pendant light","hanging lamp","suspension luminaire"]],
   [/\b(?:sneakers?|trainers?)\b/i,["sneakers","trainers","chaussures de sport"]],
   [/\b(?:watches?|wristwatches?)\b/i,["watch","wristwatch","montre"]],
   [/\b(?:televisions?|tv)\b/i,["television","TV","téléviseur"]]
  ];
  for(const [pattern,alternatives] of families){if(pattern.test(core)){for(const alt of alternatives)variants.push(core.replace(pattern,alt));break}}
  if(/\bmacbook\b/i.test(core)&&!/\b(?:air|pro|m[1-9]|\d{4})\b/i.test(core)){
   for(const model of ["macbook air","macbook pro","macbook refurbished","macbook reconditionné","macbook m1","macbook m2","macbook m3","macbook m4"])variants.push(core.replace(/\bmacbook\b/i,model));
  }
 }
 const last=core.split(" ").at(-1)||"";
 if(/^[a-z]{4,}s$/.test(last)&&!/(?:ss|us|is)$/.test(last))variants.push(core.replace(/s$/,""));
 return [...new Set(variants.map(x=>x.replace(/\s+/g," ").trim()).filter(Boolean))].slice(0,Math.max(1,Math.min(16,limit)));
}
// Each continuation belongs to exactly one Global Catalog query. Never send
// another query's opaque cursor to Shopify or silently drop its next pages.
async function shopifyExpanded(q:string,country:string,cursor?:string,signal?:AbortSignal){
 const variants=[...new Set([q,...queryVariants(q)])];
 let index=0,providerCursor:string|undefined=cursor;
 if(cursor?.startsWith("yn2.")){
  try{
   const state=JSON.parse(Buffer.from(cursor.slice(4),"base64url").toString("utf8"));
   if(state.q!==q||state.country!==country||!Number.isInteger(state.index)||state.index<0||state.index>=variants.length||state.variant!==variants[state.index]||typeof state.cursor!=="string")throw Error("invalid");
   index=state.index;providerCursor=state.cursor||undefined;
  }catch{throw new Error("INVALID_CATALOG_CONTINUATION")}
 }
 const result=await exactShopify(variants[index],country,providerCursor,signal);
 const products=mix(result.products,[],q,240);
 const next=result.pagination?.has_next_page===true&&result.pagination.cursor&&result.pagination.cursor!==providerCursor?result.pagination.cursor:"";
 const nextIndex=next?index:index+1;
 const hasNext=nextIndex<variants.length;
 const continuation=hasNext?"yn2."+Buffer.from(JSON.stringify({q,country,index:nextIndex,variant:variants[nextIndex],cursor:next})).toString("base64url"):"";
 return{products,pagination:{has_next_page:hasNext,cursor:continuation}};
}

async function channel3(q:string,country:string,signal?:AbortSignal){const queries=[stripPrice(q),words(q).slice(0,5).join(" ")].filter((v,i,a)=>v&&a.indexOf(v)===i);const settled=await Promise.allSettled(queries.map(query=>searchChannel3(query,{limit:100,country,signal})));if(settled.length&&settled.every(r=>r.status==="rejected"))throw Error("CHANNEL3_UNAVAILABLE");const seen=new Set<string>();return settled.flatMap(r=>r.status==="fulfilled"?r.value:[]).filter(x=>{if(seen.has(x.id))return false;seen.add(x.id);return true}).map(x=>({...x,source:"channel3",verified:true,verifiedMerchant:true,tags:[...(x.tags||[]),"Verified"]})) as P[]}
export async function searchCatalogue(req:NextRequest){const s=req.nextUrl.searchParams,base=(s.get("q")??(!s.get("source")||s.get("source")==="ynot"?"":"black dress for a wedding under 150")).slice(0,300),direction=(s.get("direction")||"").slice(0,120),q=direction?`${base}, ${direction}`:base,country=(s.get("country")||"FR").toUpperCase().slice(0,2),source=s.get("source")||"ynot",cursor=s.get("cursor")||undefined,i=intent(q,country),rawTier=s.get("priceTier"),tier=rawTier==="low"||rawTier==="medium"||rawTier==="high"?rawTier:undefined;
 if(source==="ynot"){
  // Public YNOT catalogue surface. Serve our indexed records without requiring
  // a remote Shopify call. Optional discovery expansion follows the catalogue.
  const expand=(s.get("expand")==="1"||!s.has("source"))&&!!q.trim(),category=s.get("category")||"all",bulk=s.get("room")==="1",limit=Math.max(1,Math.min(bulk?300:100,Number(s.get("limit"))||60));
  try{
   if(!cursor?.startsWith("ynlive.")){
    const page=await searchYnotCatalogue({query:q,country,category,limit,cursor,bulk,terms:q?[q,...queryVariants(q,6)]:[]});
    const products=page.products.filter(p=>(i.min==null||p.price>=i.min)&&(i.max==null||p.price<=i.max)&&(!i.explicitCurrency||p.currency===i.currency));
    if(page.pagination.has_next_page||products.length||!expand){
     const continuation=page.pagination.cursor|| (expand?"ynlive.":"");
     return NextResponse.json({...page,products,rawCount:page.products.length,pagination:{has_next_page:!!continuation,cursor:continuation}},{headers:{"Cache-Control":"no-store"}});
    }
   }else if(!expand)throw Error("INVALID_YNOT_CONTINUATION");
   const live=await shopifyExpanded(q,country,cursor?.startsWith("ynlive.")?cursor.slice(7)||undefined:undefined,req.signal);
   const next=live.pagination.cursor?"ynlive."+live.pagination.cursor:"";
   return NextResponse.json({query:q,country,category,source:"shopify-global-catalog",products:safe(live.products,i),rawCount:live.products.length,pagination:{has_next_page:!!next,cursor:next}},{headers:{"Cache-Control":"no-store"}});
  }catch(error){
   if(error instanceof CatalogueRateLimitError)return NextResponse.json({source:"ynot-canonical-catalog",products:[],error:"Discovery temporarily rate limited",retryAfterMs:error.retryAfterMs},{status:429,headers:{"Retry-After":String(Math.ceil(error.retryAfterMs/1000)),"Cache-Control":"no-store"}});
   const invalid=error instanceof Error&&/INVALID_.*CONTINUATION|UNSUPPORTED_CATALOGUE_COUNTRY/.test(error.message);
   return NextResponse.json({source:"ynot-canonical-catalog",products:[],error:invalid?"Invalid catalogue continuation or country":"YNOT catalogue temporarily unavailable"},{status:invalid?400:503,headers:{"Cache-Control":"no-store"}});
  }
 }

 if(source==="shopify"){try{const x=s.get("studio_exact")==="1"?await exactShopify(q,country,cursor,req.signal,tier):await shopifyExpanded(q,country,cursor,req.signal);return NextResponse.json({source:"shopify-global-catalog",sources:["shopify-global-catalog"],market:"lumina",luminaSource:"shopify",query:q,products:safe(x.products,i),pagination:x.pagination,rawCount:x.products.length})}catch(error){if(error instanceof Error&&error.message==="INVALID_CATALOG_CONTINUATION")return NextResponse.json({products:[],error:"Invalid catalogue continuation"},{status:400});if(error instanceof CatalogueRateLimitError)return NextResponse.json({source:"shopify-global-catalog",products:[],error:"Shopify is temporarily rate limited",retryAfterMs:error.retryAfterMs},{status:429,headers:{"Retry-After":String(Math.ceil(error.retryAfterMs/1000)),"Cache-Control":"no-store"}});return NextResponse.json({source:"shopify-global-catalog",sources:[],products:[],error:"Shopify products are temporarily unavailable in YNOT."},{status:503,headers:{"Cache-Control":"no-store"}})}}
 if(source==="channel3"){try{const c=safe(await channel3(q,country,req.signal),i);return NextResponse.json({source:"channel3",sources:c.length?["channel3"]:[],market:"lumina",luminaSource:"channel3",query:q,products:c,pagination:{has_next_page:false,channel3_count:c.length},rawCount:c.length})}catch{return NextResponse.json({source:"channel3",sources:[],products:[],pagination:{has_next_page:false},error:"Channel3 products are temporarily unavailable in YNOT."})}}
 const [sr,cr]=await Promise.allSettled([shopifyExpanded(q,country,cursor,req.signal),process.env.CHANNEL3_API_KEY?channel3(q,country,req.signal):Promise.resolve([])]);
 if(sr.status==="rejected"){const error=sr.reason;if(error instanceof CatalogueRateLimitError)return NextResponse.json({source:"shopify-global-catalog",products:[],error:"Shopify is temporarily rate limited",retryAfterMs:error.retryAfterMs},{status:429,headers:{"Retry-After":String(Math.ceil(error.retryAfterMs/1000)),"Cache-Control":"no-store"}});return NextResponse.json({products:[],error:"Global Catalog temporarily unavailable"},{status:error instanceof Error&&error.message==="INVALID_CATALOG_CONTINUATION"?400:503,headers:{"Cache-Control":"no-store"}})}
 const sp=safe(sr.value.products,i),cp=safe(cr.status==="fulfilled"?cr.value:[],i),products=mix(sp,cp,q);return NextResponse.json({source:"ynot-multi-source",sources:[...(sp.length?["shopify-global-catalog"]:[]),...(cp.length?["channel3"]:[])],market:"lumina",luminaSource:"all",query:q,products,pagination:{...sr.value.pagination,channel3_count:cp.length}},{headers:{"Cache-Control":"no-store"}})}


export {intent as catalogueIntent};
