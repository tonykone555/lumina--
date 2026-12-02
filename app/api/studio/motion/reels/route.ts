import {NextRequest,NextResponse} from "next/server";
import {createHmac,timingSafeEqual} from "node:crypto";
export const runtime="nodejs";
export const maxDuration=30;
const root="https://api.brightdata.com/datasets/v3";
const dataset="gd_lyclm20il4r5helnj";
const key=()=> (process.env.BRIGHTDATA_API_KEY||process.env.BRIGHTDATA_API_TOKEN||"").trim();
const headers=()=>({Authorization:"Bearer "+key(),"Content-Type":"application/json"});
const topics:Record<string,string>={all:"architecturaldigest",home:"westelm",fashion:"mango",beauty:"sephora",tech:"logitech",fitness:"gymshark",jewelry:"mejuri",kitchen:"kitchenaid",outdoor:"ikea",pets:"chewy",travel:"away",kids:"lego",auto:"thule",electric:"super73",sports:"decathlon"};
type Video={id:string;title:string;channel:string;thumbnail:string;platform:"instagram";originalUrl:string};
type Job={id:string;at:number};
const jobs=new Map<string,Job>(),pending=new Map<string,Promise<Job>>(),cache=new Map<string,{at:number;videos:Video[]}>();
let day="",calls=0;
function json(data:object,status=200){return NextResponse.json(data,{status,headers:{"Cache-Control":"no-store"}})}
function sign(id:string,q:string,at:number){return createHmac("sha256",key()).update("instagram|"+id+"|"+q+"|"+at).digest("hex")}
function ticket(j:Job,q:string){return j.id+"."+j.at+"."+sign(j.id,q,j.at)}
function verify(s:string,q:string):Job|null{const [id,t,sig,...rest]=s.split(".");const at=Number(t);if(rest.length||!/^sd?_[A-Za-z0-9_-]+$/.test(id||"")||!Number.isSafeInteger(at)||Date.now()-at>3600000||at>Date.now()+60000||!/^[a-f0-9]{64}$/.test(sig||""))return null;const expected=sign(id,q,at);return timingSafeEqual(Buffer.from(sig),Buffer.from(expected))?{id,at}:null}
function str(...values:unknown[]){return values.find(v=>typeof v==="string"&&v.trim()) as string|undefined||""}
function parse(raw:string,q:string):Video[]{
 let d:any;try{d=JSON.parse(raw)}catch{d=raw.split("\n").filter(l=>l.trim()).map(l=>{try{return JSON.parse(l)}catch{return null}})}
 const rows=Array.isArray(d)?d:Array.isArray(d?.data)?d.data:Array.isArray(d?.results)?d.results: d&&typeof d==="object"?[d]:[];
 const seen=new Set<string>();let errors=0;
 const videos=rows.flatMap((x:any)=>{if(!x||typeof x!=="object")return [];if(x.error||x.error_code){errors++;return []}
 const link=str(x.url,x.reel_url,x.post_url,x.permalink,x.link,x.video_permalink);let id="";
 try{const u=new URL(link);if(u.protocol==="https:"&&["www.instagram.com","instagram.com","m.instagram.com"].includes(u.hostname))id=u.pathname.match(/\/(?:reel|reels|p)\/([A-Za-z0-9_-]{1,40})(?:\/|$)/)?.[1]||""}catch{}
 if(!id)id=str(x.shortcode,x.short_code,x.code,x.post_shortcode);
 if(!/^[A-Za-z0-9_-]{1,40}$/.test(id)||seen.has(id))return [];
 seen.add(id);const channel=str(x.user_posted,x.username,x.owner?.username)||q;
 const cover=str(x.thumbnail,x.thumbnail_url,x.display_url,x.image_url,x.cover_url,x.image,x.images?.[0]?.url,x.images?.[0],x.photos?.[0]);
 return [{id,title:(str(x.description,x.caption,x.title)||"Instagram Reel").slice(0,450),channel:channel.slice(0,80),thumbnail:cover.startsWith("https://")?cover:"",platform:"instagram" as const,originalUrl:"https://www.instagram.com/reel/"+id+"/"}]
 }).slice(0,20);
 console.info("Instagram snapshot schema",{rows:rows.length,errors,fields:Object.keys(rows.find((x:any)=>x&&typeof x==="object"&&!x.error)||{}).slice(0,35),accepted:videos.length});
 return videos
}
async function start(q:string):Promise<Job>{const today=new Date().toISOString().slice(0,10);if(day!==today){day=today;calls=0}if(calls>=12)throw Error("LIMIT");calls++;const r=await fetch(root+"/trigger?"+new URLSearchParams({dataset_id:dataset,type:"discover_new",discover_by:"url",format:"json",include_errors:"true",limit_per_input:"10"}),{method:"POST",headers:headers(),body:JSON.stringify([{url:"https://www.instagram.com/"+q+"/",num_of_posts:10}]),cache:"no-store",signal:AbortSignal.timeout(15000)});const d=await r.json();if(!r.ok||!/^sd?_[A-Za-z0-9_-]+$/.test(d.snapshot_id||"")){console.warn("Motion Instagram trigger HTTP",r.status);throw Error("TRIGGER_"+r.status)}return {id:d.snapshot_id,at:Date.now()}}
export async function GET(req:NextRequest){
 if(!key())return json({error:"Bright Data is not configured"},503);
 const cat=req.nextUrl.searchParams.get("category")||"all",term=(req.nextUrl.searchParams.get("q")||"").trim().toLowerCase().slice(0,100),q=Object.hasOwn(topics,cat)?topics[cat]:topics.all;
 const filter=(videos:Video[])=>{const words=term.split(/[^a-z0-9]+/).filter(w=>w.length>2);return words.length?videos.filter(v=>words.some(w=>(v.title+" "+v.channel).toLowerCase().includes(w))):videos};
 const cached=cache.get(q);if(cached&&cached.videos.length&&Date.now()-cached.at<21600000)return json({videos:filter(cached.videos).length?filter(cached.videos):cached.videos,nextPage:""});
 const token=req.nextUrl.searchParams.get("job")||"";
 try{let j:Job|null=null;if(token){j=verify(token,q);if(!j)return json({error:"Search session expired. Start a new search."},400)}else{j=jobs.get(q)||null;if(!j||Date.now()-j.at>3600000){let p=pending.get(q);if(!p){p=start(q);pending.set(q,p)}try{j=await p;if(jobs.size>=100){const oldest=jobs.keys().next().value;if(oldest!==undefined)jobs.delete(oldest)}jobs.set(q,j)}finally{pending.delete(q)}}return json({processing:true,job:ticket(j,q),videos:[]},202)}
 const progress=await fetch(root+"/progress/"+encodeURIComponent(j.id),{headers:headers(),cache:"no-store",signal:AbortSignal.timeout(8000)});
 if(progress.status===429||progress.status>=500)return json({processing:true,job:ticket(j,q),videos:[]},202);
 if(!progress.ok)return json({error:"Instagram collection status unavailable (HTTP "+progress.status+")."},502);
 const state=String((await progress.json()).status||"").toLowerCase();
 if(["failed","cancelled","canceled"].includes(state)){jobs.delete(q);return json({error:"Instagram collection failed at the provider. Retry to start a new collection."},502)}
 if(state!=="ready")return json({processing:true,job:ticket(j,q),videos:[]},202);
 const r=await fetch(root+"/snapshot/"+encodeURIComponent(j.id)+"?format=json",{headers:headers(),cache:"no-store",signal:AbortSignal.timeout(12000)});if(r.status===202||r.status===429||r.status>=500)return json({processing:true,job:ticket(j,q),videos:[]},202);if(!r.ok){console.warn("Motion Instagram snapshot HTTP",r.status);return json({error:"Instagram collection unavailable (HTTP "+r.status+")."},502)}const raw=await r.text();const videos=parse(raw,q);if(cache.size>=100){const oldest=cache.keys().next().value;if(oldest!==undefined)cache.delete(oldest)}if(videos.length)cache.set(q,{at:Date.now(),videos});jobs.delete(q);console.info("Motion Instagram snapshot completed",{count:videos.length});const matches=filter(videos);return json({videos:matches.length?matches:videos,nextPage:"",...(videos.length?{}:{message:"Instagram returned no playable reels for this collection. Retry or select another category."})});
 }catch(e){const message=e instanceof Error?e.message:"";console.warn("Motion Instagram discovery",message);return json({error:message==="LIMIT"?"Discovery limit reached. Try later.":message.startsWith("TRIGGER_")?"Bright Data rejected discovery (HTTP "+message.slice(8)+").":"Instagram discovery temporarily unavailable."},503)}
}
