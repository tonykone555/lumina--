import "./verify-catalogue-classification.mjs";
import "./verify-mosaic-sections.mjs";
import "./verify-guest-access.mjs";
import "./verify-worlds-discovery.mjs";
import "./verify-find-discovery.mjs";
// Production build smoke test: verify the real private YNOT read service
// without asking any user to sign in or exposing catalogue data in logs.
const token=process.env.YNOT_CATALOG_READ_TOKEN;
const base=(process.env.NEXT_PUBLIC_SUPABASE_URL||"").replace(/\/$/,"");
if(!token){console.log("YNOT catalogue smoke: scoped read credential not configured in this environment");process.exit(0)}
if(!base)throw new Error("YNOT catalogue smoke: missing Supabase URL");
const url=base+"/functions/v1/ynot-catalog-read-v1";
const apikey=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY||"";
const headers={"Content-Type":"application/json",...(apikey?{apikey}:{})};
const denied=await fetch(url,{method:"POST",headers,body:JSON.stringify({source:"primary",query:"offset=0&limit=1"}),signal:AbortSignal.timeout(15000)});
if(denied.status!==401&&denied.status!==403)throw new Error("YNOT catalogue smoke: unauthorized request was not denied ("+denied.status+")");
const pages=await Promise.all(["primary","view"].flatMap(source=>[0,750].map(async offset=>{
 const query=new URLSearchParams({country:"eq.FR",offset:String(offset),limit:"751"}).toString();
 // Retry transient upstream gateway errors without weakening the catalogue
 // deployment check. Definitive auth/validation failures still stop the build.
 let r;
 for(let attempt=0;attempt<4;attempt++){
  try{r=await fetch(url,{method:"POST",headers:{...headers,"x-ynot-catalog-token":token},body:JSON.stringify({source,query}),signal:AbortSignal.timeout(22000)});if(r.ok||![429,502,503,504].includes(r.status))break}
  catch(e){if(attempt===3)throw e}
  if(attempt<3)await new Promise(resolve=>setTimeout(resolve,1500*2**attempt));
 }
 if(!r?.ok)throw new Error("YNOT catalogue smoke: read "+source+" failed with HTTP "+(r?.status||"unreachable"));
 const rows=await r.json();if(!Array.isArray(rows))throw new Error("YNOT catalogue smoke: invalid response");
 return {source,offset,rows:rows.slice(0,750)};
})));
const ids=new Set();
for(const p of pages)for(const r of p.rows){const id=r.source_product_id||r.ynot_id||r.id;if(id)ids.add(id)}
if(ids.size<100)throw new Error("YNOT catalogue smoke: indexed records unexpectedly missing ("+ids.size+")");
console.log("YNOT catalogue smoke: authorized bulk reads succeeded; unauthenticated access denied; "+ids.size+" distinct real indexed records; "+pages.map(p=>p.source+"@"+p.offset+"="+p.rows.length).join(", "));

// Verify the same real catalogue is searchable by collection definitions.
const {getCollection,collectionDescriptionColour,collectionImageColour,collectionTagColour,collectionResearchTerms,collectionProductQueryMatches}=await import("../lib/visual/collections.ts");
const candidates=new Map();for(const page of pages)for(const row of page.rows){const id=row.source_product_id||row.ynot_id||row.id,title=String(row.original_title||row.cleaned_title||row.title||"");if(id&&title&&!candidates.has(id))candidates.set(id,title)}
const collectionIds=["colour-black","colour-white","palette-black~white","warm-minimal","liquid-metal"];
const matches=Object.fromEntries(collectionIds.map(id=>[id,[...candidates.values()].filter(title=>getCollection(id).match.test(title)).length]));
if(matches["palette-black~white"]<Math.max(matches["colour-black"],matches["colour-white"]))throw new Error("YNOT collection smoke: palette did not include both colours");
console.log("YNOT collection smoke: real indexed title-match candidates before UX exclusions",JSON.stringify(matches));

