// Runs only inside the isolated recording VM. Captures actual Chromium pixels,
// not an AI recreation of the catalogue. The user never supplies executable code.
export const MOSAIC_CAPTURE_SCRIPT = String.raw`
const { chromium } = require("playwright-core");
const fs = require("node:fs");
const { execFileSync } = require("node:child_process");
const path = require("node:path");
const ffmpeg = path.join(path.dirname(require.resolve("@ffmpeg-installer/linux-x64/package.json")), "ffmpeg");
const base = "/vercel/sandbox";
const target = new URL(process.argv[2]);
if (target.origin !== "https://ynotworld.app" || target.pathname !== "/worlds/mosaic") throw Error("Unexpected recording target");
const landscape = process.argv[3] === "landscape";
const width = landscape ? 1920 : 1080, height = landscape ? 1080 : 1920;
const viewport = landscape ? {width:720,height:405} : {width:405,height:720};
const fps = 24, seconds = 15, frames = fps * seconds;
const frameDir = base + "/capture-frames";
fs.mkdirSync(frameDir,{recursive:true});
const points = [
 {t:0,x:-24,y:-36,z:1.10},
 {t:0.30,x:-100,y:-88,z:1.14},
 {t:0.62,x:-230,y:-180,z:1.30},
 {t:0.88,x:-115,y:-225,z:1.14},
 {t:1,x:-100,y:-240,z:1.10}
];
function pose(t){
 let i=0;while(i<points.length-2&&t>points[i+1].t)i++;
 const a=points[i],b=points[i+1],u=Math.min(1,Math.max(0,(t-a.t)/(b.t-a.t)));
 const s=u*u*(3-2*u);
 return {x:a.x+(b.x-a.x)*s,y:a.y+(b.y-a.y)*s,z:a.z+(b.z-a.z)*s};
}
async function main(){
 const imported = await import("@sparticuz/chromium");
 const packaged = imported.default || imported;
 const browser = await chromium.launch({executablePath:await packaged.executablePath(),headless:true,args:[...packaged.args,"--disable-dev-shm-usage"]});
 try{
  const context=await browser.newContext({viewport,deviceScaleFactor:8/3,isMobile:!landscape,hasTouch:!landscape,locale:"en-US",reducedMotion:"no-preference",serviceWorkers:"block"});
  const page=await context.newPage();
  const response=await page.goto(target.href,{waitUntil:"domcontentloaded",timeout:35000});
  if(!response||!response.ok()||new URL(page.url()).origin!==target.origin)throw Error("Mosaic page unavailable");
  await page.waitForFunction(()=>window.__ynotCapture&&document.querySelector('.ym-world[data-capture="1"]'),{},{timeout:25000});
  // Wait for real images rather than placeholders. Only in-viewport tiles count.
  const ready=()=>page.waitForFunction(()=>{
    const tiles=[...document.querySelectorAll(".ym-tile")].filter(el=>{const r=el.getBoundingClientRect();return r.right>0&&r.left<innerWidth&&r.bottom>0&&r.top<innerHeight});
    if(tiles.length<4)return false;
    return tiles.filter(el=>{const im=el.querySelector("img");return im&&im.complete&&im.naturalWidth>0}).length>=Math.ceil(tiles.length*0.85);
  },{},{timeout:10000});
  await ready();
  await page.evaluate(()=>document.fonts.ready);
  // Prewarm key positions, then return to the beginning before collecting frames.
  for(const p of points){await page.evaluate(c=>window.__ynotCapture.pose(c),{x:p.x,y:p.y,z:p.z});await ready()}
  for(let i=0;i<frames;i++){
   await page.evaluate(c=>window.__ynotCapture.pose(c),pose(i/(frames-1)));
   if(i%12===0)await ready();
   await page.screenshot({path:frameDir+"/"+String(i).padStart(4,"0")+".jpg",type:"jpeg",quality:94,scale:"device",animations:"disabled",timeout:10000});
  }
 }finally{await browser.close()}
 // Exact selected dimensions, H.264 + widely supported pixel format, no audio.
 execFileSync(ffmpeg,["-hide_banner","-loglevel","error","-y","-framerate",String(fps),"-i",frameDir+"/%04d.jpg","-vf","scale="+width+":"+height+":flags=lanczos","-c:v","libx264","-preset","veryfast","-crf","18","-pix_fmt","yuv420p","-movflags","+faststart","-an",base+"/capture.mp4"],{timeout:45000,stdio:"inherit"});
 if(fs.statSync(base+"/capture.mp4").size<10000)throw Error("Recording was empty");
}
main().catch(e=>{console.error(e.message);process.exitCode=1});
`;
