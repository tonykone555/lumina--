// Camera planning for the real Mosaic canvas. No reconstructed product imagery.
export type FilmFormat="aesthetic"|"discovery"|"collection";
export type FilmCamera={x:number;y:number;z:number};
export type FilmTile={id:string;title:string;src:string;x:number;y:number;size:number};
export type FilmViewport={w:number;h:number};
export type FilmFrame={ms:number;pose:FilmCamera};
export type FilmPlan={frames:FilmFrame[];images:string[];spotlight?:FilmTile;coverage:number};
export const FILM_FORMATS=[{id:"aesthetic",label:"The Aesthetic",note:"Slow diagonal colour tour"},{id:"discovery",label:"The Discovery",note:"Zoom toward a real object"},{id:"collection",label:"The Collection",note:"Wide, flowing product exploration"}] as const;
export const FILM_MS=15000;
export function filmFormat(v:unknown):FilmFormat|null{return v==="aesthetic"||v==="discovery"||v==="collection"?v:null}
export function filmTake(v:unknown):number{const n=Number(v);return Number.isSafeInteger(n)&&n>=0&&n<=9999?n:0}
const clamp=(n:number,min:number,max:number)=>Math.max(min,Math.min(max,n));
const ease=(t:number)=>t*t*t*(t*(t*6-15)+10);
export function filmPose(frames:FilmFrame[],ms:number):FilmCamera{
 if(ms<=frames[0].ms)return frames[0].pose;
 for(let i=1;i<frames.length;i++){const a=frames[i-1],b=frames[i];if(ms<=b.ms){const t=ease((ms-a.ms)/(b.ms-a.ms));return {x:a.pose.x+(b.pose.x-a.pose.x)*t,y:a.pose.y+(b.pose.y-a.pose.y)*t,z:a.pose.z+(b.pose.z-a.pose.z)*t}}}
 return frames[frames.length-1].pose;
}
function intersect(tile:FilmTile,pose:FilmCamera,v:FilmViewport){
 const x=tile.x*pose.z+pose.x,y=tile.y*pose.z+pose.y,s=tile.size*pose.z;
 return Math.max(0,Math.min(v.w,x+s)-Math.max(0,x))*Math.max(0,Math.min(v.h,y+s)-Math.max(0,y));
}
export function filmPlan(tiles:FilmTile[],v:FilmViewport,format:FilmFormat,take:number):FilmPlan|null{
 if(tiles.length<12||v.w<240||v.h<240)return null;
 const base=clamp(Math.max(v.w/540,v.h/660),.9,1.4);
 const pose=(x:number,y:number,z:number):FilmCamera=>({x:v.w/2-x*z,y:v.h/2-y*z,z});
 const large=tiles.filter(t=>t.size>=140).slice(0,24);
 const anchors=large.length?large:tiles.slice(0,12);
 const dirs=[[1,1],[-1,1],[-1,-1],[1,-1]];
 const candidates:{plan:FilmPlan;score:number}[]=[];
 for(let j=0;j<Math.min(anchors.length,16);j++){
  const t=anchors[(j+take)%anchors.length],x=t.x+t.size/2,y=t.y+t.size/2;
  for(let k=0;k<4;k++){
   const [dx,dy]=dirs[(k+take)%4],wide=clamp(base*.94,.84,1.4),close=clamp(base*1.35,1.15,1.7);
   const p=(mx:number,my:number,z:number)=>pose(x+dx*mx,y+dy*my,z);
   const frames:FilmFrame[]=format==="discovery"?[
    {ms:0,pose:p(-105,-115,wide)},{ms:1800,pose:p(-105,-115,wide)},{ms:6000,pose:p(-38,-40,base)},{ms:9800,pose:p(0,0,close)},{ms:11800,pose:p(0,0,close)},{ms:15000,pose:p(90,105,wide)}
   ]:format==="collection"?[
    {ms:0,pose:p(-110,-80,wide)},{ms:1600,pose:p(-110,-80,wide)},{ms:5400,pose:p(85,-30,base)},{ms:10000,pose:p(25,115,clamp(base*1.12,.8,1.55))},{ms:13000,pose:p(-75,65,wide)},{ms:15000,pose:p(-75,65,wide)}
   ]:[
    {ms:0,pose:p(-95,-105,base)},{ms:1800,pose:p(-95,-105,base)},{ms:6500,pose:p(10,25,clamp(base*1.12,.82,1.5))},{ms:11200,pose:p(115,120,wide)},{ms:15000,pose:p(145,145,wide)}
   ];
   let min=1,total=0,n=0;const images=new Set<string>();
   // Check every quarter second, using the same actual tile geometry as Mosaic.
   for(let ms=0;ms<=FILM_MS;ms+=250){const c=filmPose(frames,ms);let area=0;for(const tile of tiles){const a=intersect(tile,c,v);if(a>0){area+=a;images.add(tile.src)}}const coverage=area/(v.w*v.h);min=Math.min(min,coverage);total+=coverage;n++}
   if(min<.82)continue;
   const rank=min*.75+(total/n)*.25-j*.0002-k*.0001;
   candidates.push({score:rank,plan:{frames,images:[...images],spotlight:format==="discovery"?t:undefined,coverage:min}});
  }
 }
 candidates.sort((a,b)=>b.score-a.score);return candidates.length?candidates[take%Math.min(6,candidates.length)].plan:null;
}
