import assert from "node:assert/strict";
import {mosaicSectionLayout,mosaicSectionVisible,mosaicSectionCamera,mosaicSectionStart,mosaicSectionAnchor,mosaicSectionJump,mosaicSectionProfile,mosaicFocusPlan,mosaicFocusTurn} from "../lib/visual/mosaic-section-layout.ts";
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
function verifyPacked(layout,connected=true){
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
 if(connected)for(const [section,set] of bySection){
  const remaining=new Set(set),start=remaining.values().next().value,stack=[start];remaining.delete(start);
  while(stack.length){const [x,y]=stack.pop().split(":").map(Number);for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const k=(x+dx)+":"+(y+dy);if(remaining.delete(k))stack.push(k)}}
  assert.equal(remaining.size,0,section+" is disconnected");
 }
}
verifyPacked(a);verifyPacked(b);
const grown=mosaicSectionLayout(appended,390,a);
assert.equal(grown.tiles.length,appended.length);assert.equal(grown.byId.size,appended.length);
verifyPacked(grown,false);
const pose=t=>[t.x,t.y,t.size,t.section];
assert.equal(grown.columns,a.columns);
for(const t of a.tiles)assert.deepEqual(pose(grown.byId.get(t.p.id)),pose(t),"existing tile changed position or size");
// More than one incoming page, including category mixes, duplicate images,
// and a viewport width change. Every already mounted position stays fixed.
let stream=mosaicSectionLayout(first.slice(0,81),390);
for(let n=81;n<2000;n+=37){
 const next=mosaicSectionLayout(first.slice(0,Math.min(n+37,2000)),n%2?390:1440,stream);
 for(const t of stream.tiles)assert.deepEqual(pose(next.byId.get(t.p.id)),pose(t));
 stream=next;
}
verifyPacked(stream,false);
const returned=mosaicSectionLayout(first,390,undefined,{ids:stream.tiles.map(t=>t.p.id),columns:stream.columns});
for(const t of stream.tiles)assert.deepEqual(pose(returned.byId.get(t.p.id)),pose(t));
const old=stream.tiles[0].p,updated={...old,images:["https://cdn.shopify.com/extra.jpg"]};
const enrichedStable=mosaicSectionLayout(first.map(p=>p.id===old.id?updated:p),390,stream);
assert.equal(enrichedStable.byId.get(old.id).p,old,"healthy tile must not reload on duplicate photo enrichment");
const repairedInPlace=mosaicSectionLayout(first.map(p=>p.id===old.id?updated:p),390,stream,undefined,new Set([old.id]));
assert.equal(repairedInPlace.byId.get(old.id).p,updated);
assert.deepEqual(pose(repairedInPlace.byId.get(old.id)),pose(stream.byId.get(old.id)));
console.log("Repeated discovery, resize, product return and photo repair preserve every existing tile position and size.");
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
for(const v of [{w:390,h:760},{w:430,h:932},{w:1440,h:900}]){
 const start=mosaicSectionStart(packed,v);
 const up=mosaicSectionCamera({...start,y:start.y+180},v,packed);
 const down=mosaicSectionCamera({...start,y:start.y-180},v,packed);
 assert(up.y>start.y,"upwards movement blocked at entrance");
 assert(down.y<start.y,"downwards movement blocked at entrance");
 const more=mosaicSectionLayout([...uneven,...items.slice(3000,3500)],v.w,packed);
 assert.deepEqual(mosaicSectionCamera(start,v,more),start,"background discovery changed entrance camera");
 const before=mosaicSectionVisible(packed,start,v,0).map(t=>t.p.id);
 assert.deepEqual(mosaicSectionVisible(more,start,v,0).map(t=>t.p.id),before);
}
console.log("Uneven mobile sections, zoom/pan boundaries, section jumps and upward/downward entrance navigation passed.");

