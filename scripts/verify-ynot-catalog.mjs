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
 const r=await fetch(url,{method:"POST",headers:{...headers,"x-ynot-catalog-token":token},body:JSON.stringify({source,query}),signal:AbortSignal.timeout(22000)});
 if(!r.ok)throw new Error("YNOT catalogue smoke: read "+source+" failed with HTTP "+r.status);
 const rows=await r.json();if(!Array.isArray(rows))throw new Error("YNOT catalogue smoke: invalid response");
 return {source,offset,rows:rows.slice(0,750)};
})));
const ids=new Set();
for(const p of pages)for(const r of p.rows){const id=r.source_product_id||r.ynot_id||r.id;if(id)ids.add(id)}
if(ids.size<100)throw new Error("YNOT catalogue smoke: indexed records unexpectedly missing ("+ids.size+")");
console.log("YNOT catalogue smoke: authorized bulk reads succeeded; unauthenticated access denied; "+ids.size+" distinct real indexed records; "+pages.map(p=>p.source+"@"+p.offset+"="+p.rows.length).join(", "));

// Verify the same real catalogue is searchable by collection definitions.
const {getCollection}=await import("../lib/visual/collections.ts");
const candidates=new Map();for(const page of pages)for(const row of page.rows){const id=row.source_product_id||row.ynot_id||row.id,title=String(row.original_title||row.cleaned_title||row.title||"");if(id&&title&&!candidates.has(id))candidates.set(id,title)}
const collectionIds=["colour-black","colour-white","palette-black~white","warm-minimal","liquid-metal"];
const matches=Object.fromEntries(collectionIds.map(id=>[id,[...candidates.values()].filter(title=>getCollection(id).match.test(title)).length]));
if(matches["palette-black~white"]<Math.max(matches["colour-black"],matches["colour-white"]))throw new Error("YNOT collection smoke: palette did not include both colours");
console.log("YNOT collection smoke: real indexed title-match candidates before UX exclusions",JSON.stringify(matches));
