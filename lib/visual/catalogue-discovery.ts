// Shared catalogue matching and fast viewport sizing. Keep it independent of
// the provider, so index and live candidates use the same search vocabulary.
import {mosaicCategoryMatches,mosaicProductCategory} from "./mosaic-themes.ts";
import {collectionDescriptionColour,collectionTagColour,collectionImageColour,collectionProductQueryMatches} from "./collections.ts";

type EvidenceProduct={title?:string;brand?:string;category?:string;description?:string;tags?:unknown;variants?:unknown[];image?:string};
const known=new Set(["home","fashion","beauty","tech","fitness","jewelry","kitchen","outdoor","pets","travel","kids","auto","electric","sports"]);
const aliases:Record<string,string>={lighting:"home",furniture:"home",chairs:"home",office:"home",decor:"home",homeware:"home",jewellery:"jewelry",electronics:"tech",outdoors:"outdoor",garden:"outdoor",clothing:"fashion",skin:"beauty",hair:"beauty",automotive:"auto",baby:"kids"};
export function catalogueCategory(p:EvidenceProduct){
 const raw=String(p.category||"").toLowerCase(),category=aliases[raw]||raw;
 const title=String(p.title||"");
 // A matching product noun has priority over generic merchant metadata.
 const fromTitle=mosaicProductCategory(title,category);
 if(fromTitle)return fromTitle;
 if(known.has(category))return category;
 const tags=Array.isArray(p.tags)?p.tags.filter((t):t is string=>typeof t==="string"):[];
 return mosaicProductCategory(tags.join(" ").replace(/[_-]/g," "),"all")||mosaicProductCategory(String(p.description||"").slice(0,1200),"all")||"all";
}
export function catalogueCategoryMatches(p:EvidenceProduct,selected:string){
 return selected==="all"||!selected||mosaicCategoryMatches(String(p.title||""),selected)||catalogueCategory(p)===selected;
}
export function catalogueSearchMatches(query:string,alternatives:readonly string[],p:EvidenceProduct){
 return collectionProductQueryMatches(query,alternatives,p);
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
