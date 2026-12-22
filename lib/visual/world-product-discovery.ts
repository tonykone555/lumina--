// Worlds uses the same full indexed catalogue and metadata evidence as Mosaic.
// Keep the taxonomy and selected facet separate so aliases cannot drop a facet.
import {catalogueSearchMatches} from "./catalogue-discovery.ts";

type Subcategory = {id:string;title:string;queries:string[]};
type Product = Parameters<typeof catalogueSearchMatches>[2];
const dedupe=(terms:string[])=>[...new Set(terms.map(q=>q.trim().toLowerCase()).filter(Boolean))];
const commonAliases:Record<string,string[]> = {
 sofas:["couch","settee","chesterfield sofa","loveseat"],
 sectionals:["sectional couch","corner sofa","modular sofa"],
 armchairs:["arm chair","accent chair","easy chair"],
 pendants:["pendant lamp","hanging lamp","hanging light","ceiling pendant","suspension luminaire"],
 "floor-lamps":["floor light","standing lamp","standard lamp"],
 "wall-lights":["wall lamp","wall sconce","sconce"],
 "tv-units":["tv stand","media console","media cabinet"],
 nightstands:["bedside table","night stand"],
 shelving:["shelf","shelving unit","bookshelf"],
 efoils:["efoil","electric hydrofoil","electric foil board"],
 ebikes:["e-bike","ebike","electric bicycle","electric cycle"],
 eskateboards:["electric skate board","e-skateboard"],
 "electric-surf":["electric surfboard","electric surf board","motorized surfboard","motorised surfboard"],
 headphones:["headset","over ear headphone","on ear headphone","noise cancelling headphones"],
 laptops:["notebook computer","macbook","portable computer","ultrabook"],
 phones:["smartphone","mobile phone","cell phone","iphone"],
 strollers:["pram","pushchair","baby carriage"],
 "dog-leads":["dog leash"],
 scratchers:["cat scratching post","cat scratcher"],
 coffee:["coffee maker","coffee machine","espresso machine"],
 pans:["frying pan","skillet","saucepan"],
 pots:["cooking pot","stockpot","saucepan"],
 "carry-ons":["cabin luggage","cabin suitcase","carry on suitcase"],
 suitcases:["suitcase","luggage case","travel suitcase"],
 duffels:["duffle bag","duffel bag"],
 sneakers:["trainers","athletic shoes"],
 "mens-sneakers":["trainers","athletic shoes"]
};
const genderWord=/\b(?:women(?:['’]?s)?|ladies|female|men(?:['’]?s)?|male)\b/gi;
const opposite=(gender:string)=>gender==="women"?/\b(?:men(?:['’]?s)?|male|boys?)\b/i:/\b(?:women(?:['’]?s)?|ladies|female|girls?)\b/i;
const explicitGender=(gender:string)=>gender==="women"?/\b(?:women(?:['’]?s)?|ladies|female)\b/i:/\b(?:men(?:['’]?s)?|male)\b/i;
const beautyAliases:Record<string,string[]>={serums:["serum","face serum","facial serum"],moisturizers:["moisturizer","moisturiser","face cream","facial cream"],cleansers:["facial cleanser","face wash","skin cleanser"],spf:["sunscreen","sun cream","sunblock","spf"],sunscreen:["sunscreen","sun cream","sunblock","spf"]};
const genericFacet=/^(?:popular|new|premium|everyday|pro|beginner|luxury)$/i;
export function worldProductPlan(world:string,category:string,sub:Subcategory,facet:string,tags:readonly string[]){
 const gender=world==="fashion"&&["women","men"].includes(category)?category:"";
 const base=dedupe(sub.queries.length?sub.queries:[sub.title]);
 const extra=world==="beauty"&&category==="skincare"?beautyAliases[sub.id]||[]:commonAliases[sub.id]||[];
 const neutral=gender?base.flatMap(q=>[q.replace(genderWord,"").trim()]):world==="fashion"&&category==="accessories"?base.map(q=>q.replace(/^fashion\s+/i,"")):[];
 // A few merchant types omit the catalogue qualifier in their title.
 const indexTerms=dedupe([...base,...neutral,...extra]);
 const liveBase=dedupe([...base,...extra.map(q=>gender&&!explicitGender(gender).test(q)?gender+" "+q:q),...(gender?neutral.map(q=>gender+" "+q):neutral)]);
 const chosen=facet.trim().toLowerCase()==="all"?"":facet.trim().slice(0,100);
 const research=chosen?liveBase.map(q=>q+" "+chosen):[...liveBase,...tags.filter(t=>!genericFacet.test(t)&&t.toLowerCase()!==sub.title.toLowerCase()).flatMap(t=>base.slice(0,1).map(q=>q+" "+t))];
 return {indexTerms,liveTerms:dedupe(research),gender,facet:chosen,world,category,subcategory:sub.id};
}
export function worldProductMatches(plan:ReturnType<typeof worldProductPlan>,product:Product,aliases:readonly string[]=[]){
 if(plan.gender){
  const hint=[product.title,...(Array.isArray(product.tags)?product.tags:[])].join(" ");
  if(opposite(plan.gender).test(hint)&&!explicitGender(plan.gender).test(hint)&&!/\bunisex\b/i.test(hint))return false;
 }
 if(plan.world==="beauty"&&plan.category==="skincare"&&/\b(?:hair|scalp|beard)\s+(?:serum|oil|cleanser|cream)\b/i.test(String(product.title||"")))return false;
 const [first,...rest]=plan.indexTerms;
 if(!first||!catalogueSearchMatches(first,[...rest,...aliases],product))return false;
 return !plan.facet||catalogueSearchMatches(plan.facet,[],product);
}
export const WORLD_RENDER_BATCH=144;
export function nextWorldRenderLimit(current:number,available:number){return Math.max(current,Math.min(available,current+WORLD_RENDER_BATCH))}
