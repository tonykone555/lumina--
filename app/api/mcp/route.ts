import { getBuyerSignals } from "@/lib/grok/buyer-radar-store";
import { chooseBuyerChannel } from "@/lib/grok/buyer-channel";
import { discoverBuyerSignals } from "@/lib/grok/buyer-radar";
import {listGrokProducts,updateGrokProduct} from "@/lib/grok/product-queue";
import { createMcpHandler } from "mcp-handler";
import { z } from "zod";
import { getThreadsProfile, hideThreadReply, listRecentThreads, listThreadMentions, listThreadReplies, publishImageThread, publishTextThread, publishVideoThread, searchPublicThreads } from "@/lib/social/threads";
import { ensureEbayInventoryLocationForOrigin, getEbayCategoryPreview, getEbayReadiness, publishEbayProduct, getYnotEbayListing, reviseYnotEbayListing, endYnotEbayListing, getYnotEbayTraffic, getYnotEbayPromotionCampaigns } from "@/lib/ebay/client";
import { evaluateEbayEligibility } from "@/lib/ebay/eligibility";
import { detectShopifyOrigin } from "@/lib/catalog/shopify-origin";
import {NextRequest} from "next/server";
import {searchCatalogue} from "@/lib/catalog/search-catalogue";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Product = {
  id: string; title?: string; brand?: string; price?: number | null; currency?: string;
  image?: string; images?: string[]; url?: string; description?: string; tags?: string[];
  source?: string; category?: string; variants?: unknown[]; [key: string]: unknown;
};

// Seller identity and provenance are separate: being offered by YNOT does not make an item YNOT-made.
// Preserve original catalogue values; eligibility is explicitly unverified unless evidenced.
function marketplaceIdentity(p:any){
 const originalBrand=String(p?.sourceBrand||p?.brand||p?.merchant_name||"").trim()||null;
 const sourceUrl=String(p?.source_url||p?.merchant_url||p?.url||"").trim()||null;
 const label=String([p?.title,p?.category,...(Array.isArray(p?.tags)?p.tags:[])].filter(Boolean).join(" ")).toLowerCase();
 const craft= /\b(beads?|charms?|clasps?|jewelry findings|jewellery findings|embroidery supplies|crochet hooks?|knitting needles?|yarn|wool skeins?|fabric by the|sewing patterns?|craft blanks?|scrapbook supplies|lamp shade making kit|lampshade kit|craft kit|diy kit)\b/i.test(label);
 const party= /\b(party supplies|party balloons?|balloon garland|party garland|gift wrapping paper|party favors?|party favours?)\b/i.test(label);
 const personalized= /\b(personali[sz]ed|custom name|engraved name|name necklace|custom text|your name|your photo)\b/i.test(label);
 const vintage= /\b(vintage|antique)\b/i.test(label);
 const originalDesign=Boolean(p?.ynot_design_verified===true&&p?.design_evidence_url&&p?.production_partner_verified===true);
 const evidence=originalDesign?"ynot_original_design":craft?"possible_craft_supply":party?"possible_party_supply":personalized?"possible_buyer_personalization":vintage?"possible_vintage":null;
 const etsyStatus=originalDesign?"candidate_review":evidence?"candidate_review":"unverified";
 return {
  seller:{name:"YNOT",role:"retailer",controls:["customer_offer","retail_price","customer_service"]},
  provenance:{original_brand:originalBrand,original_maker:p?.manufacturer||p?.maker||null,original_supplier:p?.supplier||p?.merchant_name||null,source_product_url:sourceUrl,source_platform:p?.source||null},
  fulfillment:{model:"supplier_or_production_partner",supplier_stock_verified:false,shipping_origin_verified:false},
  marketplace_eligibility:{
   etsy:etsyStatus,ebay:"unverified",
   etsy_candidate_category:evidence,
   evidence_verified:Boolean(originalDesign),
   publish_approved:false,
   next_checks:evidence?["Inspect exact product and canonical source URL","Verify Etsy category and seller creative role","Verify maker, rights, imagery, fulfillment and shipping","Confirm marketplace authorization and review before publishing"]:["Look for documentary proof of qualifying Etsy creative category before listing"],
   notes:"Candidate review is NOT Etsy approval. YNOT is the seller, not necessarily the maker. Never relabel an existing supplier product as YNOT-made."
  }
 };
}

function text(value: unknown) {
  return { content: [{ type: "text" as const, text: JSON.stringify(value, null, 2) }] };
}

function appUrl() {
  // Always prefer Vercel's canonical production URL. NEXT_PUBLIC_APP_URL can point at
  // an older/preview deployment and previously caused MCP catalogue calls to see stale demo data.
  const raw = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.NEXT_PUBLIC_APP_URL || "";
  if (!raw) return "";
  const withProtocol = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  return withProtocol.replace(/\/$/, "");
}

function authorized(request: Request) {
  const secret = process.env.YNOT_MCP_TOKEN;
  if (!secret) return false;
  return (request.headers.get("authorization") || "") === `Bearer ${secret}`;
}

function inferCategory(p: Product) {
  const s = `${p.category || ""} ${p.title || ""} ${(p.tags || []).join(" ")} ${p.description || ""}`.toLowerCase();
  if (/sofa|sectional|chair|table|bench|bedroom|living room|dining|furniture|home|decor|lamp|kitchen|bedding/.test(s)) return "home";
  if (/dress|fashion|shirt|shoe|bag|jewel|accessor|apparel|clothing/.test(s)) return "fashion";
  if (/fitness|gym|training|running|recovery|sport/.test(s)) return "fitness";
  if (/skin|beauty|serum|cream|spf|cleanser/.test(s)) return "skin";
  if (/hair|scalp|shampoo|conditioner/.test(s)) return "hair";
  if (/tech|phone|audio|headphone|charger|gaming|smart/.test(s)) return "tech";
  return p.category || "other";
}

function safeProduct(p: Product) {
  const variants = Array.isArray(p.variants) ? p.variants : [];
  const variantUrl = variants.map((v: any) => v?.url).find((v: unknown) => typeof v === "string" && v.startsWith("http"));
  return {
    id: p.id,
    title: p.title,
    brand: p.brand,
    description: p.description || null,
    category: inferCategory(p),
    price: p.price,
    currency: p.currency,
    image: p.image,
    images: p.images?.length ? p.images : p.image ? [p.image] : [],
    variants,
    url: variantUrl || p.url || null,
    tags: p.tags || [],
    source: p.source,
  };
}

function ynotProductUrl(productId: string, country = "FR", category = "other", src = "mcp-growth") {
  const base = appUrl();
  if (!base || !/^ynot-/i.test(String(productId || ""))) return null;
  return `${base}/p/${encodeURIComponent(productId)}?country=${encodeURIComponent(country)}&category=${encodeURIComponent(category || "other")}&src=${encodeURIComponent(src)}`;
}

function normalizeGrowthProducts(products: unknown, defaultCountry = "FR") {
  if (!Array.isArray(products)) return [];
  return products.slice(0, 20).map((raw: any) => {
    const p = raw && typeof raw === "object" ? { ...raw } : {};
    const id = String(p.id || p.ynot_id || p.ynotId || "");
    const category = String(p.category || "other");
    const country = String(p.country || defaultCountry || "FR").toUpperCase();
    const customerUrl = ynotProductUrl(id, country, category);
    const merchantUrl =
      typeof p.merchant_url === "string" ? p.merchant_url :
      typeof p.source_url === "string" ? p.source_url :
      typeof p.url === "string" && !/^https?:\/\/[^/]*ynotworld\.app\//i.test(p.url) ? p.url :
      null;
    return {
      ...p,
      id: id || p.id,
      url: customerUrl || (typeof p.url === "string" && /ynotworld\.app/i.test(p.url) ? p.url : null),
      ynot_url: customerUrl || (typeof p.ynot_url === "string" ? p.ynot_url : null),
      merchant_url: merchantUrl,
    };
  });
}

async function catalog(query: string, country: string, source: string, limit: number, cursor?:string, category?:string) {
  const base = appUrl();
  if (!base) throw new Error("YNOT_APP_URL_NOT_CONFIGURED");

  if (source === "shopify" || source === "ynot") {
    // Call the same YNOT catalogue handler used by the site, in-process
    // rather than making a self-request through the private site entrance.
    const url=new URL("/api/catalog",base);
    url.searchParams.set("q",query);url.searchParams.set("country",country);
    url.searchParams.set("source","ynot");url.searchParams.set("limit",String(limit));
    if(category)url.searchParams.set("category",category);
    if(cursor)url.searchParams.set("cursor",cursor);
    const response=await searchCatalogue(new NextRequest(url));
    const page=await response.json();if(!response.ok)throw Error(page.error||"YNOT_CATALOGUE_UNAVAILABLE");
    const products=(page.products||[]).map((p:any)=>({...p,merchant_url:p.url,url:ynotProductUrl(p.id,country,p.category,"mcp")||p.url,ynot_url:ynotProductUrl(p.id,country,p.category,"mcp")}));
    return{query:page.query,source:page.source,error:undefined,products,next_cursor:page.pagination.cursor||null,has_next_page:page.pagination.has_next_page,pagination:page.pagination,availability:page.availability};
  }

  const url = new URL("/api/catalog", base);
  url.searchParams.set("q", query);
  url.searchParams.set("country", country);
  url.searchParams.set("source", source);
  if(cursor)url.searchParams.set("cursor",cursor);
  url.searchParams.set("limit",String(limit));
  // Shopify Global Catalog can occasionally return a transient service error. Retry the
  // same canonical YNOT catalogue path before reporting an empty search so search_catalogue
  // and get_products_to_promote have identical live-source behaviour.
  let data: any = null;
  let lastStatus = 0;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const response = await fetch(url, { cache: "no-store" });
    lastStatus = response.status;
    if (!response.ok) {
      if (attempt < 2) {
        await new Promise((resolve) => setTimeout(resolve, 250 * (attempt + 1)));
        continue;
      }
      throw new Error(`CATALOG_${response.status}`);
    }
    data = await response.json();
    const products = Array.isArray(data?.products) ? data.products : [];
    const transientShopifyError =
      source === "shopify" &&
      products.length === 0 &&
      typeof data?.error === "string" &&
      /temporarily unavailable|catalog unavailable|service error/i.test(data.error);
    if (!transientShopifyError || attempt === 2) break;
    await new Promise((resolve) => setTimeout(resolve, 250 * (attempt + 1)));
  }
  if (!data) throw new Error(`CATALOG_${lastStatus || "UNAVAILABLE"}`);
  const isFallback = data?.source === "fallback" || (Array.isArray(data?.sources) && data.sources.includes("fallback"));
  const rawProducts = isFallback ? [] : (Array.isArray(data?.products) ? data.products : []);
  return {
    query: data?.query || query,
    source: data?.source,
    error: data?.error,
    products: rawProducts.map((p: Product) => safeProduct(p)),
    next_cursor: data?.pagination?.cursor||null,
    has_next_page: data?.pagination?.has_next_page===true,
    pagination: data?.pagination||{},
  };
}

const EBAY_AUTO_DISCOVERY_QUERIES=[
 "professional camera","camera lens","cinema camera","medium format camera",
 "studio monitor","guitar amplifier","electric guitar","acoustic guitar","synthesizer","audio interface","effects processor","DJ equipment",
 "espresso machine","commercial coffee grinder","prosumer coffee machine","kitchen appliance",
 "electric bike","e-bike","mountain e-bike","cargo e-bike",
 "industrial replacement part","PLC module","variable frequency drive","industrial sensor","power supply module",
 "server hardware","enterprise networking","test equipment","oscilloscope"
];

const EBAY_QUERY_FALLBACKS:Record<string,string[]>={
 jewellery:["necklace","pendant necklace","women jewelry","bracelet","earrings"],
 jewelry:["necklace","pendant necklace","women jewelry","bracelet","earrings"],
 fitness:["gym shorts","activewear","fitness accessories","resistance bands","gym bag"],
 home:["home decor","table lamp","wall decor","sofa","storage cabinet"],
 kitchen:["kitchen accessories","cookware","air fryer accessories","chef knife","food storage"],
 pets:["pet accessories","dog bed","cat bed","pet feeder","dog harness"],
 activewear:["gym leggings","sports bra","gym shorts","workout top"],
 cookware:["cookware set","frying pan","ceramic cookware","cast iron cookware"],
 "pet accessories":["dog bed","pet feeder","dog harness","cat tree"],
 "baby products":["baby carrier","baby stroller","baby monitor","diaper bag"],
 "travel bag":["weekender bag","travel backpack","carry on luggage","duffel bag"]
};

async function ebayRawCatalog(query:string,country="FR",limit=20){
  const base=appUrl(); if(!base)throw new Error("YNOT_APP_URL_NOT_CONFIGURED");
  const queries=[query,...(EBAY_QUERY_FALLBACKS[query.toLowerCase()]||[])];
  const seen=new Set<string>(); const out:any[]=[];
  for(const q of queries){
    const url=new URL("/api/catalog",base);
    url.searchParams.set("q",q); url.searchParams.set("country",country); url.searchParams.set("source","all");
    const res=await fetch(url,{cache:"no-store"});
    if(!res.ok)continue;
    const data:any=await res.json();
    for(const p of (Array.isArray(data?.products)?data.products:[])){
      const id=String(p?.id||""); if(!id||seen.has(id))continue; seen.add(id); out.push(p);
      if(out.length>=Math.min(50,limit))return out;
    }
  }
  return out;
}