const warmIds=["colour-red","colour-orange","colour-yellow","palette-red~orange~yellow"];
const warmRows=new Map();for(const page of pages)for(const row of page.rows){const id=row.source_product_id||row.ynot_id||row.id,title=String(row.original_title||row.cleaned_title||row.title||"");if(id&&title&&!warmRows.has(id))warmRows.set(id,{title,image:String(row.image_url||""),description:String(row.enriched_description||""),tags:row.intent_tags||row.raw?.tags||[]})}
const warmMatches=Object.fromEntries(warmIds.map(id=>{
 const matched={title:0,description:0,image:0,tag:0};
 for(const row of warmRows.values()){
  if(getCollection(id).match.test(row.title))matched.title++;
  else if(collectionDescriptionColour(id,row.title,row.description))matched.description++;
  else if(collectionImageColour(id,row.title,row.image))matched.image++;
  else if(collectionTagColour(id,row.title,row.tags))matched.tag++;
 }
 return [id,{...matched,total:Object.values(matched).reduce((a,b)=>a+b,0),researchTerms:collectionResearchTerms(id,"").length}];
}));
const warm="palette-red~orange~yellow";
if(collectionResearchTerms(warm,"").length<200||!collectionDescriptionColour(warm,"Classic lounge chair","Colour: yellow")||collectionDescriptionColour(warm,"Classic lounge chair","Available in yellow or blue")||collectionDescriptionColour(warm,"Black lounge chair","Colour: yellow")||!collectionImageColour(warm,"Voyageur carry-on","https://example.test/Voyageur_carry-on_yellow.jpg")||collectionImageColour(warm,"Voyageur carry-on","https://example.test/yellow-background.jpg"))throw Error("YNOT palette colour evidence failed");
console.log("YNOT warm palette smoke: distinct indexed candidates before product exclusions",JSON.stringify(warmMatches));

if(!collectionDescriptionColour("colour-blue","Classic armchair","A chair with a rich navy blue velvet finish.")||!collectionDescriptionColour("colour-green","Classic armchair","The colour is sage green.")||!collectionTagColour("colour-yellow","Classic bag",["yellow","travel"])||!collectionTagColour("colour-orange","Classic vase",["color_orange"])||collectionTagColour("colour-orange","Classic vase",["blue","orange"])||!collectionProductQueryMatches("pendant light",[],{title:"Model A",description:"A handmade pendant light"})||!collectionProductQueryMatches("handbag",[],{title:"Model A",tags:["handbag"]})||!collectionProductQueryMatches("yellow",[],{title:"Model A",variants:[{label:"Yellow",available:true}]}))throw Error("YNOT combined product colour evidence failed");
console.log("YNOT collection evidence smoke: description, colour tags and available variant names passed");


// Regression: Vision mounts only its viewport, and all catalogue surfaces
// match indexed metadata rather than being limited to title-only queries.
const {catalogueCategory,catalogueCategoryMatches,catalogueSearchMatches,catalogueColourEvidence,visionWindow}=await import("../lib/visual/catalogue-discovery.ts");
if(catalogueCategory({title:"Model A",category:"home"})!=="home"||
 !catalogueCategoryMatches({title:"Model A",tags:["pendant light"]},"home")||
 !catalogueSearchMatches("pendant light",[],{title:"Model A",description:"A handmade pendant light"})||
 !catalogueSearchMatches("handbag",[],{title:"Model B",tags:["handbag"]})||
 !catalogueSearchMatches("yellow",[],{title:"Model C",variants:[{label:"Yellow",available:true}]})||
 catalogueSearchMatches("yellow",[],{title:"Model C",variants:[{label:"Yellow",available:false}]})||
 !catalogueColourEvidence({title:"Classic chair",description:"Colour: yellow"},"yellow"))throw Error("YNOT shared catalogue metadata matching failed");
for(const count of [30,300,3000,100000])for(const offset of [0,200,10000,500000]){
 const wall=visionWindow(offset,1280,193,count);
 if(wall.end<wall.start||wall.end>count||wall.end-wall.start>14)throw Error("YNOT Vision viewport failed");
}
const departments=new Map();
for(const page of pages)for(const row of page.rows){
 const id=row.source_product_id||row.ynot_id||row.id,title=String(row.original_title||row.cleaned_title||row.title||"");
 if(id&&title&&!departments.has(id))departments.set(id,catalogueCategory({title,category:row.category||"",description:row.enriched_description||row.raw?.description,tags:row.intent_tags||row.raw?.tags}));
}
const totals=Object.fromEntries(["home","fashion","tech","beauty","fitness","jewelry","travel","all"].map(cat=>[cat,[...departments.values()].filter(c=>c===cat).length]));
console.log("YNOT shared category search smoke: real indexed records by inferred department",JSON.stringify(totals));
console.log("YNOT Vision smoke: bounded viewport verified at 100,000 logical tiles");


