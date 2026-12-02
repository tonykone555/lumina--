import {NextRequest,NextResponse} from "next/server";
import {timingSafeEqual} from "node:crypto";
import {brightTikTokFeed} from "@/lib/catalog/bright-tiktok-feed";
export const runtime="nodejs";
const root="https://api.brightdata.com/datasets/v3";
const key=()=>process.env.BRIGHTDATA_API_KEY||process.env.BRIGHTDATA_API_TOKEN;
const headers=()=>({Authorization:"Bearer "+key(),"Content-Type":"application/json"});
function authorized(req:NextRequest){const secret=process.env.YNOT_OPERATOR_SECRET||"",given=req.headers.get("authorization")||"",expected="Bearer "+secret;return !!secret&&Buffer.byteLength(given)===Buffer.byteLength(expected)&&timingSafeEqual(Buffer.from(given),Buffer.from(expected))}
export async function POST(req:NextRequest){
 if(!authorized(req))return NextResponse.json({error:"Unauthorized"},{status:401});
 const dataset=process.env.BRIGHTDATA_TIKTOK_DATASET_ID||"gd_m7n5ixlw1gc4no56kx";
 if(!key()||!/^gd_[A-Za-z0-9]+$/.test(dataset))return NextResponse.json({error:"TikTok discovery dataset is not configured"},{status:503});
 const params=new URLSearchParams({dataset_id:dataset,type:"discover_new",discover_by:"keyword",format:"json",limit_per_input:"5"});
 const input=["luxury interior design","modern furniture","fashion inspiration","trending home products"].map(keyword=>({keyword,num_of_posts:5}));
 try{const r=await fetch(root+"/trigger?"+params,{method:"POST",headers:headers(),body:JSON.stringify({input}),signal:AbortSignal.timeout(15000)});const d=await r.json();if(!r.ok||typeof d.snapshot_id!=="string")return NextResponse.json({error:"TikTok collection rejected",providerStatus:r.status},{status:502});return NextResponse.json({snapshotId:d.snapshot_id,requestedLimit:20})}catch{return NextResponse.json({error:"Collection request failed"},{status:502})}
}
export async function GET(req:NextRequest){
 const snapshot=process.env.YNOT_TIKTOK_SNAPSHOT_ID||"";
 if(!key())return NextResponse.json({error:"Bright Data is not configured"},{status:503});
 if(!/^sd?_[A-Za-z0-9_-]+$/.test(snapshot)||req.nextUrl.searchParams.get("q")){
 const q=(req.nextUrl.searchParams.get("q")||"").trim().slice(0,100),category=(req.nextUrl.searchParams.get("category")||"all").slice(0,40);
 const found=await brightTikTokFeed(category,q);const videos=found.map(v=>({id:v.id,title:v.caption,channel:v.url.match(/tiktok\.com\/@([^/]+)/)?.[1]||"TikTok",thumbnail:v.thumbnail.startsWith("https://")?v.thumbnail:"",platform:"tiktok",originalUrl:v.url}));
 return NextResponse.json({videos,nextPage:"",...(videos.length?{}:{message:"No TikTok results returned. Try another search or retry."})},{headers:{"Cache-Control":"public, s-maxage=300"}});
 }
 try{const r=await fetch(root+"/snapshot/"+encodeURIComponent(snapshot)+"?format=json",{headers:headers(),next:{revalidate:3600},signal:AbortSignal.timeout(15000)});if(r.status===202)return NextResponse.json({videos:[],message:"TikTok collection is processing."});if(!r.ok)throw Error("Unavailable");
 const data=await r.json(),q=(req.nextUrl.searchParams.get("q")||"").trim().toLowerCase().slice(0,100),seen=new Set<string>();
 const videos=(Array.isArray(data)?data:[]).flatMap((x:any)=>{let u:URL;try{u=new URL(String(x.url||x.post_url||""))}catch{return []}if(u.protocol!=="https:"||!["www.tiktok.com","tiktok.com"].includes(u.hostname))return [];const m=u.pathname.match(/^\/@([A-Za-z0-9_.-]+)\/video\/(\d{10,25})\/?$/);if(!m||seen.has(m[2]))return [];seen.add(m[2]);const title=String(x.description||x.caption||"TikTok video").slice(0,300),channel=m[1];if(q&&!(title+" "+channel).toLowerCase().includes(q))return [];return [{id:m[2],title,channel,thumbnail:"",platform:"tiktok",originalUrl:"https://www.tiktok.com/@"+channel+"/video/"+m[2]}]}).slice(0,20);
 return NextResponse.json({videos,nextPage:""},{headers:{"Cache-Control":"public, s-maxage=300"}})}catch{return NextResponse.json({error:"TikTok collection unavailable"},{status:503})}
}
