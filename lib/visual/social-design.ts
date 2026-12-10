// YNOT Daily: reusable pixel-exact editorial compositions.
export type SocialStyle="editorial"|"collection"|"discovery";
export type SocialProduct={id:string;title:string;image:string;category:string;sourceUrl:string};
export type SocialAsset={product:SocialProduct;image:HTMLImageElement};
export type SocialDesign={title:string;subtitle:string;theme:string;palette:string[];style:SocialStyle;edition:string;assets:SocialAsset[]};
export const SOCIAL_STYLES=[{id:"editorial",label:"The Editorial"},{id:"collection",label:"The Collection"},{id:"discovery",label:"The Discovery"}] as const;
export const SOCIAL_DURATION=15;
export function socialDimensions(video:boolean){return {width:1080,height:video?1920:1350}}
export function socialEdition(date:Date){return new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Madrid",year:"numeric",month:"2-digit",day:"2-digit"}).format(date)}
export function socialSeed(s:string){let n=2166136261;for(let i=0;i<s.length;i++)n=Math.imul(n^s.charCodeAt(i),16777619);return n>>>0}
export function socialOrder<T extends {id:string}>(rows:T[],key:string):T[]{return [...rows].sort((a,b)=>socialSeed(key+a.id)-socialSeed(key+b.id))}
const ease=(t:number)=>{const a=Math.max(0,Math.min(1,t));return a*a*(3-2*a)};
function fitText(ctx:CanvasRenderingContext2D,s:string,max:number,size:number,weight=500){let n=size;do{ctx.font=weight+" "+n+"px Arial, Helvetica, sans-serif";if(ctx.measureText(s).width<=max)return;n-=2}while(n>24)}
function lines(ctx:CanvasRenderingContext2D,s:string,max:number,size:number,limit=2){
 ctx.font="500 "+size+"px Arial, Helvetica, sans-serif";const out:string[]=[];let line="";
 for(const w of s.split(/\s+/)){const next=line?line+" "+w:w;if(ctx.measureText(next).width>max&&line){out.push(line);line=w}else line=next}
 if(line)out.push(line);const result=out.slice(0,limit);if(out.length>limit){let last=result[limit-1];while(last.length&&ctx.measureText(last+"…").width>max)last=last.slice(0,-1);result[limit-1]=last+"…"}return result;
}
function picture(ctx:CanvasRenderingContext2D,img:HTMLImageElement,x:number,y:number,w:number,h:number,zoom=1){
 ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();ctx.fillStyle="#f1efeb";ctx.fillRect(x,y,w,h);
 // Contain the real photograph so the shape of the product is never distorted.
 const s=Math.min(w/img.naturalWidth,h/img.naturalHeight)*zoom,iw=img.naturalWidth*s,ih=img.naturalHeight*s;
 ctx.drawImage(img,x+(w-iw)/2,y+(h-ih)/2,iw,ih);ctx.restore();
}
// Full-view films have no poster margins. Each scene is constructed from
// the real catalogue photograph; a soft image extension protects wide products
// from being cut off in the vertical frame.
function fullPhoto(ctx:CanvasRenderingContext2D,img:HTMLImageElement,x:number,y:number,w:number,h:number,phase:number,detail=false){
 ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
 const iw=img.naturalWidth,ih=img.naturalHeight,ratio=iw/ih,target=w/h;
 const cover=Math.max(w/iw,h/ih),motion=1+.045*ease(phase);
 ctx.fillStyle="#d8d6d0";ctx.fillRect(x,y,w,h);
 if(ratio>target*1.22||ratio<target*.82){
  const bg=cover*1.10;ctx.save();ctx.filter="blur(38px) saturate(.78)";ctx.drawImage(img,x+(w-iw*bg)/2,y+(h-ih*bg)/2,iw*bg,ih*bg);ctx.restore();
  const wash=ctx.createLinearGradient(x,y,x,y+h);wash.addColorStop(0,"#00000012");wash.addColorStop(.5,"#ffffff00");wash.addColorStop(1,"#00000022");ctx.fillStyle=wash;ctx.fillRect(x,y,w,h);
  const fit=Math.min(w/iw,h/ih)*Math.min(1.015,motion),fw=iw*fit,fh=ih*fit;
  ctx.drawImage(img,x+(w-fw)/2,y+(h-fh)/2,fw,fh);
 }else{
  const s=cover*(detail?1+.075*ease(phase):motion);ctx.drawImage(img,x+(w-iw*s)/2,y+(h-ih*s)/2,iw*s,ih*s);
 }
 ctx.restore();
}
export function drawFullSocial(ctx:CanvasRenderingContext2D,d:SocialDesign,time:number){
 const w=1080,h=1920,a=d.assets;if(!a.length)return;
 const t=Math.max(0,Math.min(SOCIAL_DURATION,time)),end=t>=12.5;
 const segment=12.5/Math.min(4,a.length),index=Math.min(a.length-1,Math.min(3,Math.floor(t/segment))),phase=(t%segment)/segment;
 const scene=(i:number,p:number)=>{
  const hero=a[i%a.length];
  if(d.style==="collection"&&a.length>=4&&i===0){
   const gap=4,cw=(w-gap)/2,ch=(h-gap)/2;
   for(let j=0;j<4;j++)fullPhoto(ctx,a[j].image,(j%2)*(cw+gap),Math.floor(j/2)*(ch+gap),cw,ch,p);
  }else if(d.style==="discovery"&&a.length>=3&&i===0){
   const split=1240,gap=4;
   fullPhoto(ctx,hero.image,0,0,w,split,p);
   fullPhoto(ctx,a[(i+1)%a.length].image,0,split+gap,(w-gap)/2,h-split-gap,p);
   fullPhoto(ctx,a[(i+2)%a.length].image,(w+gap)/2,split+gap,(w-gap)/2,h-split-gap,p);
  }else fullPhoto(ctx,hero.image,0,0,w,h,p,i%2===1);
 };
 ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle="#242525";ctx.fillRect(0,0,w,h);
 if(end){
  scene(0,1);ctx.fillStyle="rgba(13,16,15,"+(.48+.25*ease((t-12.5)/.5))+")";ctx.fillRect(0,0,w,h);
 }else if(index>0&&phase<.16){scene(index-1,1);ctx.globalAlpha=ease(phase/.16);scene(index,phase);ctx.globalAlpha=1}
 else scene(index,phase);
 // Small cinematic overlays, kept clear of the common social UI areas.
 const shade=ctx.createLinearGradient(0,0,0,h);shade.addColorStop(0,"#00000082");shade.addColorStop(.22,"#00000000");shade.addColorStop(.59,"#00000000");shade.addColorStop(1,"#000000b5");ctx.fillStyle=shade;ctx.fillRect(0,0,w,h);
 ctx.fillStyle="#fff";ctx.textBaseline="top";ctx.textAlign="left";
 ctx.font="600 38px Arial";ctx.fillText("Y N O T",66,120);ctx.font="500 23px Arial";ctx.textAlign="right";ctx.fillText("DAILY / "+d.edition,1014,132);ctx.textAlign="left";
 const palette=d.palette.slice(0,4);palette.forEach((v,i)=>{ctx.fillStyle=v;ctx.fillRect(66+i*29,184,23,5)});
 ctx.fillStyle="#fff";ctx.shadowColor="#00000055";ctx.shadowBlur=14;
 const title=end?"Discover differently.":index===0?d.title:a[index].product.title;
 const size=end?88:index===0?84:57;
 const text=lines(ctx,title,850,size,end?2:3);const y=end?835:1450-text.length*(size+9);
 ctx.font="500 "+size+"px Arial";text.forEach((line,i)=>ctx.fillText(line,66,y+i*(size+9),850));
 ctx.shadowBlur=0;ctx.font="500 28px Arial";ctx.fillText(end?"A world of objects.":index===0?d.subtitle:"DESIGN DISCOVERY",66,end?1090:1490,850);
 ctx.font="500 25px Arial";ctx.fillText("YNOTWORLD.APP",66,end?1144:1565);ctx.textAlign="right";
 if(!end)ctx.fillText(String(index+1).padStart(2,"0")+" / "+String(Math.min(4,a.length)).padStart(2,"0"),1014,1565);
 ctx.restore();
}
export function drawSocial(ctx:CanvasRenderingContext2D,d:SocialDesign,time:number,video:boolean){
 if(video){drawFullSocial(ctx,d,time);return}
 const {width:w,height:h}=socialDimensions(false),m=64,inner=w-m*2;
 const dark=d.style==="collection"||d.theme==="dark-luxury";
 const paper=dark?"#202327":"#efede7",ink=dark?"#f5f3ed":"#222322",secondary=dark?"#b9babc":"#575650";
 const a=d.assets;if(!a.length)return;
 const t=Math.max(0,Math.min(SOCIAL_DURATION,time)),ending=video&&t>=12.5;
 const mainIndex=video?Math.min(a.length-1,Math.floor(t/3.125)):0;
 const hero=a[mainIndex],local=video?(t%3.125)/3.125:0;
 ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle=paper;ctx.fillRect(0,0,w,h);
 ctx.fillStyle=ink;ctx.textBaseline="top";ctx.textAlign="left";
 ctx.font="600 32px Arial";ctx.fillText("Y N O T",m,68);ctx.textAlign="right";ctx.font="500 23px Arial";ctx.fillText("DAILY / "+d.edition,w-m,74);ctx.textAlign="left";
 ctx.strokeStyle=dark?"#ffffff38":"#22222230";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(m,126);ctx.lineTo(w-m,126);ctx.stroke();
 const headline=ending?"Discover differently.":d.title;
 const titleLines=lines(ctx,headline,inner,video?100:80,2);ctx.fillStyle=ink;
 ctx.font="500 "+(video?100:80)+"px Arial";titleLines.forEach((s,i)=>ctx.fillText(s,m,video?235+i*108:166+i*88,inner));
 const top=video?480:360,bottom=video?h-400:h-185,area=bottom-top;
 const scene=(index:number,phase:number)=>{
 const hero=a[index];
 if(ending&&a.length>=4){
  const gap=12,cell=(inner-gap)/2;const hh=(area-gap)/2;
  for(let i=0;i<Math.min(4,a.length);i++)picture(ctx,a[i].image,m+(i%2)*(cell+gap),top+Math.floor(i/2)*(hh+gap),cell,hh);
 }else if(d.style==="collection"&&a.length>=4){
  const gap=12,cell=(inner-gap)/2,hh=(area-gap)/2;
  for(let i=0;i<Math.min(4,a.length);i++){const item=a[video?(index+i)%a.length:i];picture(ctx,item.image,m+(i%2)*(cell+gap),top+Math.floor(i/2)*(hh+gap),cell,hh,1+.035*ease(phase))}
 }else if(d.style==="discovery"&&a.length>=2){
  const gap=12,hh=area*.73;picture(ctx,hero.image,m,top,inner,hh,1+.045*ease(phase));
  const cell=(inner-gap)/2;for(let i=0;i<2;i++)picture(ctx,a[(index+i+1)%a.length].image,m+i*(cell+gap),top+hh+gap,cell,area-hh-gap);
 }else picture(ctx,hero.image,m,top,inner,area,1+.055*ease(phase));
 };
 // A short dissolve keeps the original photographs intact while preventing
 // abrupt hard cuts between editorial scenes.
 if(video&&!ending&&mainIndex>0&&local<.15){scene(mainIndex-1,1);ctx.globalAlpha=ease(local/.15);scene(mainIndex,local);ctx.globalAlpha=1}else scene(mainIndex,local);
 ctx.fillStyle=ink;ctx.font="500 29px Arial";
 const label=ending?"A world of objects.":d.style==="editorial"?hero.product.title:d.subtitle;
 const caption=lines(ctx,label,inner,29,2);caption.forEach((s,i)=>ctx.fillText(s,m,bottom+24+i*34,inner));
 const palette=d.palette.length?d.palette:["#a8b2bc","#e5e9ec","#343c46"];
 const py=h-(video?278:85);palette.forEach((c,i)=>{ctx.fillStyle=c;ctx.fillRect(m+i*54,py,44,12);ctx.strokeStyle=dark?"#ffffff25":"#00000018";ctx.strokeRect(m+i*54,py,44,12)});
 ctx.fillStyle=secondary;ctx.textAlign="right";ctx.font="500 22px Arial";ctx.fillText("YNOTWORLD.APP",w-m,py-5);ctx.textAlign="left";
 if(video){ctx.font="500 21px Arial";ctx.fillText("A WORLD OF OBJECTS",m,h-226);ctx.textAlign="right";ctx.fillText(String(mainIndex+1).padStart(2,"0")+" / "+String(a.length).padStart(2,"0"),w-m,h-226)}
 ctx.restore();
}
export function socialVideoMime(){
 if(typeof MediaRecorder==="undefined"||typeof MediaRecorder.isTypeSupported!=="function")return "";
 for(const mime of ["video/mp4;codecs=avc1.42001f","video/mp4","video/webm;codecs=vp9","video/webm;codecs=vp8","video/webm"])if(MediaRecorder.isTypeSupported(mime))return mime;
 return "";
}
