import assert from "node:assert/strict";
import {worldProductPlan,worldProductMatches,nextWorldRenderLimit,WORLD_RENDER_BATCH} from "../lib/visual/world-product-discovery.ts";

const dresses={id:"dresses",title:"Dresses",queries:["womens dresses","women's gowns"]};
const plan=worldProductPlan("fashion","women",dresses,"All",["Mini","Midi","Maxi","New"]);
assert(plan.liveTerms.includes("womens dresses midi"));
assert(plan.indexTerms.includes("gowns"));
assert(worldProductMatches(plan,{title:"Linen midi dress"}));
assert(worldProductMatches(plan,{title:"Model B",description:"A long evening gown"}));
assert(!worldProductMatches(plan,{title:"Mens dress shirt"}));
const colour=worldProductPlan("fashion","women",dresses,"Blue",["Mini","Midi","Blue"]);
assert(colour.liveTerms.every(q=>q.includes("blue")));
assert(worldProductMatches(colour,{title:"Midi dress",variants:[{label:"Blue",available:true}]}));
assert(worldProductMatches(colour,{title:"Midi dress",variants:[{selectedOptions:[{name:"Colour",value:"Blue"}]}]}));
assert(!worldProductMatches(colour,{title:"Midi dress",variants:[{label:"Blue",available:false}]}));
assert(!worldProductMatches(colour,{title:"Red midi dress"}));
const serum=worldProductPlan("beauty","skincare",{id:"serums",title:"Serums",queries:["face serum"]},"All",["Vitamin C","Hydrating"]);
assert(worldProductMatches(serum,{title:"Vitamin C Serum"}));
assert(!worldProductMatches(serum,{title:"Hair serum"}));
const pendant=worldProductPlan("home-interiors","lighting",{id:"pendants",title:"Pendant lights",queries:["pendant light"]},"All",["Modern"]);
assert(worldProductMatches(pendant,{title:"Model C",description:"Handmade hanging lamp"}));
assert(worldProductMatches(pendant,{title:"Model D",tags:["pendant light"]}));
const charger=worldProductPlan("electric","mods",{id:"chargers",title:"Chargers",queries:["electric vehicle charger"]},"All",["Portable"]);
assert(!worldProductMatches(charger,{title:"Phone charger"}));
let shown=WORLD_RENDER_BATCH;
while(shown<12001){const next=nextWorldRenderLimit(shown,12001);assert(next>shown);shown=next}
assert.equal(shown,12001);
console.log("YNOT Worlds discovery smoke: taxonomy alternatives, descriptions, tags, available variant options, facets and 12,001 items without a render cap verified.");