const {mosaicColourIds,mosaicColourSelection,mosaicToggleColour,mosaicColourMatches,mosaicColourLabel,mosaicColourNext}=await import("../lib/visual/mosaic-themes.ts");
assert.deepEqual(mosaicColourIds("red,blue,red,unknown"),["blue","red"]);
assert.equal(mosaicToggleColour("red","blue"),"blue,red");
assert.equal(mosaicToggleColour("blue,red","red"),"blue");
assert.equal(mosaicToggleColour("blue","blue"),"all");
assert.equal(mosaicToggleColour("blue,red","all"),"all");
assert.equal(mosaicColourSelection("red,blue"),mosaicColourSelection("blue,red"));
assert.equal(mosaicColourLabel("red,blue"),"Blue + Red");
assert(mosaicColourMatches("Blue lamp",undefined,"red,blue"));
assert(mosaicColourMatches("Red sofa",undefined,"red,blue"));
assert(!mosaicColourMatches("Green lamp",undefined,"red,blue"));
assert(!mosaicColourMatches("Red lamp","green","red,blue"),"explicit variant colour takes precedence over title");
assert(mosaicColourMatches("Lamp","blue","red,blue"));
const colours=mosaicColourIds("cream,blue,red"),streams=new Map();
assert.equal(mosaicColourNext(colours,streams,0,100),"cream");
assert.equal(mosaicColourNext(colours,streams,1,100),"blue");
streams.set("blue",{more:false});streams.set("red",{more:true,readyAt:200});
assert.equal(mosaicColourNext(colours,streams,1,100),"cream");
streams.set("cream",{more:false});
assert.equal(mosaicColourNext(colours,streams,0,100),"red");
streams.set("red",{more:false});
assert.equal(mosaicColourNext(colours,streams,0,100),undefined);
console.log("Vision multi-colour selection: union matching, independent stream rotation, cooldown and exhaustion passed.");
const {mosaicQuickSearchMatches}=await import("../lib/visual/mosaic-themes.ts");
assert(mosaicQuickSearchMatches("pendant lights","Modern pendant light"));
assert(mosaicQuickSearchMatches("blue sofas","Blue modular sofa"));
assert(mosaicQuickSearchMatches("écran 27","Écran IPS 27"));
assert(!mosaicQuickSearchMatches("red lamp","Blue table lamp"));
assert(!mosaicQuickSearchMatches("sofa under 300","Modern sofa"));
assert(!mosaicQuickSearchMatches("phone","Phone case for tablet".replace("Phone ","")));
console.log("Instant local catalogue previews: exact title words, accents, plural search and price constraints passed.");
const {mosaicBackgroundTurn}=await import("../lib/visual/mosaic-themes.ts");
assert.equal(mosaicBackgroundTurn(true,true,0,0,100),"active");
assert.equal(mosaicBackgroundTurn(true,true,2,0,100),"active");
assert.equal(mosaicBackgroundTurn(true,true,3,0,100),"background");
assert.equal(mosaicBackgroundTurn(true,true,3,200,100),"active");
assert.equal(mosaicBackgroundTurn(false,true,0,200,100),"background");
assert.equal(mosaicBackgroundTurn(false,false,0,0,100),null);
const furniture=items.filter(p=>classifyProduct(p).category==="home");
const homeWall=mosaicSectionLayout(furniture.slice(0,200),390);
const updatedHome=mosaicSectionLayout(furniture,390,homeWall);
assert(updatedHome.tiles.every(t=>classifyProduct(t.p).category==="home"));
for(const t of homeWall.tiles)assert.deepEqual(pose(updatedHome.byId.get(t.p.id)),pose(t));
console.log("Mosaic focused department: stable home wall, background round-robin, cooldown and exhaustion passed.");

const {mosaicSpatialChunk,mosaicSpatialSlots,mosaicSpatialMissing}=await import("../lib/visual/mosaic-section-layout.ts");
const {mosaicChunkIndex}=await import("../lib/visual/mosaic-viewport.ts");
for(let i=0;i<1000;i++){const {x,y}=mosaicSpatialChunk(i);assert.equal(mosaicChunkIndex(x,y),i);const cells=new Set();for(const t of mosaicSpatialSlots(x,y))for(let dy=0;dy<t.size;dy++)for(let dx=0;dx<t.size;dx++){const k=(t.x+dx)+":"+(t.y+dy);assert(!cells.has(k));cells.add(k)}assert.equal(cells.size,16)}
const spatial=(ps,prev)=>mosaicSectionLayout(ps,390,prev,undefined,undefined,undefined,true);
const firstRing=spatial(items.slice(0,117)),largeRing=spatial(items.slice(0,325),firstRing),full=spatial(items.slice(0,637),largeRing);
for(const t of firstRing.tiles)assert.deepEqual(pose(full.byId.get(t.p.id)),pose(t));
assert(largeRing.minX<firstRing.minX&&largeRing.maxX>firstRing.maxX&&largeRing.minY<firstRing.minY&&largeRing.maxY>firstRing.maxY);
const spatialView={w:390,h:760};
const origin=mosaicSectionStart(largeRing,spatialView,1.1,true);
for(const [dx,dy] of [[150,0],[-150,0],[0,150],[0,-150],[150,150],[-150,-150]]){
 const next=mosaicSectionCamera({...origin,x:origin.x+dx,y:origin.y+dy},spatialView,largeRing,true);
 if(dx)assert.equal(Math.sign(next.x-origin.x),Math.sign(dx));if(dy)assert.equal(Math.sign(next.y-origin.y),Math.sign(dy));
}
const small=spatial(items.slice(0,5)),smallStart=mosaicSectionStart(small,spatialView,1.1,true);
for(const [dx,dy] of [[100,0],[-100,0],[0,100],[0,-100]]){
 const next=mosaicSectionCamera({...smallStart,x:smallStart.x+dx,y:smallStart.y+dy},spatialView,small,true);
 if(dx)assert.equal(Math.sign(next.x-smallStart.x),Math.sign(dx));if(dy)assert.equal(Math.sign(next.y-smallStart.y),Math.sign(dy));
}
assert(mosaicSpatialMissing(small,smallStart,spatialView).length>0);
const exhausted=mosaicSectionCamera({x:-1e8,y:-1e8,z:1.1},spatialView,spatial(items.slice(0,160)),false);
assert(mosaicSectionVisible(spatial(items.slice(0,160)),exhausted,spatialView,0).length);
console.log("Mosaic outward spiral: exact chunk coverage, stable tile positions, four-direction mobile dragging during partial loading, and terminal bounds passed.");
