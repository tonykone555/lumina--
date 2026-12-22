// Shared catalogue matching and fast viewport sizing. Keep it independent of
// the provider, so index and live candidates use the same search vocabulary.
import {classifyProduct,broadCatalogueQuery,type EvidenceProduct} from "./product-classification.ts";
import {collectionDescriptionColour,collectionTagColour,collectionImageColour,collectionProductQueryMatches} from "./collections.ts";
export function catalogueCategory(p:EvidenceProduct){return classifyProduct(p).category}
export function catalogueCategoryMatches(p:EvidenceProduct,selected:string){
 return selected==="all"||!selected||classifyProduct(p).category===selected;
}
const intents=new Map<string,{intent:ReturnType<typeof classifyProduct>;broad:ReturnType<typeof broadCatalogueQuery>}>();
function searchIntent(query:string){
 let plan=intents.get(query);if(!plan){plan={intent:classifyProduct({title:query}),broad:broadCatalogueQuery(query)};if(intents.size>=128)intents.delete(intents.keys().next().value!);intents.set(query,plan)}return plan;
}
export function catalogueSearchMatches(query:string,alternatives:readonly string[],p:EvidenceProduct){
 if(!query.trim())return true;
 const actual=classifyProduct(p),{intent,broad}=searchIntent(query);
 const lexical=collectionProductQueryMatches(query,alternatives,p);
 if(broad&&(broad.category===actual.category||broad.sections?.some(s=>s.category===actual.category&&s.section===actual.section)))return true;
 // Legitimate cross-department objects remain discoverable (outdoor chairs,
 // running shoes, etc.). A mention in a description does not override the
 // product's real type for a specific object search.
 const cross=(intent.category==="home"&&actual.category==="outdoor"&&["outdoor-furniture","lighting"].includes(actual.section))||
 (intent.category==="fashion"&&intent.section==="shoes"&&["fitness","sports"].includes(actual.category));
 if(broad)return lexical&&(actual.category==="all"||(actual.section==="other"&&(broad.category===actual.category||broad.sections?.some(s=>s.category===actual.category)))||cross||(broad.category==="home"&&actual.category==="outdoor"&&actual.section==="outdoor-furniture"));
 if(intent.category!=="all"&&intent.section!=="other"&&actual.category!=="all"&&actual.section!=="other"&&
 (intent.category!==actual.category||intent.section!==actual.section)&&!cross)return false;
 return lexical;
}
export function catalogueColourEvidence(p:EvidenceProduct,colour:string){
 const slug=colour==="cream"?"colour-beige":colour==="silver"?"palette-silver~grey":"colour-"+colour;
 return collectionDescriptionColour(slug,String(p.title||""),String(p.description||""))||
  collectionTagColour(slug,String(p.title||""),p.tags)||
  collectionImageColour(slug,String(p.title||""),String(p.image||""));
}
export function visionWindow(scroll:number,viewport:number,pitch:number,total:number,overscan=3){
 const start=Math.max(0,Math.floor(scroll/pitch)-overscan);
 return {start:Math.min(start,total),end:Math.min(total,Math.ceil((scroll+viewport)/pitch)+overscan)};
}

