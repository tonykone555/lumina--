// Spatial catalogue zones: every object kind gets its own contiguous band,
// even when later provider pages contain a mixture of departments and kinds.
import {classifyProduct,categoryLabels,catalogueSections,type EvidenceProduct} from "./product-classification.ts";
import {MOSAIC_CELL as CELL,MOSAIC_CHUNK as CHUNK,MOSAIC_COUNT as COUNT,type Camera,type Viewport} from "./mosaic-viewport.ts";
type Product=EvidenceProduct&{id:string};
export type SectionTile<T>={p:T;x:number;y:number;size:number;section:string};
export type SectionZone={key:string;section:string;label:string;top:number;bottom:number;left:number;right:number;width:number;count:number};
type SectionLane={left:number;width:number};
export type SectionLayout<T>={lanes:Map<string,SectionLane>;zones:SectionZone[];tiles:SectionTile<T>[];byId:Map<string,SectionTile<T>>;rows:Map<number,SectionTile<T>[]>;width:number;height:number;columns:number};
export const SECTION_GAP=0;
function slots(cx:number,cy:number){
 const pos=((cx*13+cy*7)%9+9)%9,rx=pos%3,ry=Math.floor(pos/3),out:{x:number;y:number;size:number}[]=[];
 for(let y=0;y<4;y++)for(let x=0;x<4;x++){if(x===rx&&y===ry){out.push({x,y,size:2});continue}if(x>=rx&&x<=rx+1&&y>=ry&&y<=ry+1)continue;out.push({x,y,size:1})}
 return out;
}
// Finer visual object types within the shared canonical catalogue category.
// These affect the spatial presentation, not what the catalogue can discover.
const subtypes:Record<string,readonly [RegExp,string,string][]>={
 "home:lighting":[
  [/\b(?:galaxy|star|ocean wave|aurora) projector\b/i,"decorative-projectors","Decorative projectors"],
  [/\b(?:led|rgb|neon) (?:light )?(?:strip|strips|tape|rope)\b|\b(?:strip lights?|tv backlights?|light strips?)\b/i,"led-strips","LED strips & mood lighting"],
  [/\b(?:light bulbs?|smart bulbs?|wifi bulbs?|lightbulbs?|g[ux]\d+|e27|e14|b22)\b/i,"light-bulbs","Light bulbs"],
  [/\b(?:floor|standing|torchiere) (?:standing )?(?:lamps?|lights?)\b|\blampadaire\b/i,"floor-lamps","Floor lamps"],
  [/\b(?:table|desk|bedside|nightstand|reading|task) (?:lamps?|lights?)\b/i,"table-lamps","Table & desk lamps"],
  [/\b(?:wall lights?|wall lamps?|sconces?)\b/i,"wall-lights","Wall lights"],
  [/\b(?:ceiling lights?|track lights?|spotlights?)\b/i,"ceiling-lights","Ceiling & track lights"],
  [/\b(?:lampshades?|lamp shades?)\b/i,"lampshades","Lampshades"]
 ],
 "home:chairs":[
  [/\b(?:office|desk|ergonomic|gaming|executive) chairs?\b/i,"office-chairs","Office chairs"],
  [/\b(?:dining|kitchen) chairs?\b/i,"dining-chairs","Dining chairs"],
  [/\b(?:lounge chairs?|armchairs?|recliners?|accent chairs?|reading chairs?|rocking chairs?)\b/i,"lounge-chairs","Lounge chairs & armchairs"],
  [/\b(?:bar stools?|counter stools?)\b/i,"bar-stools","Bar & counter stools"],
  [/\b(?:ottomans?|poufs?|footstools?)\b/i,"ottomans","Ottomans & poufs"]
 ],
 "home:tables":[
  [/\bcoffee tables?\b/i,"coffee-tables","Coffee tables"],
  [/\b(?:side|end|accent|occasional) tables?\b/i,"side-tables","Side tables"],
  [/\b(?:dining|kitchen) tables?\b/i,"dining-tables","Dining tables"],
  [/\bconsole tables?\b/i,"console-tables","Console tables"],
  [/\b(?:desks?|workstations?)\b/i,"desks","Desks"]
 ],
 "home:sofas":[
  [/\b(?:sectional|modular|corner|l shape|l-shaped) (?:sofas?|couches?)\b/i,"modular-sofas","Modular & corner sofas"],
  [/\b(?:sofa beds?|sleeper sofas?)\b/i,"sofa-beds","Sofa beds"]
 ]
};
export function mosaicSectionProfile(p:EvidenceProduct){
 const v=classifyProduct(p),text=String(p.title||"").normalize("NFKD").replace(/\p{M}/gu,"").replace(/[-_]/g," ");
 // Pendant lighting is already a specific group; never match room/marketing
 // hints such as 'table' unless the item is actually a decorative projector.
 const hit=(v.kind==="pendant-lights"?(subtypes["home:lighting"]||[]).slice(0,1):(subtypes[v.category+":"+v.section]||[])).find(([re])=>re.test(text));
 const kind=hit?.[1]||v.kind,label=hit?.[2]||v.label;
 return {...v,kind,key:v.category+":"+kind,label:v.category==="all"?label:categoryLabels[v.category]+" · "+label};
}
export function mosaicSectionGroups<T extends EvidenceProduct>(products:readonly T[]){
 type Group={key:string;category:string;section:string;label:string;entries:{product:T;index:number}[]};
 const groups=new Map<string,Group>();
 products.forEach((product,index)=>{const p=mosaicSectionProfile(product);let g=groups.get(p.key);if(!g){g={key:p.key,category:p.category,section:p.section,label:p.label,entries:[]};groups.set(p.key,g)}g.entries.push({product,index})});
 const result=[...groups.values()],departments=new Map<string,number>();
 for(const g of result)if(!departments.has(g.category))departments.set(g.category,departments.size);
 const order=(category:string,section:string)=>{const index=catalogueSections(category).findIndex(s=>s.key===section);return index<0?999:index};
 return result.sort((a,b)=>(a.category==="all"?1:0)-(b.category==="all"?1:0)||(departments.get(a.category)!-departments.get(b.category)!)||order(a.category,a.section)-order(b.category,b.section));
}
// Research terms are discovery hints only: every result must still match the
// exact visual profile. Indexed and live streams retain independent cursors.
const focusAliases:Record<string,string[]>={
 "pendant-lights":["pendant light","pendant lamp","chandelier","ceiling pendant","hanging light","ceiling light","glass pendant light","alabaster pendant light","designer pendant light","suspension luminaire"],
 "floor-lamps":["floor lamp","standing lamp","torchiere lamp","lampadaire"],
 "table-lamps":["table lamp","desk lamp","bedside lamp","reading lamp","task light"],
 "wall-lights":["wall light","wall lamp","wall sconce","sconce"],
 "ceiling-lights":["ceiling light","track light","spotlight"],
 "led-strips":["LED strip light","RGB strip","TV backlight","neon strip","light strip"],
 "light-bulbs":["light bulb","smart bulb","LED bulb","wifi bulb"],
 "decorative-projectors":["galaxy projector","star projector","ocean wave projector"],
 "lounge-chairs":["lounge chair","armchair","accent chair","recliner","reading chair","rocking chair"],
 "dining-chairs":["dining chair","kitchen chair","upholstered dining chair"],
 "office-chairs":["office chair","desk chair","ergonomic chair","gaming chair"],
 "bar-stools":["bar stool","counter stool"],"ottomans":["ottoman","pouf","footstool"],
 "modular-sofas":["modular sofa","sectional sofa","corner sofa","modular couch","L shaped sofa"],
 "sofa-beds":["sofa bed","sleeper sofa","sleeper couch"],"sofas":["sofa","couch","settee","loveseat"],
 "coffee-tables":["coffee table","round coffee table","travertine coffee table"],"side-tables":["side table","end table","accent table"],
 "dining-tables":["dining table","kitchen table"],"console-tables":["console table"],"desks":["desk","workstation","writing desk"],
 "computers":["laptop","desktop computer","tablet","MacBook"],"audio":["headphones","earbuds","speaker","microphone","turntable"],
 "coffee-tea":["coffee machine","espresso machine","coffee grinder","tea kettle"]
};
export function mosaicFocusPlan(key:string,section:string){
 const [category,kind,...extra]=key.split(":");
 if(extra.length||!category||!kind||!Object.hasOwn(categoryLabels,category)||category==="all"||!/^[a-z0-9-]{1,60}$/.test(kind)||kind==="other")return null;
 const canonical=catalogueSections(category).find(s=>s.key===section)||catalogueSections(category).find(s=>s.key===kind);
 const terms=[...new Set([...(focusAliases[kind]||[kind.replace(/-/g," ")]),...(canonical?.queries||[])])];
 return {key,category,kind,terms};
}
export function mosaicFocusTurn(globalMore:boolean,focusMore:boolean,focusRounds:number,globalReadyAt:number,focusReadyAt:number,now:number){
 if(!focusMore)return globalMore?"global":null;
 if(!globalMore)return "focus";
 if(focusReadyAt>now+500&&globalReadyAt<=now)return "global";
 if(globalReadyAt>now&&focusReadyAt<=now)return "focus";
 return focusRounds<3?"focus":"global";
}
export function mosaicSectionLayout<T extends Product>(products:readonly T[],viewportWidth:number,previous?:SectionLayout<T>):SectionLayout<T>{
 const groups=mosaicSectionGroups(products),tiles:SectionTile<T>[]=[],byId=new Map<string,SectionTile<T>>(),rows=new Map<number,SectionTile<T>[]>(),zones:SectionZone[]=[];
 // Give each object kind a stable, exclusive band of chunks. A band has a
 // compact initial width and expands vertically in both directions. New
 // kinds get a neighbouring band rather than forcing existing tiles to move.
 const lanes=new Map<string,SectionLane>(previous?.lanes||[]);
 let rightEdge=lanes.size?Math.max(...Array.from(lanes.values(),lane=>lane.left+lane.width)):0;
 for(const g of groups){
  if(lanes.has(g.key))continue;
  const width=Math.max(1,Math.min(12,Math.ceil(Math.sqrt(Math.ceil(g.entries.length/COUNT)))));
  const left=lanes.size?rightEdge:-Math.floor((width-1)/2);
  lanes.set(g.key,{left,width});
  rightEdge=left+width;
 }
 const columns=Math.max(4,Math.ceil(viewportWidth/CHUNK),...Array.from(lanes.values(),lane=>lane.width));
 const occupied=new Map<string,string>(),blocks=new Map<string,{x:number;y:number}[]>(),used=new Set<string>();
 const current=new Map(groups.flatMap(g=>g.entries.map(e=>[e.product.id,{p:e.product,section:g.key}] as const)));
 const add=(t:SectionTile<T>)=>{tiles.push(t);byId.set(t.p.id,t);used.add(t.x+":"+t.y);for(let r=Math.floor(t.y/CHUNK);r<=Math.floor((t.y+t.size)/CHUNK);r++){const row=rows.get(r)||[];row.push(t);rows.set(r,row)}};
 const reserve=(key:string,x:number,y:number)=>{const k=x+":"+y;if(occupied.has(k))return;occupied.set(k,key);const list=blocks.get(key)||[];list.push({x,y});blocks.set(key,list)};
 for(const t of previous?.tiles||[]){const c=current.get(t.p.id);if(!c||c.section!==t.section)continue;reserve(t.section,Math.floor(t.x/CHUNK),Math.floor(t.y/CHUNK));add({...t,p:c.p})}
 for(const g of groups){
  const lane=lanes.get(g.key)!;
  const incoming=g.entries.map(e=>e.product).filter(p=>!byId.has(p.id));
  let cursor=0;
  const fill=(b:{x:number;y:number})=>{for(const shape of slots(b.x,b.y)){if(cursor===incoming.length)break;const x=b.x*CHUNK+shape.x*CELL+2,y=b.y*CHUNK+shape.y*CELL+2;if(used.has(x+":"+y))continue;add({p:incoming[cursor++],x,y,size:shape.size*CELL-4,section:g.key})}};
  for(const b of blocks.get(g.key)||[])fill(b);
  // Fill rows as 0,+1,-1,+2,-2…: all allocated chunks remain connected
  // while either vertical direction can continue growing without a limit.
  for(let n=0;cursor<incoming.length;n++){
   const row=Math.floor(n/lane.width),y=row%2?(row+1)/2:-row/2,x=lane.left+n%lane.width;
   if(occupied.has(x+":"+y))continue;
   reserve(g.key,x,y);fill({x,y});
  }
  const local=tiles.filter(t=>t.section===g.key);if(!local.length)continue;
  const left=Math.min(...local.map(t=>t.x)),top=Math.min(...local.map(t=>t.y)),right=Math.max(...local.map(t=>t.x+t.size)),bottom=Math.max(...local.map(t=>t.y+t.size));
  zones.push({key:g.key,section:g.section,label:g.label,top,bottom,left,right,width:right-left,count:local.length});
 }
 const width=tiles.length?Math.max(...tiles.map(t=>t.x+t.size)):0,height=tiles.length?Math.max(...tiles.map(t=>t.y+t.size)):0;
 return {lanes,zones,tiles,byId,rows,width,height,columns};
}
export function mosaicSectionVisible<T>(layout:SectionLayout<T>,camera:Camera,v:Viewport,padding=220):SectionTile<T>[] {
 const x0=(-camera.x-padding)/camera.z,x1=(v.w-camera.x+padding)/camera.z,y0=(-camera.y-padding)/camera.z,y1=(v.h-camera.y+padding)/camera.z;
 const result:SectionTile<T>[]=[],seen=new Set<SectionTile<T>>();
 for(let y=Math.floor(y0/CHUNK);y<=Math.floor(y1/CHUNK);y++)for(const t of layout.rows.get(y)||[]){
  if(!seen.has(t)&&t.x+t.size>=x0&&t.x<=x1&&t.y+t.size>=y0&&t.y<=y1){seen.add(t);result.push(t)}
 }
 return result;
}
export function mosaicSectionCamera<T>(c:Camera,v:Viewport,layout:SectionLayout<T>):Camera{
 const z=Math.max(.45,Math.min(1.7,c.z));
 if(!layout.tiles.length)return {...c,z};
 const left=Math.min(...layout.zones.map(g=>g.left)),right=Math.max(...layout.zones.map(g=>g.right)),top=Math.min(...layout.zones.map(g=>g.top)),bottom=Math.max(...layout.zones.map(g=>g.bottom));
 const clamp=(n:number,min:number,max:number,viewport:number)=> (max-min)*z<=viewport?(viewport-(min+max)*z)/2:Math.max(viewport-max*z,Math.min(-min*z,n));
 return {z,x:clamp(c.x,left,right,v.w),y:clamp(c.y,top,bottom,v.h)};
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
