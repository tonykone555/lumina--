import {classifyProduct,type EvidenceProduct} from "./product-classification.ts";
import {mosaicSectionProfile} from "./mosaic-section-layout.ts";
// Presentation-only rules: the full product catalogue remains searchable
// in Studio, Room, Vision and other departments.
const homeSections=new Set(["lighting","sofas","chairs","tables","bedroom","storage","textiles","d-cor"]);
const normalize=(t:string)=>t.normalize("NFKD").replace(/\p{M}/gu,"").toLowerCase().replace(/[-_]/g," ");
export function mosaicPresentationSuitable(p:EvidenceProduct){
 const t=normalize(String(p.title||""));if(!t)return false;
 const fixture=/\b(?:pendant (?:lamps?|lights?)|chandeliers?|(?:floor|table|desk|wall|ceiling|standing|bedside) (?:lamps?|lights?|fixtures?)|sconces?|luminaires?|lampadaires?|light fixtures?)\b/.test(t);
 if(/\b(?:light\s*bulbs?|smart bulbs?|wifi bulbs?|led bulbs?|replacement bulbs?|ampoules?|gluhbirne|bombillas?|lamp holders?|bulb holders?|light sockets?|lamp sockets?|bulb adapters?|lamp parts?|light strips?|led strips?|rgb strips?|strip lights?|tv backlights?|night lights?|mini lights?|book lights?|flashlights?|torches?|light therapy|gx53)\b/.test(t)&&!fixture)return false;
 if(/\b(?:e27|e14|b22|gu10|gu5[ .]?3|gx53)\b/.test(t)&&!fixture)return false;
 const v=classifyProduct(p);if(v.category!=="home")return true;
 if(!homeSections.has(v.section))return false;
 if(/\b(?:vacuum(?: cleaner)?s?|hoover|steam cleaners?|dustbusters?|dust blower|air dusters?|air purifiers?|humidifiers?|dehumidifiers?|hair dryers?|blow dryers?|portable fans?|handheld fans?|desk fans?|air conditioners?|thermostats?|temperature sensors?|hygrometers?|red light therapy|coffee grinders?|electric grinders?|cutlery|kitchen utensils?|food sealers?|vacuum sealers?|storage bins?|plastic storage|storage boxes?|moving storage|storage bags?|utility organizers?|bath towels?|hand towels?|towel sets?|cleaning supplies|cleaning brushes?|mops?|water bottles?|food containers?)\b/.test(t))return false;
 if(v.section==="lighting"&&!fixture&&/\b(?:led strips?|light strips?|light bulbs?|smart bulbs?|night lights?|spotlights?|mini lamps?|portable lights?|decorative projectors?|galaxy projector|lamp shades?|lampshades?)\b/.test(t))return false;
 return true;
}
type Entry=EvidenceProduct&{id:string};
// Offer related incoming products as replacements while keeping every
// other occupied slot at precisely the same coordinates.
export function replaceFailedMosaicSlots<T extends Entry>(placed:readonly T[],incoming:readonly T[],failed:ReadonlySet<string>){
 const used=new Set(placed.map(p=>p.id)),replacement=new Map<string,string>(),pool=incoming.filter(p=>!used.has(p.id)&&!failed.has(p.id));
 const next=placed.map(p=>{
  if(!failed.has(p.id))return p;
  const key=mosaicSectionProfile(p).key;
  const at=pool.findIndex(q=>mosaicSectionProfile(q).key===key);
  if(at<0)return p;
  const q=pool.splice(at,1)[0];used.add(q.id);replacement.set(p.id,q.id);return q;
 });
 const replaced=new Set(replacement.values());return {placed:next,incoming:incoming.filter(p=>!replaced.has(p.id)&&!failed.has(p.id)),replacement};
}
// Accumulate small fragments into coherent product-kind blocks rather than
// interleaving a few items of every kind every second.
export function mosaicOrganizedBatch<T extends Entry>(items:readonly T[],flush:boolean,minimum=12){
 const groups=new Map<string,T[]>();for(const p of items){const key=mosaicSectionProfile(p).key;const g=groups.get(key)||[];g.push(p);groups.set(key,g)}
 const ready:T[]=[],pending:T[]=[];for(const group of groups.values())(flush||group.length>=minimum?ready:pending).push(...group);return {ready,pending};
}
