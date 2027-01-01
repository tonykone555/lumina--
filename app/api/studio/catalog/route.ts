import {NextRequest,NextResponse} from "next/server";
import {searchCatalogue,queryVariants,catalogueIntent,CatalogueRateLimitError} from "@/lib/catalog/search-catalogue";
import {searchSavedDiscovery,searchViewDiscovery} from "@/lib/catalog/saved-discovery";
import {getCollection,collectionResearchTerms,colourCollections,paletteIds,collectionDescriptionColour,collectionImageColour,collectionTagColour,collectionProductQueryMatches,type CollectionEvidence} from "@/lib/visual/collections";
import {catalogueSearchMatches,catalogueColourEvidence} from "@/lib/visual/catalogue-discovery";
import {classifyProduct,CLASSIFICATION_VERSION,catalogueSections,broadCatalogueQuery} from "@/lib/visual/product-classification";
import {worldProductPlan,worldProductMatches} from "@/lib/visual/world-product-discovery";
import {YNOT_VISUAL_WORLDS} from "@/lib/visual/expanded-world-taxonomy";
import {tagsForSubcategory} from "@/lib/visual/subcategory-tags";
import {newsTitles} from "@/lib/studio/news-store";
import {tagSearchTerms} from "@/lib/visual/discovery-tags";
import {excludedStudioProduct} from "@/lib/visual/studio-exclusions";
import {studioCoverImage,isTechnicalStudioImage} from "@/lib/visual/studio-cover";
import {MOSAIC_COLORS,mosaicColor,mosaicTheme,mosaicSchedule,mosaicMatchesColor,mosaicMatchesTheme,mosaicColourIds} from "@/lib/visual/mosaic-themes";

import {mosaicAudience,audienceSchedule,audienceScore,mosaicLanes,weaveMosaic,audienceSuitable,menCatalogueSchedule,mosaicLifestyleSuitable} from "@/lib/visual/mosaic-audience";
import {mosaicPresentationSuitable} from "@/lib/visual/mosaic-presentation";
import {mosaicFocusPlan,mosaicSectionProfile} from "@/lib/visual/mosaic-section-layout";
import {NICHE_SEARCHES,clusterMetadata} from "@/lib/visual/mosaic-clusters";
export const runtime="nodejs";
export const dynamic="force-dynamic";

/**
 * YNOT Studio discovery expands the original curated 70 with YNOT's live
 * global catalogue. Results are discovery candidates; do not infer stock,
 * shipping to France, GTINs, or guaranteed YNOT checkout from them.
 */
const SEARCHES=[[["home","designer pendant light"],["fashion","women midi dress"],["beauty","face serum skincare"],["tech","wireless headphones"]],[["fitness","yoga mats"],["jewelry","silver necklace"],["kitchen","espresso coffee machine"],["outdoor","outdoor lounge chair"]],[["pets","dog beds"],["travel","cabin luggage suitcase"],["kids","baby toys"],["auto","car accessories"]],[["electric","electric dirt bike"],["sports","football training equipment"],["electric","electric scooter"],["sports","tennis racket"]],[["fitness","adjustable dumbbells"],["jewelry","gold earrings"],["kitchen","ceramic dinnerware"],["outdoor","patio furniture"]],[["pets","cat scratchers"],["travel","travel backpack"],["kids","baby stroller"],["auto","car phone mount"]],[["home","modern sofa"],["fashion","women sneakers"],["beauty","hair styling tools"],["tech","bluetooth speakers"]],[["fitness","running shoes"],["jewelry","bracelets jewelry"],["kitchen","air fryer"],["outdoor","garden lighting"]],[["pets","dog leash"],["travel","weekender bag"],["kids","kids clothing"],["auto","car organizer"]],[["home","travertine coffee table"],["fashion","handbags"],["beauty","moisturizer face cream"],["tech","digital camera"]],[["fitness","resistance bands"],["jewelry","rings jewelry"],["kitchen","cast iron cookware"],["outdoor","camping equipment"]],[["pets","cat toys"],["travel","travel accessories"],["kids","educational toys"],["auto","car detailing kit"]],
 [["electric","electric dirt bike"],["sports","football training equipment"],["electric","electric scooter"],["sports","tennis racket"]],
 [["electric","electric bicycle"],["sports","basketball accessories"],["electric","electric surfboard"],["sports","soccer ball"]]] as const;
