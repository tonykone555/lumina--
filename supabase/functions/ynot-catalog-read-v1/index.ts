// @ts-nocheck -- Deno Edge Function, not a Next.js module
// Restricted YNOT server-to-server catalogue reader. Never returns credentials.
const TOKEN_SHA256="1b2ceeee644dc675999e560262c7b4f42761d51e2ddbd4658daac18492b81fbc";
const JSON_HEADERS={"Content-Type":"application/json","Cache-Control":"no-store","X-Content-Type-Options":"nosniff"};
const json=(data:unknown,status=200)=>new Response(JSON.stringify(data),{status,headers:JSON_HEADERS});
async function permitted(req:Request){
 const token=req.headers.get("x-ynot-catalog-token")||"";
 if(!/^[A-Za-z0-9_-]{64}$/.test(token))return false;
 const bytes=new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(token)));
 const actual=Array.from(bytes,b=>b.toString(16).padStart(2,"0")).join("");
 let diff=0;for(let i=0;i<TOKEN_SHA256.length;i++)diff|=actual.charCodeAt(i)^TOKEN_SHA256.charCodeAt(i);
 return diff===0;
}
const currencies:Record<string,string>={FR:"EUR",DE:"EUR",ES:"EUR",IT:"EUR",BE:"EUR",NL:"EUR",GB:"GBP",US:"USD",CA:"CAD",AU:"AUD"};
const primarySelect="ynot_id,source_product_id,original_title,cleaned_title,title,brand,source_brand,category,country,image_url,image_urls,ynot_price,currency,best_source_url,last_seen_at,intent_tags,enriched_description";
const viewSelect="id,source_product_id,title,brand,price,currency,image_url,product_url,primary_section,raw,last_seen_at";
Deno.serve(async(req:Request)=>{
 if(req.method!=="POST")return json({error:"METHOD_NOT_ALLOWED"},405);
 if(!await permitted(req))return json({error:"UNAUTHORIZED"},401);
 if(Number(req.headers.get("content-length")||0)>20000)return json({error:"REQUEST_TOO_LARGE"},413);
 try{
  const {source,query}=await req.json();
  if((source!=="primary"&&source!=="view")||typeof query!=="string"||query.length>15000)return json({error:"INVALID_QUERY"},400);
  const input=new URLSearchParams(query),offset=Number(input.get("offset")||"0"),limit=Number(input.get("limit")||"61");
  if(!Number.isSafeInteger(offset)||offset<0||offset>100000||!Number.isSafeInteger(limit)||limit<1||limit>751)return json({error:"INVALID_PAGE"},400);
  const view=source==="view",country=view?"FR":(input.get("country")||"eq.FR").replace(/^eq\./,"");
  if(!Object.hasOwn(currencies,country))return json({error:"INVALID_MARKET"},400);
  const params=new URLSearchParams({select:view?viewSelect:primarySelect,active:"eq.true",currency:"eq."+currencies[country],order:view?"offer_score.desc.nullslast,id.asc":"routing_score.desc.nullslast,ynot_id.asc",offset:String(offset),limit:String(limit)});
  if(view){params.set("source","eq.shopify-global-catalog");params.set("raw->>country","eq.FR");params.set("price","gt.0")}
  else{params.set("country","eq."+country);params.set("ynot_price","gt.0")}
  // Limit the server's query surface to its existing category and title/brand filters.
  const category=input.get(view?"primary_section":"category"),terms=input.get("or");
  if(category){if(category.length>140||!/^(?:eq\.[a-z]+|in\.\([A-Za-z ,"]+\))$/.test(category))return json({error:"INVALID_CATEGORY"},400);params.set(view?"primary_section":"category",category)}
  if(terms){if(terms.length>9000||!/^\([\p{L}\p{N}\s.,*()_-]+\)$/u.test(terms))return json({error:"INVALID_SEARCH"},400);params.set("or",terms)}
  const base=(Deno.env.get("SUPABASE_URL")||"").replace(/\/$/,"");
  let key="";try{key=JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS")||"{}").default||""}catch{}
  if(!key)key=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")||"";
  if(!base||!key||key.startsWith("sb_publishable_"))return json({error:"SERVICE_NOT_CONFIGURED"},503);
  const headers={apikey:key,...(key.startsWith("sb_")?{}:{Authorization:"Bearer "+key})};
  const response=await fetch(base+"/rest/v1/"+(view?"view_ynot_products":"ynot_catalog_products")+"?"+params.toString(),{headers,signal:AbortSignal.timeout(10000)});
  if(!response.ok){console.warn("catalog-read upstream status",response.status);return json({error:"CATALOG_READ_FAILED"},502)}
  const rows=await response.json();if(!Array.isArray(rows))return json({error:"INVALID_RESPONSE"},502);
  return json(rows);
 }catch(e){console.warn("catalog-read failed",e instanceof Error?e.name:"unknown");return json({error:"CATALOG_READ_FAILED"},502)}
});
