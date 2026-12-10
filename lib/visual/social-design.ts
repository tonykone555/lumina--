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
export function drawSocial(ctx:CanvasRenderingContext2D,d:SocialDesign,time:number,video:boolean){
 const {width:w,height:h}=socialDimensions(video),m=64,inner=w-m*2;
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
