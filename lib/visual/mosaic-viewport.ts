// Stable square-spiral addressing for a continuously expanding product canvas.
export const MOSAIC_CELL=92,MOSAIC_SIDE=4,MOSAIC_CHUNK=MOSAIC_CELL*MOSAIC_SIDE,MOSAIC_COUNT=13;
export type Camera={x:number;y:number;z:number};
export type Viewport={w:number;h:number};
export type ChunkBounds={left:number;right:number;top:number;bottom:number};
export function mosaicChunkIndex(x:number,y:number):number{
 const r=Math.max(Math.abs(x),Math.abs(y));if(!r)return 0;
 const start=(2*r-1)**2;if(y===-r&&x>-r)return start+x+r-1;if(x===r)return start+2*r+y+r-1;if(y===r)return start+4*r+r-x-1;return start+6*r+r-y-1;
}
export function mosaicBounds(c:Camera,v:Viewport,padding:number):ChunkBounds{
 return {left:Math.floor((-c.x-padding)/c.z/MOSAIC_CHUNK),right:Math.floor((v.w-c.x+padding)/c.z/MOSAIC_CHUNK),top:Math.floor((-c.y-padding)/c.z/MOSAIC_CHUNK),bottom:Math.floor((v.h-c.y+padding)/c.z/MOSAIC_CHUNK)};
}
// Reserve all the cells needed by the extended viewport plus two more chunks.
// The requested product count grows with exploration, with no global cap.
export function mosaicDemand(c:Camera,v:Viewport,padding=Math.min(520,Math.max(240,Math.max(v.w,v.h)*.55))):number{
 const b=mosaicBounds(c,v,padding);let n=180;
 for(let y=b.top;y<=b.bottom;y++)for(let x=b.left;x<=b.right;x++)n=Math.max(n,(mosaicChunkIndex(x,y)+3)*MOSAIC_COUNT);
 return n;
}
export function mosaicCamera(c:Camera,v:Viewport,loaded:number,more:boolean):Camera{
 const z=Math.max(.45,Math.min(1.7,c.z));
 const chunks=Math.max(1,Math.ceil(loaded/MOSAIC_COUNT));
 const radius=Math.max(0,Math.ceil((Math.sqrt(chunks)-1)/2));
 const left=-radius*MOSAIC_CHUNK*z,right=(radius+1)*MOSAIC_CHUNK*z;
 const peek=more?Math.min(120,MOSAIC_CHUNK*z*.36):0;
 const axis=(value:number,size:number)=>{
  const lo=size-right-peek,hi=-left+peek;
  return lo<=hi?Math.max(lo,Math.min(hi,value)):(lo+hi)/2;
 };
 const next={z,x:axis(c.x,v.w),y:axis(c.y,v.h)};
 if(loaded<=0)return next;
 const bounds=mosaicBounds(next,v,0);let found=false;
 for(let y=bounds.top;y<=bounds.bottom&&!found;y++)for(let x=bounds.left;x<=bounds.right;x++)if(mosaicChunkIndex(x,y)*MOSAIC_COUNT<loaded){found=true;break}
 if(found)return next;
 // An incomplete outer ring must not let the user land in an entirely empty
 // quadrant. Move back toward the nearest complete ring, while demand continues.
 const inner=Math.max(0,radius-1),lo=-inner*MOSAIC_CHUNK*z,hi=(inner+1)*MOSAIC_CHUNK*z;
 const fallback=(value:number,size:number)=>size-hi<=-lo?Math.max(size-hi,Math.min(-lo,value)):(size-hi-lo)/2;
 return {z,x:fallback(next.x,v.w),y:fallback(next.y,v.h)};
}
// One step beyond the visible edge is reserved for the next drag even if the
// current camera is limited by the loaded frontier.
export function mosaicFrontierDemand(c:Camera,v:Viewport,loaded:number):number{
 const demand=mosaicDemand(c,v);
 const radius=Math.max(0,Math.ceil((Math.sqrt(Math.max(1,Math.ceil(loaded/MOSAIC_COUNT)))-1)/2));
 return Math.max(demand,Math.min((2*radius+3)**2*MOSAIC_COUNT,demand+MOSAIC_COUNT*4));
}
