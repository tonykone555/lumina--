import assert from "node:assert/strict";
import {buildFindPlan,findBudget,mergeFindProducts,isMoreRequest} from "../lib/visual/find-discovery.ts";
const plan=(question,previous)=>buildFindPlan({question,previous});
const queries=(q)=>plan(q).rows.map(r=>r.query);
assert.deepEqual(queries("Explore all objects"),[""]);
assert.deepEqual(queries("Explore all YNOT objects"),[""]);
assert.deepEqual(queries("Find red sofas under €400"),["red sofa"]);
assert.equal(plan("Find red sofas under €400").maxPrice,400);
assert.deepEqual(queries("sofas, pendant lights, headphones"),["sofa","pendant lights","headphones"]);
assert.deepEqual(queries("black and white chairs"),["black and white chairs"]);
assert.deepEqual(queries("MacBook Pro"),["MacBook Pro"]);
assert.equal(plan("Make my small room feel bigger").rows.length,6);
assert.equal(plan("Keep my desk organised").rows.length,6);
assert.equal(plan("A floating bedside lamp").rows.length,3);
assert.equal(plan("A mirror from the future").rows.length,3);
assert.equal(plan("Objects inspired by nature").rows.length,7);
assert.equal(plan("Quiet luxury under €100").maxPrice,100);
assert.deepEqual(queries("Montre des canapés rouges à moins de 400 euros"),["sofa red"]);
assert.deepEqual(findBudget("between €100 and €400"),{maxPrice:400,minPrice:100});
const previous={rows:[{title:"Red sofa",query:"red sofa"}],maxPrice:400};
assert.equal(plan("cheaper",previous).maxPrice,320);
assert.deepEqual(plan("Different colours",previous).rows.map(r=>r.query),["sofa"]);
assert.deepEqual(plan("in blue",previous).rows.map(r=>r.query),["sofa blue"]);
assert.ok(isMoreRequest("show me more"));
assert.equal(plan("furniture").engine,"catalogue");
// Regression: pagination accumulates arbitrarily many unique products,
// including overlapping pages, without discarding earlier matches.
let products=[];
for(let offset=0;offset<12001;offset+=500){
 const page=Array.from({length:Math.min(500,12001-offset)},(_,i)=>({id:String(offset+i),price:99}));
 products=mergeFindProducts(products,[...page,...page.slice(0,20)],400);
}
assert.equal(products.length,12001);assert.equal(new Set(products.map(p=>p.id)).size,12001);
assert.equal(mergeFindProducts(products,[{id:"expensive",price:401}],400).length,12001);
console.log("YNOT Find: direct multi-type and multilingual planning without Gemini; 12,001 unique simulated results retained; budget and refinement tests passed");
