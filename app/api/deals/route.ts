import {NextRequest,NextResponse} from "next/server";

export const runtime="nodejs";
export const dynamic="force-dynamic";

// Deals uses the same Studio interaction model, but searches the full retail
// world: clothing, beauty, home, tech, fitness and outdoor products.
// The Global Catalog exposes sale pricing when the search intent includes a
// sale/clearance term.
const CATEGORY_SEARCHES:Record<string,string[]>={
 fashion:["women dresses sale","women sneakers sale","women jackets sale","women jeans sale","men sneakers sale","men jackets sale","activewear clothing sale","handbags sale","women skirts sale","designer clothing clearance","men shirts sale","winter coats sale"],
 beauty:["skincare serum sale","makeup cosmetics sale","hair styling tools sale","perfume fragrance sale","beauty gift sets sale","face moisturizer sale","shampoo conditioner sale","lipstick makeup sale"],
 home:["sofa furniture sale","dining chairs sale","pendant lights sale","table lamps sale","home decor sale","area rugs sale","coffee tables sale","outdoor furniture sale","mirrors home decor sale","bedroom furniture clearance"],
 tech:["headphones sale","wireless earbuds sale","smart watches sale","laptops sale","phone accessories sale","gaming accessories sale","speakers sale","tablets sale"],
 fitness:["running shoes fitness sale","yoga mats sale","fitness apparel sale","exercise equipment sale","gym bags sale","sports clothing sale","fitness accessories sale"],
 outdoor:["patio furniture sale","garden sofa sale","outdoor lighting sale","garden dining table sale","outdoor lounge chairs sale","camping gear sale"],
 jewelry:["necklaces jewelry sale","earrings jewelry sale","bracelets jewelry sale","watches jewelry sale","rings jewelry sale","fine jewelry sale"],
 travel:["luggage sale","travel bags sale","suitcases sale","travel backpacks sale","carry-on luggage sale","travel accessories sale"]
};
// Include the broad discovery phrases Studio searches, not just listings
// already labelled "sale". A discount must still pass variant price checks.
const BROAD_SEARCHES:Record<string,string[]>={
 fashion:["women dress","sneakers","women fashion","mens clothing","jeans","shoes","coats","skirts","handbags","shirts","trainers","streetwear","jumpsuit","sweater"],
 beauty:["skincare","serum","perfume","makeup","haircare","face cream","beauty gift sets","cosmetics"],
 home:["sofa","dining table","table lamp","pendant lighting","furniture","armchair","home decor","mirror","side table","rug","floor lamp"],
 tech:["headphones","wireless earbuds","laptop","smartwatch","camera","portable speaker","gaming keyboard","tablet"],
 fitness:["running shoes","gym clothing","fitness equipment","yoga","sportswear","exercise bike"],
 outdoor:["garden furniture","patio sofa","outdoor dining set","garden lighting","camping gear"],
 jewelry:["gold necklace","silver earrings","bracelet","rings","jewellery","watch"],
 travel:["carry on luggage","suitcase","backpack","weekender bag","travel accessories"]
};
const CATEGORY_KEYS=Object.keys(CATEGORY_SEARCHES);
// Long-tail product discovery. This is a query bank, not a 100/10,000 result
// limit; results continue with each provider cursor while one exists.
// Round-robin categories so All Deals does not exhaust Fashion before Home.
const SEARCH_VARIATIONS=["","outlet","clearance","discount","reduced","seasonal sale","online sale","promotion","under 50","under 100","sale 30 percent","sale 50 percent"];
function searchBank(category:string){
 const seeds=[...new Set([...(CATEGORY_SEARCHES[category]||[]),...(BROAD_SEARCHES[category]||[])])];
 const result:string[]=[];
 for(const suffix of SEARCH_VARIATIONS){
  for(const seed of seeds){
   const basic=seed.replace(/\\s+(sale|clearance|discount|outlet)$/i,"").trim();
   const phrase=suffix?basic+" "+suffix:seed;
   if(!result.includes(phrase))result.push(phrase);
  }
 }
 return result;
}
const CATEGORY_POOLS=Object.fromEntries(CATEGORY_KEYS.map(k=>[k,searchBank(k)])) as Record<string,string[]>;
function allSearches(){
 const results:string[]=[];
 const max=Math.max(...CATEGORY_KEYS.map(k=>CATEGORY_POOLS[k].length));
 for(let i=0;i<max;i++)for(const key of CATEGORY_KEYS){const value=CATEGORY_POOLS[key][i];if(value&&!results.includes(value))results.push(value)}
 return results;
}
const ALL_SEARCHES=allSearches();
function queryPool(category:string,query:string){
 if(query)return [...new Set([query,...SEARCH_VARIATIONS.map(s=>s?query+" "+s:query)])];
 return category&&CATEGORY_POOLS[category]?CATEGORY_POOLS[category]:ALL_SEARCHES;
}
const CURRENCY:Record<string,string>={US:"USD",GB:"GBP",FR:"EUR",DE:"EUR",ES:"EUR",IT:"EUR",BE:"EUR",CA:"CAD",AU:"AUD",CH:"CHF"};

