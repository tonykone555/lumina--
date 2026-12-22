// Spatial catalogue zones: every object kind gets its own contiguous band,
// even when later provider pages contain a mixture of departments and kinds.
import {classifyProduct,groupCatalogueProducts,catalogueSections,type EvidenceProduct} from "./product-classification.ts";
import {MOSAIC_CELL as CELL,MOSAIC_CHUNK as CHUNK,MOSAIC_COUNT as COUNT,type Camera,type Viewport} from "./mosaic-viewport.ts";
type Product=EvidenceProduct&{id:string};
export type SectionTile<T>={p:T;x:number;y:number;size:number;section:string};
export type SectionZone={key:string;label:string;top:number;bottom:number;width:number;count:number};
export type SectionLayout<T>={zones:SectionZone[];tiles:SectionTile<T>[];byId:Map<string,SectionTile<T>>;rows:Map<number,SectionTile<T>[]>;width:number;height:number;columns:number};
export const SECTION_GAP=12;
function slots(cx:number,cy:number){
 const pos=((cx*13+cy*7)%9+9)%9,rx=pos%3,ry=Math.floor(pos/3),out:{x:number;y:number;size:number}[]=[];
 for(let y=0;y<4;y++)for(let x=0;x<4;x++){if(x===rx&&y===ry){out.push({x,y,size:2});continue}if(x>=rx&&x<=rx+1&&y>=ry&&y<=ry+1)continue;out.push({x,y,size:1})}
 return out;
}
export function mosaicSectionLayout<T extends Product>(products:readonly T[],viewportWidth:number):SectionLayout<T>{
 const columns=Math.max(2,Math.ceil(viewportWidth/CHUNK)),tiles:SectionTile<T>[]=[],byId=new Map<string,SectionTile<T>>(),rows=new Map<number,SectionTile<T>[]>(),zones:SectionZone[]=[];
 const groups=groupCatalogueProducts(products),departments=new Map<string,number>();
 for(const g of groups)if(!departments.has(g.category))departments.set(g.category,departments.size);
 const order=(category:string,section:string)=>{const index=catalogueSections(category).findIndex(s=>s.key===section);return index<0?999:index};
 groups.sort((a,b)=>(a.category==="all"?1:0)-(b.category==="all"?1:0)||(departments.get(a.category)!-departments.get(b.category)!)||order(a.category,classifyProduct(a.entries[0].product).section)-order(b.category,classifyProduct(b.entries[0].product).section));
 let top=0,width=0;
 for(const g of groups){
  const count=g.entries.length,chunks=Math.ceil(count/COUNT),zoneWidth=Math.min(chunks,columns)*CHUNK,zoneTop=top;
  // Sparse object types still appear immediately, but never borrow an unrelated
  // item to fill a row. A short zone is only as tall as its real tiles.
  let bottom=top;
  for(let i=0;i<chunks;i++){
   const cx=i%columns,cy=Math.floor(i/columns),items=g.entries.slice(i*COUNT,(i+1)*COUNT);
   const shapes=items.length===1?[{x:0,y:0,size:2}]:items.length<=4?Array.from({length:items.length},(_,k)=>({x:(k%2)*2,y:Math.floor(k/2)*2,size:2})):slots(cx,cy);
   items.forEach(({product:p},j)=>{
    const shape=shapes[j],gap=4,t={p,x:cx*CHUNK+shape.x*CELL+gap/2,y:zoneTop+cy*CHUNK+shape.y*CELL+gap/2,size:shape.size*CELL-gap,section:g.key};
    tiles.push(t);byId.set(p.id,t);bottom=Math.max(bottom,t.y+t.size+gap/2);
    for(let r=Math.floor(t.y/CHUNK);r<=Math.floor((t.y+t.size)/CHUNK);r++){const row=rows.get(r)||[];row.push(t);rows.set(r,row)}
   });
  }
  zones.push({key:g.key,label:g.label,top:zoneTop,bottom,width:zoneWidth,count});
  width=Math.max(width,zoneWidth);top=bottom+SECTION_GAP;
 }
 return {zones,tiles,byId,rows,width,height:Math.max(0,top-SECTION_GAP),columns};
}
export function mosaicSectionVisible<T>(layout:SectionLayout<T>,camera:Camera,v:Viewport,padding=220):SectionTile<T>[] {
 const x0=(-camera.x-padding)/camera.z,x1=(v.w-camera.x+padding)/camera.z,y0=(-camera.y-padding)/camera.z,y1=(v.h-camera.y+padding)/camera.z;
 const result:SectionTile<T>[]=[],seen=new Set<SectionTile<T>>();
 for(let y=Math.max(0,Math.floor(y0/CHUNK));y<=Math.min(Math.floor(layout.height/CHUNK),Math.floor(y1/CHUNK));y++)for(const t of layout.rows.get(y)||[]){
  if(!seen.has(t)&&t.x+t.size>=x0&&t.x<=x1&&t.y+t.size>=y0&&t.y<=y1){seen.add(t);result.push(t)}
 }
 return result;
}
export function mosaicSectionCamera<T>(c:Camera,v:Viewport,layout:SectionLayout<T>):Camera{
 const z=Math.max(.45,Math.min(1.7,c.z));
 if(!layout.tiles.length)return {...c,z};
 const clamp=(n:number,extent:number,viewport:number)=>extent*z<=viewport?(viewport-extent*z)/2:Math.max(viewport-extent*z,Math.min(0,n));
 const y=clamp(c.y,layout.height,v.h);
 const visibleZones=layout.zones.filter(g=>g.bottom*z+y>0&&g.top*z+y<v.h);
 const width=Math.max(CHUNK,...visibleZones.map(g=>g.width));
 return {z,x:clamp(c.x,width,v.w),y};
}
export function mosaicSectionAnchor<T extends Product>(before:SectionLayout<T>,after:SectionLayout<T>,camera:Camera,v:Viewport):Camera{
 // Keep the product under the viewport centre in place while earlier sections
 // grow. There is no random reordering or jump to a new department on fetch.
 const candidates=mosaicSectionVisible(before,camera,v,0);
 let anchor:SectionTile<T>|undefined,best=Infinity;
 for(const t of candidates){if(!after.byId.has(t.p.id))continue;const d=(camera.x+(t.x+t.size/2)*camera.z-v.w/2)**2+(camera.y+(t.y+t.size/2)*camera.z-v.h/2)**2;if(d<best){best=d;anchor=t}}
 if(!anchor)return mosaicSectionCamera(camera,v,after);
 const next=after.byId.get(anchor.p.id)!;
 return mosaicSectionCamera({...camera,x:camera.x+(anchor.x+anchor.size/2-next.x-next.size/2)*camera.z,y:camera.y+(anchor.y+anchor.size/2-next.y-next.size/2)*camera.z},v,after);
}