function cleanEbayText(v:any){
  if(v==null)return "";
  if(typeof v==="string")return v.replace(/<[^>]+>/g," ").replace(/\s+/g," ").trim();
  if(typeof v==="number"||typeof v==="boolean")return String(v);
  if(Array.isArray(v))return v.map(cleanEbayText).filter(Boolean).join(" ");
  if(typeof v==="object"){
    for(const k of ["text","value","description","plainText","html","body"]){
      if(v[k]!=null){const x=cleanEbayText(v[k]);if(x&&x!=="[object Object]")return x}
    }
  }
  return "";
}

function merchantHost(urlValue:any){
  try{
    const u=new URL(String(urlValue||""));
    if(u.protocol!=="https:")return "";
    const h=u.hostname.toLowerCase().replace(/^www\./,"");
    if(!h||h==="localhost"||/^\d{1,3}(?:\.\d{1,3}){3}$/.test(h)||h.endsWith(".local"))return "";
    return h;
  }catch{return ""}
}
function hostMatches(a:string,b:string){
  const x=a.toLowerCase().replace(/^www\./,""),y=b.toLowerCase().replace(/^www\./,"");
  return Boolean(x&&y&&(x===y||x.endsWith("."+y)||y.endsWith("."+x)));
}
async function storedEbayOrigin(productId:string){
  const rows=await dbRows(`ynot_ebay_origin_evidence?product_id=eq.${encodeURIComponent(productId)}&verified=eq.true&select=product_id,merchant_host,source_url,country,postal_code,city,state,evidence_text,verification_method,verified_at&limit=1`).catch(error=>{if(/YNOT_DB_402/.test(String(error)))return [];throw error;});
  const row=rows[0];
  return row?{
    country:String(row.country||"").toUpperCase(),
    postalCode:cleanEbayText(row.postal_code),
    city:cleanEbayText(row.city),
    state:cleanEbayText(row.state),
    verified:true,
    method:String(row.verification_method||"merchant-page"),
    sourceUrl:String(row.source_url||""),
    evidenceText:String(row.evidence_text||"")
  }:null;
}
async function verifyAndStoreMerchantOrigin(input:{productId:string;merchantUrl:string;sourceUrl:string;country:string;postalCode?:string;city?:string;state?:string;evidenceText?:string}){
  const merchant=merchantHost(input.merchantUrl),source=merchantHost(input.sourceUrl);
  if(!merchant||!source||!hostMatches(merchant,source))throw new Error("ORIGIN_EVIDENCE_DOMAIN_MISMATCH");
  const country=String(input.country||"").trim().toUpperCase();
  const postalCode=cleanEbayText(input.postalCode);
  const city=cleanEbayText(input.city);
  const state=cleanEbayText(input.state);
  if(!/^[A-Z]{2}$/.test(country))throw new Error("ORIGIN_COUNTRY_INVALID");
  if(!postalCode&&!(city&&state))throw new Error("ORIGIN_LOCATION_INCOMPLETE");
  const res=await fetch(input.sourceUrl,{cache:"no-store",redirect:"follow",headers:{"User-Agent":"YNOT-OriginVerifier/1.0"}});
  if(!res.ok)throw new Error(`ORIGIN_EVIDENCE_FETCH_${res.status}`);
  const finalHost=merchantHost(res.url);
  if(!finalHost||!hostMatches(merchant,finalHost))throw new Error("ORIGIN_EVIDENCE_REDIRECT_DOMAIN_MISMATCH");
  const page=cleanEbayText(await res.text()).toLowerCase();
  const shippingSignal=/ship|shipping|dispatch|warehouse|fulfil|fulfill|expedi|livraison|entrepot|entrepôt/.test(page);
  const locationSignal=(postalCode&&page.includes(postalCode.toLowerCase()))||((city&&page.includes(city.toLowerCase()))&&(state&&page.includes(state.toLowerCase())));
  if(!shippingSignal||!locationSignal)throw new Error("ORIGIN_EVIDENCE_NOT_CONFIRMED_ON_PAGE");
  const rows=await dbRows("ynot_ebay_origin_evidence?on_conflict=product_id",{
    method:"POST",
    headers:{Prefer:"resolution=merge-duplicates,return=representation"},
    body:JSON.stringify({
      product_id:input.productId,merchant_host:merchant,source_url:input.sourceUrl,country,
      postal_code:postalCode||null,city:city||null,state:state||null,
      evidence_text:cleanEbayText(input.evidenceText).slice(0,2000)||null,
      verified:true,verification_method:"merchant-page",verified_at:new Date().toISOString(),updated_at:new Date().toISOString()
    })
  });
  return rows[0]||null;
}

function isSpecialistEbayPart(product:any,query:string){
  const text=`${query||""} ${product?.title||""} ${product?.description||""}`.toLowerCase();
  const hasPartNumber=/\b(?:[a-z]{1,6}[- ]?\d{3,}[a-z0-9-]*|\d{5,}[a-z0-9-]*)\b/i.test(text);
  const specialist=/\b(oem|replacement|spare|part|parts|module|relay|sensor|valve|regulator|motor|gear|piston|cylinder|armature|brush holder|bobbin case|printhead|print head|power supply|psu|hba|server|industrial|plc|drive|inverter|tonearm|viewfinder|lens|adapter|probe|control board|switch|carburettor|carburetor|cassette|anvil|guide tube|rebuild kit|chassis fan|cooling fan)\b/i.test(text);
  return specialist||hasPartNumber;
}

const EBAY_PART_MARGIN_POINTS=[
  [50,.30],[75,.27],[100,.25],[150,.23],[200,.22],[300,.20],
  [500,.18],[750,.17],[1000,.16],[1500,.15]
] as const;

function ebayPartsTargetMargin(cost:number){
  if(!Number.isFinite(cost)||cost<=0)return null;
  if(cost<=EBAY_PART_MARGIN_POINTS[0][0])return EBAY_PART_MARGIN_POINTS[0][1];
  for(let i=1;i<EBAY_PART_MARGIN_POINTS.length;i++){
    const [x2,y2]=EBAY_PART_MARGIN_POINTS[i];
    const [x1,y1]=EBAY_PART_MARGIN_POINTS[i-1];
    if(cost<=x2){
      const t=(cost-x1)/(x2-x1);
      return y1+(y2-y1)*t;
    }
  }
  return .15;
}

function ebaySpecialistRetail(product:any,query:string){
  const supplier=Number(product?.supplierPrice);
  const shipping=Number.isFinite(Number(product?.shippingCost))?Math.max(0,Number(product.shippingCost)):0;
  if(!isSpecialistEbayPart(product,query)||!Number.isFinite(supplier)||supplier<=0){
    const retail=Number(product?.price);
    return {applied:false,retail,marginPct:null,grossProfit:null,supplierPrice:Number.isFinite(supplier)?supplier:null};
  }
  const base=supplier+shipping;
  const margin=ebayPartsTargetMargin(base);
  if(margin==null)return {applied:false,retail:Number(product?.price),marginPct:null,grossProfit:null,supplierPrice:supplier};
  const retail=Math.round((base/(1-margin))*100)/100;
  return {
    applied:true,
    retail,
    marginPct:Math.round(margin*1000)/10,
    grossProfit:Math.round((retail-base)*100)/100,
    supplierPrice:supplier,
    shippingCost:shipping,
    pricingMode:"ebay-specialist-taper"
  };
}

function uniqueEbayImages(product:any){
  const values:any[]=[
    ...(Array.isArray(product?.images)?product.images:[]),
    product?.image,
    ...(Array.isArray(product?.variants)?product.variants.flatMap((v:any)=>[
      ...(Array.isArray(v?.images)?v.images:[]),
      v?.image
    ]):[])
  ];
  const seen=new Set<string>(); const out:string[]=[];
  for(const value of values){
    const url=String(value||"").trim();
    if(!/^https?:\/\//i.test(url)||seen.has(url))continue;
    seen.add(url); out.push(url);
    if(out.length>=12)break;
  }
  return out;
}

function ebayFactLines(product:any,taxonomy:any,sourceOrigin:string){
  const lines:string[]=[];
  const aspects=taxonomy?.aspects&&typeof taxonomy.aspects==="object"?taxonomy.aspects:{};
  for(const [name,values] of Object.entries(aspects)){
    const cleanValues=(Array.isArray(values)?values:[values]).map(cleanEbayText).filter(Boolean);
    if(cleanValues.length)lines.push(`${cleanEbayText(name)}: ${cleanValues.join(", ")}`);
  }
  const variants=(Array.isArray(product?.variants)?product.variants:[])
    .map((v:any)=>cleanEbayText(v?.label||v?.title||v?.name))
    .filter((x:string)=>x&&x.toLowerCase()!=="default title");
  const uniqueVariants=[...new Set(variants)].slice(0,12);
  if(uniqueVariants.length)lines.push(`Available options: ${uniqueVariants.join(", ")}`);
  if(sourceOrigin)lines.push(`Ships from: ${sourceOrigin}`);
  return lines;
}

function buildEbayDescription(product:any,taxonomy:any,sourceOrigin:string){
  const title=cleanEbayText(product?.title);
  const merchant=cleanEbayText(product?.brand);
  const sourceDescription=cleanEbayText(product?.description);
  const facts=ebayFactLines(product,taxonomy,sourceOrigin);
  const sections:string[]=[];
  sections.push(title);
  if(sourceDescription&&sourceDescription.toLowerCase()!==title.toLowerCase())sections.push(sourceDescription);
  if(facts.length)sections.push("Item details\n"+facts.map(x=>`• ${x}`).join("\n"));
  if(merchant)sections.push(`Source merchant: ${merchant}`);
  sections.push("Please verify the model, part number, dimensions and compatibility shown in the listing before ordering.");
  return sections.filter(Boolean).join("\n\n").slice(0,4000);
}

async function hydrateEbayCatalogueProduct(product:any){
 try{
  const base=(process.env.NEXT_PUBLIC_SITE_URL||process.env.NEXT_PUBLIC_APP_URL||process.env.VERCEL_PROJECT_PRODUCTION_URL||"https://ynotworld.app").replace(/\/$/,"");
  const url=base.startsWith("http")?`${base}/api/commerce/product-link`:`https://${base}/api/commerce/product-link`;
  const response=await fetch(url,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(product),cache:"no-store",signal:AbortSignal.timeout(12000)});
  const data=await response.json().catch(()=>null);
  if(response.ok&&data?.product)return{...product,...data.product};
 }catch{}
 return product;
}

