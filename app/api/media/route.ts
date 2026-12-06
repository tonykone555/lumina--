import {list,put} from "@vercel/blob";
import {NextRequest,NextResponse} from "next/server";
export const dynamic="force-dynamic";
export const maxDuration=60;
const actor="themineworks~instagram-keyword-posts-scraper";
const topics=["curved designer sofas","sculptural lounge chairs","travertine dining tables","sculptural pendant lighting","designer beds","outdoor pergola lounge","architectural interiors","designer mirrors"];
const api="https://api.apify.com/v2";
function previewUrl(raw:any):string|undefined{const values=[raw.thumbnailUrl,raw.thumbnail_url,raw.thumbnail,raw.displayUrl,raw.display_url,raw.imageUrl,raw.image_url,raw.coverImageUrl,raw.cover_url,raw.preview_image,raw.previewImage,raw.image,raw.images?.[0],raw.photos?.[0],raw.photos?.[0]?.url,raw.childPosts?.[0]?.displayUrl,raw.display_resources?.[0]?.src,raw.media?.[0]?.url];for(const value of values){const s=typeof value==="string"?value:typeof value?.url==="string"?value.url:"";try{const u=new URL(s);if(u.protocol==="https:"&&(/(^|\.)cdninstagram\.com$|(^|\.)fbcdn\.net$/.test(u.hostname)))return u.href}catch{}}return undefined}
function playableVideo(raw:any):string|undefined{
 // Direct playback is opt-in for posts with confirmed media-use rights.
 const allowed=(process.env.YNOT_MEDIA_LICENSED_POST_IDS||"").split(",").map(s=>s.trim());
 const id=String(raw.url||raw.postUrl||raw.permalink||raw.post_url||"").match(/\/(?:p|reels?|tv)\/([A-Za-z0-9_-]+)/)?.[1];
 if(!id||!allowed.includes(id))return undefined;
 for(const v of [raw.videoUrl,raw.video_url,raw.videoPlayUrl,raw.video_play_url,raw.video_versions?.[0]?.url,raw.videos?.[0],raw.video?.url,raw.video]){const s=typeof v==="string"?v:typeof v?.url==="string"?v.url:"";try{const u=new URL(s);if(u.protocol==="https:"&&/(^|\.)cdninstagram\.com$|(^|\.)fbcdn\.net$/.test(u.hostname))return u.href}catch{}}
 return undefined;
}
function normalize(rows:unknown[]){const seen=new Set<string>();return rows.flatMap((raw:any)=>{if(!raw||typeof raw!=="object")return [];let u:URL;try{u=new URL(raw.url||raw.postUrl||raw.permalink||"");}catch{return []}if(u.protocol!=="https:"||!["www.instagram.com","instagram.com"].includes(u.hostname))return [];const m=u.pathname.match(/^\/(p|reel|reels|tv)\/([A-Za-z0-9_-]+)\/?$/);if(!m||seen.has(m[2]))return [];seen.add(m[2]);return [{id:m[2],url:"https://www.instagram.com/"+(m[1]==="reels"?"reel":m[1])+"/"+m[2]+"/",kind:m[1]!=="p"||/video|reel/i.test(String(raw.type||raw.mediaType||""))?"reel":"post",caption:String(raw.caption?.text||raw.caption||raw.text||"").slice(0,1200),creator:String(raw.ownerUsername||raw.username||raw.owner?.username||"").slice(0,100),topic:String(raw.keyword||raw.searchKeyword||raw.searchQuery||"").slice(0,100),thumbnail:previewUrl(raw),videoUrl:playableVideo(raw)}]});}
const cachePath="ynot-media/feed-v1.json";
const photoActor="coregent~instagram-posts-scraper";
type Feed={posts:ReturnType<typeof normalize>;collectedAt?:string;runId?:string};
async function readCache():Promise<Feed>{if(!process.env.BLOB_READ_WRITE_TOKEN)return {posts:[]};const r=await list({prefix:cachePath,limit:1});const b=r.blobs.find(b=>b.pathname===cachePath);if(!b)return {posts:[]};const d=await fetch(b.url,{cache:"no-store",signal:AbortSignal.timeout(8000)});if(!d.ok)throw Error("Cache unavailable");return await d.json()}
async function importLatest(token:string){const headers={Authorization:"Bearer "+token};const r=await fetch(api+"/acts/"+actor+"/runs/last?status=SUCCEEDED",{headers,cache:"no-store",signal:AbortSignal.timeout(12000)});if(r.status===404)return null;if(!r.ok)throw Error("Apify lookup failed");const j=await r.json();const id=j.data?.defaultDatasetId;if(!id||!/^\w+$/.test(id))return null;const old=await readCache();if(old.runId===j.data.id&&old.posts.some(p=>p.thumbnail))return old;const d=await fetch(api+"/datasets/"+id+"/items?clean=true&limit=250",{headers,cache:"no-store",signal:AbortSignal.timeout(15000)});if(!d.ok)throw Error("Dataset retrieval failed");const rows=await d.json();const fresh=normalize(Array.isArray(rows)?rows:[]);if(!fresh.length)return old;const seen=new Set<string>();const feed={posts:[...fresh,...old.posts].filter(p=>!seen.has(p.id)&&(seen.add(p.id),true)).slice(0,1600),collectedAt:j.data.finishedAt,runId:j.data.id};await put(cachePath,JSON.stringify(feed),{access:"public",addRandomSuffix:false,allowOverwrite:true,contentType:"application/json",cacheControlMaxAge:60});return feed}
const tabTopics:Record<string,string[]>={"For you":topics,Sofas:[topics[0]],Chairs:[topics[1]],Tables:[topics[2]],Lighting:[topics[3]],Bedrooms:[topics[4]],Outdoor:[topics[5]],Interiors:[topics[6]],Accessories:[topics[7]],Photos:topics,Reels:["designer furniture reels"]};
const tabPatterns:Record<string,RegExp>={Sofas:/sofa|couch|sectional/i,Chairs:/chair|armchair|seating/i,Tables:/table|travertine/i,Lighting:/light|lamp|pendant/i,Bedrooms:/bedroom|designer beds|headboard/i,Outdoor:/outdoor|garden|pergola|patio|terrace/i,Interiors:/interior|room|architect/i,Accessories:/mirror|decorative|accessor/i};
const matching=(feed:Feed,tab:string)=>{const rows=feed.posts.filter(p=>tab==="For you"||tab==="Photos"&&p.kind==="post"||tab==="Reels"&&p.kind==="reel"||tabPatterns[tab]?.test(p.topic+" "+p.caption));if(tab==="Photos"||tab==="Reels")return rows;const photos=rows.filter(p=>p.kind==="post"),reels=rows.filter(p=>p.kind==="reel"),mixed:typeof rows=[];while(photos.length||reels.length){mixed.push(...photos.splice(0,7),...reels.splice(0,3));}return mixed;};
const brightBrands:Record<string,string[]>={Sofas:["ligne_roset","bebitalia"],Chairs:["vitra","fritzhansen"],Tables:["cassinaofficial","poliform_official"],Lighting:["flos","tomdixonstudio"],Bedrooms:["molteniandc","poliform_official"],Outdoor:["kettal","dedon"],Interiors:["dezeen","archdigest"],Accessories:["fermliving","kartell_official"]};
const brightBase="https://api.brightdata.com/datasets/v3";
async function brightFeed(tab:string,cached:Feed){
 const key=process.env.BRIGHTDATA_API_TOKEN||process.env.BRIGHTDATA_API_KEY;if(!key)return null;
 const headers={Authorization:"Bearer "+key,"Content-Type":"application/json"};
 const day=new Date().toISOString().slice(0,10),prefix="ynot-media/bright/"+day+"/",statePath=prefix+"snapshot.json",lockPath=prefix+"lock.json";
 const state=await list({prefix,limit:10});const snapshot=state.blobs.find(b=>b.pathname===statePath);
 if(snapshot){
 const s=await fetch(snapshot.url,{cache:"no-store",signal:AbortSignal.timeout(8000)});if(!s.ok)throw Error("Bright Data job state unavailable");
 const {id,brands}=await s.json();if(typeof id!=="string"||!/^s_[a-zA-Z0-9_-]+$/.test(id))throw Error("Invalid Bright Data snapshot");
 const p=await fetch(brightBase+"/progress/"+id,{headers,cache:"no-store",signal:AbortSignal.timeout(10000)});if(!p.ok)throw Error("Bright Data status HTTP "+p.status);const progress=await p.json();
 if(progress.status==="failed")throw Error("Bright Data collection failed");if(progress.status!=="ready")return {posts:[],status:"collecting",provider:"Bright Data"};
 const d=await fetch(brightBase+"/snapshot/"+id+"?format=json",{headers,cache:"no-store",signal:AbortSignal.timeout(18000)});if(d.status===202)return {posts:[],status:"collecting",provider:"Bright Data"};if(!d.ok)throw Error("Bright Data results HTTP "+d.status);
 const raw=await d.json();const rows=Array.isArray(raw)?raw:[];const fresh=normalize(rows.map((p:any)=>{const username=String(p.user_posted||p.username||p.user_name||p.account||p.profile_name||"").replace(/^@/,"").toLowerCase();const category=Object.keys(brightBrands).find(k=>brightBrands[k].includes(username));return {...p,caption:p.description||p.caption,ownerUsername:username,keyword:category?tabTopics[category][0]:"furniture interiors",type:p.post_type||p.type}}));
 if(!fresh.length)return {posts:[],status:"empty",provider:"Bright Data"};
 const seen=new Set<string>();const feed={posts:[...fresh,...cached.posts].filter(p=>!seen.has(p.id)&&(seen.add(p.id),true)).slice(0,1600),collectedAt:new Date().toISOString(),runId:cached.runId};
 await put(cachePath,JSON.stringify(feed),{access:"public",addRandomSuffix:false,allowOverwrite:true,contentType:"application/json",cacheControlMaxAge:60});return {posts:matching(feed,tab),status:"cached",provider:"Bright Data"};
 }
 if(state.blobs.some(b=>b.pathname===lockPath))return {posts:[],status:"collecting",provider:"Bright Data"};
 try{await put(lockPath,JSON.stringify({startedAt:Date.now()}),{access:"public",addRandomSuffix:false,allowOverwrite:false,contentType:"application/json"})}catch{return {posts:[],status:"collecting",provider:"Bright Data"}}
 const brands=[...new Set([...(brightBrands[tab]||[]),...Object.values(brightBrands).flat()])].slice(0,16);
 const r=await fetch(brightBase+"/trigger?dataset_id=gd_lk5ns7kz21pck8jpis&type=discover_new&discover_by=url&include_errors=true&limit_per_input=5",{method:"POST",headers,body:JSON.stringify(brands.map(b=>({url:"https://www.instagram.com/"+b+"/",num_of_posts:5}))),signal:AbortSignal.timeout(15000)});
 if(!r.ok)throw Error("Bright Data trigger HTTP "+r.status);const j=await r.json();if(!j.snapshot_id)throw Error("Bright Data did not return a snapshot");
 await put(statePath,JSON.stringify({id:j.snapshot_id,brands}),{access:"public",addRandomSuffix:false,allowOverwrite:false,contentType:"application/json"});
 return {posts:[],status:"collecting",provider:"Bright Data"};
}
async function collectPhotos(cached:Feed){
 const token=process.env.APIFY_API_TOKEN;if(!token)return {posts:matching(cached,"Photos"),status:"cached"};
 const headers={Authorization:"Bearer "+token};
 const prefix="ynot-media/photos/"+new Date().toISOString().slice(0,10)+"/";
 const state=await list({prefix,limit:10});
 const job=state.blobs.find(b=>b.pathname===prefix+"run.json");
 const lock=state.blobs.find(b=>b.pathname===prefix+"lock.json");
 if(job){
  const res=await fetch(job.url,{cache:"no-store",signal:AbortSignal.timeout(8000)});if(!res.ok)throw Error("Photo job unavailable");
  const {id}=await res.json();if(typeof id!=="string"||!/^\w+$/.test(id))throw Error("Invalid photo run");
  const r=await fetch(api+"/actor-runs/"+id,{headers,cache:"no-store",signal:AbortSignal.timeout(10000)});if(!r.ok)throw Error("Photo run status "+r.status);
  const run=(await r.json()).data;
  if(["RUNNING","READY","TIMING-OUT"].includes(run.status))return {posts:matching(cached,"Photos"),status:"collecting",provider:"Apify photos"};
  if(run.status!=="SUCCEEDED")return {posts:matching(cached,"Photos"),status:"failed",provider:"Apify photos"};
  const dataset=run.defaultDatasetId;if(!dataset||!/^\w+$/.test(dataset))throw Error("Photo dataset unavailable");
  const d=await fetch(api+"/datasets/"+dataset+"/items?clean=true&limit=100",{headers,cache:"no-store",signal:AbortSignal.timeout(12000)});if(!d.ok)throw Error("Photo dataset HTTP "+d.status);
  const rows=await d.json();
  const fresh=normalize(Array.isArray(rows)?rows.map((p:any)=>({...p,keyword:"furniture interiors"})):[]).filter(p=>p.kind==="post"&&p.thumbnail);
  const seen=new Set<string>();const feed={...cached,posts:[...fresh,...cached.posts].filter(p=>!seen.has(p.id)&&(seen.add(p.id),true)).slice(0,1600)};
  if(fresh.length)await put(cachePath,JSON.stringify(feed),{access:"public",addRandomSuffix:false,allowOverwrite:true,contentType:"application/json",cacheControlMaxAge:60});
  return {posts:matching(feed,"Photos"),status:"cached",provider:"Apify photos"};
 }
 if(lock)return {posts:matching(cached,"Photos"),status:"collecting",provider:"Apify photos"};
 try{await put(prefix+"lock.json","{}",{access:"public",addRandomSuffix:false,allowOverwrite:false,contentType:"application/json"})}catch{return {posts:matching(cached,"Photos"),status:"collecting",provider:"Apify photos"}}
 const brands=[...new Set(Object.values(brightBrands).flat())].slice(0,12);
 const r=await fetch(api+"/acts/"+photoActor+"/runs?timeout=180&maxTotalChargeUsd=1&maxItems=100",{method:"POST",headers:{...headers,"Content-Type":"application/json"},body:JSON.stringify({urls:brands.map(b=>"https://www.instagram.com/"+b+"/"),mediaTypes:["IMAGE","CAROUSEL"],maxPosts:100}),signal:AbortSignal.timeout(15000)});
 if(!r.ok)throw Error("Photo actor start HTTP "+r.status);
 const id=(await r.json()).data?.id;if(!id)throw Error("Photo actor did not return run ID");
 await put(prefix+"run.json",JSON.stringify({id}),{access:"public",addRandomSuffix:false,allowOverwrite:false,contentType:"application/json"});
 return {posts:matching(cached,"Photos"),status:"collecting",provider:"Apify photos"};
}
async function categoryFeed(tab:string){
 const token=process.env.APIFY_API_TOKEN;if(!process.env.BLOB_READ_WRITE_TOKEN)throw Error("Media storage missing");
 const cached=await readCache();if(tab==="Photos")return collectPhotos(cached);const found=matching(cached,tab);const needsPhotos=tab==="Photos"||tab!=="Reels"&&found.filter(p=>p.kind==="post").length<Math.min(14,Math.ceil(found.length*.7));if(found.length&&needsPhotos){try{const result=await brightFeed(tab,cached);if(result?.status==="cached"&&result.posts.length)return result;if(result?.status==="collecting")return {posts:found,status:"collecting",provider:"Bright Data"};}catch(e){console.warn("Media photo discovery:",e instanceof Error?e.message:"unavailable")}}if(found.length){if(!cached.posts.some(p=>p.thumbnail)&&token){try{const upgraded=await importLatest(token);const result=matching(upgraded||cached,tab);if(result.length)return {posts:result,status:"cached"};}catch{}}return {posts:found,status:"cached"};}
 let brightError="";try{const result=await brightFeed(tab,cached);if(result&&result.status!=="empty")return result;if(tab==="Photos")return {posts:found,status:"empty",provider:"Bright Data"};}catch(e){brightError=e instanceof Error?e.message:"Bright Data unavailable";console.warn("Media discovery:",brightError)}
 if(!token)throw Error(brightError||"Media provider not configured");
 const headers={Authorization:"Bearer "+token};
 // Use a single shared daily batch for all tabs. Do not start a paid run per visitor.
 const r=await fetch(api+"/acts/"+actor+"/runs?limit=1&desc=true",{headers,cache:"no-store",signal:AbortSignal.timeout(10000)});
 if(!r.ok)throw Error("Apify status HTTP "+r.status);
 const j=await r.json();const last=j.data?.items?.[0];
 if(last&&["RUNNING","READY","TIMING-OUT"].includes(last.status)){
  const id=last.defaultDatasetId;if(id&&/^\w+$/.test(id)){const d=await fetch(api+"/datasets/"+id+"/items?clean=true&limit=200",{headers,cache:"no-store",signal:AbortSignal.timeout(10000)});if(d.ok){const rows=await d.json();const posts=matching({posts:normalize(Array.isArray(rows)?rows:[])},tab);return {posts,status:"collecting"}}}
  return {posts:[],status:"collecting"};
 }
 if(last?.status==="SUCCEEDED"){const feed=await importLatest(token);const posts=matching(feed||cached,tab);if(posts.length)return {posts,status:"cached"};}
 if(last&&Date.now()-Date.parse(last.startedAt||"")<86400000)return {posts:[],status:last.status==="SUCCEEDED"?"empty":"failed"};
 // Durable daily lock: only one public request may reserve a collection.
 const day=new Date().toISOString().slice(0,10);
 try{await put("ynot-media/locks/"+day+".json",JSON.stringify({startedAt:Date.now()}),{access:"public",addRandomSuffix:false,allowOverwrite:false,contentType:"application/json"});}catch{return {posts:[],status:"collecting"}}
 const start=await fetch(api+"/acts/"+actor+"/runs?timeout=180&maxTotalChargeUsd=1&maxItems=200",{method:"POST",headers:{...headers,"Content-Type":"application/json"},body:JSON.stringify({keywords:tab==="For you"?topics:[...new Set([...tabTopics[tab],...topics])],maxPostsPerKeyword:25}),signal:AbortSignal.timeout(15000)});
 if(!start.ok)throw Error("Apify start HTTP "+start.status);
 return {posts:[],status:"collecting"};
}
export async function GET(req:NextRequest){const tab=req.nextUrl.searchParams.get("category");if(tab&&Object.prototype.hasOwnProperty.call(tabTopics,tab)){try{return NextResponse.json(await categoryFeed(tab),{headers:{"Cache-Control":"no-store"}})}catch(e){return NextResponse.json({error:e instanceof Error?e.message:"Category search failed"},{status:502})}}if(req.nextUrl.searchParams.get("refresh")==="1"){if(!process.env.CRON_SECRET||req.headers.get("authorization")!=="Bearer "+process.env.CRON_SECRET)return NextResponse.json({error:"Unauthorized"},{status:401});try{return NextResponse.json(await refreshMediaCollection())}catch(e){return NextResponse.json({error:e instanceof Error?e.message:"Refresh failed"},{status:502})}}try{const feed=await readCache();return NextResponse.json({posts:feed.posts,status:feed.posts.length?"Cached collection":"No cached collection yet",collectedAt:feed.collectedAt},{headers:{"Cache-Control":"public, s-maxage=60, stale-while-revalidate=300"}})}catch{return NextResponse.json({error:"Media cache unavailable"},{status:503})}}
export async function POST(req:NextRequest){const secret=process.env.CRON_SECRET;const token=process.env.APIFY_API_TOKEN;if(!secret||req.headers.get("authorization")!=="Bearer "+secret)return NextResponse.json({error:"Unauthorized"},{status:401});if(!token)return NextResponse.json({error:"Apify not configured"},{status:503});try{const body=await req.json().catch(()=>({}));if(body.action==="import"){const feed=await importLatest(token);return NextResponse.json({status:feed?"Imported":"No completed run",count:feed?.posts.length||0})}const q=typeof body.query==="string"?body.query.trim().slice(0,100):"";const r=await fetch(api+"/acts/"+actor+"/runs?timeout=120&maxTotalChargeUsd=1&maxItems=200",{method:"POST",headers:{Authorization:"Bearer "+token,"Content-Type":"application/json"},body:JSON.stringify({keywords:q?[q]:topics,maxPostsPerKeyword:25}),signal:AbortSignal.timeout(20000)});if(!r.ok)return NextResponse.json({error:"Actor start failed",upstream:r.status},{status:502});const j=await r.json();return NextResponse.json({runId:j.data?.id,status:j.data?.status})}catch{return NextResponse.json({error:"Actor request failed"},{status:502})}}

