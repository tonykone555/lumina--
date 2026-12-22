// YNOT Find's text planner: no model, external service, or credential required.
// A search direction is a real catalogue query, not an invented product.
import {broadCatalogueQuery,classifyProduct,categoryLabels} from "./product-classification.ts";
export type FindDirection={title:string;query:string;category?:string};
export type FindPlan={message:string;rows:FindDirection[];maxPrice:number|null;minPrice:number|null;sort?:"price";engine:"catalogue"|"ai"};
export type FindContext={question?:string;rows?:FindDirection[];maxPrice?:number|null;minPrice?:number|null;prices?:number[]};
export type FindInput={question:string;budget?:number|null;mode?:"Imagine"|"Solve"|"Inspire";previous?:FindContext};
const normalize=(s:string)=>s.normalize("NFKD").replace(/\p{M}/gu,"").toLowerCase().trim();
const space=(s:string)=>s.replace(/\s+/g," ").trim();
const amount="(?:€\\s*|eur\\s*)?(\\d[\\d ,.]*)\\s*(?:euros?|eur|€)?";
const maximum=new RegExp("(?:under|below|less than|up to|no more than|max(?:imum)?|budget(?: of)?|moins de|jusqu.?a|maximum de|menos de|hasta|por debajo de)\\s*"+amount,"i");
const minimum=new RegExp("(?:over|above|at least|more than|min(?:imum)?|plus de|au moins|mas de|al menos)\\s*"+amount,"i");
const afterMax=new RegExp(amount+"\\s*(?:max(?:imum)?|or less|ou moins|o menos)\\b","i");
const between=new RegExp("(?:between|entre)\\s*"+amount+"\\s*(?:and|et|y|to|a)\\s*"+amount,"i");
function value(s:string|undefined){
 if(!s)return null;
 const n=Number(s.trim().replace(/\s/g,"").replace(/,(?=\d{3}(?:\D|$))/g,"").replace(",","."));
 return Number.isFinite(n)&&n>=0?n:null;
}
export function findBudget(question:string,budget?:number|null){
 const q=normalize(question),range=q.match(between);
 const limit=value(range?.[2])??value(q.match(maximum)?.[1])??value(q.match(afterMax)?.[1]);
 const minPrice=value(range?.[1])??value(q.match(minimum)?.[1]);
 const selected=typeof budget==="number"&&Number.isFinite(budget)&&budget>0?budget:null;
 return {maxPrice:selected==null?limit:limit==null?selected:Math.min(selected,limit),minPrice};
}
function stripBudget(q:string){return space(q.replace(between," ").replace(maximum," ").replace(afterMax," ").replace(minimum," "))}
const translations:[RegExp,string][]=[
 [/\b(?:canapes?|sofas?)\b/gi,"sofa"],[/\b(?:fauteuils?|sillones?)\b/gi,"armchair"],[/\b(?:chaises?|sillas?)\b/gi,"chair"],
 [/\b(?:lampes? suspendues?|luminaires? suspendus?|suspensions? lumineuses?|lamparas? colgantes?)\b/gi,"pendant light"],
 [/\b(?:lustres?|candelabros?)\b/gi,"chandelier"],[/\b(?:lampes?|lamparas?)\b/gi,"lamp"],[/\b(?:tables? basses?|mesas? de centro)\b/gi,"coffee table"],
 [/\b(?:miroirs?|espejos?)\b/gi,"mirror"],[/\b(?:meubles?|muebles?)\b/gi,"furniture"],[/\b(?:ordinateurs? portables?|portatiles?)\b/gi,"laptop"],
 [/\b(?:telephones?|telefonos?|moviles?)\b/gi,"phone"],[/\b(?:casques? audio|auriculares?)\b/gi,"headphones"],
 [/\b(?:colliers?|collares?)\b/gi,"necklace"],[/\b(?:bagues?|anillos?)\b/gi,"ring"],[/\b(?:bijoux|joyas)\b/gi,"jewelry"],
 [/\b(?:vetements?|ropa)\b/gi,"clothing"],[/\b(?:chaussures?|zapatos?)\b/gi,"shoes"],[/\b(?:sacs? a main|bolsos?)\b/gi,"handbag"],
 [/\b(?:rouges?|rojos?|rojas?)\b/gi,"red"],[/\b(?:bleus?|bleues?|azules?)\b/gi,"blue"],[/\b(?:verts?|vertes?|verdes?)\b/gi,"green"],
 [/\b(?:blancs?|blanches?|blancos?|blancas?)\b/gi,"white"],[/\b(?:noirs?|noires?|negros?|negras?)\b/gi,"black"],[/\b(?:jaunes?|amarillos?|amarillas?)\b/gi,"yellow"],
 [/\b(?:violets?|violettes?|morados?|moradas?)\b/gi,"purple"],[/\b(?:cuir|cuero)\b/gi,"leather"],[/\b(?:bois|madera)\b/gi,"wood"],[/\b(?:velours|terciopelo)\b/gi,"velvet"]
];
function clean(q:string){
 let s=stripBudget(q.normalize("NFKD").replace(/\p{M}/gu,"")).replace(/^[\s!?.,;]+|[\s!?.,;]+$/g,"");
 s=s.replace(/^(?:(?:please|can you|could you|would you|could i|i would like|i want|i need|i am looking for|i'm looking for|looking for|find me|find|show me|show|give me|search for|search|look for|look through|discover|explore|browse|try to find|je voudrais|je cherche|trouve moi|trouve|cherche|montre moi|montre|quiero|busco|buscame|busca|muestrame|all types of|different types of|different kinds of|a variety of|various|different|a|an|some|the|un|une|des|du|de la|unos|unas)\s+)+/i,"");
 s=s.replace(/\b(?:on|in|from|through)\s+(?:the\s+)?ynot(?:\s+(?:catalogue|catalog|world))?\b/gi," ").replace(/\b(?:please|s'il te plait|s il te plait|stp|por favor)\s*$/i," ").trim();
 for(const [re,to] of translations)s=s.replace(re,to);
 return space(s.replace(/\s+(?:a|at|for|pour|de|por)\s*$/i,""));
}
const color=/\b(?:black|white|off white|red|orange|yellow|green|blue|pink|purple|violet|brown|beige|cream|gray|grey|gold|silver|navy|burgundy|terracotta|ivory)\b/gi;
const all=/^(?:all|everything|anything|ynot|all of ynot|every product|every object|all (?:ynot )?(?:objects|items|products|categories|types|departments)|(?:the )?(?:whole|entire|full|complete) (?:catalogue|catalog|ynot catalogue|collection)|(?:ynot )?(?:catalogue|catalog)|(?:all )?different (?:types|kinds) of (?:objects|items|products)|(?:all )?(?:ynot|ynot world) products|browse all|show me all|inspire me|surprise me|something (?:new|interesting|unexpected|different)|(?:all|tout|tous|toutes|todo|todos|todas) (?:les |los |las )?(?:objets|produits|productos|objetos))$/i;
const genericPhotos=/^(?:find similar objects in this photo|find similar products in this photo|find this object|what is this|what is in this (?:photo|image)|identify this (?:photo|object|image))\.?$/i;
export const isPhotoOnlyQuestion=(q:string)=>genericPhotos.test(q.trim());
export const isMoreRequest=(q:string)=>/^(?:show me more|more|more results|more products|keep searching|continue(?: searching)?|find more|encore|plus de resultats|plus de produits|mas resultados|mas productos)$/i.test(normalize(q).replace(/[.!?]+$/,""));
const cheap=/^(?:less expensive|cheaper|more affordable|lower price|less pricey|moins cher|moins chere|mas barato|mas baratos)$/i;
const differentColors=/^(?:different colou?rs?|other colou?rs?|more colou?rs?|all colou?rs?|autres couleurs|differentes couleurs|otros colores)$/i;
const unusual=/^(?:more unusual|more unique|more interesting|more creative|something more unusual|plus original|mas original)$/i;
const refinement=/^(?:in|with|without|only|just|en|avec|sans|solo|con|sin)\b/i;
const hasType=(q:string)=>!!broadCatalogueQuery(q)||classifyProduct({title:q}).category!=="all"||/\b(?:macbook|iphone|ipad|playstation|xbox|nintendo|samsung galaxy|dyson|lego)\b/i.test(q);
const row=(q:string,title?:string):FindDirection=>({title:(title||q||"All YNOT objects"),query:q});
const broadRow=(q:string):FindDirection=>{const b=broadCatalogueQuery(q);return row(q,b?.category?categoryLabels[b.category]||q:q)};
function uniqueRows(rows:FindDirection[]){
 const seen=new Set<string>();return rows.map(r=>({...r,query:space(r.query).slice(0,100),title:space(r.title).slice(0,90)||"All YNOT objects"})).filter(r=>{const key=normalize(r.query)+"|"+(r.category||"all");if(seen.has(key))return false;seen.add(key);return true});
}
function splitQueries(q:string){
 // Preserve a multiword product or combined colour, e.g. "black and white
 // chairs". Split lists only when the conjunction joins actual product types.
 if(broadCatalogueQuery(q))return [q];
 const parts=q.split(/[,;\n]+/).filter(Boolean).flatMap(part=>{
  const list=part.trim().split(/\s+(?:and|or|et|ou|y|o|&)\s+/i);
  if(list.length>1&&list.every(hasType))return list;
  return [part];
 });
 return parts.length>1&&parts.every(hasType)?parts:[q];
}
const concepts:{match:RegExp;rows:FindDirection[]}[]=[
 {match:/\b(?:small room|small apartment|small space|room feel bigger|space saving|compact room)\b/i,rows:[row("wall mirror"),row("storage ottoman"),row("folding table"),row("wall shelves"),row("modular sofa"),row("compact desk")]},
 {match:/\b(?:desk.*organi[sz]\w*|organi[sz]\w*.*desk|tidy desk|workspace.*organi[sz]|cluttered desk|desk setup)\b/i,rows:[row("desk organizer"),row("cable organizer"),row("monitor stand"),row("desk lamp"),row("storage drawers"),row("laptop stand")]},
 {match:/\b(?:balcony|patio|terrace)\b/i,rows:[row("outdoor furniture"),row("garden lighting"),row("planters"),row("outdoor cushions"),row("folding table")]},
 {match:/\b(?:inspired by nature|nature inspired|organic objects|biophilic)\b/i,rows:[row("wooden furniture"),row("rattan furniture"),row("ceramic vase"),row("natural stone lamp"),row("botanical wall art"),row("linen textiles"),row("leaf jewelry")]},
 {match:/\b(?:future|futuristic|2050|unusual objects|unexpected objects|unique objects|strange objects)\b/i,rows:[row("sculptural lamp"),row("modern chair"),row("abstract mirror"),row("smart home"),row("electronic gadgets"),row("mechanical watch"),row("geometric jewelry"),row("sculpture")]},
 {match:/\b(?:quiet luxury|luxury on a budget|affordable luxury|minimalist lifestyle)\b/i,rows:[row("minimalist jewelry"),row("leather handbag"),row("ceramic vase"),row("linen clothing"),row("wooden decor"),row("wristwatch"),row("fragrance"),row("desk lamp")]},
 {match:/\b(?:gifts?|gift ideas|present ideas)\b/i,rows:[row("jewelry"),row("fragrance"),row("decor"),row("tech accessories"),row("bags"),row("coffee"),row("toys"),row("travel accessories")]},
 {match:/\b(?:make|decorate|furnish|redesign|upgrade)\b.*\b(?:bedroom|living room|home|apartment)\b/i,rows:[row("furniture"),row("lighting"),row("mirrors"),row("textiles"),row("storage"),row("decor")]}
];
function concreteDirections(q:string):FindDirection[]{
 const type=classifyProduct({title:q});
 // Descriptive creative requests retain the real item type and add useful
 // catalogue vocabulary, not unrelated departments or fabricated products.
 const original=space(q.replace(/\b(?:that looks? like|that feels? like|shaped like|that resembles?)\s+(?:a |an |the )?/i," ").replace(/\b(?:from the (?:year )?future|from the year 2050)\b/i," futuristic"));
 if(/\b(?:furniture|interiors)\b/i.test(q)&&/\b(?:futuristic|future|2050)\b/i.test(q))return [row("sculptural chair"),row("modular sofa"),row("modern coffee table"),row("minimalist desk"),row("designer lighting")];
 if(/\bfloating\b/i.test(q)&&/\b(?:lamp|light)\b/i.test(q))return [row(original),row("wall mounted bedside lamp"),row("bedside wall light")];
 if(/\b(?:future|futuristic|2050)\b/i.test(q)&&/\bmirror\b/i.test(q))return [row("futuristic mirror"),row("sculptural mirror"),row("LED mirror")];
 if(/\bcloud\b/i.test(q)&&type.category==="home"&&["chairs","sofas"].includes(type.section)){
  const noun=type.section==="chairs"?"chair":"sofa",base=original.replace(/\b(?:cloud|looks?|feels?|like|that|a|an)\b/gi," ").replace(/\b(?:chairs?|armchairs?|sofas?|couches?)\b/gi," ").trim();
  return [row(space(base+" cloud "+noun)),row(space(base+" boucle "+noun)),row(space(base+" rounded "+noun))];
 }
 if(hasType(q)){
  const cleaned=original.replace(/\b(?:that is|that are|that would be)\b/gi," ").replace(/\b(?:for me|for my home|for my room)\b/gi," ");
  return splitQueries(space(cleaned)).map(broadRow);
 }
 const concept=concepts.find(x=>x.match.test(q));
 if(concept)return concept.rows;
 if(all.test(q)||!q)return [row("")];
 return [row(original)];
}
export function buildFindPlan({question,budget,mode,previous}:FindInput):FindPlan{
 const q0=normalize(question).replace(/[.!?]+$/,""),q=clean(question),money=findBudget(question,budget);
 const prevRows=previous?.rows?.length?previous.rows:previous?.question?concreteDirections(clean(previous.question)):[];
 let rows:FindDirection[],maxPrice=money.maxPrice,minPrice=money.minPrice,sort:FindPlan["sort"];
 const keepBudget=()=>{if(maxPrice==null)maxPrice=previous?.maxPrice??null;if(minPrice==null)minPrice=previous?.minPrice??null};
 if(prevRows.length&&isMoreRequest(q0)){rows=prevRows;keepBudget()}
 else if(prevRows.length&&cheap.test(q0)){
  rows=prevRows;sort="price";keepBudget();
  if(maxPrice!=null)maxPrice=Math.max(1,Math.floor(maxPrice*.8));
  else{const prices=(previous?.prices||[]).filter(n=>Number.isFinite(n)&&n>0).sort((a,b)=>a-b);if(prices.length>1)maxPrice=Math.max(1,Math.floor(prices[Math.floor(prices.length/2)]))}
 }
 else if(prevRows.length&&differentColors.test(q0)){rows=prevRows.map(r=>row(space(r.query.replace(color," "))));keepBudget()}
 else if(prevRows.length&&unusual.test(q0)){
  rows=prevRows.flatMap(r=>r.query?[r,row(space("sculptural "+r.query)),row(space("designer "+r.query))]:concepts.find(c=>c.match.test("unusual objects"))!.rows);keepBudget();
 }
 else if(prevRows.length&&(refinement.test(q0)&&!hasType(q)||(!q&&money.maxPrice!=null)||(!hasType(q)&&/^(?:red|orange|yellow|green|blue|pink|purple|white|black|beige|brown|grey|gray|silver|gold|cream)$/i.test(q)))){
  const modifier=q.replace(/^(?:in|with|en|avec|con)\s+/i,"");const isColor=!!modifier.match(color);
  rows=prevRows.map(r=>row(space((isColor?r.query.replace(color," "):r.query)+" "+modifier)));keepBudget();
 }
 else if(all.test(q0)||all.test(q)||!q||isPhotoOnlyQuestion(question))rows=[row("")];
 else{
  // Goal-oriented requests need object types rather than a literal sentence.
  const goal=/\b(?:make|keep|organise|organize|decorate|furnish|feel bigger|help me|redesign|upgrade)\b/i.test(q);
  const concept=goal?concepts.find(c=>c.match.test(q)):undefined;
  rows=concept?concept.rows:concreteDirections(q);
 }
 rows=uniqueRows(rows);
 const message=rows.length===1&&rows[0].query===""?"Exploring all YNOT departments. New objects will appear as the catalogue continues loading.":rows.length>1?"Exploring related product types across the YNOT catalogue.":"Searching the YNOT catalogue directly, including available descriptions, tags and variants.";
 return {message,rows,maxPrice,minPrice,sort,engine:"catalogue"};
}
export function findProductWithinBudget(p:{price:number},max?:number|null,min?:number|null){return Number.isFinite(p.price)&&p.price>0&&(max==null||p.price<=max)&&(min==null||p.price>=min)}

export function mergeFindProducts<T extends {id:string;price:number}>(previous:readonly T[],incoming:readonly T[],max?:number|null,min?:number|null):T[]{const ids=new Set(previous.map(p=>p.id));return [...previous,...incoming.filter(p=>findProductWithinBudget(p,max,min)&&!ids.has(p.id)&&(ids.add(p.id),true))]}
