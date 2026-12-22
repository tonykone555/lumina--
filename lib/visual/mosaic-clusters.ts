// Object-first spatial sections use the shared catalogue taxonomy.
import {classifyProduct,groupCatalogueProducts,type EvidenceProduct} from "./product-classification.ts";
export type ClusterProduct=EvidenceProduct&{id:string;title:string;category:string;mosaicNiche?:string;mosaicTone?:string;images?:string[]};
type Profile={group:string;niche:string;tone:string;family:string};
export const NICHE_SEARCHES:readonly (readonly [string,string])[]=[
 ["home","sculptural table lamps"],["home","modern lounge chairs"],["home","kinetic desk objects"],["home","walnut workspace furniture"],
 ["home","concrete and travertine side tables"],["home","modern wall clocks"],["home","architectural mirrors"],["home","ambient lighting objects"],
 ["tech","transparent mechanical keyboards"],["tech","desktop audio equipment"],["tech","retro handheld gaming consoles"],["tech","portable projectors"],
 ["tech","desktop robotics gadgets"],["tech","analog synthesizers"],["tech","compact digital cameras"],["tech","smart home objects"],
 ["kitchen","specialty coffee brewing equipment"],["kitchen","designer ceramic tableware"],["kitchen","stainless steel espresso machines"],
 ["fashion","technical sling bags"],["fashion","minimalist leather card holders"],["fashion","linen clothing"],["fashion","utility jackets"],["fashion","designer sunglasses"],
 ["jewelry","mechanical watches"],["jewelry","sculptural silver jewelry"],["jewelry","signet rings"],
 ["outdoor","architectural outdoor furniture"],["outdoor","portable camping lanterns"],["outdoor","compact astronomy telescopes"],["outdoor","modular camping equipment"],
 ["tech","desktop headphone amplifiers"],["electric","electric skateboards"],["auto","sim racing equipment"],["auto","portable car detailing equipment"],
 ["fitness","compact strength training equipment"],["fitness","recovery massage equipment"],["sports","golf training gadgets"],["sports","table tennis equipment"],
 ["travel","modular travel backpacks"],["travel","technical luggage"],["beauty","facial cleansing devices"],["beauty","precision grooming tools"],
 ["pets","modern pet furniture"],["kids","mechanical model building kits"]
];
const tones:readonly [RegExp,string][]=[
 [/\b(?:black|noir|negro|schwarz|charcoal|ebony)\b/i,"black"],
 [/\b(?:chrome|silver|stainless steel|alumin(?:ium|um)|argent|silber|metallic)\b/i,"silver"],
 [/\b(?:white|ivory|blanc|bianco|weiss)\b/i,"white"],
 [/\b(?:cream|beige|ecru|oatmeal|sand|travertine|linen)\b/i,"cream"],
 [/\b(?:walnut|brown|tan|cognac|oak|wood|leather|marron)\b/i,"brown"],
 [/\b(?:gold|brass|golden|champagne)\b/i,"gold"],
 [/\b(?:green|olive|sage|emerald|khaki|vert|verde)\b/i,"green"],
 [/\b(?:blue|navy|cobalt|teal|bleu|azul)\b/i,"blue"],
 [/\b(?:pink|blush|rose|fuchsia|magenta)\b/i,"pink"],
 [/\b(?:red|burgundy|crimson|rouge|rojo)\b/i,"red"],
 [/\b(?:orange|terracotta|rust|coral|naranja)\b/i,"orange"],
 [/\b(?:yellow|mustard|ochre|jaune)\b/i,"yellow"],
 [/\b(?:purple|violet|lavender|lilac|mauve|plum)\b/i,"purple"]
];
export function mosaicProfile(p:ClusterProduct):Profile{
 const title=String(p.title||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"");
 const v=classifyProduct(p),tone=tones.find(([re])=>re.test(title))?.[1]||p.mosaicTone||"neutral";
 return {group:v.category,niche:v.label.toLowerCase(),tone,family:v.kind};
}
export function clusterMetadata(p:ClusterProduct){const v=mosaicProfile(p);return {mosaicNiche:v.niche,mosaicTone:v.tone}}
// Index inverse uses the same square spiral as the renderer.
export function clusterCoordinate(index:number){
 if(index<=0)return {x:0,y:0};
 const r=Math.ceil((Math.sqrt(index+1)-1)/2),d=index-(2*r-1)**2;
 if(d<2*r)return {x:-r+1+d,y:-r};
 if(d<4*r)return {x:r,y:-r+1+d-2*r};
 if(d<6*r)return {x:r-1-(d-4*r),y:r};
 return {x:-r,y:r-1-(d-6*r)};
}
// Keep already placed tiles stable while appending every new page. Adjacent
// products are actual members of the same department and object kind, rather
// than filling a sparse category with unrelated objects. Sparse kinds appear
// immediately instead of waiting for an arbitrary chunk size.
export function appendMosaicClusters<T extends ClusterProduct>(placed:readonly T[],incoming:readonly T[],_flush=false,homeFirst=false):{placed:T[];pending:T[]}{
 const seen=new Set(placed.map(p=>p.id));
 const later=new Map<string,T>();
 for(const p of incoming)later.set(p.id,p);
 // A later search can return a better/updated photo for a product already on
 // the canvas. Retain the original product identity and add genuine fallbacks.
 const enriched=placed.map(p=>{
  const q=later.get(p.id);if(!q)return p;
  const before=[...new Set([p.image,...(p.images||[])].filter((u):u is string=>typeof u==="string"&&u.startsWith("https://")))];
  const after=[...new Set([...before,q.image,...(q.images||[])].filter((u):u is string=>typeof u==="string"&&u.startsWith("https://")))].slice(0,16);
  return after.length>before.length?{...p,images:after}:p;
 });
 const fresh=incoming.filter(p=>!seen.has(p.id)&&(seen.add(p.id),true));
 const departments=new Map<string,ReturnType<typeof groupCatalogueProducts<T>>>();
 for(const section of groupCatalogueProducts(fresh)){const list=departments.get(section.category)||[];list.push(section);departments.set(section.category,list)}
 const last=placed.length?classifyProduct(placed[placed.length-1]):null;
 const sorted=[...departments].sort(([a],[b])=>{
  if(last){if(a===last.category)return -1;if(b===last.category)return 1}
  if(homeFirst&&!placed.length){if(a==="home")return -1;if(b==="home")return 1}
  if(a==="all")return 1;if(b==="all")return -1;return 0;
 });
 const additions=sorted.flatMap(([category,groups])=>groups.sort((a,b)=>
  (last?.category===category?Number(b.key===category+":"+last.kind)-Number(a.key===category+":"+last.kind):0)||b.entries.length-a.entries.length
 ).flatMap(g=>g.entries.map(e=>e.product)));
 return {placed:[...enriched,...additions],pending:[]};
}
