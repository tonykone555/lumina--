import assert from "node:assert/strict";
import {classifyProduct,canonicalProduct,catalogueSections,groupCatalogueProducts} from "../lib/visual/product-classification.ts";
import {catalogueSearchMatches,catalogueCategoryMatches} from "../lib/visual/catalogue-discovery.ts";
import {appendMosaicClusters} from "../lib/visual/mosaic-clusters.ts";
const examples=[
 ["Phone Ring Stand","tech","accessories"],["Selfie Ring Light","tech","accessories"],
 ["Chair Armrest Pads","home","accessories"],["Coffee Table","home","tables"],
 ["Jewelry Box","jewelry","accessories"],["Gold Chain Belt","fashion","accessories"],
 ["Eternal Chain Lifting Straps","fitness","gym-gear"],["Car Phone Mount","auto","accessories"],
 ["Dog Bed","pets","dogs"],["Outdoor Sofa","outdoor","outdoor-furniture"],
 ["Pendant Light","home","lighting"],["Pendant Necklace","jewelry","necklaces"],
 ["Apple MacBook Pro","tech","computing"],["Dress Shirt","fashion","tops"],
 ["Shirt Dress","fashion","dresses"],["Hair Serum","beauty","hair"],
 ["Table Tennis Racket","sports","tennis"],["Electric Bike","electric","e-bikes"],
 ["Kids Clothing","kids","clothing"],["Carry-on Suitcase","travel","luggage"],
 ["2113 - Foundation Track Pants","fashion","trousers"],["Under Desk/Sofa Dual USB Charger DIY Furniture USB Charging Port","tech","accessories"],
 ["Black Outdoor Hanging Swing Chair","outdoor","outdoor-furniture"],["HOUE Nami Garden Lounge Chair","outdoor","outdoor-furniture"],
 ["Outdoor Pendant Light Saigon","outdoor","lighting"],["8 Seat Garden Corner Sofa Dining Set","outdoor","outdoor-furniture"],
 ["Square Chain Jewelry Set — Necklace, Bracelet & Ring","jewelry","sets"],["Mini Uptown Tote Black","fashion","bags"],
 ["Archangel Michael Cap","fashion","accessories"],["OVERSIZED TECH L/S TEE","fashion","tops"],
 ["Magnetic Automatic Bottle Opener with Cap Catcher","kitchen","cookware"],["WallShelfie 2.0 - Floating Shelf","home","storage"],
 ["Pack de 3 Bandes de Résistance","fitness","training"],["Warm White LED Strip Light","home","lighting"],
 ["Spacious Moving Storage Bin - Zippered Organizer for Quilts, Bedding & Sweaters","home","storage"],
 ["Modern Outdoor Hanging Chair Rattan Porch Swing Chair with Khaki Cushion Pillow","outdoor","outdoor-furniture"],["Desk with USB Charger","home","tables"]
];
for(const [title,category,section] of examples){
 const p={title,category:"home"};const profile=classifyProduct(p);
 assert.equal(profile.category,category,title);assert.equal(profile.section,section,title);
 assert(catalogueSections(category).some(s=>s.key===section));assert.equal(classifyProduct(canonicalProduct(p)).kind,profile.kind);
}
assert.equal(classifyProduct({title:"Model A",tags:["pendant light"]}).section,"lighting");
assert.equal(classifyProduct({title:"Model B",description:"A handmade pendant light."}).section,"lighting");
assert.equal(classifyProduct({title:"Model C",variants:[{label:"Laptop stand",available:true}]}).category,"tech");
assert.equal(classifyProduct({title:"Model 1"}).category,"all");
assert(!catalogueCategoryMatches({title:"Phone Ring Stand",category:"jewelry"},"jewelry"));
assert(!catalogueSearchMatches("rings",[],{title:"Ring light",description:"Ring lighting"}));
assert(!catalogueSearchMatches("blue sofa",[],{title:"Blue sofa cover"}));
assert(catalogueSearchMatches("blue sofa",[],{title:"Sofa",variants:[{label:"Blue",available:true}]}));
assert(catalogueSearchMatches("furniture",[],{title:"Cream sofa"}));
assert(catalogueSearchMatches("chairs",[],{title:"Outdoor chair"}));
assert(catalogueSearchMatches("computing",[],{title:"MacBook Pro"}));
const products=Array.from({length:12001},(_,i)=>({id:String(i),title:examples[i%examples.length][0],category:"all"}));
const grouped=groupCatalogueProducts(products),placed=appendMosaicClusters([],products.slice(0,6000),true,true).placed;
const appended=appendMosaicClusters(placed,products,true).placed;
assert.equal(grouped.flatMap(g=>g.entries).length,products.length);
assert.equal(new Set(appended.map(p=>p.id)).size,products.length);
assert.deepEqual(appended.slice(0,placed.length),placed);
for(const g of grouped)assert(g.entries.every(({product})=>g.key===classifyProduct(product).category+":"+classifyProduct(product).kind));
console.log("YNOT taxonomy smoke: 37 ambiguous object types, description/tag/variant evidence, broad searches, 12,001 products without dropping results or moving loaded tiles verified.");
