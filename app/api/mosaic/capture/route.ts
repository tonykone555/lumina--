import {NextRequest,NextResponse} from "next/server";
import {Sandbox} from "@vercel/sandbox";
import {put} from "@vercel/blob";
import {randomUUID,timingSafeEqual} from "node:crypto";
import {MOSAIC_CAPTURE_SCRIPT} from "@/lib/visual/mosaic-capture-worker";
import {mosaicColor,mosaicTheme} from "@/lib/visual/mosaic-themes";

export const runtime="nodejs";
export const dynamic="force-dynamic";
export const maxDuration=300;
const origin="https://ynotworld.app";
const base="/vercel/ynot-capture";
const allowed=new Set(["all","home","fashion","beauty","tech","fitness","jewelry","kitchen","outdoor","pets","travel","kids","auto","electric","sports"]);
const respond=(body:object,status=200)=>NextResponse.json(body,{status,headers:{"Cache-Control":"no-store, private"}});
function configured(){return (process.env.YNOT_CAPTURE_ACCESS?.trim().length||0)>=24&&Boolean(process.env.BLOB_READ_WRITE_TOKEN)}
function authorized(req:NextRequest){
 const secret=process.env.YNOT_CAPTURE_ACCESS?.trim()||"",given=req.headers.get("x-ynot-capture-access")||"";
 if(secret.length<24)return false;
 const a=Buffer.from(secret),b=Buffer.from(given);
 return a.length===b.length&&timingSafeEqual(a,b);
}
export async function GET(){return respond({configured:configured(),duration:15,width:1080,height:1920,formats:[{id:"portrait",width:1080,height:1920},{id:"landscape",width:1920,height:1080}]})}
export async function POST(req:NextRequest){
 if(req.headers.get("origin")!==origin||req.nextUrl.origin!==origin)return respond({error:"Capture runs on the production YNOT site."},403);
 if(!configured())return respond({error:"The capture pilot needs a dedicated access code and video storage."},503);
 if(!authorized(req))return respond({error:"Incorrect capture access code."},401);
 const body=await req.json().catch(()=>null);
 if(!body||typeof body!=="object")return respond({error:"Invalid capture request."},400);
 const orientation=body.orientation==="landscape"?"landscape":"portrait";
 const width=orientation==="landscape"?1920:1080,height=orientation==="landscape"?1080:1920;
 const category=typeof body.category==="string"&&allowed.has(body.category)?body.category:"all";
 const query=typeof body.query==="string"?body.query.trim().slice(0,100):"";
 // A shared time-slot lock bounds pilot spend even if the same operator opens several tabs.
 const slot=Math.floor(Date.now()/300000);
 try{await put("ynot-mosaic-capture/locks/"+slot+".json","{}",{access:"public",addRandomSuffix:false,allowOverwrite:false,contentType:"application/json"});}
 catch{return respond({error:"Another capture may have started recently, or storage is unavailable. Try again in a few minutes."},429)}
 const target=new URL("/worlds/mosaic",origin);
 target.searchParams.set("capture","1");target.searchParams.set("category",category);
 if(query)target.searchParams.set("q",query);
 const color=mosaicColor(body.color).id,theme=mosaicTheme(body.theme).id;
 if(color!=="all")target.searchParams.set("color",color);if(theme!=="all")target.searchParams.set("theme",theme);
 let sandbox:Sandbox|undefined;
 let stage="starting isolated recording worker";
 try{
  sandbox=await Sandbox.create({persistent:false,timeout:255000,resources:{vcpus:2}});
  stage="preparing worker directory";
  const mkdir=await sandbox.runCommand({cmd:"mkdir",args:["-p",base]});
  if(mkdir.exitCode!==0)throw Error("Worker directory creation failed");
  stage="installing browser controller and encoder";
  const install=await sandbox.runCommand({cmd:"npm",args:["install","--prefix",base,"--registry=https://registry.npmjs.org","--no-audit","--no-fund","--no-save","--fetch-retries=1","--fetch-timeout=45000","playwright-core@1.57.0","@ffmpeg-installer/linux-x64@4.1.0"],cwd:base});
  if(install.exitCode!==0){console.warn("Capture package installation exit",install.exitCode,(await install.stderr()).slice(-1800).replace(/https?:\/\/[^\s]+/g,"[url]"));throw Error("Packaged dependencies failed")}
  stage="installing Chromium system libraries";
  const libs=await sandbox.runCommand({cmd:"bash",args:["-lc","apt-get update -qq && DEBIAN_FRONTEND=noninteractive apt-get install -y -qq --no-install-recommends libnspr4 libnss3 libglib2.0-0t64 libdbus-1-3 libatk1.0-0t64 libatk-bridge2.0-0t64 libatspi2.0-0t64 libx11-6 libxcomposite1 libxdamage1 libxext6 libxfixes3 libxrandr2 libgbm1 libxcb1 libxkbcommon0 libasound2t64"],sudo:true});
  if(libs.exitCode!==0){console.warn("Capture system library install exit",libs.exitCode,(await libs.stderr()).slice(-1800).replace(/https?:\/\/[^\s]+/g,"[url]"));throw Error("Chromium system libraries failed")}
  stage="installing compatible Chromium browser";
  const browser=await sandbox.runCommand({cmd:"node",args:[base+"/node_modules/playwright-core/cli.js","install","--only-shell","chromium"],env:{PLAYWRIGHT_HOST_PLATFORM_OVERRIDE:"ubuntu24.04-x64"},cwd:base});
  if(browser.exitCode!==0){console.warn("Capture browser download exit",browser.exitCode,(await browser.stderr()).slice(-1800).replace(/https?:\/\/[^\s]+/g,"[url]"));throw Error("Chromium download failed")}
  stage="checking browser and encoder";
  const check=await sandbox.runCommand({cmd:"node",args:["-e", "const {chromium}=require('playwright-core');(async()=>{const b=await chromium.launch({headless:true,args:['--disable-dev-shm-usage','--disable-gpu']});try{const p=await b.newPage();await p.setContent('<p id=check>ready</p>');if(await p.locator('#check').textContent()!=='ready')throw Error('Browser check failed')}finally{await b.close()}const f=require('node:path').join(require('node:path').dirname(require.resolve('@ffmpeg-installer/linux-x64/package.json')),'ffmpeg');require('node:child_process').execFileSync(f,['-version']);})().catch(e=>{console.error(e.message);process.exitCode=1})"],env:{PLAYWRIGHT_HOST_PLATFORM_OVERRIDE:"ubuntu24.04-x64"},cwd:base});
  if(check.exitCode!==0){console.warn("Capture browser/encoder check exit",check.exitCode,(await check.stderr()).slice(-1800).replace(/https?:\/\/[^\s]+/g,"[url]"));throw Error("Browser or encoder check failed")}
  stage="recording the real Mosaic";
  await sandbox.writeFiles([{path:base+"/capture.cjs",content:Buffer.from(MOSAIC_CAPTURE_SCRIPT)}]);
  const run=await sandbox.runCommand({cmd:"node",args:[base+"/capture.cjs",target.href,orientation],env:{PLAYWRIGHT_HOST_PLATFORM_OVERRIDE:"ubuntu24.04-x64"},cwd:base});
  if(run.exitCode!==0){console.warn("Capture render exit",run.exitCode,(await run.stderr()).slice(-1200).replace(/https?:\/\/[^\s]+/g,"[url]"));throw Error("Mosaic recording failed")}
  stage="saving MP4";
  const video=await sandbox.readFileToBuffer({path:base+"/capture.mp4"});
  if(!video||video.length<10000||video.length>60*1024*1024)throw Error("Invalid MP4 size");
  const stored=await put("ynot-mosaic-capture/videos/"+randomUUID()+".mp4",video,{access:"public",addRandomSuffix:false,contentType:"video/mp4"});
  return respond({url:stored.url,duration:15,width,height,orientation});
 }catch(e){
  console.warn("Mosaic capture failed",stage,e instanceof Error?e.name:"unknown");
  return respond({error:"Capture failed while "+stage+". Check worker availability and try again."},502);
 }finally{if(sandbox)await sandbox.stop().catch(()=>{})}
}