type Deal={
 id:string;title:string;brand:string;price:number;originalPrice:number;discountPercent:number;currency:string;
 image:string;images:string[];url:string;description?:string;category?:string;source:string;rating?:number;reviewCount?:number;
 shipFromCountry?:string;deliveryDaysMin?:number;deliveryDaysMax?:number;available?:boolean;
};
type Stream={query:string;cursor:string;done:boolean;failures?:number};

function clean(value:any){return typeof value==="string"?value.replace(/<[^>]+>/g," ").replace(/\s+/g," ").trim():""}
function money(value:any):number|null{
 const raw=typeof value==="object"&&value!==null?(value.amount??value.value??value.price):value;
 const n=Number(raw);
 if(!Number.isFinite(n)||n<=0)return null;
 return typeof value==="object"&&value!==null&&value.amount!=null?n/100:n;
}
function media(value:any):string[]{
 const out:string[]=[];
 const walk=(v:any):void=>{if(!v)return;if(Array.isArray(v)){v.forEach(walk);return}if(typeof v==="string"){if(/^https?:\/\//i.test(v))out.push(v);return}if(typeof v!=="object")return;for(const key of ["url","src"]){if(typeof v[key]==="string")out.push(v[key])}for(const key of ["nodes","edges","items","media","images","sources"]){if(v[key])walk(v[key])}};
 walk(value);
 return [...new Set(out)].filter(url=>!(/\.(mp4|webm|mov|m4v)(?:\?|$)/i.test(url))).slice(0,24);
}
function originalPrice(product:any,variants:any[],current:number|null){
 if(!current)return null;
 // Compare the exact variant that supplied the displayed price; don't pair
 // the cheapest variant with the most expensive variant's original price.
 const priced=variants.map(v=>({sale:money(v?.price),original:money(v?.list_price??v?.listPrice??v?.compare_at_price??v?.compareAtPrice??v?.original_price??v?.originalPrice)}));
 const same=priced.filter(v=>v.sale!==null&&Math.abs(v.sale-current)/current<0.015);
 if(same.length){
  const valid=same.filter(v=>v.original!==null&&v.original>current&&v.original/current<10).map(v=>v.original as number);
  return valid.length?Math.min(...valid):null;
 }
 if(priced.some(v=>v.sale!==null))return null;
 const direct=[
  product?.list_price,product?.listPrice,product?.compare_at_price,product?.compareAtPrice,
  product?.price_range?.list_price,product?.price_range?.compare_at_price
 ].map(money).filter((v):v is number=>v!==null&&v>current&&v/current<10);
 return direct.length?Math.min(...direct):null;
}
function classify(title:string,details=""){const s=(title+" "+details).toLowerCase();if(/necklace|earring|bracelet|jewel|pendant necklace|wristwatch|ring jewelry/.test(s))return"jewelry";if(/luggage|suitcase|travel bag|travel backpack/.test(s))return"travel";if(/dress|skirt|blouse|shirt|shoe|sneaker|handbag|hoodie|jeans|apparel|clothing|coat|jacket|trousers|legging|swimwear/.test(s))return"fashion";if(/skin|beauty|serum|cosmetic|makeup|shampoo|perfume|fragrance|lipstick|moisturiz/.test(s))return"beauty";if(/headphone|earbud|charger|gaming|laptop|camera|electronic|tablet|computer|smartphone|speaker/.test(s))return"tech";if(/fitness|gym|sport|yoga|dumbbell|exercise equipment/.test(s))return"fitness";if(/outdoor|garden|patio|terrace|balcony|camping|weatherproof|sun lounger/.test(s))return"outdoor";if(/sofa|chair|table|desk|bed|cabinet|mirror|rug|lamp|lighting|decor|furniture|vase|cushion|shelf|stool|bench|ottoman|dining/.test(s))return"home";return"other"}
function lowQualityDeal(title:string,brand:string,domain:string){
 const text=`${title} ${brand} ${domain}`.toLowerCase();
 return title.length>112||/td\s*[®™]?\b|hot\s*sale|last\s*day|buy\s*1|get\s*1|50k\+|multi-functional|body sculpting|wholesale|dropship|unbranded|free shipping|motion sensor|night light|rgb magnetic|thermometer|zesteur|accessoire|machine.*brûle|resistance band|sit-up training|mystery box/i.test(text)||/[\u{1f300}-\u{1faff}]/u.test(title)||/confozen|norbbshop|whitestitchs|smartpicksworld|mavrolert|onisly|aneed|hosinvest/i.test(text);
}
function toDeal(x:any,country:string):Deal|null{
 const variants=Array.isArray(x?.variants)?x.variants:[];
 const current=money(x?.price_range?.min||x?.priceRange?.min||variants[0]?.price);
 const original=originalPrice(x,variants,current);
 const images=media([x?.media,x?.images,x?.image_urls,x?.image,x?.featured_image,x?.featuredImage,...variants.map(v=>[v?.image,v?.images])]);
 const title=clean(x?.title),seller=clean(x?.seller?.name||x?.merchant?.name||variants[0]?.seller?.name),domain=clean(x?.seller?.domain||x?.merchant?.domain||variants[0]?.seller?.domain),url=clean(x?.url||variants.find((v:any)=>v?.url||v?.checkout_url)?.url||variants.find((v:any)=>v?.checkout_url)?.checkout_url);
 if(!title||!url||!/^https?:\/\//i.test(url)||!images[0]||!current||!original||original<=current)return null;
 if(lowQualityDeal(title,seller,domain))return null;
 const discount=Math.round((1-current/original)*100);
 if(discount<5)return null;
 return{
  id:String(x?.id||url),title,brand:seller||"Independent retailer",
  price:current,originalPrice:original,discountPercent:discount,currency:x?.price_range?.min?.currency||x?.priceRange?.min?.currency||CURRENCY[country]||"EUR",
  image:images[0],images,url,description:clean(x?.description||x?.descriptionHtml),category:classify(title,clean(x?.product_type||x?.productType||x?.category?.name||x?.category||"")),source:"shopify-global-catalog",
  rating:Number(x?.rating??x?.average_rating??x?.review_rating??x?.aggregateRating?.ratingValue)||undefined,
  reviewCount:Number(x?.review_count??x?.reviews_count??x?.rating_count??x?.aggregateRating?.reviewCount??x?.aggregateRating?.ratingCount)||undefined,
  shipFromCountry:clean(x?.ship_from_country||x?.shipping_origin_country||x?.origin_country||x?.seller?.country||x?.merchant?.country),
  deliveryDaysMin:Number(x?.delivery_estimate?.min_days??x?.shipping?.min_delivery_days??x?.delivery?.min_days)||undefined,
  deliveryDaysMax:Number(x?.delivery_estimate?.max_days??x?.shipping?.max_delivery_days??x?.delivery?.max_days)||undefined,
  available:true
 };
}
let catalogToken:{value:string;expiresAt:number}|null=null;
let catalogTokenPending:Promise<string|null>|null=null;
async function token():Promise<string|null>{
 const id=process.env.SHOPIFY_CATALOG_CLIENT_ID,secret=process.env.SHOPIFY_CATALOG_CLIENT_SECRET;
 if(!id||!secret)return null;
 if(catalogToken&&catalogToken.expiresAt>Date.now()+60000)return catalogToken.value;
 if(!catalogTokenPending){
  catalogTokenPending=(async()=>{
   const response=await fetch("https://api.shopify.com/auth/access_token",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({client_id:id,client_secret:secret,grant_type:"client_credentials"}),cache:"no-store",signal:AbortSignal.timeout(8000)});
   if(!response.ok)throw Error("SHOPIFY_DEALS_AUTH_UNAVAILABLE");
   const data=await response.json().catch(()=>null);
   if(typeof data?.access_token!=="string")throw Error("SHOPIFY_DEALS_AUTH_UNAVAILABLE");
   let expiresAt=Date.now()+45*60000;
   if(Number.isFinite(data?.expires_in))expiresAt=Date.now()+Math.max(60000,Number(data.expires_in)*1000);
   else{try{const claims=JSON.parse(Buffer.from(data.access_token.split(".")[1],"base64url").toString("utf8"));if(Number.isFinite(claims.exp))expiresAt=claims.exp*1000}catch{}}
   catalogToken={value:data.access_token,expiresAt};
   return data.access_token as string;
  })().finally(()=>{catalogTokenPending=null});
 }
 return catalogTokenPending;
}
async function searchStream(stream:Stream,country:string,signal:AbortSignal):Promise<{deals:Deal[];next:string;done:boolean}>{
 const payload={jsonrpc:"2.0",method:"tools/call",id:1,params:{name:"search_catalog",arguments:{meta:{"ucp-agent":{profile:process.env.SHOPIFY_CATALOG_PROFILE_URL||"https://shopify.dev/ucp/agent-profiles/2026-08-25/valid-with-capabilities.json"}},catalog:{query:stream.query,filters:{available:true,ships_to:{country}},context:{address_country:country,currency:CURRENCY[country]||"EUR",intent:`${stream.query} deals`},pagination:{limit:50,...(stream.cursor?{cursor:stream.cursor}:{})}}}}};
 const bearer=await token();
 const response=await fetch("https://catalog.shopify.com/api/ucp/mcp",{method:"POST",headers:{"Content-Type":"application/json",...(bearer?{Authorization:`Bearer ${bearer}`}:{})},body:JSON.stringify(payload),cache:"no-store",signal:AbortSignal.any([signal,AbortSignal.timeout(18000)])});
 const raw=await response.json().catch(()=>null),content=raw?.result?.structuredContent;
 if(!response.ok||!Array.isArray(content?.products))throw Error("SHOPIFY_DEALS_UNAVAILABLE");
 const deals=content.products.map((p:any)=>toDeal(p,country)).filter((p):p is Deal=>Boolean(p));
 const next=typeof content?.pagination?.cursor==="string"?content.pagination.cursor:"";
 return{deals,next,done:content?.pagination?.has_next_page!==true||!next};
}

type SearchCursor={v:2;offset:number;streams:Stream[];poolKey:string};
function decodeCursor(value:string,poolKey:string):SearchCursor{
 if(!value)return{v:2,offset:0,streams:[],poolKey};
 try{const parsed=JSON.parse(Buffer.from(value,"base64url").toString("utf8"));
 if(parsed?.v!==2||parsed.poolKey!==poolKey||!Array.isArray(parsed.streams)||!Number.isInteger(parsed.offset))throw Error("invalid");
 return{v:2,offset:parsed.offset,streams:parsed.streams.filter((s:any)=>s&&typeof s.query==="string"&&typeof s.cursor==="string").map((s:any)=>({query:s.query,cursor:s.cursor,done:s.done===true,failures:Number(s.failures)||0})),poolKey};
 }catch{throw Error("INVALID_DEALS_CURSOR")}
}
function encodeCursor(state:SearchCursor){return Buffer.from(JSON.stringify(state)).toString("base64url")}

export async function GET(req:NextRequest){
 const s=req.nextUrl.searchParams,country=(s.get("country")||"FR").toUpperCase().slice(0,2);
 const query=clean(s.get("q")).slice(0,100),category=clean(s.get("category")).toLowerCase();
 const pool=queryPool(category,query),poolKey=category+"|"+query;
 let state:SearchCursor;
 try{state=decodeCursor(s.get("cursor")||"",poolKey)}catch{return NextResponse.json({products:[],error:"Invalid Deals continuation"},{status:400})}
 // A batch is at most four concurrent requests. Finished streams are replaced
 // with new specific searches; a provider returning no next cursor is NOT the
 // end of the entire Deals catalogue.
 const active=state.streams.filter(st=>!st.done);
 while(active.length<4&&state.offset<pool.length)active.push({query:pool[state.offset++],cursor:"",done:false});
 const settled=await Promise.allSettled(active.map(st=>searchStream(st,country,req.signal)));
 let failures=0;
 const products:Deal[]=[];
 const nextStreams:Stream[]=[];
 settled.forEach((result,i)=>{
   const stream=active[i];
   if(result.status!=="fulfilled"){
     failures++;
     // Keep the upstream cursor and retry after backoff instead of discarding
     // the rest of an otherwise valid catalog search when Shopify throttles.
     const retries=(stream.failures||0)+1;
     if(retries<=5)nextStreams.push({...stream,failures:retries});
     return;
   }
   products.push(...result.value.deals);
   if(!result.value.done&&result.value.next&&result.value.next!==stream.cursor)nextStreams.push({...stream,cursor:result.value.next});
 });
 const byUrl=new Map<string,Deal>();
 for(const deal of products){
   if(deal.category==="other")continue;
   if(category&&category!=="all"&&deal.category!==category)continue;
   const key=deal.url.split("?")[0].toLowerCase();
   if(!byUrl.has(key))byUrl.set(key,deal);
 }
 const unique=[...byUrl.values()].sort((a,b)=>b.discountPercent-a.discountPercent);
 state.streams=nextStreams;
 const hasMore=state.offset<pool.length||nextStreams.length>0;
 // Slow the client down if all active provider calls failed. Do not mask a
 // provider outage as an exhausted catalogue or return a blank 503 page.
 const retryAfterMs=failures===active.length&&active.length?Math.min(60000,5000*Math.max(1,...nextStreams.map(st=>st.failures||1))):failures?2500:250;
 return NextResponse.json({
   source:"shopify-global-deals",country,category:category||"all",query,
   products:unique,hasMore,nextCursor:hasMore?encodeCursor(state):"",
   searchesCompleted:state.offset,searchesTotal:pool.length,retryAfterMs,
   ...(failures===active.length&&active.length?{warning:"Shopify search temporarily paused; retrying"}:{})
 },{headers:{"Cache-Control":"no-store"}});
}
