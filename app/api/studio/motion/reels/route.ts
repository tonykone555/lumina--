import {NextRequest,NextResponse} from "next/server";
import {timingSafeEqual} from "node:crypto";
export const runtime="nodejs";
const dataset="gd_lyclm20il4r5helnj";
const root="https://api.brightdata.com/datasets/v3";
const key=()=>process.env.BRIGHTDATA_API_TOKEN||process.env.BRIGHTDATA_API_KEY;
const headers=()=>({Authorization:"Bearer "+key(),"Content-Type":"application/json"});
function authorized(req:NextRequest){const secret=process.env.YNOT_OPERATOR_SECRET||"";const given=req.headers.get("authorization")||"";const expected="Bearer "+secret;return !!secret&&Buffer.byteLength(given)===Buffer.byteLength(expected)&&timingSafeEqual(Buffer.from(given),Buffer.from(expected))}
export async function POST(req:NextRequest){
 if(!authorized(req))return NextResponse.json({error:"Unauthorized"},{status:401});
 if(!key())return NextResponse.json({error:"Bright Data is not configured"},{status:503});
 const params=new URLSearchParams({dataset_id:dataset,type:"discover_new",discover_by:"url",format:"json",limit_per_input:"20"});
 try{const r=await fetch(root+"/trigger?"+params,{method:"POST",headers:headers(),body:JSON.stringify({input:[{url:"https://www.instagram.com/architecturaldigest/",num_of_posts:20}]}),signal:AbortSignal.timeout(15000)});const d=await r.json();if(!r.ok||typeof d.snapshot_id!=="string")return NextResponse.json({error:"Collection rejected",providerStatus:r.status},{status:502});return NextResponse.json({snapshotId:d.snapshot_id,limit:20})}catch{return NextResponse.json({error:"Collection request failed"},{status:502})}
}
export async function GET(req:NextRequest){
 const snapshot=process.env.YNOT_REELS_SNAPSHOT_ID||"";
 if(!key()||!/^s(?:d)?_[A-Za-z0-9_-]+$/.test(snapshot))return NextResponse.json({videos:[],message:"Instagram pilot collection not published yet."});
 try{const r=await fetch(root+"/snapshot/"+encodeURIComponent(snapshot)+"?format=json",{headers:headers(),next:{revalidate:3600},signal:AbortSignal.timeout(15000)});if(r.status===202)return NextResponse.json({videos:[],message:"Instagram collection is processing."});if(!r.ok)throw Error("Unavailable");const data=await r.json();const q=(req.nextUrl.searchParams.get("q")||"").trim().toLowerCase().slice(0,100);const seen=new Set<string>();const videos=(Array.isArray(data)?data:[]).flatMap((x:any)=>{let u:URL;try{u=new URL(String(x.url||x.reel_url||x.post_url||""))}catch{return []}if(!["www.instagram.com","instagram.com"].includes(u.hostname))return [];const id=u.pathname.match(/^\/reel\/([A-Za-z0-9_-]+)\/?$/)?.[1];if(!id||seen.has(id))return [];seen.add(id);const title=String(x.description||x.caption||"Instagram Reel").slice(0,300),channel=String(x.user_posted||x.username||"Instagram").slice(0,80);if(q&&!(title+" "+channel).toLowerCase().includes(q))return [];return [{id,title,channel,thumbnail:"",platform:"instagram"}]}).slice(0,20);return NextResponse.json({videos,nextPage:""},{headers:{"Cache-Control":"public, s-maxage=300"}})}catch{return NextResponse.json({error:"Instagram collection unavailable"},{status:503})}
}
