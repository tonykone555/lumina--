import assert from "node:assert/strict";
import {mosaicSectionLayout,mosaicSectionVisible,mosaicSectionCamera,mosaicSectionAnchor,mosaicSectionJump,mosaicSectionProfile,mosaicFocusPlan,mosaicFocusTurn} from "../lib/visual/mosaic-section-layout.ts";
import {appendMosaicClusters} from "../lib/visual/mosaic-clusters.ts";
import {classifyProduct} from "../lib/visual/product-classification.ts";
import {MOSAIC_CELL as CELL} from "../lib/visual/mosaic-viewport.ts";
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
assert.equal(b.zones.length,new Set(b.zones.map(z=>z.key)).size);
// Unlike the old sparse rectangular lanes, these sections can wrap. Test
// actual cells (not overlapping zone bounding boxes), and their connectivity.
function verifyPacked(layout){
 const cells=new Map(),bySection=new Map();
 for(const t of layout.tiles){
  const x=Math.floor(t.x/CELL),y=Math.floor(t.y/CELL),n=Math.round((t.size+4)/CELL);
  for(let dy=0;dy<n;dy++)for(let dx=0;dx<n;dx++){
   const k=(x+dx)+":"+(y+dy);assert(!cells.has(k),"overlapping tile cell "+k);cells.set(k,t.section);
   const set=bySection.get(t.section)||new Set();set.add(k);bySection.set(t.section,set);
  }
 }
 const bottomRow=Math.floor(layout.height/CELL);
 // All bands except the final (partially loaded) one must be full.
 for(let y=0;y<Math.floor(bottomRow/2)*2;y++)for(let x=0;x<layout.columns;x++)assert(cells.has(x+":"+y),"empty interior cell "+x+":"+y);
 for(const [section,set] of bySection){
  const remaining=new Set(set),start=remaining.values().next().value,stack=[start];remaining.delete(start);
  while(stack.length){const [x,y]=stack.pop().split(":").map(Number);for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const k=(x+dx)+":"+(y+dy);if(remaining.delete(k))stack.push(k)}}
  assert.equal(remaining.size,0,section+" is disconnected");
 }
}
verifyPacked(a);verifyPacked(b);
const grown=mosaicSectionLayout(appended,390,a);
assert.equal(grown.tiles.length,appended.length);assert.equal(grown.byId.size,appended.length);
verifyPacked(grown);
console.log("Mosaic dense section expansion: 12,001 products, no overlapping tiles, no interior holes, connected object sections.");
const categories=b.zones.map(z=>z.key.split(":")[0]);for(const c of new Set(categories)){assert(categories.slice(categories.indexOf(c),categories.lastIndexOf(c)+1).every(x=>x===c))}
const v={w:390,h:760},target=a.zones.at(-2),camera=mosaicSectionCamera({x:-target.left,y:-target.top,z:1},v,a);
const screen=mosaicSectionVisible(a,camera,v,0);assert(screen.length>0);
const anchor=mosaicSectionAnchor(a,b,camera,v),after=mosaicSectionVisible(b,anchor,v,0);assert(after.some(t=>screen.some(s=>s.p.id===t.p.id)));
assert(mosaicSectionVisible(b,anchor,v,220).length<250);
const repaired=appendMosaicClusters([make(0)],[{...make(0),image:"https://cdn.shopify.com/replacement.jpg",images:["https://cdn.shopify.com/other.jpg"]}],true).placed;
assert.equal(repaired.length,1);assert(repaired[0].images.includes("https://cdn.shopify.com/replacement.jpg"));
console.log("Mosaic sections: category/kind order, bounded visible rows, anchor preservation and repeat-image enrichment passed.");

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

// Regression: many pendant lights with much shorter neighbouring categories,
// like the mobile screenshot. Pan to extreme edges at multiple zoom levels.
const uneven=[...lighting.slice(0,185),...items.slice(0,2660).filter(p=>p.title!=="Pendant light"),...lighting.slice(185,500)];
const packed=mosaicSectionLayout(uneven,390);verifyPacked(packed);
for(const z of [.45,1.1,1.7]){
 for(let x=0;x<=packed.width*z;x+=137){
  const c=mosaicSectionCamera({x:-x,y:-1e8,z},v,packed);
  const visible=mosaicSectionVisible(packed,c,v,0);
  assert(visible.length,"camera entered unloaded area");
  const area=visible.reduce((sum,t)=>{
   const l=c.x+t.x*z,top=c.y+t.y*z;
   return sum+Math.max(0,Math.min(v.w,l+t.size*z)-Math.max(0,l))*Math.max(0,Math.min(v.h,top+t.size*z)-Math.max(0,top))
  },0);
  assert(area/(v.w*v.h)>.50,"large blank area at "+JSON.stringify(c));
 }
}
for(const zone of packed.zones){
 const jump=mosaicSectionJump(packed,zone.key,{x:0,y:0,z:1.1},v);
 assert(mosaicSectionVisible(packed,jump,v,0).some(t=>t.section===zone.key),"section jump missed "+zone.key);
}
const broken=new Set(uneven.filter((_,i)=>i%11===0).map(p=>p.id));
const repairedLayout=mosaicSectionLayout(uneven.filter(p=>!broken.has(p.id)),390,packed);
verifyPacked(repairedLayout);
assert(repairedLayout.tiles.every(t=>!broken.has(t.p.id)));
console.log("Uneven mobile sections, zoom/pan boundaries, actual section jumps and failed-image compaction passed.");
