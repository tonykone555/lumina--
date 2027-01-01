// Spatial catalogue zones: every object kind gets its own contiguous band,
// even when later provider pages contain a mixture of departments and kinds.
import {classifyProduct,categoryLabels,catalogueSections,type EvidenceProduct} from "./product-classification.ts";
import {MOSAIC_CELL as CELL,MOSAIC_CHUNK as CHUNK,type Camera,type Viewport} from "./mosaic-viewport.ts";
type Product=EvidenceProduct&{id:string};
export type SectionTile<T>={p:T;x:number;y:number;size:number;section:string};
export type SectionZone={key:string;section:string;label:string;top:number;bottom:number;left:number;right:number;width:number;count:number};
export type SectionLayout<T>={zones:SectionZone[];tiles:SectionTile<T>[];byId:Map<string,SectionTile<T>>;rows:Map<number,SectionTile<T>[]>;width:number;height:number;columns:number;columnBottoms:number[]};
export const SECTION_GAP=0;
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
type SavedOrder={ids:readonly string[];columns:number};
export function mosaicSectionLayout<T extends Product>(products:readonly T[],viewportWidth:number,previous?:SectionLayout<T>,saved?:SavedOrder,refreshIds?:ReadonlySet<string>,replacements?:ReadonlyMap<string,string>):SectionLayout<T>{
 const tiles:SectionTile<T>[]=[],byId=new Map<string,SectionTile<T>>(),rows=new Map<number,SectionTile<T>[]>(),zones:SectionZone[]=[];
 // The grid geometry is immutable after the first real catalogue appears.
 // Group the initial selection, and append each incoming batch in object-kind
 // order rather than inserting it before already visible products.
 const pairs=Math.max(4,Math.ceil(Math.max(viewportWidth/(2*CELL),Math.sqrt(products.length/3.25)*.68)/4)*4);
 const savedColumns=saved?.columns||0;
 const columns=(previous?.tiles.length?previous.columns:undefined)||(Number.isInteger(savedColumns)&&savedColumns>=9&&savedColumns%2===1&&savedColumns<=1001?savedColumns:pairs*2+1);
 const current=new Map(products.map(p=>[p.id,p]));
 const orderedIds=previous?.tiles.map(t=>t.p.id)||saved?.ids||[];
 const entries:{p:T;section:string}[]=[],seen=new Set<string>();
 for(const oldId of orderedIds){let id=oldId;for(let n=0;n<20&&replacements?.has(id);n++){const next=replacements.get(id)!;if(next===id)break;id=next}const latest=current.get(id),old=previous?.byId.get(oldId);if(latest&&!seen.has(id)){seen.add(id);const p=old&&id===oldId&&!refreshIds?.has(id)?old.p:latest;entries.push({p,section:old?.section||mosaicSectionProfile(p).key})}}
 const groups=mosaicSectionGroups(products.filter(p=>!seen.has(p.id)));
 const tail=entries.at(-1)?.section;if(tail)groups.sort((a,b)=>Number(b.key===tail)-Number(a.key===tail));
 for(const g of groups)for(const e of g.entries){if(!seen.has(e.product.id)){seen.add(e.product.id);entries.push({p:e.product,section:g.key})}}
 const profiles=new Map<string,ReturnType<typeof mosaicSectionProfile>>();
 for(const {p,section} of entries)if(!profiles.has(section))profiles.set(section,mosaicSectionProfile(p));
 const columnBottoms=Array<number>(columns).fill(0);
 const bounds=new Map<string,{left:number;right:number;top:number;bottom:number;count:number}>();
 let cursor=0,width=0,height=0;
 const add=(cx:number,cy:number,cells:number)=>{
  const e=entries[cursor++];if(!e)return;
  const t={...e,x:cx*CELL+2,y:cy*CELL+2,size:cells*CELL-4};
  tiles.push(t);byId.set(t.p.id,t);
  const right=t.x+t.size,bottom=t.y+t.size;
  width=Math.max(width,right);height=Math.max(height,bottom);
  for(let col=cx;col<cx+cells;col++)columnBottoms[col]=Math.max(columnBottoms[col],bottom);
  for(let r=Math.floor(t.y/CHUNK);r<=Math.floor(bottom/CHUNK);r++){const row=rows.get(r)||[];row.push(t);rows.set(r,row)}
  const b=bounds.get(t.section);if(b){b.left=Math.min(b.left,t.x);b.right=Math.max(b.right,right);b.top=Math.min(b.top,t.y);b.bottom=Math.max(b.bottom,bottom);b.count++}
  else bounds.set(t.section,{left:t.x,right,top:t.y,bottom,count:1});
 };
 const pairCount=(columns-1)/2;
 for(let band=0;cursor<entries.length;band++){
  const forward=band%2===0,y=band*2;
  for(let i=0;i<pairCount&&cursor<entries.length;i++){
   const first=forward?i*2:columns-1-i*2,second=first+(forward?1:-1);
   // One larger image in every four pairs. The surrounding four-cell
   // pattern is complete and consecutive; no duplicate or decorative tiles.
   if((i+band)%4===1){add(Math.min(first,second),y,2);continue}
   for(const [x,dy] of [[first,0],[first,1],[second,1],[second,0]]){if(cursor>=entries.length)break;add(x,y+dy,1)}
  }
  if(cursor<entries.length){const x=forward?columns-1:0;add(x,y,1);if(cursor<entries.length)add(x,y+1,1)}
 }
 for(const [key,b] of bounds){const profile=profiles.get(key)!;zones.push({key,section:profile.section,label:profile.label,...b,width:b.right-b.left})}
 return {zones,tiles,byId,rows,width,height,columns,columnBottoms};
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
 const clamp=(n:number,min:number,max:number,viewport:number)=> (max-min)*z<=viewport?(viewport-(min+max)*z)/2:Math.max(viewport-max*z,Math.min(-min*z,n));
 const x=clamp(c.x,2,layout.width,v.w);
 const first=Math.max(0,Math.floor(-x/z/CELL)),last=Math.min(layout.columns-1,Math.floor((v.w-x)/z/CELL));
 // The last band may be incomplete while discovery is running. Clamp to
 // actual loaded tiles in these columns, instead of the tallest distant zone.
 let bottom=0;
 for(let i=first;i<=last;i++)bottom=Math.max(bottom,layout.columnBottoms[i]||0);
 return {z,x,y:clamp(c.y,2,bottom||layout.height,v.h)};
}
// Start inside the populated wall, with real products above and below.
export function mosaicSectionStart<T>(layout:SectionLayout<T>,v:Viewport,z=1.1):Camera{
 const x=-Math.min(v.w*.7,Math.max(0,(layout.width*z-v.w)/2));
 const y=-Math.min(v.h*.75,Math.max(0,(layout.height*z-v.h)/2));
 return mosaicSectionCamera({x,y,z},v,layout);
}
export function mosaicSectionJump<T>(layout:SectionLayout<T>,key:string,c:Camera,v:Viewport):Camera{
 const contents=layout.tiles.filter(t=>t.section===key);
 if(!contents.length)return mosaicSectionCamera(c,v,layout);
 // Centre on a real tile in that section, never the middle of a bounding
 // rectangle which can include unrelated items when a band wraps.
 const t=contents[Math.floor(contents.length/2)];
 return mosaicSectionCamera({z:c.z,x:v.w/2-(t.x+t.size/2)*c.z,y:v.h/2-(t.y+t.size/2)*c.z},v,layout);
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
