export type Box={x:number;y:number;w:number;h:number};
export type Region={id:string;group:string;label:string;box:Box;choice:string;placement?:{scale:number;dx:number;dy:number};glow?:number;ambient?:number;shadow?:number;cutout?:boolean};
export type Sprite={src:string;width:number;height:number;box:number[];frame:{x:number;y:number;w:number;h:number}};
export type Model={id:string;label:string;description:string;sprite?:Sprite;product?:{title:string;href:string;priceCents:number;image:string}};
export type Group={id:string;label:string;options:Model[]};
const images=new Map<string,Promise<HTMLImageElement>>();
export function loadImage(src:string){let cached=images.get(src);if(cached)return cached;cached=new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>{images.delete(src);reject(new Error("The image could not be opened."))};img.src=src;});if(!src.startsWith("data:")&&!src.startsWith("blob:"))images.set(src,cached);return cached;}
export function canvasOf(w:number,h:number){const c=document.createElement("canvas");c.width=w;c.height=h;return c;}
export async function normaliseImage(file:Blob|string){const local=typeof file==="string"?file:URL.createObjectURL(file);try{const img=await loadImage(local);const scale=Math.min(1,1400/Math.max(img.naturalWidth,img.naturalHeight));const w=Math.max(1,Math.round(img.naturalWidth*scale)),h=Math.max(1,Math.round(img.naturalHeight*scale));const c=canvasOf(w,h),ctx=c.getContext("2d");if(!ctx)throw new Error("Image editor is unavailable.");ctx.fillStyle="#fff";ctx.fillRect(0,0,w,h);ctx.drawImage(img,0,0,w,h);return {src:c.toDataURL("image/jpeg",.88),w,h};}finally{if(typeof file!=="string")URL.revokeObjectURL(local)}}
export function clampBox(b:Box):Box{const x=Math.max(0,Math.min(.98,b.x)),y=Math.max(0,Math.min(.98,b.y));return {x,y,w:Math.max(.02,Math.min(1-x,b.w)),h:Math.max(.02,Math.min(1-y,b.h))};}
export function choiceFor(r:Region,groups:Group[]){return groups.find(g=>g.id===r.group)?.options.find(o=>o.id===r.choice)}
export function drawBox(ctx:CanvasRenderingContext2D,b:Box,w:number,h:number){ctx.strokeStyle="#fff";ctx.lineWidth=2;ctx.strokeRect(b.x*w,b.y*h,b.w*w,b.h*h)}
// Local planning mode approximates the hidden surface from the perimeter only.
// It is deliberately not labelled as AI inpainting; use a clean plate or AI for realistic results.
export async function prepareLocal(original:string,w:number,h:number,regions:Region[]){const c=canvasOf(w,h),ctx=c.getContext("2d",{willReadFrequently:true})!;const img=await loadImage(original);ctx.drawImage(img,0,0,w,h);const data=ctx.getImageData(0,0,w,h),src=data.data.slice();const px=(x:number,y:number,ch:number)=>src[(Math.max(0,Math.min(h-1,y))*w+Math.max(0,Math.min(w-1,x)))*4+ch];
for(const r of regions){if(r.cutout===false)continue;const b=clampBox(r.box),x0=Math.floor(b.x*w),x1=Math.min(w,Math.ceil((b.x+b.w)*w)),y0=Math.floor(b.y*h),y1=Math.min(h,Math.ceil((b.y+b.h)*h));for(let y=y0;y<y1;y++){let v=(y-y0)/Math.max(1,y1-y0);for(let x=x0;x<x1;x++){let u=(x-x0)/Math.max(1,x1-x0);let ix=(y*w+x)*4;let wx=(x0>0&&x1<w)?1:(x0>0||x1<w)?0.65:0,wy=(y0>0&&y1<h)?1:(y0>0||y1<h)?0.65:0;if(wx+wy===0)continue;for(let ch=0;ch<3;ch++){const horiz=x0===0?px(x1,y,ch):x1===w?px(x0-1,y,ch):(1-u)*px(x0-1,y,ch)+u*px(x1,y,ch);const vert=y0===0?px(x,y1,ch):y1===h?px(x,y0-1,ch):(1-v)*px(x,y0-1,ch)+v*px(x,y1,ch);const horizontalWeight=wx/(.12+Math.min(u,1-u)),verticalWeight=wy/(.12+Math.min(v,1-v));data.data[ix+ch]=Math.round((horiz*horizontalWeight+vert*verticalWeight)/(horizontalWeight+verticalWeight));}}}}
ctx.putImageData(data,0,0);return c.toDataURL("image/jpeg",.90)}
const depth=(g:string)=>["light","floor-lamp","sofa","accent-table","table"].indexOf(g);
export async function composeRoom(base:string,w:number,h:number,regions:Region[],groups:Group[]){const c=canvasOf(w,h),ctx=c.getContext("2d")!;const bg=await loadImage(base);ctx.drawImage(bg,0,0,w,h);
for(const r of [...regions].sort((a,b)=>depth(a.group)-depth(b.group))){
 const model=choiceFor(r,groups);if(!model?.sprite)continue;
 const s=model.sprite,im=await loadImage(s.src),[sx,sy,sw,sh]=s.box;const b=clampBox(r.box),maxw=b.w*w,maxh=b.h*h;
 const placement=r.placement??{scale:1,dx:0,dy:0};
 const scale=Math.min(maxw/sw,maxh/sh)*placement.scale,dw=sw*scale,dh=sh*scale;
 const x=b.x*w+(maxw-dw)/2+placement.dx*maxw,y=b.y*h+(r.group==="light"?0:maxh-dh)+(r.group==="light"?Math.max(0,placement.dy):placement.dy)*maxh;
 if(r.group!=="light"){
  // Soft broad shadow plus smaller contact shadow; placement follows the object.
  ctx.save();const shadow=Math.max(0,Math.min(1.8,r.shadow??1));ctx.fillStyle="rgba(38,28,21,"+(.14*shadow)+")";ctx.filter="blur("+Math.max(3,dh*.047)+"px)";
  ctx.beginPath();ctx.ellipse(x+dw*.56,y+dh-2,dw*.48,Math.max(3,dh*.055),0,0,Math.PI*2);ctx.fill();
  ctx.filter="blur("+Math.max(1,dh*.014)+"px)";ctx.fillStyle="rgba(31,23,17,"+(.19*shadow)+")";
  ctx.beginPath();ctx.ellipse(x+dw*.5,y+dh-1,dw*.36,Math.max(1.5,dh*.018),0,0,Math.PI*2);ctx.fill();ctx.restore();
 }
 if((r.group==="light"||r.group==="floor-lamp")&&(r.glow??0)>0){
  // Optional illustrative light spill, not a physical lux or photometric calculation.
  const g=(r.glow??0)/100, cx=x+dw/2,cy=r.group==="light"?y+dh*.88:y+dh*.22;
  const radius=Math.max(dw*1.65,dh*.42);
  const grad=ctx.createRadialGradient(cx,cy,0,cx,cy,radius);
  grad.addColorStop(0,"rgba(255,215,151,"+(.32*g)+")");grad.addColorStop(.4,"rgba(255,197,105,"+(.14*g)+")");grad.addColorStop(1,"rgba(255,197,105,0)");
  ctx.save();ctx.globalCompositeOperation="screen";ctx.fillStyle=grad;ctx.fillRect(cx-radius,cy-radius,radius*2,radius*2);ctx.restore();
 }
 if(r.group==="light"&&y>b.y*h+1){
  // Keep the ceiling anchor fixed while changing the drop. The extension is
  // illustrative, not a wiring specification or an installation calculation.
  ctx.save();ctx.lineWidth=Math.max(1,w/850);ctx.strokeStyle="rgba(48,42,37,.9)";
  const cords=model.id==="liorvane"?[.21,.79]:[.5];
  for(const t of cords){const cx=x+dw*t;ctx.beginPath();ctx.moveTo(cx,b.y*h);ctx.lineTo(cx,y+2);ctx.stroke()}
  ctx.restore();
 }
 ctx.save();ctx.imageSmoothingQuality="high";if(r.ambient!==undefined)ctx.filter="brightness("+Math.max(.65,Math.min(1.25,r.ambient))+")";ctx.drawImage(im,sx,sy,sw,sh,x,y,dw,dh);ctx.restore();
}
return c}
export const euro=(n:number)=>new Intl.NumberFormat("en-IE",{style:"currency",currency:"EUR"}).format(n/100);
export function download(url:string,name:string){const a=document.createElement("a");a.href=url;a.download=name;a.click()}
export function textDownload(value:string,name:string){const url=URL.createObjectURL(new Blob([value],{type:"text/plain;charset=utf-8"}));download(url,name);setTimeout(()=>URL.revokeObjectURL(url),2000)}