async function refreshMediaCollection(){
 const token=process.env.APIFY_API_TOKEN;if(!token||!process.env.BLOB_READ_WRITE_TOKEN)throw Error("Media credentials missing");
 const headers={Authorization:"Bearer "+token};
 const imported=await importLatest(token);
 const r=await fetch(api+"/acts/"+actor+"/runs?limit=1&desc=true",{headers,cache:"no-store",signal:AbortSignal.timeout(10000)});
 if(!r.ok)throw Error("Apify run status "+r.status);
 const j=await r.json();const last=j.data?.items?.[0];
 if(last&&(["RUNNING","READY","TIMING-OUT","ABORTING"].includes(last.status)||Date.now()-Date.parse(last.startedAt||"")<86400000))return {status:last.status,count:imported?.posts.length||0};
 const start=await fetch(api+"/acts/"+actor+"/runs?timeout=180&maxTotalChargeUsd=1&maxItems=200",{method:"POST",headers:{...headers,"Content-Type":"application/json"},body:JSON.stringify({keywords:topics,maxPostsPerKeyword:25,includeRelatedKeywords:true,googleFallback:true}),signal:AbortSignal.timeout(15000)});
 if(!start.ok)throw Error("Apify start HTTP "+start.status);
 const data=await start.json();return {status:data.data?.status,runId:data.data?.id,count:imported?.posts.length||0};
}
