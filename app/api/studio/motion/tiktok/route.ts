import {NextRequest,NextResponse} from "next/server";
import {createHmac,timingSafeEqual} from "node:crypto";
export const runtime="nodejs";
export const maxDuration=30;
const root="https://api.brightdata.com/datasets/v3";
const dataset="gd_m7n5ixlw1gc4no56kx";
const key=()=> (process.env.BRIGHTDATA_API_KEY||process.env.BRIGHTDATA_API_TOKEN||"").trim();
const headers=()=>({Authorization:"Bearer "+key(),"Content-Type":"application/json"});
const topics:Record<string,string>={all:"modern home products review",home:"modern sofa interior design",fashion:"handbag outfit review",beauty:"skincare product review",tech:"wireless headphones review",fitness:"gym equipment review",jewelry:"jewelry styling",kitchen:"kitchen product review",outdoor:"outdoor furniture review",pets:"pet accessories review",travel:"travel luggage review",kids:"toy review",auto:"car accessories review",electric:"electric bike review",sports:"sports equipment review"};
type Video={id:string;title:string;channel:string;thumbnail:string;platform:"tiktok";originalUrl:string};
type Job={id:string;at:number};
const jobs=new Map<string,Job>(),pending=new Map<string,Promise<Job>>(),cache=new Map<string,{at:number;videos:Video[]}>();
let day="",calls=0;
function json(data:object,status=200){return NextResponse.json(data,{status,headers:{"Cache-Control":"no-store"}})}
function sign(id:string,q:string,at:number){return createHmac("sha256",key()).update(id+"|"+q+"|"+at).digest("hex")}
function ticket(j:Job,q:string){return j.id+"."+j.at+"."+sign(j.id,q,j.at)}
function verify(s:string,q:string):Job|null{const [id,t,sig,...rest]=s.split(".");const at=Number(t);if(rest.length||!/^sd?_[A-Za-z0-9_-]+$/.test(id||"")||!Number.isSafeInteger(at)||Date.now()-at>3600000||at>Date.now()+60000||!/^\w{64}$/.test(sig||""))return null;const expected=sign(id,q,at);return timingSafeEqual(Buffer.from(sig),Buffer.from(expected))?{id,at}:null}
function str(...values:unknown[]){return values.find(v=>typeof v==="string"&&v.trim()) as string|undefined||""}
function parse(raw:string,q:string):Video[]{const d=JSON.parse(raw.replace(/("(?:id|post_id|video_id)"\s*:\s*)(\d{15,20})(?=\s*[,}])/g,'$1"$2"'));const rows=Array.isArray(d)?d:Array.isArray(d.data)?d.data:Array.isArray(d.results)?d.results:[];const seen=new Set<string>();return rows.flatMap((x:any)=>{const u=str(x.url,x.post_url,x.video_url),id=u.match(/\/video\/(\d{15,20})/)?.[1]||String(x.post_id||x.video_id||x.id||"");if(!/^\d{15,20}$/.test(id)||seen.has(id))return [];const channel=str(u.match(/tiktok\.com\/@([^/]+)/)?.[1],x.author?.uniqueId,x.author?.unique_id,x.username);if(!/^[A-Za-z0-9_.-]+$/.test(channel))return [];seen.add(id);const cover=str(x.cover_url,x.coverUrl,x.thumbnail,x.cover,x.image);return [{id,title:str(x.description,x.caption,x.desc,x.text)||q,channel,thumbnail:cover.startsWith("https://")?cover:"",platform:"tiktok" as const,originalUrl:"https://www.tiktok.com/@"+channel+"/video/"+id}]}).slice(0,20)}
async function start(q:string):Promise<Job>{const today=new Date().toISOString().slice(0,10);if(day!==today){day=today;calls=0}if(calls>=20)throw Error("LIMIT");calls++;const r=await fetch(root+"/trigger?"+new URLSearchParams({dataset_id:dataset,format:"json"}),{method:"POST",headers:headers(),body:JSON.stringify([{url:"https://www.tiktok.com/search?lang=en&q="+encodeURIComponent(q),num_of_posts:10,country:""}]),cache:"no-store",signal:AbortSignal.timeout(15000)});const d=await r.json();if(!r.ok||!/^sd?_[A-Za-z0-9_-]+$/.test(d.snapshot_id||"")){console.warn("Motion TikTok trigger HTTP",r.status);throw Error("TRIGGER_"+r.status)}return {id:d.snapshot_id,at:Date.now()}}
export async function GET(req:NextRequest){
 if(!key())return json({error:"Bright Data is not configured"},503);
 const cat=req.nextUrl.searchParams.get("category")||"all",q=((req.nextUrl.searchParams.get("q")||"").trim().slice(0,100)||(Object.hasOwn(topics,cat)?topics[cat]:topics.all)).toLowerCase();
 const cached=cache.get(q);if(cached&&Date.now()-cached.at<21600000)return json({videos:cached.videos,nextPage:""});
 const token=req.nextUrl.searchParams.get("job")||"";
 try{let j:Job|null=null;if(token){j=verify(token,q);if(!j)return json({error:"Search session expired. Start a new search."},400)}else{j=jobs.get(q)||null;if(!j||Date.now()-j.at>3600000){let p=pending.get(q);if(!p){p=start(q);pending.set(q,p)}try{j=await p;if(jobs.size>=100){const oldest=jobs.keys().next().value;if(oldest!==undefined)jobs.delete(oldest)}jobs.set(q,j)}finally{pending.delete(q)}}return json({processing:true,job:ticket(j,q),videos:[]},202)}
 const r=await fetch(root+"/snapshot/"+encodeURIComponent(j.id)+"?format=json",{headers:headers(),cache:"no-store",signal:AbortSignal.timeout(12000)});if(r.status===202)return json({processing:true,job:ticket(j,q),videos:[]},202);if(!r.ok){console.warn("Motion TikTok snapshot HTTP",r.status);return json({error:"TikTok collection unavailable (HTTP "+r.status+")."},502)}const raw=await r.text();const videos=parse(raw,q);if(cache.size>=100){const oldest=cache.keys().next().value;if(oldest!==undefined)cache.delete(oldest)}cache.set(q,{at:Date.now(),videos});jobs.delete(q);console.info("Motion TikTok snapshot completed",{count:videos.length});return json({videos,nextPage:""});
 }catch(e){const message=e instanceof Error?e.message:"";console.warn("Motion TikTok discovery",message);return json({error:message==="LIMIT"?"Discovery limit reached. Try later.":message.startsWith("TRIGGER_")?"Bright Data rejected discovery (HTTP "+message.slice(8)+").":"TikTok discovery temporarily unavailable."},503)}
}