// Compress locally before the explicitly consented AI request. Actual catalogue
// reference photos travel with the room, not just approximate sprite geometry.
export async function aiJpeg(src:string,maxSide:number,quality=.82){const im=await loadImage(src),scale=Math.min(1,maxSide/Math.max(im.naturalWidth,im.naturalHeight)),c=canvasOf(Math.max(1,Math.round(im.naturalWidth*scale)),Math.max(1,Math.round(im.naturalHeight*scale))),ctx=c.getContext("2d");if(!ctx)throw new Error("Image editor is unavailable.");ctx.fillStyle="#fff";ctx.fillRect(0,0,c.width,c.height);ctx.imageSmoothingQuality="high";ctx.drawImage(im,0,0,c.width,c.height);return c.toDataURL("image/jpeg",quality);}
export function aiAspectRatio(w:number,h:number){const sizes=["1:1","2:3","3:2","3:4","4:3","4:5","5:4","9:16","16:9","21:9"];return sizes.sort((a,b)=>{const [x,y]=a.split(":").map(Number),[u,v]=b.split(":").map(Number);return Math.abs(Math.log((x/y)/(w/h)))-Math.abs(Math.log((u/v)/(w/h)))})[0]}
export async function aiProductReferences(regions:Region[],groups:Group[]){const chosen=Array.from(new Map(regions.map(r=>[r.group+":"+r.choice,r])).values()).slice(0,8);return Promise.all(chosen.map(async r=>{const p=choiceFor(r,groups)?.product;if(!p)throw new Error("A selected product does not have a catalogue photograph.");return {group:r.group,choice:r.choice,image:await aiJpeg(p.image,512,.83)}}))}
