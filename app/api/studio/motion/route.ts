import {NextRequest,NextResponse} from "next/server";
export const runtime="nodejs";
const topics:Record<string,string>={home:"interior design room styling",fashion:"outfit styling fashion",beauty:"beauty skincare routine",tech:"technology product demonstration",fitness:"fitness equipment demonstration",jewelry:"jewelry styling",kitchen:"kitchen product demonstration",outdoor:"outdoor living styling",pets:"pet accessories demonstration",travel:"travel accessories demonstration",kids:"toy product demonstration",auto:"car accessories demonstration",electric:"electric bike demonstration",sports:"sports equipment demonstration"};
const subtopics:Record<string,string>={sofas:"sofa living room styling",chairs:"armchair interior styling",lighting:"pendant lighting interior design",tables:"coffee table styling",dresses:"dress outfit styling",bags:"handbag styling",shoes:"shoe styling",audio:"headphone product review"};
type Video={id:string;title:string;channel:string;thumbnail:string};
type Result={videos:Video[];nextPage:string};
const cache=new Map<string,{expires:number;result:Result}>();
const pending=new Map<string,Promise<Result>>();
let calls=0,day="";
async function search(topic:string,key:string,page:string){
 const today=new Date().toISOString().slice(0,10);if(day!==today){day=today;calls=0}
 if(calls>=50)throw Error("DAILY_LIMIT");calls++;
 const params=new URLSearchParams({part:"snippet",type:"video",q:topic+" shorts",videoDuration:"short",videoEmbeddable:"true",videoSyndicated:"true",safeSearch:"strict",maxResults:"20",key,...(page?{pageToken:page}:{})});
 const r=await fetch("https://www.googleapis.com/youtube/v3/search?"+params,{cache:"no-store",signal:AbortSignal.timeout(10000)});
 if(!r.ok)throw Error(r.status===403||r.status===429?"YOUTUBE_LIMIT":"YOUTUBE_UNAVAILABLE");
 const d=await r.json();const videos=(Array.isArray(d.items)?d.items:[]).flatMap((x:any)=>{const id=x?.id?.videoId,s=x?.snippet;if(typeof id!=="string"||!/^[A-Za-z0-9_-]{11}$/.test(id)||typeof s?.title!=="string")return[];return[{id,title:s.title,channel:String(s.channelTitle||"YouTube"),thumbnail:"https://i.ytimg.com/vi/"+id+"/hqdefault.jpg"}]}) as Video[];return {videos,nextPage:typeof d.nextPageToken==="string"?d.nextPageToken:""};
}
export async function GET(req:NextRequest){
 const key=process.env.YOUTUBE_DATA_API_KEY;if(!key)return NextResponse.json({error:"YouTube discovery is not configured yet."},{status:503});
 const category=req.nextUrl.searchParams.get("category")||"home",subtype=req.nextUrl.searchParams.get("subtype")||"";
 const base=(category==="home"||category==="fashion"||category==="tech")&&Object.hasOwn(subtopics,subtype)?subtopics[subtype]:Object.hasOwn(topics,category)?topics[category]:category==="all"?"product styling reviews demonstrations":topics.home;
 const q=(req.nextUrl.searchParams.get("q")||"").trim().replace(/\s+/g," ").slice(0,100);const page=(req.nextUrl.searchParams.get("page")||"").slice(0,200);if(page&&!/^[A-Za-z0-9_=-]+$/.test(page))return NextResponse.json({error:"Invalid page"},{status:400});const topic=q?(category==="all"?q:base+" "+q):base;const cacheKey=topic.toLowerCase()+"|"+page;
 const existing=cache.get(cacheKey);if(existing&&existing.expires>Date.now())return NextResponse.json(existing.result,{headers:{"Cache-Control":"public, s-maxage=3600"}});
 try{let job=pending.get(cacheKey);if(!job){job=search(topic,key,page);pending.set(cacheKey,job)}const result=await job;if(cache.size>=100){const oldest=cache.keys().next().value;if(oldest!==undefined)cache.delete(oldest)}cache.set(cacheKey,{result,expires:Date.now()+86400000});return NextResponse.json(result,{headers:{"Cache-Control":"public, s-maxage=3600"}})}catch{return NextResponse.json({error:"Video discovery is temporarily unavailable."},{status:503})}finally{pending.delete(cacheKey)}
}
