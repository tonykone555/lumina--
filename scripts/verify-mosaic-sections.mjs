import assert from "node:assert/strict";
import {mosaicSectionLayout,mosaicSectionVisible,mosaicSectionCamera,mosaicSectionAnchor} from "../lib/visual/mosaic-section-layout.ts";
import {appendMosaicClusters} from "../lib/visual/mosaic-clusters.ts";
import {classifyProduct} from "../lib/visual/product-classification.ts";
const examples=["Lounge chair","Coffee table","Pendant light","Linen dress","Blue sofa","Running shoes","Smartphone","Dog bed","Pendant necklace","Wall mirror","Stool","Table lamp","Shampoo","Laptop"];
const make=(i)=>({id:String(i),title:examples[i%examples.length],category:"all",image:"https://cdn.shopify.com/p"+i+".jpg"});
const items=Array.from({length:12001},(_,i)=>make(i));
const first=appendMosaicClusters([],items.slice(0,2000),true,true).placed;
const appended=appendMosaicClusters(first,items,true).placed;
assert.equal(appended.length,12001);assert.deepEqual(appended.slice(0,first.length),first);
const a=mosaicSectionLayout(first,390),b=mosaicSectionLayout(appended,390);
assert.equal(b.tiles.length,12001);assert.equal(b.byId.size,12001);
for(const zone of b.zones){
 const contents=b.tiles.filter(t=>t.section===zone.key);assert.equal(contents.length,zone.count);
 assert(contents.every(t=>{const p=classifyProduct(t.p);return zone.key===p.category+":"+p.kind&&t.y>=zone.top&&t.y+t.size<=zone.bottom}));
}
for(let i=1;i<b.zones.length;i++)assert(b.zones[i].top>b.zones[i-1].bottom);
assert.equal(b.zones.length,new Set(b.zones.map(z=>z.key)).size);
const categories=b.zones.map(z=>z.key.split(":")[0]);for(const c of new Set(categories)){assert(categories.slice(categories.indexOf(c),categories.lastIndexOf(c)+1).every(x=>x===c))}
const v={w:390,h:760},target=a.zones.at(-2),camera=mosaicSectionCamera({x:-10,y:-target.top,z:1},v,a);
const screen=mosaicSectionVisible(a,camera,v,0);assert(screen.length>0);
const anchor=mosaicSectionAnchor(a,b,camera,v),after=mosaicSectionVisible(b,anchor,v,0);assert(after.some(t=>screen.some(s=>s.p.id===t.p.id)));
assert(mosaicSectionVisible(b,anchor,v,220).length<250);
const repaired=appendMosaicClusters([make(0)],[{...make(0),image:"https://cdn.shopify.com/replacement.jpg",images:["https://cdn.shopify.com/other.jpg"]}],true).placed;
assert.equal(repaired.length,1);assert(repaired[0].images.includes("https://cdn.shopify.com/replacement.jpg"));
console.log("Mosaic sections: 12,001 products, complete category/kind zones, bounded visible rows, anchor preservation and repeat-image enrichment passed.");
