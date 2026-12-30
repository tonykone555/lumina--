import {NextRequest,NextResponse} from "next/server";

export const runtime="nodejs";
export const dynamic="force-dynamic";

// Deals uses the same Studio interaction model, but searches the full retail
// world: clothing, beauty, home, tech, fitness and outdoor products.
// The Global Catalog exposes sale pricing when the search intent includes a
// sale/clearance term.
const DEFAULT_STREAMS=["fashion sale","beauty skincare sale","home furniture sale","tech electronics sale","fitness sale","outdoor living sale"];
const CURRENCY:Record<string,string>={US:"USD",GB:"GBP",FR:"EUR",DE:"EUR",ES:"EUR",IT:"EUR",BE:"EUR",CA:"CAD",AU:"AUD",CH:"CHF"};

type Deal={
 id:string;title:string;brand:string;price:number;originalPrice:number;discountPercent:number;currency:string;
 image:string;images:string[];url:string;description?:string;category?:string;source:string;rating?:number;reviewCount?:number;
 shipFromCountry?:string;deliveryDaysMin?:number;deliveryDaysMax?:number;available?:boolean;
};
type Stream={query:string;cursor:string;done:boolean};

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
 const values=[
  product?.compare_at_price,product?.compareAtPrice,product?.compare_at_price_range?.max,
  product?.compareAtPriceRange?.maxVariantPrice,product?.price_range?.compare_at_price,
  product?.priceRange?.compareAtPriceRange?.maxVariantPrice,
  product?.list_price,product?.listPrice,product?.price_range?.list_price,
  ...variants.flatMap(v=>[v?.compare_at_price,v?.compareAtPrice,v?.original_price,v?.originalPrice,v?.list_price,v?.listPrice,v?.price?.compare_at_price,v?.price?.compareAtPrice,v?.price?.list_price,v?.price?.listPrice])
 ].map(money).filter((v):v is number=>typeof v==="number"&&Number.isFinite(v));
 const original=Math.max(...values,0);
 return current&&original>current?original:null;
}
function classify(title:string){const s=title.toLowerCase();if(/dress|shirt|shoe|sneaker|bag|jewel|fashion|clothing|hoodie|jeans|apparel/.test(s))return"fashion";if(/skin|beauty|serum|cream|makeup|hair|shampoo|perfume|fragrance/.test(s))return"beauty";if(/tech|phone|audio|headphone|charger|gaming|laptop|camera|electronic|tablet|computer/.test(s))return"tech";if(/fitness|gym|running|sport|yoga|dumbbell|training/.test(s))return"fitness";if(/outdoor|garden|patio|terrace|balcony|weatherproof|sun lounger|bistro/.test(s))return"outdoor";if(/jewel|necklace|earring|bracelet|watch/.test(s))return"jewelry";if(/travel|luggage|suitcase|backpack/.test(s))return"travel";return"home"}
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
  image:images[0],images,url,description:clean(x?.description||x?.descriptionHtml),category:classify(title),source:"shopify-global-catalog",
  rating:Number(x?.rating??x?.average_rating??x?.review_rating??x?.aggregateRating?.ratingValue)||undefined,
  reviewCount:Number(x?.review_count??x?.reviews_count??x?.rating_count??x?.aggregateRating?.reviewCount??x?.aggregateRating?.ratingCount)||undefined,
  shipFromCountry:clean(x?.ship_from_country||x?.shipping_origin_country||x?.origin_country||x?.seller?.country||x?.merchant?.country),
  deliveryDaysMin:Number(x?.delivery_estimate?.min_days??x?.shipping?.min_delivery_days??x?.delivery?.min_days)||undefined,
  deliveryDaysMax:Number(x?.delivery_estimate?.max_days??x?.shipping?.max_delivery_days??x?.delivery?.max_days)||undefined,
  available:true
 };
}
async function token(){
 const id=process.env.SHOPIFY_CATALOG_CLIENT_ID,secret=process.env.SHOPIFY_CATALOG_CLIENT_SECRET;
 if(!id||!secret)return null;
 const response=await fetch("https://api.shopify.com/auth/access_token",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({client_id:id,client_secret:secret,grant_type:"client_credentials"}),cache:"no-store",signal:AbortSignal.timeout(8000)});
 if(!response.ok)return null;
 const data=await response.json().catch(()=>null);return typeof data?.access_token==="string"?data.access_token:null;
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
function decodeCursor(value:string,queries:string[]):Stream[]{
 if(!value)return queries.map(query=>({query,cursor:"",done:false}));
 try{const parsed=JSON.parse(Buffer.from(value,"base64url").toString("utf8"));if(parsed?.v!==1||!Array.isArray(parsed.streams))throw Error("invalid");return parsed.streams.map((s:any,i:number)=>({query:queries[i]||clean(s.query),cursor:typeof s.cursor==="string"?s.cursor:"",done:s.done===true}));}catch{throw Error("INVALID_DEALS_CURSOR")}
}
function encodeCursor(streams:Stream[]){return Buffer.from(JSON.stringify({v:1,streams})).toString("base64url")}

export async function GET(req:NextRequest){
 const s=req.nextUrl.searchParams,country=(s.get("country")||"FR").toUpperCase().slice(0,2),query=clean(s.get("q"));
 const dealQuery=query&&(!/\b(?:sale|clearance|discount|deal|outlet)\b/i.test(query))?`${query} sale`:query;
 const queries=dealQuery?[dealQuery]:DEFAULT_STREAMS;
 let streams:Stream[];
 try{streams=decodeCursor(s.get("cursor")||"",queries)}catch{return NextResponse.json({products:[],error:"Invalid Deals continuation"},{status:400})}
 try{
  const active=streams.map((stream,index)=>({stream,index})).filter(x=>!x.stream.done);
  const settled=await Promise.allSettled(active.map(x=>searchStream(x.stream,country,req.signal)));
  const products:Deal[]=[];
  settled.forEach((result,i)=>{const entry=active[i];if(result.status!=="fulfilled")return;entry.stream.cursor=result.value.next;entry.stream.done=result.value.done;products.push(...result.value.deals)});
  const unique=[...new Map(products.map(p=>[p.id,p])).values()].sort((a,b)=>b.discountPercent-a.discountPercent);
  const hasMore=streams.some(stream=>!stream.done);
  return NextResponse.json({source:"shopify-global-deals",country,query,products:unique,hasMore,nextCursor:hasMore?encodeCursor(streams):"",streams:streams.map(stream=>({query:stream.query,done:stream.done}))},{headers:{"Cache-Control":"no-store"}});
 }catch(error){
  return NextResponse.json({source:"shopify-global-deals",products:[],hasMore:false,error:error instanceof Error?error.message:"Deals catalogue unavailable"},{status:503,headers:{"Cache-Control":"no-store"}});
 }
}