function specialistIdentity(product:any){
 const title=cleanEbayText(product?.title);
 const hay=cleanEbayText([product?.title,product?.description].filter(Boolean).join(" "));
 const rawBrand=cleanEbayText(product?.brand);
 const explicitTitleBrands=[
  ["Lapierre",/\blapierre\b/i],["Cube",/\bcube\b/i],["Martin",/\bmartin\s+d[- ]?28\b|\bmartin\b/i],
  ["Fender",/\bfender\b/i],["PRS",/\bprs\b|\bpaul reed smith\b/i],["Neural DSP",/\bneural\s+dsp\b/i],
  ["Pioneer",/\bpioneer\b|\bcdj[- ]?3000\b/i],["Hilti",/\bhilti\b/i],["Singer",/\bsinger\b/i],
  ["Technics",/\btechnics\b/i],["BMW",/\bbmw\b/i],["Dell",/\bdell\b/i],["HPE",/\bhpe\b/i],
  ["Thetford",/\bthetford\b/i],["Leica",/\bleica\b/i],["Nikon",/\bnikon\b/i],["Siemens",/\bsiemens\b/i],
  ["Schneider",/\bschneider\b/i],["Stihl",/\bstihl\b/i],["Makita",/\bmakita\b/i],["Bernina",/\bbernina\b/i],
  ["Epson",/\bepson\b/i],["Allen-Bradley",/\ballen[- ]?bradley\b/i],["Lelit",/\blelit\b/i],
  ["Tektronix",/\btektronix\b/i],["Rayqual",/\brayqual\b/i],["MOTU",/\bmotu\b/i],
  ["Novation",/\bnovation\b/i],["Roland",/\broland\b/i],["Yamaha",/\byamaha\b/i],
  ["Line 6",/\bline\s*6\b/i],["Universal Audio",/\buniversal audio\b|\bua\s*1176\b/i],
  ["Bosch",/\bbosch\b/i],["Shimano",/\bshimano\b/i],["SRAM",/\bsram\b/i],["Bafang",/\bbafang\b/i],
  ["Brose",/\bbrose\b/i],["Fazua",/\bfazua\b/i],["Magura",/\bmagura\b/i],["TQ",/\btq\b/i],
  ["RockShox",/\brockshox\b/i],["Fox",/\bfox\b/i],["Garmin",/\bgarmin\b/i],["Canon",/\bcanon\b/i],
  ["Sony",/\bsony\b/i],["Fujifilm",/\bfujifilm\b/i],["Panasonic",/\bpanasonic\b/i]
 ] as const;
 const titleBrand=explicitTitleBrands.find(([,re])=>re.test(title))?.[0]||"";
 const inferredBrand=titleBrand||explicitTitleBrands.find(([,re])=>re.test(hay))?.[0]||"";
 const shopish=/shop|store|parts|supply|sewingmachine|caratech|xdrilled|omegacarparts|music ?store|audio ?shop|tool ?shop|bike ?shop|cycles?|retailer|merchant|swee lee/i.test(rawBrand);
 // Component brands such as Bosch/Shimano must not override an explicit complete-product brand in the title.
 const componentBrand=/^(bosch|shimano|sram|bafang|brose|fazua|magura|tq|rockshox|fox)$/i.test(rawBrand);
 const existing=cleanEbayText(product?.mpn);
 const badMpn=(value:string)=>{
  const v=value.trim();
  if(!v)return true;
  if(/^\d{8,14}$/.test(v))return true;
  if(/sync|internal|shop|store|sku|stock|code/i.test(v))return true;
  if(v.length>40)return true;
  const lowerTitle=title.toLowerCase();
  if(lowerTitle&&v.toLowerCase()===lowerTitle)return true;
  return false;
 };
 const explicitPatterns=[/\b(?:manufacturer(?:\'s)?\s*part\s*(?:number|no\.?|#)|manufacturer\s*part\s*number|mpn|oem\s*(?:part\s*)?(?:number|no\.?|#)|part\s*(?:number|no\.?|#))\s*[:#-]?\s*([A-Z0-9][A-Z0-9._\/-]{2,})\b/i];
 let inferredMpn="";
 for(const re of explicitPatterns){const m=hay.match(re);if(m?.[1]&&!badMpn(m[1])){inferredMpn=m[1].trim();break}}
 const mpn=!badMpn(existing)?existing:inferredMpn;
 const brand=(shopish||componentBrand)?(inferredBrand||""):(inferredBrand||rawBrand);
 return{brand,mpn};
}
async function eurAmount(amount:any,currency:any){
 const value=Number(amount),from=String(currency||"EUR").trim().toUpperCase();
 if(!Number.isFinite(value)||value<=0)return null;
 if(!from||from==="EUR")return{value,currency:"EUR",rate:1,converted:false};
 try{
  const response=await fetch(`https://api.frankfurter.dev/v2/rate/${encodeURIComponent(from.toLowerCase())}/eur`,{cache:"no-store",headers:{Accept:"application/json"},signal:AbortSignal.timeout(8000)});
  const data:any=await response.json().catch(()=>null),rate=Number(data?.rate);
  if(response.ok&&Number.isFinite(rate)&&rate>0)return{value:Math.round(value*rate*100)/100,currency:"EUR",rate,converted:true};
 }catch{}
 return null;
}
function inferredEbayCondition(product:any){
 const text=cleanEbayText([product?.condition,product?.title,product?.description].filter(Boolean).join(" ")).toLowerCase();
 if(/\b(used|pre[- ]?owned|second[- ]?hand|preloved|occasion|gebraucht|usato|utilisé|utilise)\b/.test(text))return"USED_GOOD";
 return"NEW";
}

function knownNumber(value:any){
 if(value==null||value==="")return null;
 const n=Number(value);return Number.isFinite(n)?n:null;
}

async function ebayPrepareCandidate(query:string,productId?:string,overrides?:{aspects?:Record<string,string[]>;categoryId?:string;brand?:string;price?:number;description?:string;imageUrls?:string[];condition?:"NEW"|"USED_GOOD";merchantLocationKey?:string}){
  const products=await ebayRawCatalog(query,"FR",40);
  const shallowProduct=(productId?products.find((p:any)=>String(p?.id||"")===productId):null)||
    products.find((p:any)=>p?.id&&p?.title&&p?.image&&Number(p?.price)>0);
  if(!shallowProduct)return{ok:false,error:"YNOT_PRODUCT_NOT_FOUND"};
  const hydrated=await hydrateEbayCatalogueProduct(shallowProduct);
  const identity=specialistIdentity(hydrated);
  let product={...hydrated,brand:overrides?.brand?.trim()||identity.brand||hydrated.brand,mpn:identity.mpn||hydrated.mpn};
  const fx=await eurAmount(product?.supplierPrice??product?.price,product?.currency);
  if(fx){
    const originalCurrency=String(product?.currency||"EUR").toUpperCase();
    const originalSupplier=Number(product?.supplierPrice??product?.price);
    const sourcePrice=Number(product?.price);
    const ratio=Number.isFinite(originalSupplier)&&originalSupplier>0&&Number.isFinite(sourcePrice)?sourcePrice/originalSupplier:1;
    product={...product,
      originalCurrency,
      originalPrice:product?.price,
      originalSupplierPrice:product?.supplierPrice,
      supplierPrice:fx.value,
      price:Math.round(fx.value*ratio*100)/100,
      retailPrice:product?.retailPrice!=null?Math.round(Number(product.retailPrice)*fx.rate*100)/100:product?.retailPrice,
      currency:"EUR",
      fxRateToEur:fx.rate
    };
  }

  const specialistPricing=ebaySpecialistRetail(product,query);
  const ebayRetailPrice=Number.isFinite(Number(specialistPricing.retail))&&Number(specialistPricing.retail)>0
    ?Number(specialistPricing.retail)
    :Number(product.price);

  const [taxonomy,readiness]=await Promise.all([
    getEbayCategoryPreview(product,query,"EBAY_FR",overrides?.categoryId),
    getEbayReadiness("EBAY_FR")
  ]);

  const rawOrigin=cleanEbayText(product?.shipFromCountry||product?.originCountry||product?.merchantCountry||product?.countryOfOrigin);
  const storedOrigin=await storedEbayOrigin(String(product.id||""));
  const detectedOrigin=storedOrigin||(
    rawOrigin
      ?{country:rawOrigin,postalCode:cleanEbayText(product?.shipFromPostalCode),city:cleanEbayText(product?.shipFromCity),state:cleanEbayText(product?.shipFromState),verified:true,method:"catalog-field"}
      :await detectShopifyOrigin(String(product.id||""),"FR",cleanEbayText(product?.title))
  );
  const sourceOrigin=cleanEbayText(detectedOrigin.country).toUpperCase();
  const originPostalCode=cleanEbayText(product?.shipFromPostalCode||detectedOrigin.postalCode);
  const originCity=cleanEbayText(product?.shipFromCity||detectedOrigin.city);
  const originState=cleanEbayText(product?.shipFromState||detectedOrigin.state);
  const bgLovech=sourceOrigin==="BG"&&originPostalCode==="5500";
  const canonicalOriginCity=bgLovech?"Lovech":originCity;
  const canonicalOriginAddressLine1=bgLovech?"Ul. Ilinden 9":"";
  const originVerified=Boolean(detectedOrigin.verified&&sourceOrigin);

  let matchingLocation=(readiness.locations||[]).find((x:any)=>{
    const a=x?.location?.address||{};
    if(String(a?.country||"").toUpperCase()!==sourceOrigin)return false;
    if(originPostalCode&&String(a?.postalCode||"").trim()!==originPostalCode)return false;
    if(canonicalOriginCity&&String(a?.city||"").trim().toLowerCase()!==canonicalOriginCity.toLowerCase())return false;
    if(bgLovech&&String(a?.addressLine1||"").trim().toLowerCase()!==canonicalOriginAddressLine1.toLowerCase())return false;
    if(originState&&String(a?.stateOrProvince||"").trim().toLowerCase()!==originState.toLowerCase())return false;
    return Boolean((originPostalCode||canonicalOriginCity)&&String(x?.merchantLocationKey||"").trim());
  })||null;

  if(originVerified&&(!matchingLocation||!String(matchingLocation?.merchantLocationKey||"").trim())&&(originPostalCode||(originCity&&originState))){
    try{
      matchingLocation=await ensureEbayInventoryLocationForOrigin({
        country:sourceOrigin,
        postalCode:originPostalCode||null,
        city:canonicalOriginCity||null,
        state:originState||null,
        addressLine1:canonicalOriginAddressLine1||null,
        name:`${cleanEbayText(product.brand)||"YNOT"} supplier`
      });
    }catch{}
  }

  const providedAspects=overrides?.aspects||{};
  const combinedAspects:Record<string,string[]>={...taxonomy.aspects};
  for(const [name,values] of Object.entries(providedAspects)){
    const actualName=[...taxonomy.requiredAspects,...Object.keys(combinedAspects)].find((x:string)=>x.toLocaleLowerCase()===name.toLocaleLowerCase())||name;
    const cleanValues=values.map(cleanEbayText).filter(Boolean);
    if(cleanValues.length)combinedAspects[actualName]=cleanValues;
  }
  if(overrides?.brand?.trim()){
    const brandKey=[...taxonomy.requiredAspects,...Object.keys(combinedAspects)].find((x:string)=>/^(brand|marque|marke)$/i.test(x))||"Marque";
    combinedAspects[brandKey]=[overrides.brand.trim()];
  }
  taxonomy.aspects=combinedAspects;
  taxonomy.missingRequiredAspects=taxonomy.requiredAspects.filter((name:string)=>!combinedAspects[name]?.length);
  if(overrides?.merchantLocationKey){const found=(readiness.locations||[]).find((x:any)=>String(x?.merchantLocationKey||"")===overrides.merchantLocationKey);if(!found||!matchingLocation||String(found.merchantLocationKey)!==String(matchingLocation.merchantLocationKey))return{ok:false,error:"EBAY_SHIP_FROM_LOCATION_NOT_VERIFIED_FOR_PRODUCT"};matchingLocation=found;}
  const finalEbayPrice=overrides?.price??ebayRetailPrice;
  const eligibility=evaluateEbayEligibility({
    shipsTo:true,
    sellerReady:readiness.ready,
    categoryDomainOk:taxonomy.categoryDomainOk===true,
    missingRequiredAspects:taxonomy.missingRequiredAspects,
    originVerified:Boolean(originVerified&&matchingLocation),
    deliveryDaysMax:knownNumber(product?.deliveryDaysMax),
    shippingCost:knownNumber(product?.shippingCost),
    supplierPrice:Number.isFinite(Number(product?.supplierPrice))?Number(product.supplierPrice):null,
    retailPrice:finalEbayPrice,
    available:product?.available!==false
  });

  const description=overrides?.description?.trim()||buildEbayDescription(product,taxonomy,sourceOrigin);
  const imageUrls=overrides?.imageUrls?.length?[...new Set(overrides.imageUrls.filter((v:string)=>/^https:\/\//i.test(v)))].slice(0,12):uniqueEbayImages(product);
  const defaults={
    merchantLocationKey:matchingLocation?.merchantLocationKey||"",
    fulfillmentPolicyId:readiness.fulfillmentPolicies?.[0]?.id||"",
    paymentPolicyId:readiness.paymentPolicies?.[0]?.id||"",
    returnPolicyId:readiness.returnPolicies?.[0]?.id||""
  };
  const item={
    sku:`YNOT-FR-${String(product.id||"").replace(/[^a-zA-Z0-9_-]/g,"").slice(-30)}`,
    title:cleanEbayText(product.title).slice(0,80),
    description,
    imageUrls,
    quantity:1,
    price:finalEbayPrice,
    currency:"EUR",
    categoryId:taxonomy.categoryId,
    marketplaceId:"EBAY_FR" as const,
    condition:overrides?.condition||inferredEbayCondition(product),
    brand:cleanEbayText(product.brand)||undefined,
    mpn:cleanEbayText(product.mpn)||undefined,
    aspects:taxonomy.aspects,
    ...defaults
  };
  return{
    ok:true,query,product:{
      id:product.id,title:product.title,brand:product.brand,source:product.source,url:product.url,
      price:finalEbayPrice,currency:"EUR",originalCurrency:(product as any).originalCurrency||product.currency,image:product.image,
      catalogueRetailPrice:Number(product.price),
      supplierPrice:specialistPricing.supplierPrice,
      ebaySpecialistPricing:specialistPricing
    },
    shipping:{shipsToFrance:true,sourceOrigin:sourceOrigin||null,originPostalCode:originPostalCode||null,originCity:canonicalOriginCity||null,originState:originState||null,originAddressLine1:canonicalOriginAddressLine1||null,originVerified,locationReady:Boolean(matchingLocation),deliveryDaysMax:eligibility.deliveryDaysMax,shippingCost:eligibility.shippingCost},
    ebay:{marketplaceId:"EBAY_FR",categoryId:taxonomy.categoryId,categoryName:taxonomy.categoryName,categoryDomainOk:taxonomy.categoryDomainOk,missingRequiredAspects:taxonomy.missingRequiredAspects,sellerReady:readiness.ready,condition:item.condition},
    eligibility:{publishable:eligibility.publishable,blockers:eligibility.blockers,warnings:eligibility.warnings,marginPct:eligibility.marginPct},
    item
  };
}

async function promotedProducts(niche: string, limit: number) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return [];
  const clean = niche.replace(/[^a-z0-9 _-]/gi, "");
  const params = new URLSearchParams({
    select: "id,source,source_product_id,merchant_name,source_url,title,description,image_urls,supplier_currency,ynot_price,category,variants,research_status,research_score,research_reasons,availability_status,tiktok_eligible,last_research_at",
    research_status: "eq.approved",
    order: "research_score.desc.nullslast,last_research_at.desc.nullslast",
    limit: String(Math.min(12, limit)),
  });
  if (clean.trim()) params.set("or", `(category.ilike.*${clean}*,title.ilike.*${clean}*)`);
  const res = await fetch(`${url.replace(/\/$/, "")}/rest/v1/ynot_sellable_products?${params}`, {
    headers: { apikey: key, Authorization: `Bearer ${key}` }, cache: "no-store",
  });
  if (!res.ok) throw new Error(`PROMOTION_CATALOG_${res.status}`);
  return res.json();
}

function supabaseServer() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("SUPABASE_SERVER_NOT_CONFIGURED");
  return { url: url.replace(/\/$/, ""), key };
}

async function dbRows(path: string, init?: RequestInit) {
  const { url, key } = supabaseServer();
  const res = await fetch(`${url}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      Prefer: "return=representation",
      ...(init?.headers || {}),
    },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`YNOT_DB_${res.status}`);
  const body = await res.text();
  return body ? JSON.parse(body) : [];
}

function classifyEbayPublishError(error:any){
 const message=cleanEbayText(error instanceof Error?error.message:error);
 const code=(message.match(/errorId=(\d+)/i)?.[1]||message.match(/\b(\d{4,6})\b/)?.[1]||"").trim();
 const lower=message.toLowerCase();
 let errorClass="unknown",retryable=false;
 if(/internal|temporar|timeout|429|rate.?limit|service unavailable|gateway/i.test(lower)){errorClass="transient_ebay";retryable=true}
 else if(/location|merchantlocationkey|25012|address|postal/i.test(lower))errorClass="origin_location";
 else if(/category|taxonomy|categoryid/i.test(lower))errorClass="category";
 else if(/aspect|required|item specific|specifics/i.test(lower))errorClass="required_aspect";
 else if(/brand|marque|manufacturer/i.test(lower))errorClass="brand";
 else if(/condition|used|new\b/i.test(lower))errorClass="condition";
 else if(/currency|price|amount/i.test(lower))errorClass="price_currency";
 else if(/policy|fulfillment|payment|return/i.test(lower))errorClass="business_policy";
 else if(/sku|offer|duplicate|25713|25001/i.test(lower))errorClass="offer_inventory";
 else if(/image|picture|photo/i.test(lower))errorClass="image";
 return{errorClass,errorCode:code||null,errorMessage:message,retryable};
}
async function logEbayPublishAttempt(input:any){
 try{
  const row={
   query:input?.query||null,
   product_id:input?.product?.id?String(input.product.id):null,
   product_title:input?.product?.title||null,
   stage:input?.stage||"publish",
   status:input?.status||"failed",
   error_class:input?.errorClass||null,
   error_code:input?.errorCode||null,
   error_message:input?.errorMessage||null,
   error_details:input?.errorDetails||{},
   listing_id:input?.listingId||null,
   sku:input?.sku||null,
   marketplace_id:"EBAY_FR",
   retryable:Boolean(input?.retryable),
   retry_count:Number(input?.retryCount||0),
   payload_snapshot:input?.payload||{}
  };
  await dbRows("ynot_ebay_publish_log",{method:"POST",body:JSON.stringify(row)});
 }catch{}
}

async function previousCreatives(productId: string, limit: number) {
  const ids = encodeURIComponent(JSON.stringify([productId]));
  return dbRows(`ynot_ad_creatives?source_product_ids=cs.${ids}&select=id,source_product_ids,template_key,aspect_ratio,hook,primary_text,headline,cta,voice_script,payload,status,quality_score,render_url,thumbnail_url,destination_url,created_at,updated_at&order=created_at.desc&limit=${limit}`);
}

async function creativePerformance(productId: string, limit: number) {
  const creatives = await previousCreatives(productId, 50);
  if (!creatives.length) return { product_id: productId, creatives: [], performance: [] };
  const creativeIds = creatives.map((c: any) => c.id).join(",");
  const performance = await dbRows(`ynot_ad_performance?creative_id=in.(${creativeIds})&select=creative_id,campaign_id,platform,date,impressions,clicks,spend,saves,product_opens,add_to_bag,purchases,revenue,metadata&order=date.desc&limit=${limit}`);
  return { product_id: productId, creatives, performance };
}

function researchedDto(p: any) {
  return {
    id: p.id,
    source_product_id: p.source_product_id,
    title: p.title,
    brand: p.merchant_name,
    description: p.description || null,
    category: p.category || "other",
    price: p.ynot_price,
    currency: p.supplier_currency,
    images: Array.isArray(p.image_urls) ? p.image_urls : [],
    image: Array.isArray(p.image_urls) ? p.image_urls[0] : null,
    variants: Array.isArray(p.variants) ? p.variants : [],
    url: p.source_url,
    source: p.source,
    research_status: p.research_status,
    research_score: p.research_score,
    research_reasons: p.research_reasons,
    availability_status: p.availability_status,
    tiktok_eligible: p.tiktok_eligible,
    last_research_at: p.last_research_at,
  };
}

export function makeHandler(basePath="/api") {
  return createMcpHandler(
    (server) => {
      server.tool(
        "discover_free_buyer_signals",
        "Find free, attributable recent public research signals about home furnishing demand, moving, rental setup, and newly leasing apartments in UK/US. Results are NOT verified individuals, personal contact lists, or permission to message. Never mass-message people; only reply where community rules permit or contact public business offices with relevant individual proposals.",
        {country:z.enum(["UK","US"]).default("US"),intent:z.enum(["wanted","moving","apartment","rental"]).default("wanted"),limit:z.number().int().min(1).max(30).default(15)},
        async ({country,intent,limit})=>text(await discoverBuyerSignals({country,intent,limit}))
      );

      server.tool(
        "get_buyer_radar_queue",
        "Read saved free UK/US public buyer-research signals collected by YNOT hourly cron. These are NOT verified buyers or consent to contact. Use with choose_buyer_outreach_channel, search_catalogue and source verification before drafting.",
        {limit:z.number().int().min(1).max(150).default(40),country:z.enum(["UK","US"]).optional()},
        async ({limit,country})=>{const rows=await getBuyerSignals(limit);return text({items:country?rows.filter(r=>r.country===country):rows,approval_required:true,published:0,messages_sent:0})}
      );

      server.tool(
        "choose_buyer_outreach_channel",
        "Score a verified public buyer need, identify the most appropriate channel and outreach angle for Grok. Returns a draft-only or approval-required action; never sends or publishes. Do not infer consent from addresses, sale records, or publicly displayed personal data.",
        {
          source:z.string().min(2).max(120),url:z.string().url(),summary:z.string().min(10).max(1400),
          country:z.enum(["UK","US"]),
          kind:z.enum(["explicit_request","apartment_development","real_estate_agent","rental_operator","recent_sale","general_discussion"]),
          permission:z.enum(["public_reply_allowed","business_email_public","opt_in","unknown","no_contact"]).default("unknown"),
          product_category:z.string().max(80).optional(),budget:z.string().max(80).optional()
        },
        async (opportunity)=>text(chooseBuyerChannel(opportunity))
      );

      server.tool(
        "get_buyer_outreach_playbook",
        "Get source-specific free buyer research, product match and permitted publishing playbook. No paid providers or private homeowner contact enrichment. This does not start a background job or send external messages.",
        {},
        async ()=>text({
          aim:"Bring new-home buyers, renters and rental operators to YNOT through useful, relevant outreach rather than unsolicited bulk messages.",
          discovery:[
            {tool:"discover_free_buyer_signals",sources:"public news/search RSS",status:"research-only"},
            {tool:"threads_search_public",sources:"connected Threads API",status:"subject to API access and quotas"},
            {tool:"find_recent_home_sales",sources:"UK Land Registry; selected US county lookup",status:"UK potentially delayed; US is discovery not transactions"},
            {source:"Reddit, BiggerPockets, public wanted ads, Airbnb communities",status:"manual or permitted API integration still required; do not assume scraping or bot posting permission"}
          ],
          workflow:["Check source freshness and source URL","Confirm explicit buyer intent rather than an article or real-estate advertisement","Do not collect personal phones/emails from residential addresses","Match up to three YNOT products using search_catalogue, confirm shipping/availability","Draft genuinely useful platform-appropriate response","Use threads_publish_text only for the connected YNOT account and approved posts; replies to others require compliant permissions and non-spam behavior","For apartment leasing offices, use public business channels and relevant one-to-one proposals; log opt-outs","Do not auto-publish unrelated promotional replies or spend on paid services"],
          automation:"Grok MCP is request-response. Always-on autonomous Grok actions require an external authorized scheduler/worker and channel credentials; this MCP tool does not wake Grok.",
          free_policy:"Never call paid Apify actors, paid lead databases, ad spending, or enrichment without prior approval."
        })
      );

      server.tool(
        "find_recent_home_sales",
        "Research recently sold homes for YNOT by location. UK: query official HM Land Registry Price Paid Data (England and Wales; delayed registrations). US: identify official county record search routes, not invented transactions or homeowner contacts. This is market research, not a permission to contact residents.",
        {country:z.enum(["UK","US"]),area:z.string().min(2).max(100),days:z.number().int().min(7).max(365).default(90),limit:z.number().int().min(1).max(20).default(10)},
        async ({country,area,days,limit})=>{
          if(country==="US"){
            const counties=[
              {match:/charlotte|mecklenburg/i,url:"https://www.mecknc.gov/deeds",name:"Mecklenburg County Register of Deeds"},
              {match:/austin|travis/i,url:"https://countyclerk.traviscountytx.gov/departments/recording/real-property/",name:"Travis County Clerk"}
            ];
            const found=counties.find(x=>x.match.test(area));
            return text({country,area,verified_transactions:[],live_query_performed:false,status:"county_source_required",source:found?{name:found.name,url:found.url}:null,directions:"US property sales are recorded by county. Identify the relevant county recorder or assessor, consult its public transaction records and validate recording date. Do not invent sales, property owners or contact details.",contact_policy:"Use public agent/developer business contacts or opt-in homeowner introductions; no personal-contact harvesting."});
          }
          const safeArea=area.trim().replace(/[\\\"']/g," ").slice(0,90);
          const date=new Date(Date.now()-days*86400000).toISOString().slice(0,10);
          const sparql=`PREFIX ppd: <http://landregistry.data.gov.uk/def/ppi/>
PREFIX common: <http://landregistry.data.gov.uk/def/common/>
PREFIX xsd: <http://www.w3.org/2001/XMLSchema#>
SELECT ?price ?date ?property ?street ?town ?district ?county WHERE {
 ?tx ppd:pricePaid ?price; ppd:transactionDate ?date; ppd:propertyAddress ?address.
 ?address common:town ?town.
 OPTIONAL { ?address common:paon ?property }
 OPTIONAL { ?address common:street ?street }
 OPTIONAL { ?address common:district ?district }
 OPTIONAL { ?address common:county ?county }
 FILTER(?date >= "${date}"^^xsd:date)
 FILTER(CONTAINS(LCASE(STR(?town)), LCASE("${safeArea}")) || CONTAINS(LCASE(STR(?district)), LCASE("${safeArea}")))
} ORDER BY DESC(?date) LIMIT ${limit}`;
          try{
            const url="https://landregistry.data.gov.uk/landregistry/query?query="+encodeURIComponent(sparql);
            const response=await fetch(url,{headers:{Accept:"application/sparql-results+json"},signal:AbortSignal.timeout(18000),cache:"no-store"});
            if(!response.ok)throw Error("LAND_REGISTRY_HTTP_"+response.status);
            const data=await response.json();
            const rows=(data?.results?.bindings||[]).map((x:any)=>Object.fromEntries(Object.entries(x).map(([k,v])=>[k,(v as any).value])));
            return text({country,area,days,source:"HM Land Registry Price Paid Data",source_url:"https://landregistry.data.gov.uk/app/ppd/",registration_delay_possible:true,count:rows.length,transactions:rows,owner_contact_information_included:false});
          }catch(e:any){return text({country,area,status:"official_source_temporarily_unavailable",error:String(e?.message||e).slice(0,120),source_url:"https://landregistry.data.gov.uk/app/ppd/",transactions:[],note:"No transactions verified. Do not claim any property sold based on this response."})}
        }
      );
      server.tool(
        "find_homebuyer_contact_channels",
        "Find compliant paths to reach recent homebuyers: professional estate agents, homebuilders, relocation companies and opt-in programs, not private purchaser identity or personal contact enrichment.",
        {country:z.enum(["UK","US"]),area:z.string().min(2).max(100)},
        async ({country,area})=>text({country,area,contact_routes:["Independent estate agents with public business websites","New-development sales offices and homebuilders","Relocation providers","Opt-in furnishing or move-in offers","Location-based marketing where legally permitted"],required_evidence:["Current business website and public professional contact","New-build or recently sold activity with source URL","Permission or suitable legal basis for outreach"],research_queries:[`estate agents new home buyers ${area}`,`new build developers sales office ${area}`,`relocation services ${area}`],status:"research_plan_only",note:"No contacts have been retrieved or verified; corroborate findings and do not infer private new owners from property transaction data."})
      );
      server.tool(
        "get_grok_product_queue",
        "Read YNOT retail offers selected in Room. Before analyzing or drafting, use product.listing_view as the customer-facing YNOT offer; product.provenance is compliance evidence, NOT the seller identity. Never present the supplier storefront as the listing owner. Keep source maker facts for Etsy eligibility and accurate mandatory disclosures. The seller is YNOT. The seller identity is not a review decision. When drafting a listing, use YNOT as the shop/seller; do not automatically place upstream merchant names in the listing title, promotional description, or SEO tags. Retain truthful manufacturer and origin details internally and disclose them wherever required for accurate buyer information or marketplace compliance. Never relabel another manufacturer as YNOT-made. Original brand is NOT an automatic disqualification. Assess Etsy policy eligibility separately from eBay commercial viability. For Etsy, reseller branding alone does not establish original design, vintage status, or craft-supply status. For eBay, outside manufacturers are ordinarily allowed; check origin, rights, shipping, duties, margins and fulfilment. A failure for Etsy must not cause an eBay rejection. Use needs_evidence if crucial facts are unverified. Never automatically publish.",
        {limit:z.number().int().min(1).max(100).default(25),status:z.enum(["pending","in_review","reviewed","rejected","all"]).default("pending")},
        async ({limit,status}) => {
          const rows=await listGrokProducts(100);
          const selected=rows.filter(row=>status==="all"||row.status===status).slice(0,limit);
          return text({seller:"YNOT",seller_role:"retailer",seller_identity_locked:true,original_supplier_kept_in:"product.provenance",status_filter:status,count:selected.length,products:selected});
        }
      );
      server.tool(
        "acknowledge_grok_product",
        "Explicitly confirm Grok Bot received a queued YNOT Room product and started reviewing it. Only call after Grok has received the product; this is the source of truth for Received by Grok.",
        {queue_id:z.string().uuid()},
        async ({queue_id})=>{
          const current=(await listGrokProducts(100)).find(row=>row.id===queue_id&&row.status==="pending");const rows=current?[await updateGrokProduct(queue_id,{status:"in_review"})]:[];
          return text({acknowledged:rows.length>0,queue_id,status:rows.length?"in_review":"unchanged",seller:"YNOT",seller_identity_locked:true});
        }
      );
      server.tool(
        "submit_grok_product_review",
        "Save marketplace assessment without publishing. Do not reject solely because original_brand differs from YNOT: YNOT is retailer, not necessarily maker. Etsy and eBay require separate decisions; Etsy rejection alone does not reject eBay. Use decision=needs_evidence when facts such as maker, shipping origin or duties still require verification. Retry transient storage errors; do not mark unverified items rejected.",
        {queue_id:z.string().uuid(),eligible:z.boolean().optional(),decision:z.enum(["reviewed","rejected","needs_evidence"]).optional(),reason:z.string().min(5).max(3000),category:z.string().max(150).optional(),evidence:z.array(z.string().max(500)).max(12).default([])},
        async (input) => {
          const status=input.decision||(input.eligible===true?"reviewed":input.eligible===false?"rejected":"needs_evidence");
          const review={eligible:status==="reviewed",decision:status,reason:input.reason,category:input.category||null,evidence:input.evidence,reviewed_at:new Date().toISOString(),etsy_publish_approved:false};
          const saved=await updateGrokProduct(input.queue_id,{status,review});
          return text({saved:!!saved,status,review,publication_enabled:false,seller:"YNOT",seller_identity_locked:true,review_changes_seller:false});
        }
      );
      server.tool(
        "get_growth_campaign_brief",
        "Read the authoritative YNOT Growth creative-campaign operating contract. Grok Bot should call this before starting a new creative campaign or when campaign state is unclear.",
        {},
        async () => text({
          system: "YNOT Growth Creative Engine",
          role: "Grok Bot is the creative campaign orchestrator. YNOT is the source of truth for products, creative records, generation jobs, generated assets, approvals, posting state and performance.",
          connection: {
            transport: "MCP over the deployed YNOT /api/mcp endpoint",
            product_source: "YNOT MCP / live YNOT catalogue",
            generation_provider: "grok-imagine",
            asset_destination: "YNOT generated asset records and Growth dashboard"
          },
          triggers: {
            manual_campaign: "When the user says start/run/create a campaign for a niche, begin this workflow.",
            product_campaign: "When the user names or selects products, use those exact products instead of discovering replacements.",
            niche_campaign: "When only a niche is supplied, do not independently choose the campaign products. Ask YNOT for ranked candidates and use only products explicitly selected in the YNOT Growth UI or explicitly named by the user.",
            approved_creative: "When a creative becomes approved in YNOT, enhance the production prompt and create a generation job.",
            generated_asset: "When generated assets are available, inspect them, record a structured review, and request regeneration only when needed.",
            posting: "Do not publish or spend automatically unless YNOT explicitly exposes an approved posting action and the user/campaign has enabled it."
          },
          campaign_flow: [
            "1. Read this brief.",
            "2. Resolve the niche, objective, platforms, language and requested product count.",
            "3. For niche campaigns, treat YNOT-ranked/manual selection as authoritative. Grok must not invent a better five. Use get_products_to_promote only as research context, not as final campaign selection.",
            "4. Use the exact selected product IDs from YNOT or the exact products named by the user. If no products have been selected, stop at candidate research and do not create campaign creatives.",
            "5. For each product, create intentionally different creative branches such as UGC testimonial, problem/solution, aesthetic showcase, trend/native-social, comparison/reviewer and direct-response.",
            "6. Before creating anything, call get_previous_creatives and get_creative_performance where useful so branches are not near-duplicates.",
            "7. Build a high-detail prompt pack for every branch: audience, hook, scene, avatar/persona, image prompt, video prompt, script/voice, camera behavior, pacing, CTA, platform notes and product-fidelity constraints.",
            "8. Call save_creative for each branch/variant so every concept exists in YNOT before media generation.",
            "9. Wait for YNOT human approval unless the campaign state explicitly says otherwise.",
            "10. For approved creatives, create the image-first generation prompt: preserve the real product, generate a realistic UGC/lifestyle still, then use the approved still as the visual anchor for the video.",
            "11. Call create_generation_job with provider grok-imagine and the strongest production prompt.",
            "12. As assets arrive, call get_generated_assets/get_generation_job, review them, and save review results with review_generated_video.",
            "13. If an asset needs changes, call request_regeneration with a materially improved prompt.",
            "14. Keep all outputs, prompts, lineage and status in YNOT so the Growth dashboard remains the source of truth."
          ],
          product_selection_policy: {
            owner: "YNOT",
            grok_role: "creative director only",
            rule: "Grok must not choose final campaign products from popularity/search intuition. YNOT ranks candidates from product-score signals and the human selects the final set.",
            ranking_signals: ["visual_distinctiveness","image_quality","image_variety","offer_clarity","niche_relevance","ynot_signal","social_proof","metadata_quality"]
          },
          default_campaign: {
            products: 5,
            branches_per_product: 5,
            variants_per_branch: 2,
            aspect_ratio: "9:16",
            strategy: "image-first then video",
            approval_mode: "human-review",
            destination: "YNOT Growth dashboard"
          },
          quality_rules: [
            "Do not create near-identical branches.",
            "Preserve product silhouette, color, material and important visual details from the supplied YNOT product images.",
            "Use the real product image as a reference whenever generation supports it.",
            "Make UGC feel believable: natural lighting, realistic hands/body language, credible environments and native social pacing.",
            "Every branch must differ in hook, audience, persona, scene, pacing, camera language or CTA.",
            "Never substitute a different product because generation is easier."
          ],
          required_tools: [
            "get_products_to_promote",
            "get_product",
            "get_product_images",
            "get_previous_creatives",
            "get_creative_performance",
            "save_creative",
            "get_approved_creatives",
            "create_generation_job",
            "get_generation_job",
            "get_generated_assets",
            "review_generated_video",
            "request_regeneration"
          ]
        })
      );

      server.tool(
        "get_pending_campaign_creatives",
        "Get YNOT Creative Factory branches that were launched from the Growth campaign UI and still need Grok to create the full prompt pack.",
        {limit:z.number().int().min(1).max(100).default(50)},
        async ({limit}) => text({
          creatives: await dbRows(`ynot_ad_creatives?status=eq.draft&template_key=eq.grok-campaign&payload->>prompt_status=eq.needs_grok&select=id,source_product_ids,headline,aspect_ratio,payload,created_at&order=created_at.asc&limit=${limit}`)
        })
      );

      server.tool(
        "complete_campaign_prompt_pack",
        "Write Grok's production prompt pack back onto a Creative Factory branch. This moves the branch from draft to human review; it does not generate media or publish.",
        {
          creative_id:z.string().uuid(),
          hook:z.string().min(2).max(500),
          headline:z.string().min(2).max(300),
          audience:z.string().min(2).max(1000),
          avatar_type:z.string().min(2).max(300),
          visual_style:z.string().min(2).max(1000),
          image_prompt:z.string().min(20).max(12000),
          video_prompt:z.string().min(20).max(12000),
          script:z.string().min(2).max(5000),
          caption:z.string().max(3000).default(""),
          cta:z.string().max(100).default("View on YNOT"),
          platform_notes:z.record(z.unknown()).optional()
        },
        async (input) => {
          const existing=await dbRows(`ynot_ad_creatives?id=eq.${encodeURIComponent(input.creative_id)}&select=id,payload,status,template_key&limit=1`);
          const row=existing[0];
          if(!row||row.template_key!=="grok-campaign") return text({saved:false,error:"CAMPAIGN_CREATIVE_NOT_FOUND"});
          const payload={...(row.payload||{}),audience:input.audience,avatar_type:input.avatar_type,visual_style:input.visual_style,image_prompt:input.image_prompt,video_prompt:input.video_prompt,caption:input.caption,platform_notes:input.platform_notes||{},prompt_status:"ready_for_review",prompt_completed_by:"grok"};
          const rows=await dbRows(`ynot_ad_creatives?id=eq.${encodeURIComponent(input.creative_id)}`,{method:"PATCH",body:JSON.stringify({hook:input.hook,headline:input.headline,cta:input.cta,voice_script:input.script,payload,status:"review",updated_at:new Date().toISOString()})});
          return text({saved:true,approval_required:true,creative:rows[0]||null});
        }
      );

      server.tool(
        "search_catalogue",
        "Search YNOT's own indexed product catalogue. Request up to 100 products per page and pass next_cursor on subsequent requests until has_next_page is false. Use YNOT product URLs for recommendations. Verify current merchant availability.",
        {
          query: z.string().max(200).default(""),
          category: z.string().max(40).optional(),
          country: z.string().length(2).default("FR"),
          source: z.enum(["ynot","shopify", "amazon", "all"]).default("ynot"),
          limit: z.number().int().min(1).max(100).default(60),
          cursor: z.string().min(1).max(4000).optional(),
        },
        async ({ query, country, source, limit,cursor,category }) => { const result=await catalog(query,country.toUpperCase(),source,limit,cursor,category);return text({...result,products:(result.products||[]).map((p:any)=>({...p,...marketplaceIdentity(p)}))}); }
      );

      server.tool(
        "discover_shopify_products",
        "Explore YNOT indexed catalogue using multiple searches. Deduplicates products, preserves YNOT product URLs and reports each search's continuation. Research only; no publishing.",
        {
          queries:z.array(z.string().min(2).max(160)).min(1).max(8),
          country:z.string().length(2).default("FR"),
          per_query:z.number().int().min(5).max(100).default(60),
          limit:z.number().int().min(5).max(120).default(80)
        },
        async({queries,country,per_query,limit})=>{
          const searches=await Promise.allSettled([...new Set(queries.map(q=>q.trim()).filter(Boolean))].slice(0,8).map(async query=>{
            const data=await catalog(query,country.toUpperCase(),"shopify",per_query);
            return{query,products:data.products||[],error:data.error||null,next_cursor:data.next_cursor||null,has_next_page:data.has_next_page===true};
          }));
          const used=new Set<string>();const results:any[]=[];const searchSummary:any[]=[];
          for(let i=0;i<searches.length;i++){
            const item=searches[i];
            if(item.status!=="fulfilled"){searchSummary.push({query:queries[i],count:0,error:"SOURCE_UNAVAILABLE"});continue}
            searchSummary.push({query:item.value.query,count:item.value.products.length,error:item.value.error,next_cursor:item.value.next_cursor,has_next_page:item.value.has_next_page});
            for(const product of item.value.products){
              const key=String(product.id||product.url||"").toLowerCase();
              if(!key||used.has(key))continue;
              used.add(key);results.push({...product,...marketplaceIdentity(product),discovered_for:item.value.query});
            }
          }
          return text({country:country.toUpperCase(),total:Math.min(limit,results.length),searched:searchSummary,products:results.slice(0,limit),note:"Real current catalogue results. Validate availability, competitive pricing and merchant suitability before promoting."});
        }
      );

      server.tool(
        "shopify_catalog_page",
        "Page through real Shopify Global Catalog results in YNOT. Use next_cursor repeatedly to explore hundreds or thousands of products across calls without a total discovery ceiling. Read-only; product availability varies.",
        {
          query:z.string().min(2).max(160),
          country:z.string().length(2).default("FR"),
          cursor:z.string().min(1).max(4000).optional(),
          limit:z.number().int().min(5).max(80).default(60)
        },
        async({query,country,cursor,limit})=>{
          const base=appUrl();if(!base)return text({error:"YNOT_APP_URL_NOT_CONFIGURED"});
          const url=new URL("/api/catalog",base);
          url.searchParams.set("q",query);
          url.searchParams.set("country",country.toUpperCase());
          url.searchParams.set("source","shopify");
          url.searchParams.set("category_load","1");
          url.searchParams.set("limit",String(limit));
          if(cursor)url.searchParams.set("cursor",cursor);
          const response=await fetch(url,{cache:"no-store",signal:AbortSignal.timeout(25000)});
          if(!response.ok)return text({error:"SHOPIFY_PAGE_UNAVAILABLE",status:response.status});
          const data:any=await response.json();
          const products=Array.isArray(data?.products)?data.products:[];
          const page=data?.pagination||{};
          const nextCursor=[page.next_cursor,page.nextCursor,page.end_cursor,page.endCursor,page.cursor,page.page_info?.end_cursor,page.pageInfo?.endCursor].find(v=>typeof v==="string"&&v.length>0)||null;
          return text({query,country:country.toUpperCase(),count:products.length,products:products.slice(0,limit).map((p:any)=>({...marketplaceIdentity(p),id:p.id,title:p.title,brand:p.brand,price:p.price,currency:p.currency,image:p.image,source:p.source,merchant_url:p.url,ynot_url:ynotProductUrl(String(p.id||""),country.toUpperCase(),inferCategory(p),"mcp-discovery"),description:String(p.description||"").slice(0,220)})),next_cursor:nextCursor,has_next_page:Boolean(page.has_next_page??page.hasNextPage??nextCursor),error:data.error||null,note:"Pass next_cursor in the next call; use distinct queries to broaden catalogue discovery. Results are live, not a guarantee of stock or suitability."});
        }
      );

      server.tool(
        "get_product",
        "Get one real YNOT product from a bounded catalogue search, including description, category, variants, images and merchant URL.",
        {
          product_id: z.string().min(1),
          query: z.string().min(2).max(200),
          country: z.string().length(2).default("FR"),
          source: z.enum(["shopify", "amazon", "all"]).default("shopify"),
        },
        async ({ product_id, query, country, source }) => {
          const data = await catalog(query, country.toUpperCase(), source, 20);
          const product = data.products.find((p: Product) => String(p.id) === product_id);
          return text(product ? {...product,...marketplaceIdentity(product)} : { error: "PRODUCT_NOT_FOUND", product_id });
        }
      );

      server.tool(
        "get_product_images",
        "Return original product image URLs and merchant product URL for a real YNOT product.",
        {
          product_id: z.string().min(1),
          query: z.string().min(2).max(200),
          country: z.string().length(2).default("FR"),
          source: z.enum(["shopify", "amazon", "all"]).default("shopify"),
        },
        async ({ product_id, query, country, source }) => {
          const data = await catalog(query, country.toUpperCase(), source, 20);
          const product = data.products.find((p: Product) => String(p.id) === product_id);
          if (!product) return text({ error: "PRODUCT_NOT_FOUND", product_id });
          return text({
            product_id,
            title: product.title,
            brand: product.brand,
            images: product.images?.length ? product.images : product.image ? [product.image] : [],
            source_url: product.url,
          });
        }
      );

      server.tool(
        "get_products_to_promote",
        "Find bounded real YNOT products for creative exploration. For any customer-facing outreach, prefer candidates with a YNOT URL and use that URL instead of raw Shopify/merchant links. Never returns demo merchandise.",
        {
          niche: z.string().min(2).max(100),
          country: z.string().length(2).default("FR"),
          limit: z.number().int().min(1).max(30).default(12),
        },
        async ({ niche, country, limit }) => {
          const researched = await promotedProducts(niche, limit);
          if (researched.length >= limit) {
            return text({ niche, source: "ynot-researched-products", candidates: researched.map(researchedDto) });
          }
          const searchTerms=[niche,`${niche} accessories`,`${niche} premium`];
          const found=await Promise.allSettled(searchTerms.map(q=>catalog(q,country.toUpperCase(),"shopify",Math.min(30,limit))));
          const used=new Set<string>();
          const live=found.flatMap(result=>result.status==="fulfilled"?result.value.products:[]).filter(p=>{const key=String(p.id||p.url||"");if(!key||used.has(key))return false;used.add(key);return true});
          const candidates=[...researched.map(researchedDto),...live].slice(0,limit);
          if (!candidates.length) {
            return text({
              niche,
              source: "none",
              note: "No approved researched YNOT products or live Shopify candidates matched this niche.",
              candidates: [],
            });
          }
          return text({
            niche,
            source: researched.length?"ynot-researched-plus-shopify":"shopify-global-catalog",
            note: "No approved researched YNOT products matched yet; returning diversified real Shopify candidates for research.",
            candidates,
          });
        }
      );
      server.tool(
        "save_creative",
        "Save a structured YNOT creative hypothesis for human review. This does not generate media, schedule, publish or spend.",
        {
          product_id: z.string().min(1).max(300),
          hook: z.string().min(2).max(500),
          primary_text: z.string().max(3000).default(""),
          headline: z.string().max(300).default(""),
          cta: z.string().max(100).default("Learn more"),
          voice_script: z.string().max(5000).default(""),
          aspect_ratio: z.string().max(20).default("9:16"),
          destination_url: z.string().url().optional(),
          audience: z.string().max(1000).default(""),
          creative_concept: z.string().max(3000).default(""),
          video_prompt: z.string().max(6000).default(""),
          platform_notes: z.record(z.unknown()).optional(),
        },
        async (input) => {
          const payload = {
            source_product_ids: [input.product_id],
            template_key: "grok-mcp",
            aspect_ratio: input.aspect_ratio,
            hook: input.hook,
            primary_text: input.primary_text,
            headline: input.headline,
            cta: input.cta,
            voice_script: input.voice_script,
            destination_url: input.destination_url || null,
            status: "review",
            payload: {
              audience: input.audience,
              creative_concept: input.creative_concept,
              video_prompt: input.video_prompt,
              platform_notes: input.platform_notes || {},
              origin: "ynot-mcp",
              approval_required: true,
            },
          };
          const rows = await dbRows("ynot_ad_creatives", { method: "POST", body: JSON.stringify(payload) });
          return text({ saved: true, publishing_enabled: false, approval_required: true, creative: rows[0] || null });
        }
      );

      server.tool(
        "get_previous_creatives",
        "Read previous YNOT creative hypotheses for a product.",
        {
          product_id: z.string().min(1).max(300),
          limit: z.number().int().min(1).max(30).default(10),
        },
        async ({ product_id, limit }) => text({ product_id, creatives: await previousCreatives(product_id, limit) })
      );

      server.tool(
        "get_creative_performance",
        "Read recorded platform and commerce performance for creatives associated with a YNOT product. Returns evidence only; no inferred winner claims.",
        {
          product_id: z.string().min(1).max(300),
          limit: z.number().int().min(1).max(200).default(100),
        },
        async ({ product_id, limit }) => text(await creativePerformance(product_id, limit))
      );

      server.tool(
        "find_ad_opportunities",
        "Read YNOT product research scores as candidate signals for creative research. Scores are research signals, not sales predictions.",
        {
          query: z.string().max(100).default(""),
          limit: z.number().int().min(1).max(20).default(10),
        },
        async ({ query, limit }) => {
          const clean = query.replace(/[^a-z0-9 _-]/gi, "").trim();
          const filter = clean ? `&or=(title.ilike.*${encodeURIComponent(clean)}*,source.ilike.*${encodeURIComponent(clean)}*)` : "";
          const rows = await dbRows(`ynot_ad_product_scores?select=source,product_id,title,product_url,image_url,price,currency,image_quality,image_variety,visual_distinctiveness,offer_clarity,niche_relevance,metadata_quality,social_proof,ynot_signal,advertability_score,metadata,scored_at${filter}&order=advertability_score.desc.nullslast&limit=${limit}`);
          return text({ query, note: "Research signals only; not evidence of sales performance.", opportunities: rows });
        }
      );

      server.tool("get_approved_creatives","Get approved YNOT creatives that are ready for prompt enhancement or generation.",{limit:z.number().int().min(1).max(30).default(10)},async({limit})=>text({creatives:await dbRows(`ynot_ad_creatives?status=eq.approved&select=id,source_product_ids,hook,headline,voice_script,payload,destination_url,status,created_at&order=created_at.asc&limit=${limit}`)}));

      server.tool("create_generation_job","Create an approval-gated generation job. Use the enhanced production prompt when supplied; this does not call a video provider or publish.",{creative_id:z.string().uuid(),provider:z.string().max(80).default("grok-imagine"),enhanced_prompt:z.string().min(20).max(12000),source_prompt:z.string().max(6000).default(""),product_context:z.record(z.unknown()).optional()},async(input)=>{const creative=await dbRows(`ynot_ad_creatives?id=eq.${encodeURIComponent(input.creative_id)}&select=id,status,payload&limit=1`);if(!creative[0]||creative[0].status!=="approved")return text({created:false,error:"CREATIVE_NOT_APPROVED"});const rows=await dbRows("ynot_generation_jobs",{method:"POST",body:JSON.stringify({creative_id:input.creative_id,provider:input.provider,status:"queued",enhanced_prompt:input.enhanced_prompt,source_prompt:input.source_prompt,product_context:input.product_context||{},metadata:{origin:"ynot-mcp",approval_required:true}})});return text({created:true,generation_started:false,job:rows[0]||null})});

      server.tool("get_generation_job","Read a YNOT video-generation job and its generated assets.",{generation_job_id:z.string().uuid()},async({generation_job_id})=>{const jobs=await dbRows(`ynot_generation_jobs?id=eq.${generation_job_id}&select=*&limit=1`);const assets=await dbRows(`ynot_generated_assets?generation_job_id=eq.${generation_job_id}&select=*&order=created_at.desc`);return text({job:jobs[0]||null,assets})});

      server.tool("get_generated_assets","Get generated videos/assets for a creative so Grok can inspect the output and generation context.",{creative_id:z.string().uuid()},async({creative_id})=>text({creative_id,assets:await dbRows(`ynot_generated_assets?creative_id=eq.${creative_id}&select=*&order=created_at.desc`),jobs:await dbRows(`ynot_generation_jobs?creative_id=eq.${creative_id}&select=*&order=created_at.desc&limit=10`)}));

      server.tool("review_generated_video","Record Grok's structured review of a generated video. This does not approve publishing.",{asset_id:z.string().uuid(),verdict:z.enum(["good","needs_changes","reject"]),notes:z.string().max(5000),improved_prompt:z.string().max(12000).default("")},async(input)=>{const rows=await dbRows(`ynot_generated_assets?id=eq.${input.asset_id}`,{method:"PATCH",body:JSON.stringify({review_status:input.verdict,review_notes:input.notes,metadata:{grok_review:true,improved_prompt:input.improved_prompt}})});return text({saved:true,publishing_enabled:false,asset:rows[0]||null})});

      server.tool("request_regeneration","Create a new queued generation job from a reviewed asset with an improved prompt. Human creative approval remains required.",{asset_id:z.string().uuid(),improved_prompt:z.string().min(20).max(12000),provider:z.string().max(80).default("grok-imagine")},async(input)=>{const assets=await dbRows(`ynot_generated_assets?id=eq.${input.asset_id}&select=creative_id,generation_job_id&limit=1`);if(!assets[0])return text({created:false,error:"ASSET_NOT_FOUND"});const rows=await dbRows("ynot_generation_jobs",{method:"POST",body:JSON.stringify({creative_id:assets[0].creative_id,provider:input.provider,status:"queued",enhanced_prompt:input.improved_prompt,metadata:{origin:"grok-regeneration",source_asset_id:input.asset_id,approval_required:true}})});return text({created:true,generation_started:false,job:rows[0]||null})});


      server.tool(
        "save_growth_opportunity",
        "Create or update a qualified YNOT Growth opportunity discovered from X, TikTok, Threads, Reddit, YouTube or the web. This writes to the private Growth CRM only; it does not contact anyone.",
        {
          external_key: z.string().min(3).max(500),
          kind: z.enum(["intent","creator","ugc","affiliate"]),
          platform: z.string().min(1).max(40).default("web"),
          handle: z.string().max(200).optional(),
          display_name: z.string().max(300).optional(),
          profile_url: z.string().url().optional(),
          source_post_url: z.string().url().optional(),
          niche: z.string().max(200).optional(),
          country: z.string().max(8).optional(),
          followers: z.number().int().min(0).optional(),
          engagement: z.number().min(0).optional(),
          intent_strength: z.number().int().min(0).max(100).optional(),
          creator_fit: z.number().int().min(0).max(100).optional(),
          summary: z.string().max(3000).optional(),
          reason: z.string().max(3000).optional(),
          source_quote: z.string().max(5000).optional(),
          budget_min: z.number().min(0).optional(),
          budget_max: z.number().min(0).optional(),
          budget_currency: z.string().max(8).optional(),
          intent_tags: z.array(z.string().max(80)).max(20).default([]),
          constraints: z.record(z.unknown()).optional(),
          personalization_context: z.string().max(5000).optional(),
          matched_product_ids: z.array(z.string().max(300)).max(20).default([]),
          matched_products: z.array(z.record(z.unknown())).max(20).default([]),
          draft_message: z.string().max(5000).optional(),
          channel: z.string().max(60).optional(),
          status: z.enum(["new","qualified","ready","contacted","replied","won","lost","dismissed"]).default("new"),
          owner: z.enum(["RADAR","STORE","ARROW"]).default("RADAR"),
          next_action: z.string().max(1000).optional(),
          metadata: z.record(z.unknown()).optional(),
        },
        async (input) => {
          const payload = {
            ...input,
            handle: input.handle || null,
            display_name: input.display_name || null,
            profile_url: input.profile_url || null,
            source_post_url: input.source_post_url || null,
            niche: input.niche || null,
            country: input.country || null,
            followers: input.followers ?? null,
            engagement: input.engagement ?? null,
            intent_strength: input.intent_strength ?? null,
            creator_fit: input.creator_fit ?? null,
            summary: input.summary || null,
            reason: input.reason || null,
            source_quote: input.source_quote || null,
            budget_min: input.budget_min ?? null,
            budget_max: input.budget_max ?? null,
            budget_currency: input.budget_currency || null,
            intent_tags: input.intent_tags || [],
            constraints: input.constraints || {},
            personalization_context: input.personalization_context || null,
            draft_message: input.draft_message || null,
            channel: input.channel || null,
            next_action: input.next_action || null,
            metadata: {...(input.metadata || {}), origin: "ynot-mcp"},
            outreach_approved: false,
            updated_at: new Date().toISOString(),
          };
          const rows = await dbRows("ynot_growth_opportunities?on_conflict=external_key", {
            method: "POST",
            headers: { Prefer: "resolution=merge-duplicates,return=representation" },
            body: JSON.stringify(payload),
          });
          const opportunity = rows[0] || null;
          if (opportunity?.id) {
            await dbRows("ynot_growth_activity", {
              method: "POST",
              body: JSON.stringify({
                opportunity_id: opportunity.id,
                event_type: "upserted",
                actor: "RADAR",
                detail: { kind: input.kind, platform: input.platform, origin: "ynot-mcp" },
              }),
            });
          }
          return text({ saved: true, contact_sent: false, approval_required: true, opportunity });
        }
      );

      server.tool(
        "update_growth_opportunity",
        "Update qualification, product matches, draft outreach, ownership or pipeline status for an existing Growth opportunity. This cannot approve or send outreach.",
        {
          external_key: z.string().min(3).max(500),
          status: z.enum(["new","qualified","ready","contacted","replied","won","lost","dismissed"]).optional(),
          owner: z.enum(["RADAR","STORE","ARROW"]).optional(),
          matched_product_ids: z.array(z.string().max(300)).max(20).optional(),
          matched_products: z.array(z.record(z.unknown())).max(20).optional(),
          draft_message: z.string().max(5000).optional(),
          channel: z.string().max(60).optional(),
          next_action: z.string().max(1000).optional(),
          intent_strength: z.number().int().min(0).max(100).optional(),
          creator_fit: z.number().int().min(0).max(100).optional(),
          reason: z.string().max(3000).optional(),
          source_quote: z.string().max(5000).optional(),
          budget_min: z.number().min(0).optional(),
          budget_max: z.number().min(0).optional(),
          budget_currency: z.string().max(8).optional(),
          intent_tags: z.array(z.string().max(80)).max(20).optional(),
          constraints: z.record(z.unknown()).optional(),
          personalization_context: z.string().max(5000).optional(),
        },
        async ({ external_key, ...patch }) => {
          const clean = Object.fromEntries(Object.entries(patch).filter(([,value]) => value !== undefined));
          if (Array.isArray(clean.matched_products)) clean.matched_products = normalizeGrowthProducts(clean.matched_products);
          const rows = await dbRows(`ynot_growth_opportunities?external_key=eq.${encodeURIComponent(external_key)}`, {
            method: "PATCH",
            body: JSON.stringify({...clean, updated_at: new Date().toISOString()}),
          });
          const opportunity = rows[0] || null;
          if (opportunity?.id) {
            await dbRows("ynot_growth_activity", {
              method: "POST",
              body: JSON.stringify({
                opportunity_id: opportunity.id,
                event_type: "updated",
                actor: clean.owner || "RADAR",
                detail: { fields: Object.keys(clean), origin: "ynot-mcp" },
              }),
            });
          }
          return text({ updated: Boolean(opportunity), contact_sent: false, approval_required: true, opportunity });
        }
      );

      server.tool(
        "get_growth_queue",
        "Read the private YNOT Growth opportunity queue. Use it to avoid duplicates and continue work already discovered by RADAR, STORE or ARROW.",
        {
          kind: z.enum(["intent","creator","ugc","affiliate"]).optional(),
          status: z.enum(["new","qualified","ready","contacted","replied","won","lost","dismissed"]).optional(),
          owner: z.enum(["RADAR","STORE","ARROW"]).optional(),
          limit: z.number().int().min(1).max(100).default(30),
        },
        async ({ kind, status, owner, limit }) => {
          let path = "ynot_growth_opportunities?select=*&order=updated_at.desc";
          if (kind) path += `&kind=eq.${kind}`;
          if (status) path += `&status=eq.${status}`;
          if (owner) path += `&owner=eq.${owner}`;
          path += `&limit=${limit}`;
          return text({ opportunities: await dbRows(path) });
        }
      );

      server.tool(
        "save_growth_trend",
        "Create or update a YNOT product/category trend with evidence and catalogue matches. This is research storage only.",
        {
          external_key: z.string().min(3).max(500),
          name: z.string().min(2).max(300),
          platform: z.string().max(80).optional(),
          niche: z.string().max(200).optional(),
          audience: z.string().max(1000).optional(),
          lifecycle: z.enum(["early","growing","saturated","declining"]).optional(),
          velocity_score: z.number().int().min(0).max(100).optional(),
          evidence: z.array(z.record(z.unknown())).max(50).default([]),
          matched_product_ids: z.array(z.string().max(300)).max(30).default([]),
          matched_products: z.array(z.record(z.unknown())).max(30).default([]),
          recommendation: z.string().max(3000).optional(),
          metadata: z.record(z.unknown()).optional(),
        },
        async (input) => {
          const rows = await dbRows("ynot_growth_trends?on_conflict=external_key", {
            method: "POST",
            headers: { Prefer: "resolution=merge-duplicates,return=representation" },
            body: JSON.stringify({...input, metadata: {...(input.metadata || {}), origin: "ynot-mcp"}, updated_at: new Date().toISOString()}),
          });
          return text({ saved: true, trend: rows[0] || null });
        }
      );

      server.tool(
        "save_catalogue_gap",
        "Save a demand-backed catalogue gap for STORE to research or source. This does not purchase inventory or contact suppliers.",
        {
          external_key: z.string().min(3).max(500),
          niche: z.string().min(2).max(300),
          demand_signal: z.string().max(3000).optional(),
          reason: z.string().max(3000).optional(),
          priority_score: z.number().int().min(0).max(100).optional(),
          source_refs: z.array(z.record(z.unknown())).max(50).default([]),
          metadata: z.record(z.unknown()).optional(),
        },
        async (input) => {
          const rows = await dbRows("ynot_growth_catalog_gaps?on_conflict=external_key", {
            method: "POST",
            headers: { Prefer: "resolution=merge-duplicates,return=representation" },
            body: JSON.stringify({...input, owner: "STORE", metadata: {...(input.metadata || {}), origin: "ynot-mcp"}, updated_at: new Date().toISOString()}),
          });
          return text({ saved: true, gap: rows[0] || null });
        }
      );


      server.tool(
        "ebay_verify_supplier_origin",
        "Verify and store a supplier ship-from location using evidence from the merchant's own website. The evidence page must be on the same merchant domain, mention shipping/dispatch/warehouse context, and contain the submitted postal code or city/state. This tool never guesses locations.",
        {
          query:z.string().min(2).max(180),
          product_id:z.string().min(1).max(300),
          source_url:z.string().url(),
          country:z.string().length(2),
          postal_code:z.string().max(40).optional(),
          city:z.string().max(120).optional(),
          state:z.string().max(120).optional(),
          evidence_text:z.string().max(2000).default("")
        },
        async({query,product_id,source_url,country,postal_code,city,state,evidence_text})=>{
          const products=await ebayRawCatalog(query,"FR",40);
          const product=products.find((p:any)=>String(p?.id||"")===product_id);
          if(!product)return text({verified:false,error:"YNOT_PRODUCT_NOT_FOUND"});
          const row=await verifyAndStoreMerchantOrigin({
            productId:product_id,merchantUrl:String(product?.url||""),sourceUrl:source_url,country,
            postalCode:postal_code,city,state,evidenceText:evidence_text
          });
          const prepared=await ebayPrepareCandidate(query,product_id);
          return text({verified:true,stored:row,prepared});
        }
      );

      server.tool(
        "ebay_add_web_candidate",
        "Save a product candidate found outside YNOT (for example by ChatGPT web research) into YNOT's eBay candidate queue. This does not publish.",
        {
          source_url:z.string().url(),
          title:z.string().min(2).max(500),
          merchant_name:z.string().max(300).default(""),
          brand:z.string().max(200).default(""),
          model:z.string().max(200).default(""),
          description:z.string().max(5000).default(""),
          condition:z.string().max(80).default(""),
          supplier_price:z.number().positive(),
          supplier_currency:z.string().min(3).max(3).default("EUR"),
          estimated_ebay_price:z.number().positive().optional(),
          image_urls:z.array(z.string().url()).max(12).default([]),
          origin_country:z.string().max(2).default(""),
          origin_city:z.string().max(160).default(""),
          origin_postal_code:z.string().max(50).default(""),
          origin_address_line1:z.string().max(300).default(""),
          discovery_notes:z.string().max(4000).default(""),
          source_evidence:z.record(z.unknown()).optional()
        },
        async(input)=>{
          const estimatedProfit=input.estimated_ebay_price!=null
            ? Math.round((input.estimated_ebay_price-input.supplier_price)*100)/100
            : null;
          const rows=await dbRows("ynot_ebay_web_candidates?on_conflict=source_url",{
            method:"POST",
            headers:{Prefer:"resolution=merge-duplicates,return=representation"},
            body:JSON.stringify({
              status:"new",
              source_url:input.source_url,
              merchant_name:input.merchant_name||null,
              title:input.title,
              brand:input.brand||null,
              model:input.model||null,
              description:input.description||null,
              condition:input.condition||null,
              supplier_price:input.supplier_price,
              supplier_currency:input.supplier_currency.toUpperCase(),
              estimated_ebay_price:input.estimated_ebay_price??null,
              estimated_profit:estimatedProfit,
              image_urls:input.image_urls,
              origin_country:input.origin_country?input.origin_country.toUpperCase():null,
              origin_city:input.origin_city||null,
              origin_postal_code:input.origin_postal_code||null,
              origin_address_line1:input.origin_address_line1||null,
              source_evidence:input.source_evidence||{},
              discovery_notes:input.discovery_notes||null,
              discovered_by:"chatgpt-web",
              updated_at:new Date().toISOString()
            })
          });
          return text({saved:true,candidate:rows[0]||null});
        }
      );

      server.tool(
        "ebay_list_web_candidates",
        "Read products ChatGPT or another researcher saved from the wider web into YNOT's eBay candidate queue.",
        {
          status:z.enum(["all","new","review","prepared","published","blocked"]).default("new"),
          limit:z.number().int().min(1).max(100).default(30)
        },
        async({status,limit})=>{
          const filter=status==="all"?"":`&status=eq.${encodeURIComponent(status)}`;
          const rows=await dbRows(`ynot_ebay_web_candidates?select=id,created_at,status,source_url,merchant_name,title,brand,model,condition,supplier_price,supplier_currency,estimated_ebay_price,estimated_profit,image_urls,origin_country,origin_city,origin_postal_code,origin_address_line1,source_evidence,discovery_notes,prepared_product_id,last_error${filter}&order=estimated_profit.desc.nullslast,created_at.desc&limit=${limit}`);
          return text({candidates:rows});
        }
      );

      server.tool(
        "ebay_find_products",
        "Automatically search YNOT across a broad high-value product universe, prepare candidates for eBay France, and rank the strongest opportunities. Read-only: never publishes.",
        {
          max_queries:z.number().int().min(1).max(30).default(20),
          max_candidates:z.number().int().min(1).max(100).default(40),
          min_price:z.number().min(0).default(75)
        },
        async({max_queries,max_candidates,min_price})=>{
          const queries=EBAY_AUTO_DISCOVERY_QUERIES.slice(0,max_queries);
          const seen=new Set<string>();
          const raw:any[]=[];
          const queryStats:any[]=[];
          for(const query of queries){
            if(raw.length>=max_candidates*3)break;
            try{
              const products=await ebayRawCatalog(query,"FR",20);
              let added=0;
              for(const product of products){
                const id=String(product?.id||"");
                if(!id||seen.has(id)||Number(product?.price||0)<min_price)continue;
                seen.add(id); raw.push({query,product}); added++;
              }
              queryStats.push({query,returned:products.length,added});
            }catch(error){
              queryStats.push({query,returned:0,added:0,error:error instanceof Error?error.message:"SEARCH_FAILED"});
            }
          }
          const prepared:any[]=[];
          for(const row of raw){
            if(prepared.length>=max_candidates)break;
            try{
              const p:any=await ebayPrepareCandidate(row.query,String(row.product?.id||""));
              prepared.push(p);
            }catch(error){
              prepared.push({ok:false,query:row.query,product:{id:row.product?.id,title:row.product?.title},error:error instanceof Error?error.message:"PREPARE_FAILED"});
            }
          }
          const ranked=prepared.sort((a:any,b:any)=>{
            const pa=Number(a?.product?.ebaySpecialistPricing?.grossProfit||0);
            const pb=Number(b?.product?.ebaySpecialistPricing?.grossProfit||0);
            const ea=Number(Boolean(a?.eligibility?.publishable));
            const eb=Number(Boolean(b?.eligibility?.publishable));
            return (eb-ea)||(pb-pa)||(Number(b?.product?.price||0)-Number(a?.product?.price||0));
          });
          return text({
            marketplace:"EBAY_FR",
            query_count:queries.length,
            unique_products_found:seen.size,
            prepared_count:prepared.length,
            publishable_count:prepared.filter((x:any)=>x?.eligibility?.publishable).length,
            query_stats:queryStats,
            candidates:ranked
          });
        }
      );

      server.tool(
        "ebay_scan_catalogue",
        "Scan the live YNOT catalogue for products that can be prepared for the main eBay France storefront. Products may originate outside France. Returns candidates and preparation status only; it does not publish.",
        {
          queries:z.array(z.string().min(2).max(160)).min(1).max(20).default(["skincare","jewelry","fitness","home decor","fashion"]),
          max_candidates:z.number().int().min(1).max(50).default(20)
        },
        async({queries,max_candidates})=>{
          const out:any[]=[];
          for(const query of queries){
            if(out.length>=max_candidates)break;
            try{
              const prepared:any=await ebayPrepareCandidate(query);
              out.push(prepared);
            }catch(error){
              out.push({ok:false,query,error:error instanceof Error?error.message:"EBAY_SCAN_FAILED"});
            }
          }
          return text({marketplace:"EBAY_FR",scanned:out.length,publishable:out.filter(x=>x?.eligibility?.publishable).length,candidates:out});
        }
      );

      server.tool(
        "ebay_prepare_listing",
        "Prepare and validate one YNOT product for eBay France. This performs live taxonomy, shipping-origin/location, policy, delivery and margin checks but does not publish.",
        {
          query:z.string().min(2).max(180),
          product_id:z.string().max(300).optional()
        },
        async({query,product_id})=>text(await ebayPrepareCandidate(query,product_id))
      );

      server.tool(
        "ebay_publish_listing",
        "Publish one prepared YNOT product to the main eBay France storefront only when YNOT's live server-side validation says it is publishable. Never bypass blockers. confirm must be true.",
        {
          query:z.string().min(2).max(180),
          product_id:z.string().max(300).optional(),
          quantity:z.number().int().min(1).max(20).default(5),
          aspects:z.record(z.array(z.string().min(1).max(250)).min(1).max(10)).optional(),
          categoryId:z.string().regex(/^\\d{1,12}$/).optional(),
          brand:z.string().min(1).max(100).optional(),
          price:z.number().positive().max(1000000).optional(),
          description:z.string().min(20).max(4000).optional(),
          imageUrls:z.array(z.string().url().startsWith("https://")).min(1).max(12).optional(),
          condition:z.enum(["NEW","USED_GOOD"]).optional(),
          merchantLocationKey:z.string().min(1).max(100).optional(),
          confirm:z.boolean()
        },
        async({query,product_id,quantity,aspects,categoryId,brand,price,description,imageUrls,condition,merchantLocationKey,confirm})=>{
          if(confirm!==true)return text({published:false,error:"EXPLICIT_CONFIRMATION_REQUIRED"});
          const prepared:any=await ebayPrepareCandidate(query,product_id,{aspects,categoryId,brand,price,description,imageUrls,condition,merchantLocationKey});
          if(!prepared?.ok)return text({published:false,...prepared});
          if(!prepared?.eligibility?.publishable)return text({published:false,error:"YNOT_ELIGIBILITY_BLOCKED",blockers:prepared?.eligibility?.blockers||[],warnings:prepared?.eligibility?.warnings||[],prepared});
          try{
            const result=await publishEbayProduct({...prepared.item,quantity});
            await logEbayPublishAttempt({query,product:prepared.product,stage:"publish",status:"published",listingId:result?.listingId||result?.listing_id||result?.offerId||null,sku:prepared.item?.sku,payload:{categoryId:prepared.item?.categoryId,condition:prepared.item?.condition,currency:prepared.item?.currency,merchantLocationKey:prepared.item?.merchantLocationKey}});
            return text({published:true,result,product:prepared.product,shipping:prepared.shipping,ebay:prepared.ebay});
          }catch(error){
            const diagnosis=classifyEbayPublishError(error);
            await logEbayPublishAttempt({query,product:prepared.product,stage:"publish",status:"failed",...diagnosis,sku:prepared.item?.sku,errorDetails:{blockers:prepared?.eligibility?.blockers||[],warnings:prepared?.eligibility?.warnings||[]},payload:{categoryId:prepared.item?.categoryId,condition:prepared.item?.condition,currency:prepared.item?.currency,merchantLocationKey:prepared.item?.merchantLocationKey}});
            return text({published:false,error:"EBAY_PUBLISH_FAILED",diagnosis,product:prepared.product,shipping:prepared.shipping,ebay:prepared.ebay});
          }
        }
      );

      server.tool(
        "ebay_listing_status",
        "Check live eBay status of an existing YNOT-managed listing by YNOT SKU. Does not change the listing.",
        {sku:z.string().min(8).max(50)},
        async({sku})=>{try{return text(await getYnotEbayListing(sku))}catch(error){return text({ok:false,error:String(error instanceof Error?error.message:error)})}}
      );

      server.tool(
        "ebay_revise_listing",
        "Revise an existing published YNOT eBay France offer. Requires explicit confirmation; only price, description and quantity can change. Source merchant, shipping origin and seller remain locked.",
        {sku:z.string().min(8).max(50),offerId:z.string().min(1).max(50),price:z.number().positive().max(1000000).optional(),description:z.string().min(20).max(4000).optional(),quantity:z.number().int().min(1).max(100).optional(),confirm:z.boolean()},
        async({sku,offerId,price,description,quantity,confirm})=>{
          if(!confirm)return text({revised:false,error:"EXPLICIT_CONFIRMATION_REQUIRED"});
          if(price===undefined&&description===undefined&&quantity===undefined)return text({revised:false,error:"NO_CHANGES_REQUESTED"});
          try{return text(await reviseYnotEbayListing({sku,offerId,price,description,quantity}))}catch(error){return text({revised:false,error:String(error instanceof Error?error.message:error)})}
        }
      );

      server.tool(
        "ebay_end_listing",
        "Withdraw an existing published YNOT-managed eBay France listing. Explicit confirmation required; irreversible listing visibility change.",
        {sku:z.string().min(8).max(50),offerId:z.string().min(1).max(50),confirm:z.boolean()},
        async({sku,offerId,confirm})=>{
          if(!confirm)return text({ended:false,error:"EXPLICIT_CONFIRMATION_REQUIRED"});
          try{return text(await endYnotEbayListing(sku,offerId))}catch(error){return text({ended:false,error:String(error instanceof Error?error.message:error)})}
        }
      );

      server.tool(
        "ebay_listing_traffic",
        "Read eBay traffic impressions and views for existing listings. Dates are inclusive YYYYMMDD; no advertising is enabled.",
        {listingIds:z.array(z.string().regex(/^\\d{5,20}$/)).min(1).max(20),startDate:z.string().regex(/^\\d{8}$/),endDate:z.string().regex(/^\\d{8}$/)},
        async({listingIds,startDate,endDate})=>{
          if(startDate>endDate)return text({ok:false,error:"INVALID_DATE_RANGE"});
          try{return text(await getYnotEbayTraffic(listingIds,startDate,endDate))}catch(error){return text({ok:false,error:String(error instanceof Error?error.message:error),hint:"Verify eBay Analytics permissions and traffic report availability"})}
        }
      );

      server.tool(
        "ebay_promotion_campaigns",
        "Read existing eBay Promoted Listings campaigns and check connected-account access. Does not create ads or spend money.",
        {},
        async()=>{try{return text(await getYnotEbayPromotionCampaigns())}catch(error){return text({ok:false,error:String(error instanceof Error?error.message:error),hint:"eBay Marketing access or seller eligibility may not be enabled"})}}
      );

      server.tool(
        "ebay_autolist_batch",
        "Scan several catalogue queries and publish up to a bounded number of products that pass YNOT's live eBay checks. It skips blocked candidates rather than forcing them. confirm must be true.",
        {
          queries:z.array(z.string().min(2).max(160)).min(1).max(30).default(["skincare","jewelry","fitness","home decor","fashion","pet accessories","travel bag"]),
          max_publish:z.number().int().min(1).max(20).default(5),
          quantity:z.number().int().min(1).max(20).default(5),
          confirm:z.boolean()
        },
        async({queries,max_publish,quantity,confirm})=>{
          if(confirm!==true)return text({published:0,error:"EXPLICIT_CONFIRMATION_REQUIRED"});
          const published:any[]=[];const skipped:any[]=[];const seen=new Set<string>();
          for(const query of queries){
            if(published.length>=max_publish)break;
            let candidates:any[]=[];
            try{candidates=await ebayRawCatalog(query,"FR",12)}
            catch(error){skipped.push({query,error:error instanceof Error?error.message:"CATALOG_SCAN_FAILED"});continue}
            if(!candidates.length){skipped.push({query,error:"YNOT_PRODUCT_NOT_FOUND"});continue}
            for(const candidate of candidates){
              if(published.length>=max_publish)break;
              const productId=String(candidate?.id||"");
              if(!productId||seen.has(productId))continue;
              seen.add(productId);
              try{
                const prepared:any=await ebayPrepareCandidate(query,productId);
                if(!prepared?.ok||!prepared?.eligibility?.publishable){
                  const blockedProduct=prepared?.product||{id:productId,title:candidate?.title||null};
                  const blockers=prepared?.eligibility?.blockers||[prepared?.error||"NOT_PUBLISHABLE"];
                  await logEbayPublishAttempt({query,product:blockedProduct,stage:"validation",status:"blocked",errorClass:"eligibility",errorMessage:blockers.join(" | "),errorDetails:{blockers,warnings:prepared?.eligibility?.warnings||[]},retryable:false});
                  skipped.push({query,product:blockedProduct,blockers});
                  continue;
                }
                try{
                  const result=await publishEbayProduct({...prepared.item,quantity});
                  await logEbayPublishAttempt({query,product:prepared.product,stage:"publish",status:"published",listingId:result?.listingId||result?.listing_id||result?.offerId||null,sku:prepared.item?.sku,payload:{categoryId:prepared.item?.categoryId,condition:prepared.item?.condition,currency:prepared.item?.currency,merchantLocationKey:prepared.item?.merchantLocationKey}});
                  published.push({query,product:prepared.product,result});
                }catch(error){
                  const diagnosis=classifyEbayPublishError(error);
                  await logEbayPublishAttempt({query,product:prepared.product,stage:"publish",status:"failed",...diagnosis,sku:prepared.item?.sku,errorDetails:{blockers:prepared?.eligibility?.blockers||[],warnings:prepared?.eligibility?.warnings||[]},payload:{categoryId:prepared.item?.categoryId,condition:prepared.item?.condition,currency:prepared.item?.currency,merchantLocationKey:prepared.item?.merchantLocationKey}});
                  skipped.push({query,product:prepared.product,error:diagnosis.errorMessage,diagnosis});
                }
              }catch(error){
                skipped.push({query,product:{id:productId,title:candidate?.title||null},error:error instanceof Error?error.message:"EBAY_PREPARE_FAILED"});
              }
            }
          }
          return text({requested:max_publish,published_count:published.length,published,scanned_products:seen.size,skipped});
        }
      );


      server.tool(
        "ebay_recent_publish_diagnostics",
        "Read recent YNOT eBay publish attempts with exact failure stage, classified reason, eBay error code/message and retryability. Read-only.",
        {
          limit:z.number().int().min(1).max(100).default(30),
          status:z.enum(["all","failed","blocked","published"]).default("all")
        },
        async({limit,status})=>{
          const statusFilter=status==="all"?"":`&status=eq.${encodeURIComponent(status)}`;
          const rows=await dbRows(`ynot_ebay_publish_log?select=id,created_at,query,product_id,product_title,stage,status,error_class,error_code,error_message,error_details,listing_id,sku,marketplace_id,retryable,retry_count,payload_snapshot${statusFilter}&order=created_at.desc&limit=${limit}`);
          return text({attempts:rows});
        }
      );

      server.tool(
        "threads_get_profile",
        "Read the connected YNOT Threads profile. No posting or modification occurs.",
        {},
        async () => text(await getThreadsProfile())
      );

      server.tool(
        "threads_list_recent",
        "Read recent posts from the connected YNOT Threads account.",
        { limit: z.number().int().min(1).max(25).default(10) },
        async ({ limit }) => text(await listRecentThreads(limit))
      );

      server.tool(
        "threads_list_replies",
        "Read replies to a specific YNOT Threads post.",
        {
          thread_id: z.string().min(1).max(200),
          limit: z.number().int().min(1).max(50).default(25),
        },
        async ({ thread_id, limit }) => text(await listThreadReplies(thread_id, limit))
      );

      server.tool(
        "threads_publish_text",
        "Publish a text post to the connected YNOT Threads account. This is an external public action; call it only when the user has explicitly asked to publish the supplied text.",
        {
          text: z.string().min(1).max(500),
          reply_to_id: z.string().min(1).max(200).optional(),
        },
        async ({ text: postText, reply_to_id }) =>
          text(await publishTextThread(postText, reply_to_id))
      );

      server.tool(
        "threads_publish_image",
        "Publish an image post to the connected YNOT Threads account using a public image URL. This is an external public action; call it only when the user explicitly asks to publish.",
        {
          image_url: z.string().url(),
          text: z.string().max(500).default(""),
          reply_to_id: z.string().min(1).max(200).optional(),
        },
        async ({ image_url, text: postText, reply_to_id }) =>
          text(await publishImageThread({ imageUrl: image_url, text: postText, replyToId: reply_to_id }))
      );

      server.tool(
        "threads_reply",
        "Reply publicly to a Threads post or reply from the connected YNOT account. Call only when the user explicitly asks to send the reply.",
        {
          reply_to_id: z.string().min(1).max(200),
          text: z.string().min(1).max(500),
        },
        async ({ reply_to_id, text: replyText }) =>
          text(await publishTextThread(replyText, reply_to_id))
      );

      server.tool(
        "threads_hide_reply",
        "Hide or unhide a reply on a YNOT Threads conversation. This changes public moderation state and should only be used on explicit instruction.",
        {
          reply_id: z.string().min(1).max(200),
          hide: z.boolean().default(true),
        },
        async ({ reply_id, hide }) => text(await hideThreadReply(reply_id, hide))
      );


      server.tool(
        "threads_publish_video",
        "Publish a video post to the connected YNOT Threads account from a public video URL. The tool waits for Meta to finish processing the media before publishing. This is a public external action; call only when the user explicitly asks to publish.",
        {
          video_url: z.string().url(),
          text: z.string().max(500).default(""),
          alt_text: z.string().max(1000).default(""),
          reply_to_id: z.string().min(1).max(200).optional(),
        },
        async ({ video_url, text: postText, alt_text, reply_to_id }) =>
          text(
            await publishVideoThread({
              videoUrl: video_url,
              text: postText,
              altText: alt_text,
              replyToId: reply_to_id,
            })
          )
      );

      server.tool(
        "threads_search_public",
        "Search public Threads posts by keyword or topic using the connected YNOT account permissions. Use TOP for relevance or RECENT for fresh conversations. This is read-only.",
        {
          query: z.string().min(1).max(200),
          search_type: z.enum(["TOP", "RECENT"]).default("TOP"),
          limit: z.number().int().min(1).max(50).default(25),
        },
        async ({ query, search_type, limit }) =>
          text(await searchPublicThreads({ query, searchType: search_type, limit }))
      );

      server.tool(
        "threads_list_mentions",
        "Read public Threads posts that mention the connected YNOT account. This is read-only.",
        { limit: z.number().int().min(1).max(50).default(25) },
        async ({ limit }) => text(await listThreadMentions(limit))
      );

    },
    {},
    { basePath, maxDuration: 60 }
  );
}

export async function dispatchMcp(request: Request,basePath="/api") {
  if (!authorized(request)) {
    return new Response(JSON.stringify({ error: "unauthorized" }), {
      status: 401,
      headers: { "content-type": "application/json", "www-authenticate": 'Bearer realm="YNOT MCP"' },
    });
  }
  return makeHandler(basePath)(request);
}

export const GET = (request:Request)=>dispatchMcp(request,"/api");
export const POST = (request:Request)=>dispatchMcp(request,"/api");
export const DELETE = (request:Request)=>dispatchMcp(request,"/api");