type CatalogProduct={id?:string;title?:string;brand?:string;price?:number;currency?:string;image?:string;images?:unknown[];variants?:unknown[];url?:string;description?:string;tags?:string[];source?:string};
const rejection=/gift card|digital download|pattern only|manual pdf|replacement part|screen protector for|charger cable only|pillow case only|sofa cover|chair cover|slipcover|wall sticker|free shipping/i;
function score(title:string,brand:string,price:number,description:string){
 const txt=(title+" "+brand).toLowerCase();
 let n=0;
 if(/sculptur|designer|alabaster|travertine|boucl|rattan|contemporary|organic|ceramic|glass|brass|velvet|linen|natural stone|marble|walnut|handmade/.test(txt))n+=35;
 if(/modern|accent|architectural|statement|mid century|luxury/.test(txt))n+=15;
 if(price>=65&&price<=1600)n+=15;
 if(description.length>70)n+=10;
 if(title.length<=90)n+=5;
 return n;
}
const categoryQueries:Record<string,string[]>={home:["furniture","pendant lights","ceiling lights","floor lamps","table lamps","wall lights","sofas","armchairs","dining chairs","coffee tables","dining tables","side tables","desks","beds","cabinets","shelving","mirrors","rugs","vases"],fashion:["dresses","shirts","tops","trousers","jeans","skirts","jackets","coats","shoes","sneakers","boots","handbags"],beauty:["skincare","face serum","moisturizer","makeup","lipstick","shampoo","hair styling","perfume"],tech:["headphones","earbuds","speakers","phones","smart watches","cameras","laptops","tablets","keyboards","monitors","projectors"],fitness:["fitness equipment","dumbbells","kettlebells","resistance bands","yoga mats","pilates","running shoes","gym gear"],jewelry:["necklaces","earrings","rings","bracelets","jewelry"],kitchen:["coffee machines","cookware","dinnerware","kitchen appliances","air fryers","kettles","blenders","cutlery"],outdoor:["outdoor furniture","garden lighting","pergolas","camping tents","garden tools","grills"],pets:["dog beds","dog leashes","cat trees","cat toys","pet accessories","aquariums"],travel:["luggage","suitcases","backpacks","travel accessories","packing cubes"],kids:["baby products","strollers","kids clothing","educational toys","playsets","nursery furniture"],auto:["car accessories","car detailing","car organizers","dashboard accessories","car phone mounts"],electric:["electric bikes","electric scooters","electric dirt bikes","electric motorcycles","electric surfboards","efoils"],sports:["football","basketball","tennis","sports equipment","golf","cycling","swimming","padel","badminton","volleyball"]};
for(const category of Object.keys(categoryQueries))categoryQueries[category]=[...new Set([...categoryQueries[category],...catalogueSections(category).flatMap(s=>s.queries).filter(Boolean)])];
const categorySchedule:readonly (readonly [string,string])[]=Array.from({length:Math.max(...Object.values(categoryQueries).map(q=>q.length))},(_,i)=>Object.entries(categoryQueries).flatMap(([category,queries])=>queries[i]?[[category,queries[i]] as const]:[])).flat();
export async function GET(req:NextRequest){
 const pageNumber=Number(req.nextUrl.searchParams.get("page")||"0");
 const categoryParam=req.nextUrl.searchParams.get("category")||"";
 const term=(req.nextUrl.searchParams.get("term")||"").trim().slice(0,100);
 const light=req.nextUrl.searchParams.get("light")==="1";
 const cursor=req.nextUrl.searchParams.get("cursor")||"";
 const selected=Object.hasOwn(categoryQueries,categoryParam);
 const sectionKey=req.nextUrl.searchParams.get("studioSection")||"";
 const sectionPlan=sectionKey&&selected?catalogueSections(categoryParam).find(s=>s.key===sectionKey):undefined;
 if(sectionKey&&!sectionPlan)return NextResponse.json({error:"Invalid Studio product section",products:[]},{status:400});
 const theme=mosaicTheme(req.nextUrl.searchParams.get("mosaicTheme")),color=mosaicColor(req.nextUrl.searchParams.get("mosaicColor"));
 const room=req.nextUrl.searchParams.get("room")==="1",roomPalette=room?mosaicColourIds(req.nextUrl.searchParams.get("roomPalette")):[],roomTerms=room?(req.nextUrl.searchParams.get("roomTerms")||"").split("|").map(t=>t.trim().slice(0,100)).filter(Boolean).slice(0,24):[];
 const colourIds=roomPalette.length?roomPalette:color.id==="all"?[]:[color.id];
 const themed=theme.id!=="all"||colourIds.length>0;
 const mosaic=req.nextUrl.searchParams.get("mosaic")==="1",presentation=mosaic&&req.nextUrl.searchParams.get("mosaicPresentation")==="1",audience=mosaicAudience(req.nextUrl.searchParams.get("audience"));
 const focusKey=req.nextUrl.searchParams.get("mosaicFocus")||"",focusSection=req.nextUrl.searchParams.get("mosaicFocusSection")||"";
 const focus=mosaic&&focusKey?mosaicFocusPlan(focusKey,focusSection):null;
 if(focusKey&&(!focus||(selected&&focus.category!==categoryParam)))return NextResponse.json({error:"Invalid Mosaic section focus",products:[]},{status:400});
 const balanced=mosaic&&!focus&&!themed&&!term&&!selected&&categoryParam!=="news";
 const studioFast=req.nextUrl.searchParams.get("studioFast")==="1";
 const collectionId=req.nextUrl.searchParams.get("collection")||"";
 const collection=collectionId?getCollection(collectionId):undefined;
 if(collectionId&&!collection)return NextResponse.json({error:"Invalid collection",products:[]},{status:400});
 const collectionPhase=collection?req.nextUrl.searchParams.get("collectionPhase")||"combined":"combined";
 if(!["combined","index","live"].includes(collectionPhase))return NextResponse.json({error:"Invalid collection discovery phase",products:[]},{status:400});
 const indexOnly=collectionPhase==="index",liveOnly=collectionPhase==="live";
 // All discovery surfaces use the same two YNOT indexes and bulk reads.
 const bulkDiscovery=categoryParam!=="news"||!!collection;
 const parallel=(bulkDiscovery||studioFast||!!term)&&categoryParam!=="news";
 const extendedSchedule=bulkDiscovery?[...categorySchedule,...categorySchedule.flatMap(([c,q])=>{const words=q.split(" ");const last=words.at(-1)||"";const singular=last.endsWith("ies")?last.slice(0,-3)+"y":last.endsWith("s")&&!last.endsWith("ss")?last.slice(0,-1):last;return singular!==last?[[c,[...words.slice(0,-1),singular].join(" ")] as const]:[]})]:categorySchedule;
 // Rotate the niche queries by category rather than fetching an entire category first.
 const nicheCategories=[...new Set(NICHE_SEARCHES.map(([c])=>c))];
 const nicheGroups=nicheCategories.map(c=>NICHE_SEARCHES.filter(([cat])=>cat===c));
 const nicheSchedule=Array.from({length:Math.max(...nicheGroups.map(g=>g.length))},(_,i)=>nicheGroups.flatMap(g=>g[i]?[g[i]]:[])).flat();
 const enrichedSchedule=bulkDiscovery?[...nicheSchedule,...extendedSchedule]:extendedSchedule;
 const discoverySchedule=mosaic&&audience==="men"?menCatalogueSchedule(enrichedSchedule):enrichedSchedule;
 const worldId=req.nextUrl.searchParams.get("world")||"",worldCategory=req.nextUrl.searchParams.get("worldCategory")||"",worldSubcategory=req.nextUrl.searchParams.get("worldSubcategory")||"";
 const world=YNOT_VISUAL_WORLDS.find(w=>w.id===worldId),worldCat=world?.categories.find(c=>c.id===worldCategory),worldSub=worldCat?.subcategories.find(s=>s.id===worldSubcategory);
 if(worldId&&(!worldCat||!worldSub))return NextResponse.json({error:"Invalid Worlds category",products:[]},{status:400});
 const worldPlan=worldSub?worldProductPlan(worldId,worldCategory,worldSub,req.nextUrl.searchParams.get("worldTag")||"",tagsForSubcategory(worldId,worldCategory,worldSub.id,worldSub.title)):null;
 const search=!!term||!!sectionPlan||!!focus;
 const tagIds=(req.nextUrl.searchParams.get("tags")||"").split(",").slice(0,6);
 const tagTerms=tagSearchTerms(tagIds);
 const deepSearch=(bulkDiscovery||studioFast)&&search;
 const searchVariants=tagTerms.length?tagTerms:queryVariants(term,deepSearch?16:6);if(room)searchVariants.push(...roomTerms);
 const originalBudget=term?catalogueIntent(term,"FR"):null;
 const explicitLifestyle=search||selected||themed;
 // Explore genuine product subtypes for broad requests, without changing
 // specified colours, materials, model identifiers or budgets.
 if(deepSearch){
  const families:[RegExp,string[]][]=[
   [/^(?:sofas?|couches?|settees?)$/i,["modular sofa","curved sofa","sectional sofa","boucle sofa","linen sofa","leather sofa","corner sofa","loveseat","sofa bed","reclining sofa","chesterfield sofa","low profile sofa","3 seater sofa","2 seater sofa","4 seater sofa","chaise sofa","mid century sofa"]],
   [/^(?:chairs?|armchairs?)$/i,["lounge chair","accent chair","dining chair","swivel chair","upholstered chair","rocking chair","wooden chair","boucle chair","leather armchair","reclining armchair"]],
   [/^(?:lights?|lamps?|lighting)$/i,["pendant light","floor lamp","table lamp","wall light","ceiling light","chandelier","desk lamp","rechargeable lamp","sculptural lamp","glass lamp"]],
   [/^(?:mirrors?)$/i,["full length mirror","wall mirror","round mirror","arched mirror","organic mirror","floor mirror","vanity mirror","frameless mirror"]],
   [/^(?:tables?)$/i,["dining table","coffee table","side table","console table","round table","extendable table","nesting table","wooden table","glass table"]],
   [/^(?:laptops?|notebooks?)$/i,["business laptop","gaming laptop","ultrabook","refurbished laptop","2 in 1 laptop","workstation laptop","student laptop","thin lightweight laptop"]],
   [/^(?:headphones?|headsets?)$/i,["wireless headphones","wired headphones","over ear headphones","noise cancelling headphones","studio headphones","open back headphones","gaming headset"]],
   [/^(?:dresses?)$/i,["midi dress","maxi dress","mini dress","evening dress","wrap dress","shirt dress","linen dress","knit dress"]],
   [/^(?:handbags?|purses?)$/i,["tote handbag","crossbody bag","shoulder bag","satchel handbag","clutch bag","leather handbag","bucket bag"]],
   [/^(?:rings?)$/i,["silver ring","gold ring","signet ring","stacking ring","gemstone ring","band ring","statement ring"]],
   [/^(?:beds?)$/i,["platform bed","storage bed","upholstered bed","wooden bed","metal bed","daybed","canopy bed"]],
   [/^(?:cameras?)$/i,["compact digital camera","mirrorless camera","DSLR camera","instant camera","action camera","film camera"]]
  ];
  const base=searchVariants[0]||term;const cleaned=base.toLowerCase().trim();
  for(const [pattern,variants] of families){if(pattern.test(cleaned)){searchVariants.push(...variants);break}}
 }
 // Expand product nouns, never remove material, colour, model or price constraints.
 const synonyms:[RegExp,string[]][]=[
 [/\bbubble\s+(?:sofas?|couch(?:es)?)\b/i,["bubble sofa","bubble couch","bubble modular sofa","rounded bubble sofa"]],
 [/\b(?:sofas?|couch(?:es)?|settees?)\b/i,["sofa","couch","settee","modular sofa","sectional sofa"]],
 [/\bmirrors?\b/i,["wall mirror","floor mirror","standing mirror"]],
 [/\b(?:lamps?|lights?)\b/i,["lamp","light","lighting"]],
 [/\b(?:armchairs?|chairs?)\b/i,["chair","armchair","accent chair"]],
 [/\b(?:sneakers?|trainers?)\b/i,["sneakers","trainers","athletic shoes"]],
 [/\b(?:handbags?|purses?)\b/i,["handbag","purse"]],
 [/\b(?:moisturizers?|moisturisers?)\b/i,["moisturizer","moisturiser","hydrating cream"]],
 [/\b(?:perfumes?|fragrances?)\b/i,["perfume","fragrance","eau de parfum"]],
 [/\b(?:headphones?|headsets?)\b/i,["headphones","headset"]],
 [/\b(?:smartphones?|mobile phones?)\b/i,["smartphone","mobile phone"]],
 [/\b(?:dumbbells?|hand weights?)\b/i,["dumbbell","hand weights"]],
 [/\b(?:yoga mats?|exercise mats?)\b/i,["yoga mat","exercise mat"]],
 [/\b(?:earrings?|ear rings?)\b/i,["earrings","ear rings"]],
 [/\b(?:necklaces?|pendant necklaces?)\b/i,["necklace","pendant necklace"]],
 [/\b(?:coffee makers?|coffee machines?)\b/i,["coffee maker","coffee machine"]],
 [/\b(?:cookware|cooking pots?)\b/i,["cookware","cooking pots"]],
 [/\b(?:pergolas?|garden pergolas?)\b/i,["pergola","garden pergola"]],
 [/\b(?:sun loungers?|chaise lounges?)\b/i,["sun lounger","chaise lounge"]],
 [/\b(?:cat trees?|cat towers?)\b/i,["cat tree","cat tower"]],
 [/\b(?:dog beds?|pet beds?)\b/i,["dog bed","pet bed"]],
 [/\b(?:suitcases?|luggage)\b/i,["suitcase","luggage"]],
 [/\b(?:backpacks?|rucksacks?)\b/i,["backpack","rucksack"]],
 [/\b(?:strollers?|pushchairs?|prams?)\b/i,["stroller","pushchair","pram"]],
 [/\b(?:car phone mounts?|car phone holders?)\b/i,["car phone mount","car phone holder"]],
 [/\b(?:electric bicycles?|electric bikes?|e-bikes?|ebikes?)\b/i,["electric bike","electric bicycle","e-bike"]],
 [/\b(?:football boots?|soccer cleats?)\b/i,["football boots","soccer cleats"]],
 [/\b(?:tennis rackets?|tennis racquets?)\b/i,["tennis racket","tennis racquet"]]
 ];
 if(search&&!tagTerms.length){for(const [pattern,alternatives] of synonyms){if(!pattern.test(term))continue;for(const alternative of alternatives)searchVariants.push(term.replace(pattern,alternative));break}}

 let newsSchedule:readonly (readonly [string,string])[]=[];
 if(categoryParam==="news"&&!search){try{newsSchedule=(await newsTitles()).map(t=>["all",t] as const)}catch{return NextResponse.json({error:"NEWS catalogue temporarily unavailable"},{status:503})}}

 // The Worlds taxonomy supplies all legitimate research alternatives, not only
 // the first keyword. Keep the facet attached to every live query.
 const worldIndexAliases=worldPlan?worldPlan.indexTerms.flatMap(t=>queryVariants(t,16)):[];
 if(worldPlan)searchVariants.splice(0,searchVariants.length,...new Set(worldPlan.liveTerms.flatMap(t=>queryVariants(t,16))));
 const broad=term&&!sectionPlan&&!worldPlan?broadCatalogueQuery(term):null;
 const sectionQueries=sectionPlan?(sectionPlan.queries.length?sectionPlan.queries:categoryQueries[categoryParam]).map(q=>[categoryParam,[term,q].filter(Boolean).join(" ")] as const):null;
 const broadQueries=broad?[...new Set(broad.queries)].map(q=>[selected?categoryParam:"all",q] as const):null;
 const focusQueries=focus?[...new Set(focus.terms.map(q=>[term&& !q.toLowerCase().includes(term.toLowerCase())?term:"",color.id!=="all"?color.label:"",q].filter(Boolean).join(" ")))].map(q=>[focus.category,q] as const):null;
 const roomColourQueries=roomPalette.length?roomPalette.map(id=>mosaicSchedule(theme.id,id,selected?categoryParam:"all",term,discoverySchedule,searchVariants)):[];
 const roomSchedule=roomColourQueries.length?Array.from({length:Math.max(...roomColourQueries.map(q=>q.length))},(_,i)=>roomColourQueries.flatMap(q=>q[i]?[q[i]]:[])).flat():null;
 const baseSchedule:readonly (readonly [string,string])[]=roomSchedule?roomSchedule:focusQueries?focusQueries:collection?collectionResearchTerms(collection.id,term,searchVariants).map(q=>["all",q] as const):themed?mosaicSchedule(theme.id,color.id,selected?categoryParam:"all",term,discoverySchedule,searchVariants):categoryParam==="news"&&!search?newsSchedule:sectionQueries?sectionQueries:broadQueries?.length?broadQueries:search?[...new Set(searchVariants)].map(q=>[selected?categoryParam:"all",q] as const):selected?(term?[[categoryParam,term]]:(bulkDiscovery?discoverySchedule.filter(([c])=>c===categoryParam):categoryQueries[categoryParam].map(q=>[categoryParam,q] as const))):discoverySchedule;
 const audienceQueries=mosaic?audienceSchedule(baseSchedule,audience).filter(([c,q])=>(explicitLifestyle||mosaicLifestyleSuitable(q,c))&&(!presentation||!/(?:light bulbs?|smart bulbs?|wifi bulbs?|led bulbs?|led strip|light strip|night light|mini light)/i.test(q))):baseSchedule;
 // Broad colour/theme lookups are kept, but Men's discovery leads with specific
 // object searches so an entire first screen cannot be filled by generic clothes.
 const schedule=mosaic&&audience==="men"&&themed&&!term?[...audienceQueries.filter(([c])=>c!=="all").slice(0,24),...audienceQueries.filter(([c])=>c==="all"),...audienceQueries.filter(([c])=>c!=="all").slice(24)]:audienceQueries;
 if(!Number.isSafeInteger(pageNumber)||pageNumber<0)return NextResponse.json({products:[],hasMore:false,page:pageNumber});
 type PriceTier="low"|"medium"|"high";
 type SearchPair=readonly [string,string,PriceTier?];
 type Upstream={retryAfterMs?:number;rawCount?:number;products?:CatalogProduct[];pagination?:{has_next_page?:boolean;cursor?:string};error?:string};
 async function load(category:string,query:string,providerCursor:string,provider?:"shopify"|"channel3",priceTier?:PriceTier){
  const url=new URL("/api/catalog",req.nextUrl.origin);
  url.searchParams.set("q",query);url.searchParams.set("country","FR");url.searchParams.set("source","shopify");url.searchParams.set("studio_exact","1");if(providerCursor)url.searchParams.set("cursor",providerCursor);
  // Explicit Mosaic searches keep each provider's continuation independent.
  if(provider){
   url.searchParams.set("source",provider);
   if(provider==="shopify"&&priceTier)url.searchParams.set("priceTier",priceTier);
   if(provider==="channel3")url.searchParams.delete("cursor");
   const response=await searchCatalogue(new NextRequest(url,{signal:AbortSignal.any([req.signal,AbortSignal.timeout(26000)])}));
   const data:Upstream=await response.json();
   if(response.status===429)throw new CatalogueRateLimitError(Number(data.retryAfterMs)||60000);
   if(!response.ok||data.error||!Array.isArray(data.products))throw Error("CATALOG_PROVIDER_UNAVAILABLE");
   return {category,query,products:data.products,rawCount:data.rawCount??data.products.length,provider,priceTier,retryPrimary:false,nextCursor:provider==="shopify"&&data.pagination?.has_next_page&&data.pagination.cursor&&data.pagination.cursor!==providerCursor?data.pagination.cursor:""};
  }
  // Reuse the server catalogue directly; no unauthenticated self-request through the private entrance.
  const backupUrl=new URL(url);backupUrl.searchParams.set("source","channel3");backupUrl.searchParams.delete("cursor");
  const backup=!providerCursor&&process.env.CHANNEL3_API_KEY?searchCatalogue(new NextRequest(backupUrl,{signal:AbortSignal.timeout(12000)})).then(async r=>r.ok?await r.json() as Upstream:null).catch(()=>null):Promise.resolve(null);
  let response=await searchCatalogue(new NextRequest(url,{signal:AbortSignal.timeout(parallel?27000:30000)}));
  let data:Upstream=await response.json();if(response.status===429)throw new CatalogueRateLimitError(Number(data.retryAfterMs)||60000);let retryPrimary=false;if((!response.ok||data.error)&&!providerCursor){const fallback=await backup;if(!fallback||fallback.error||!Array.isArray(fallback.products)||!fallback.products.length)throw Error("CATALOG_UNAVAILABLE");data=fallback;retryPrimary=true;response=new Response(null,{status:200});}if(!response.ok||data.error)throw Error(data.error||"CATALOG_UNAVAILABLE");
  const extra=await Promise.race([backup,new Promise<null>(resolve=>setTimeout(()=>resolve(null),1500))]);const merged=[...(Array.isArray(data.products)?data.products:[]),...(!extra?.error&&Array.isArray(extra?.products)?extra.products:[])];
  return {category,query,products:merged,retryPrimary,nextCursor:data.pagination?.has_next_page&&data.pagination.cursor&&data.pagination.cursor!==providerCursor?data.pagination.cursor:""};
 }
 let results:{status:"fulfilled";value:{category:string;query:string;products:CatalogProduct[];nextCursor:string;retryPrimary?:boolean;lane?:number;rawCount?:number;provider?:string;priceTier?:PriceTier}}[]=[];
 let nextCursor="",nextPage=pageNumber+1,hasMore=false,weights:number[]=[],failedStreams=0,retryAfterMs=0,cataloguePending=false;
 if(parallel){
  // Four independent search streams for filters and keywords; eight weighted
  // lifestyle streams for default discovery. Every stream owns its own cursor.
  const n=Math.min(search?6:themed||selected?6:4,schedule.length);
  const deepQueries:SearchPair[]=deepSearch?[...schedule]:[];
  // Shopify's supported price tiers help shoppers discover different
  // offers without dropping their product, destination or budget constraints.
  const tierQueries:SearchPair[]=deepQueries.length?(["low","medium","high"] as const).map(t=>[deepQueries[0][0],deepQueries[0][1],t]):[];
  const shopQueries:SearchPair[]=[...deepQueries.slice(0,4),...tierQueries,...deepQueries.slice(4)];
  const shopLanes=Math.min(6,shopQueries.length),secondaryLanes=Math.min(2,deepQueries.length);
  const lanes:{weight:number;queries:readonly SearchPair[]}[]=deepSearch?[...Array.from({length:shopLanes},(_,i)=>({weight:1,queries:shopQueries.filter((_,j)=>j%shopLanes===i)})),...Array.from({length:secondaryLanes},(_,i)=>({weight:1,queries:deepQueries.filter((_,j)=>j%secondaryLanes===i)}))]:balanced?mosaicLanes(enrichedSchedule,audience):Array.from({length:n},(_,i)=>({weight:1,queries:schedule.filter((_,j)=>j%n===i)}));weights=lanes.map(l=>l.weight);
  const cursorVersion=16;
  const collectionScope=JSON.stringify([collection?.id||"",term,collectionPhase,categoryParam,theme.id,color.id,mosaic,audience,tagIds,"unified-v3",sectionKey,...(presentation?["presentation-v1"]:[]),...(room?["room-v1",roomPalette,roomTerms]:[]),...(focus?["mosaic-focus-v1",focus.key,focusSection]:[]),...(worldPlan?[worldId,worldCategory,worldSubcategory,worldPlan.facet,"worlds-v2"]:[])]);
  const identified=!!(process.env.SHOPIFY_CATALOG_CLIENT_ID&&process.env.SHOPIFY_CATALOG_CLIENT_SECRET),maxShopConcurrency=identified?4:1;
  let shopConcurrency=identified?3:1,cleanRounds=0,shopifyResumeAt=0;
  let savedOffset=0,savedDone=liveOnly,savedFailures=0,viewOffset=0,viewDone=liveOnly||!bulkDiscovery,viewFailures=0;
  const width=balanced?(audience==="men"?4:2):3;
  type LaneState={index:number;offset:number;cursors:(string|null)[];failures?:number[];readyAt?:number};
  const fresh=(i:number,index=0):LaneState=>({index,offset:0,cursors:lanes[i].queries.slice(index,index+width).map(()=>""),...(deepSearch?{failures:lanes[i].queries.slice(index,index+width).map(()=>0)}:{})});
  let states:LaneState[]=lanes.map((l,i)=>fresh(i,indexOnly?l.queries.length:0));
  if(cursor){try{
   if(cursor.length>16000)throw Error("invalid cursor");
   const decoded=JSON.parse(Buffer.from(cursor,"base64url").toString("utf8"));const parsed=decoded?.v===cursorVersion&&(!collectionScope||decoded.collectionScope===collectionScope)?decoded.states:null;
   if(!Array.isArray(parsed)||parsed.length!==lanes.length||parsed.some((v:any,i:number)=>!Number.isInteger(v?.index)||v.index<0||v.index>lanes[i].queries.length||!Number.isInteger(v.offset)||v.offset<0||v.offset>=width||!Array.isArray(v.cursors)||v.cursors.length!==Math.min(width,lanes[i].queries.length-v.index)||v.cursors.some((x:unknown)=>x!==null&&(typeof x!=="string"||x.length>1500))))throw Error("invalid cursor");
   shopConcurrency=Number.isInteger(decoded.shopConcurrency)?Math.max(1,Math.min(maxShopConcurrency,decoded.shopConcurrency)):identified?3:1;
   savedOffset=Number.isSafeInteger(decoded.savedOffset)&&decoded.savedOffset>=0?Math.min(decoded.savedOffset,100000):0;
   savedDone=liveOnly||decoded.savedDone===true;
   viewOffset=Number.isSafeInteger(decoded.viewOffset)&&decoded.viewOffset>=0?Math.min(decoded.viewOffset,100000):0;
   viewDone=liveOnly||!bulkDiscovery||decoded.viewDone===true;
   viewFailures=Number.isInteger(decoded.viewFailures)?Math.max(0,Math.min(10,decoded.viewFailures)):0;
   savedFailures=Number.isInteger(decoded.savedFailures)?Math.max(0,Math.min(10,decoded.savedFailures)):0;
   cleanRounds=Number.isInteger(decoded.cleanRounds)?Math.max(0,Math.min(4,decoded.cleanRounds)):0;
   shopifyResumeAt=Number.isFinite(decoded.shopifyResumeAt)?Math.max(0,decoded.shopifyResumeAt):0;
   states=parsed.map((s:LaneState)=>({...s,readyAt:Number.isFinite(s.readyAt)?Math.max(0,s.readyAt||0):0,failures:s.cursors.map((_,j)=>Array.isArray(s.failures)&&Number.isInteger(s.failures[j])?Math.max(0,Math.min(10,s.failures[j])):0)}));
  }catch{return NextResponse.json({error:"Invalid Mosaic continuation",products:[]},{status:400})}}
  const advance=(i:number)=>{let s=states[i];if(s.cursors.length&&s.cursors.every(x=>x===null)){s=fresh(i,s.index+s.cursors.length);states[i]=s}if(!s.cursors.length)return -1;
   for(let j=0;j<s.cursors.length;j++){const pos=(s.offset+j)%s.cursors.length;if(s.cursors[pos]!==null)return pos}return -1};
  // Keep the existing cursor format compatible with older clients, but do
  // not schedule secondary lanes when their provider is not configured.
  if(deepSearch&&!process.env.CHANNEL3_API_KEY)for(let i=shopLanes;i<lanes.length;i++)states[i]=fresh(i,lanes[i].queries.length);
  if(indexOnly)states=lanes.map((l,i)=>fresh(i,l.queries.length));
  const available=states.map((_,i)=>({i,pos:advance(i)})).filter(s=>s.pos>=0);
  // YNOT's indexed catalogue is the primary source. Fetch more of it before
  // expanding live provider queries, so existing catalogue products never
  // depend on a Shopify request or external authentication.
  let savedPage:Awaited<ReturnType<typeof searchSavedDiscovery>>|null=null;
  if(!savedDone||!viewDone){
   // Do not restrict the index by title, merchant category or a short term
   // list. Scan cached pages once, matching actual metadata below; all
   // filters share the exact same cache keys and can find misclassified items.
   // Vision's landing page already warms four 300-record index pages.
   // Return those cached pages immediately for explicit filters, then switch
   // back to larger continuation reads so no catalogue coverage is lost.
   const warmStart=mosaic&&!focus&&(search||themed)&&savedOffset===0&&viewOffset===0;
   const terms:string[]=focus?focus.terms.slice(0,6):[],catalogueCategory="all",pageSize=focus||warmStart?300:750;
   type IndexedPage=Awaited<ReturnType<typeof searchSavedDiscovery>>;
   // Four simultaneous indexed pages (up to 3,000 raw rows), without vendor API requests. Each
   // source's independent offset is advanced only for completed pages.
   async function fetchIndex(read:typeof searchSavedDiscovery,offset:number,done:boolean,failures:number,count:number){
    const products:IndexedPage["products"]=[];
    if(done)return {products,offset,done,failures,readAny:false};
    const pages=await Promise.allSettled(Array.from({length:count},(_,i)=>read(terms,catalogueCategory,offset+i*pageSize,pageSize)));
    let readAny=false;
    for(const page of pages){
     if(page.status==="rejected"){failures++;console.warn("YNOT indexed catalogue read failed",{attempt:failures,reason:page.reason instanceof Error?page.reason.message:"unknown"});break}
     readAny=true;products.push(...page.value.products);failures=0;
     if(page.value.nextOffset===null){done=true;break}
     offset=page.value.nextOffset;
    }
    return {products,offset,done,failures,readAny};
   }
   const [primary,view]=await Promise.all([
    fetchIndex(searchSavedDiscovery,savedOffset,savedDone,savedFailures,bulkDiscovery?(viewDone?4:2):1),
    fetchIndex(searchViewDiscovery,viewOffset,viewDone,viewFailures,savedDone?4:2)
   ]);
   savedOffset=primary.offset;savedDone=primary.done;savedFailures=primary.failures;
   viewOffset=view.offset;viewDone=view.done;viewFailures=view.failures;
   if(primary.readAny||view.readAny)console.info("YNOT catalogue indexed batch",{primary:primary.products.length,view:view.products.length,primaryDone:savedDone,viewDone,failedReads:savedFailures+viewFailures});
   if(primary.readAny||view.readAny)savedPage={products:[...primary.products,...view.products],nextOffset:savedDone&&viewDone?null:savedOffset};
  }
  cataloguePending=!savedDone||!viewDone;
  // Independent bounded batches: up to six Shopify streams and two secondary streams.
  // On 429, leave every Shopify cursor intact and continue other providers.
  const now=Date.now(),isShop=(i:number)=>!deepSearch||i<shopLanes;
  const eligible=available.filter(({i})=>(states[i].readyAt||0)<=now&&(!isShop(i)||shopifyResumeAt<=now));
  const rotated=eligible.length?Array.from({length:eligible.length},(_,j)=>eligible[(pageNumber+j)%eligible.length]):[];
  const active=(indexOnly||savedPage!==null)?[]:[...rotated.filter(({i})=>isShop(i)).slice(0,shopConcurrency),...rotated.filter(({i})=>!isShop(i)).slice(0,2)];
  let throttled=false,shopSucceeded=false;
  const batches=await Promise.allSettled(active.map(async ({i,pos})=>{const [category,query,priceTier]=lanes[i].queries[states[i].index+pos];return {...await load(category,query,states[i].cursors[pos]||"",deepSearch?(i<shopLanes?"shopify":"channel3"):undefined,priceTier),lane:i}}));
  failedStreams=batches.filter(b=>b.status==="rejected").length;
  
  batches.forEach((batch,j)=>{const {i,pos}=active[j],s=states[i];
   if(batch.status!=="fulfilled"){
    if(batch.reason instanceof CatalogueRateLimitError){
     // A throttled stream remains on exactly the same page. Never mark it exhausted.
     throttled=true;shopifyResumeAt=Math.max(shopifyResumeAt,Date.now()+batch.reason.retryAfterMs);
    }else{
     // Temporary failures retain their cursor; pause rather than dropping the lane.
     const failures=s.failures??=s.cursors.map(()=>0);failures[pos]=Math.min(10,(Number.isInteger(failures[pos])?failures[pos]:0)+1);
     s.readyAt=Date.now()+Math.min(60000,2000*Math.pow(2,failures[pos]-1));
    }
    return;
   }
   const v=batch.value;if(isShop(i))shopSucceeded=true;s.readyAt=0;if(s.failures)s.failures[pos]=0;s.cursors[pos]=v.retryPrimary?"":v.nextCursor||null;s.offset=(pos+1)%s.cursors.length;advance(i);results.push({status:"fulfilled",value:v})});
  if(throttled){shopConcurrency=Math.max(1,Math.floor(shopConcurrency/2));cleanRounds=0}
  else if(shopSucceeded&&++cleanRounds>=3){shopConcurrency=Math.min(maxShopConcurrency,shopConcurrency+1);cleanRounds=0}
  if(savedPage?.products.length){const lane=weights.length;weights.push(2);results.push({status:"fulfilled",value:{category:selected?categoryParam:"all",query:term||"YNOT saved catalogue",products:savedPage.products,nextCursor:"",provider:"saved",lane,rawCount:savedPage.products.length}})}
  const remaining=states.flatMap((s,i)=>s.index<lanes[i].queries.length?[Math.max(s.readyAt||0,isShop(i)?shopifyResumeAt:0)]:[]);

  if(!savedDone)remaining.push(Date.now()+(savedFailures?Math.min(60000,1000*2**Math.min(savedFailures,6)):0));
  if(!viewDone)remaining.push(Date.now()+(viewFailures?Math.min(60000,1000*2**Math.min(viewFailures,6)):0));
  hasMore=remaining.length>0;
  retryAfterMs=hasMore?Math.max(0,Math.min(...remaining)-Date.now()):0;
  nextCursor=hasMore?Buffer.from(JSON.stringify({v:cursorVersion,states,shopConcurrency,cleanRounds,shopifyResumeAt,savedOffset,savedDone,savedFailures,viewOffset,viewDone,viewFailures,...(collectionScope?{collectionScope}:{})})).toString("base64url"):"";
 }else{
  if(pageNumber>=schedule.length)return NextResponse.json({products:[],hasMore:false,page:pageNumber});
  const [category,query]=schedule[pageNumber];
  try{const v=await load(category,query,cursor);results=[{status:"fulfilled",value:v}];nextCursor=!tagTerms.length&&categoryParam!=="news"?v.nextCursor:"";nextPage=nextCursor?pageNumber:pageNumber+1;hasMore=!!nextCursor||nextPage<schedule.length}catch{return NextResponse.json({error:"Shopify catalogue temporarily unavailable",products:[]},{status:503})}
 }
 const distinct=new Map<string,any>();
 for(const result of results){
  if(result.status!=="fulfilled")continue;
  for(const p of result.value.products){
   let title=String(p.title||"").trim();const id=String(p.id||"");
   const candidate={...p,category:(p as any).category||""};
   let price=Number(p.price),currency=String(p.currency||"EUR"),preferredImage=p.image,preferredImages:unknown[]=Array.isArray(p.images)?p.images:[],sourceUrl=p.url;let matchedVariant:any=null;let collectionEvidence:CollectionEvidence|undefined;
   if(worldPlan){if(!worldProductMatches(worldPlan,p,worldIndexAliases))continue}
   else if(term&&!catalogueSearchMatches(term,searchVariants,candidate))continue;
   if(!id||!title||excludedStudioProduct({id,title})||(!search&&rejection.test(title))||![preferredImage,...preferredImages].some(u=>typeof u==="string"&&u.startsWith("https://"))||!/^https:\/\//.test(String(p.url||"")))continue;
   // Match an actual title or a pictured, available variant first. Otherwise
   // use explicit merchant colour descriptions, structured tags or the primary
   // photo's filename; do not borrow a different colour option's image.
   if(collection){
    const options=Array.isArray(p.variants)?p.variants:[];
    const colourOptions=paletteIds(collection.id).length>0&&options.some((v:any)=>v&&colourCollections.some(c=>c.match.test(String(v.label||v.title||""))));
    if(collection.match.test(title)&&!colourOptions)collectionEvidence={id:collection.id,method:"title"};
    else{
     const variant=options.find((v:any)=>v&&v.available!==false&&collection.match.test(String(v.label||v.title||""))&&Array.isArray(v.images)&&v.images.some((im:unknown)=>typeof im==="string"&&im.startsWith("https://"))&&Number(v.price)>0&&String(v.currency||p.currency||"EUR").toUpperCase()==="EUR") as any;
     if(variant){
      const variantCover=studioCoverImage(variant.images);if(!variantCover)continue;
      const label=String(variant.label||variant.title||"").trim();if(!title.toLowerCase().includes(label.toLowerCase()))title=title+" — "+label;price=Number(variant.price);currency=String(variant.currency||p.currency||"EUR");preferredImage=variantCover;preferredImages=variant.images;sourceUrl=typeof variant.url==="string"&&variant.url.startsWith("https://")?variant.url:p.url;matchedVariant=variant;
      collectionEvidence={id:collection.id,method:"variant"};
     }else{
      if(colourOptions)continue;
      const desc=collectionDescriptionColour(collection.id,title,String(p.description||""));
      const tag=collectionTagColour(collection.id,title,p.tags);
      const photo=collectionImageColour(collection.id,title,String(preferredImage||""));
      if(!desc&&!tag&&!photo)continue;
      collectionEvidence={id:collection.id,method:photo?"merchant-image-name":desc?"description":"colour-tag",colourId:(photo||desc||tag)!};
     }
    }
   }
   let matchedColour:string|undefined;
   if(colourIds.length){
    const variant=(Array.isArray(p.variants)?p.variants:[]).find((v:any)=>v&&v.available!==false&&colourIds.some(id=>mosaicMatchesColor(String(v.label||v.title||""),id))&&Array.isArray(v.images)&&v.images.some((im:unknown)=>typeof im==="string"&&im.startsWith("https://"))&&Number(v.price)>0&&String(v.currency||p.currency||"EUR").toUpperCase()==="EUR") as any;
    if(variant){
     const variantCover=studioCoverImage(variant.images);if(!variantCover)continue;
     const label=String(variant.label||variant.title||"").trim();if(!title.toLowerCase().includes(label.toLowerCase()))title=title+" — "+label;price=Number(variant.price);currency=String(variant.currency||p.currency||"EUR");preferredImage=variantCover;preferredImages=variant.images;sourceUrl=typeof variant.url==="string"&&variant.url.startsWith("https://")?variant.url:p.url;matchedVariant=variant;matchedColour=colourIds.find(id=>mosaicMatchesColor(label,id));
    }else{
     // If the listing exposes explicit colour options, never use a different
     // option's default picture for the selected colour.
     const hasColourOptions=(Array.isArray(p.variants)?p.variants:[]).some((v:any)=>v&&MOSAIC_COLORS.some(c=>c.id!=="all"&&mosaicMatchesColor(String(v.label||v.title||""),c.id)));
     if(hasColourOptions)continue;matchedColour=colourIds.find(id=>mosaicMatchesColor(title,id)||!!catalogueColourEvidence({...p,title,image:preferredImage},id));if(!matchedColour)continue;
    }
   }
   const classification=classifyProduct(candidate),category=classification.category;
   if(presentation&&!mosaicPresentationSuitable({...candidate,...{category,productSection:classification.section,productKind:classification.kind,classificationVersion:CLASSIFICATION_VERSION}}))continue;
   if(selected&&category!==categoryParam)continue;
   if(sectionPlan&&classification.section!==sectionPlan.key)continue;
   if(focus&&mosaicSectionProfile(candidate).key!==focus.key)continue;
   const originalTitle=String(p.title||"").trim();
   if(mosaic&&(!audienceSuitable(originalTitle,category,audience)||(!explicitLifestyle&&!mosaicLifestyleSuitable(originalTitle,category))))continue;
   if(mosaic&&(!audienceSuitable(title,category,audience)||(!explicitLifestyle&&!mosaicLifestyleSuitable(title,category))))continue;
   if(themed&&theme.id!=="all"&&/\b(?:cookbooks?|e-bundle|e-book|meal plan|recipe book|diet plan)\b/i.test(title))continue;
   if(themed&&!mosaicMatchesTheme([title,p.description,...(p.tags||[]),...(Array.isArray(p.variants)?p.variants.map((v:any)=>String(v?.label||v?.title||"")):[])].join(" "),theme.id))continue;
   if(!Number.isFinite(price)||price<=0||currency.toUpperCase()!=="EUR")continue;
   if(originalBudget&&((originalBudget.min!=null&&price<originalBudget.min)||(originalBudget.max!=null&&price>originalBudget.max)||(originalBudget.explicitCurrency&&currency.toUpperCase()!==originalBudget.currency)))continue;
   const cover=collectionEvidence?.method==="merchant-image-name"?studioCoverImage([preferredImage]):studioCoverImage([preferredImage,...preferredImages]);if(!cover)continue;
   const key=search||themed||parallel?id:(title+" "+String(p.brand||"")).toLowerCase().replace(/[^a-z0-9]/g,"");
   if(distinct.has(key)){
    const existing=distinct.get(key);
    // Keep alternative photos for the same product/selected variant.
    if(existing.title===title&&existing.sourceUrl===sourceUrl)existing.images=[...new Set([...existing.images,cover,preferredImage,...preferredImages].filter(u=>typeof u==="string"&&u.startsWith("https://")&&!isTechnicalStudioImage(u)))].slice(0,light?(mosaic?8:bulkDiscovery?4:1):20);
    continue;
   }
   distinct.set(key,{id,title,brand:p.brand||"Independent store",price:Math.round(price*100)/100,
    image:cover,images:Array.from(new Set([cover,preferredImage,...preferredImages].filter((u):u is string=>typeof u==='string'&&u.startsWith('https://')&&(!light||!mosaic||!isTechnicalStudioImage(u))))).slice(0,light?(mosaic?8:bulkDiscovery?4:1):20),variants:matchedVariant?[matchedVariant]:Array.isArray(p.variants)?(light?p.variants.slice(0,40).map((v:any)=>({id:v?.id,label:v?.label||v?.title,available:v?.available})):p.variants.slice(0,40)):[],sourceUrl,category,productSection:classification.section,productKind:classification.kind,classificationVersion:CLASSIFICATION_VERSION,currency,source:p.source||"shopify-global-catalog",description:String(p.description||"").slice(0,light?1800:5000),tags:Array.isArray(p.tags)?p.tags.filter((t):t is string=>typeof t==="string").slice(0,40):[],
    ...(collectionEvidence?{collectionEvidence}:{}),...(collection?{tags:Array.isArray(p.tags)?p.tags.filter((t):t is string=>typeof t==="string").slice(0,30):[],queryEvidence:term?(collectionProductQueryMatches(term,[],{title})?"title":collectionProductQueryMatches(term,searchVariants,{title,description:p.description})?"description":"tag-or-variant"):undefined}:{}),...(mosaic?{...clusterMetadata({id,title,category,productSection:classification.section,productKind:classification.kind,classificationVersion:CLASSIFICATION_VERSION}),mosaicMatchedColor:matchedColour}:{}),...(room?{mosaicMatchedColor:matchedColour}:{}),lane:result.value.lane,score:score(title,p.brand||"",price,String(p.description||""))+audienceScore(title+" "+String(p.description||"").slice(0,600),category,audience)});
  }
 }
 const rows=[...distinct.values()];if(collection&&term){const priority:Record<string,number>={title:3,description:2,"tag-or-variant":1};rows.sort((a,b)=>(priority[b.queryEvidence]||0)-(priority[a.queryEvidence]||0)||b.score-a.score)}else if(!search||audience!=="all")rows.sort((a,b)=>b.score-a.score);else if(worldPlan)rows.sort((a,b)=>Number(worldProductMatches(worldPlan,{title:b.title},worldIndexAliases))-Number(worldProductMatches(worldPlan,{title:a.title},worldIndexAliases))||b.score-a.score);else if(search)rows.sort((a,b)=>Number(catalogueSearchMatches(term,searchVariants,{title:b.title,brand:b.brand}))-Number(catalogueSearchMatches(term,searchVariants,{title:a.title,brand:a.brand})));
 const products=parallel?weaveMosaic(weights.map((_,i)=>rows.filter(p=>p.lane===i)),weights):rows;
 return NextResponse.json({products:products.map(({lane,...p})=>p),page:pageNumber,hasMore,nextPage,nextCursor,cataloguePending,searches:results.map(r=>r.value.query),retryAfterMs:retryAfterMs||undefined,...((deepSearch||bulkDiscovery)?{searchProgress:{received:results.reduce((n,r)=>n+(r.value.rawCount??r.value.products.length),0),valid:results.reduce((n,r)=>n+r.value.products.length,0),displayed:products.length,failedStreams,hasMore}}:{}),source:cataloguePending||results.some(r=>r.value.provider==="saved")?"YNOT indexed catalogue":"Shopify Global Catalog live discovery"},
  {headers:{"Cache-Control":"private, no-store"}});
}




