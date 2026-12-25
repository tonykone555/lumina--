import assert from "node:assert/strict";
import {mosaicSectionLayout,mosaicSectionVisible,mosaicSectionCamera,mosaicSectionAnchor,mosaicSectionProfile,mosaicFocusPlan,mosaicFocusTurn} from "../lib/visual/mosaic-section-layout.ts";
import {appendMosaicClusters} from "../lib/visual/mosaic-clusters.ts";
import {classifyProduct} from "../lib/visual/product-classification.ts";
import {MOSAIC_CHUNK} from "../lib/visual/mosaic-viewport.ts";
const examples=["Lounge chair","Dining chair","Office chair","Coffee table","Side table","Pendant light","Floor lamp","LED strip light","Light bulb","Linen dress","Blue sofa","Running shoes","Smartphone","Dog bed","Pendant necklace","Wall mirror","Stool","Table lamp","Shampoo","Laptop"];
const make=(i)=>({id:String(i),title:examples[i%examples.length],category:"all",image:"https://cdn.shopify.com/p"+i+".jpg"});
assert.equal(mosaicSectionProfile({title:"Warm White LED Strip Light"}).key,"home:led-strips");
assert.equal(mosaicSectionProfile({title:"Alabaster Floor Lamp"}).key,"home:floor-lamps");
assert.equal(mosaicSectionProfile({title:"Modern Dining Chair"}).key,"home:dining-chairs");
assert.equal(mosaicSectionProfile({title:"Modern Pendant Light for Dining Table"}).key,"home:pendant-lights");
const items=Array.from({length:12001},(_,i)=>make(i));
const first=appendMosaicClusters([],items.slice(0,2000),true,true).placed;
const appended=appendMosaicClusters(first,items,true).placed;
assert.equal(appended.length,12001);assert.deepEqual(appended.slice(0,first.length),first);
const a=mosaicSectionLayout(first,390),b=mosaicSectionLayout(appended,390);
assert.equal(b.tiles.length,12001);assert.equal(b.byId.size,12001);
for(const zone of b.zones){
 const contents=b.tiles.filter(t=>t.section===zone.key);assert.equal(contents.length,zone.count);
 assert(contents.every(t=>{const p=mosaicSectionProfile(t.p);return zone.key===p.key&&t.y>=zone.top&&t.y+t.size<=zone.bottom&&t.x>=zone.left&&t.x+t.size<=zone.right}));
}
for(let i=0;i<b.zones.length;i++)for(let j=i+1;j<b.zones.length;j++){const a=b.zones[i],z=b.zones[j];assert(a.right<=z.left||z.right<=a.left||a.bottom<=z.top||z.bottom<=a.top, a.key+' overlaps '+z.key)}
assert.equal(b.zones.length,new Set(b.zones.map(z=>z.key)).size);
 // Incremental expansion must preserve all existing tiles and produce one
 // connected, exclusive region per object kind, not disconnected islands.
 const grown=mosaicSectionLayout(appended,390,a);
 assert.equal(grown.tiles.length,appended.length);
 for(const tile of a.tiles){
  const next=grown.byId.get(tile.p.id);assert(next);
  assert.deepEqual([next.x,next.y,next.size,next.section],[tile.x,tile.y,tile.size,tile.section]);
 }
 for(let i=0;i<grown.zones.length;i++)for(let j=i+1;j<grown.zones.length;j++){
  const u=grown.zones[i],v=grown.zones[j];
  assert(u.right<=v.left||v.right<=u.left||u.bottom<=v.top||v.bottom<=u.top,u.key+" overlaps "+v.key+" after expansion");
 }
 const cellsBySection=new Map(),cellOwner=new Map();
 for(const tile of grown.tiles){
  const cell=Math.floor(tile.x/MOSAIC_CHUNK)+":"+Math.floor(tile.y/MOSAIC_CHUNK);
  assert(!cellOwner.has(cell)||cellOwner.get(cell)===tile.section,"mixed product sections in a chunk");
  cellOwner.set(cell,tile.section);const cells=cellsBySection.get(tile.section)||new Set();cells.add(cell);cellsBySection.set(tile.section,cells);
 }
 for(const [section,cells] of cellsBySection){
  const remaining=new Set(cells),start=remaining.values().next().value,stack=[start];remaining.delete(start);
  while(stack.length){const [x,y]=stack.pop().split(":").map(Number);for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const next=(x+dx)+":"+(y+dy);if(remaining.delete(next))stack.push(next)}}
  assert.equal(remaining.size,0,section+" is disconnected after expansion");
 }
 console.log("Mosaic incremental expansion: 2,000 existing positions unchanged, 12,001 products in exclusive connected regions.");
const categories=b.zones.map(z=>z.key.split(":")[0]);for(const c of new Set(categories)){assert(categories.slice(categories.indexOf(c),categories.lastIndexOf(c)+1).every(x=>x===c))}
const v={w:390,h:760},target=a.zones.at(-2),camera=mosaicSectionCamera({x:-target.left,y:-target.top,z:1},v,a);
const screen=mosaicSectionVisible(a,camera,v,0);assert(screen.length>0);
const anchor=mosaicSectionAnchor(a,b,camera,v),after=mosaicSectionVisible(b,anchor,v,0);assert(after.some(t=>screen.some(s=>s.p.id===t.p.id)));
assert(mosaicSectionVisible(b,anchor,v,220).length<250);
const repaired=appendMosaicClusters([make(0)],[{...make(0),image:"https://cdn.shopify.com/replacement.jpg",images:["https://cdn.shopify.com/other.jpg"]}],true).placed;
assert.equal(repaired.length,1);assert(repaired[0].images.includes("https://cdn.shopify.com/replacement.jpg"));
console.log("Mosaic sections: 12,001 products, complete category/kind zones, bounded visible rows, anchor preservation and repeat-image enrichment passed.");

const focus=mosaicFocusPlan("home:pendant-lights","lighting");
assert.equal(focus.category,"home");
assert(focus.terms.includes("pendant light")&&focus.terms.includes("chandelier"));
assert.equal(mosaicFocusPlan("all:other","other"),null);
assert.equal(mosaicFocusTurn(true,true,0,0,0,100),"focus");
assert.equal(mosaicFocusTurn(true,true,3,0,0,100),"global");
assert.equal(mosaicFocusTurn(true,true,0,0,1000,100),"global");
assert.equal(mosaicFocusTurn(true,true,0,0,175,100),"focus");
assert.equal(mosaicFocusTurn(true,true,3,1000,0,100),"focus");
assert.equal(mosaicFocusTurn(false,true,3,0,0,100),"focus");
assert.equal(mosaicFocusTurn(false,false,3,0,0,100),null);
const lighting=Array.from({length:1000},(_,i)=>({...make(i),title:"Pendant light",id:"pendant-"+i}));
const wide=mosaicSectionLayout([...lighting,...items.slice(0,40)],390);
assert(wide.width>1600);assert(wide.columns>2);
const pan=mosaicSectionCamera({x:-1300,y:0,z:1},v,wide);
assert.equal(pan.x,-1300);
assert(mosaicSectionVisible(wide,pan,v,0).some(t=>t.section==="home:pendant-lights"));
assert.equal(wide.zones.find(t=>t.key==="home:pendant-lights").count,1002);
console.log("Section-priority scheduler, independent exhaustion/cooldowns and expanded horizontal discovery passed.");
