// Larger neighbourhoods span 2–3 adjacent 13-object chunks, retaining the existing tile geometry.
// Products are classified from catalogue metadata, not image recolouring.
import {mosaicChunkIndex,MOSAIC_COUNT} from "./mosaic-viewport";
export type ClusterProduct={id:string;title:string;category:string;brand?:string;image?:string;mosaicNiche?:string;mosaicTone?:string};
type Profile={group:string;niche:string;tone:string;family:string};
type Entry<T>={p:T;profile:Profile;order:number};
export const NICHE_SEARCHES:readonly (readonly [string,string])[]=[
 ["home","sculptural table lamps"],["home","modern lounge chairs"],["home","kinetic desk objects"],["home","walnut workspace furniture"],
 ["home","concrete and travertine side tables"],["home","modern wall clocks"],["home","architectural mirrors"],["home","ambient lighting objects"],
 ["tech","transparent mechanical keyboards"],["tech","desktop audio equipment"],["tech","retro handheld gaming consoles"],["tech","portable projectors"],
 ["tech","desktop robotics gadgets"],["tech","analog synthesizers"],["tech","compact digital cameras"],["tech","smart home objects"],
 ["kitchen","specialty coffee brewing equipment"],["kitchen","designer ceramic tableware"],["kitchen","stainless steel espresso machines"],
 ["fashion","technical sling bags"],["fashion","minimalist sneakers"],["fashion","linen clothing"],["fashion","utility jackets"],["fashion","designer sunglasses"],
 ["jewelry","mechanical watches"],["jewelry","sculptural silver jewelry"],["jewelry","signet rings"],
 ["outdoor","architectural outdoor furniture"],["outdoor","portable camping lanterns"],["outdoor","compact astronomy telescopes"],["outdoor","modular camping equipment"],
 ["tech","desktop headphone amplifiers"],["electric","electric skateboards"],["auto","sim racing equipment"],["auto","portable car detailing equipment"],
 ["fitness","compact strength training equipment"],["fitness","recovery massage equipment"],["sports","golf training gadgets"],["sports","table tennis equipment"],
 ["travel","modular travel backpacks"],["travel","technical luggage"],["beauty","fragrance discovery sets"],["beauty","precision grooming tools"],
 ["pets","modern pet furniture"],["kids","mechanical model building kits"]
];
const groups:Record<string,string>={home:"home",kitchen:"kitchen",tech:"tech",fashion:"fashion",jewelry:"jewelry",beauty:"beauty",fitness:"fitness",sports:"fitness",auto:"mobility",electric:"mobility",outdoor:"outdoor",travel:"travel",pets:"pets",kids:"kids"};
const rules:readonly [RegExp,string,string][]=[
 [/\b(?:beds?|headboards?|dressers?|wardrobes?|nightstands?|bedside tables?)\b/i,"home","bedroom"],
 [/\b(?:kinetic|levitat\w*|ferrofluid|orrery|spinning top|mechanical puzzle|mechanical model|automaton|desk sculpture|desk toy)\b/i,"objects","kinetic objects"],
 [/\b(?:skeleton watch|wristwatch|chronograph|mechanical watch|automatic watch|watch|watches)\b/i,"jewelry","timepieces"],
 [/\b(?:sneakers?|trainers?|running shoes|loafers?|boots?|shoes?)\b/i,"fashion","footwear"],
 [/\b(?:handbags?|wallets?|sling bags?|crossbody|card holders?|tote bags?)\b/i,"fashion","accessories"],
 [/\b(?:dress(?:es)?|gowns?|skirts?|blouses?|linen shirts?|shirts?|jackets?|hoodies?|trousers?|pants|coats?|denim|sweaters?)\b/i,"fashion","clothing"],
 [/\b(?:necklaces?|earrings?|bracelets?|signet rings?|jewel(?:ry|lery)|rings?)\b/i,"jewelry","jewelry"],
 [/\b(?:perfumes?|fragrance|cologne|eau de parfum|eau de toilette)\b/i,"beauty","fragrance"],
 [/\b(?:beard|shaving|trimmer|grooming|skin care|skincare|serum|moisturizer|makeup|lipstick)\b/i,"beauty","personal care"],
 [/\b(?:electric bikes?|e-bikes?|ebikes?|electric bicycles?|electric scooters?|electric skateboards?|electric longboards?)\b/i,"mobility","electric mobility"],
 [/\b(?:sim racing|steering wheel|racing simulator|car model|car accessories|car detailing|tire inflator)\b/i,"mobility","automotive"],
 [/\b(?:camping|tent|lantern|telescope|binoculars?|solar charger|hiking|trekking)\b/i,"outdoor","adventure gear"],
 [/\b(?:outdoor|patio|garden|pergola|sun lounger)\b/i,"outdoor","outdoor living"],
 [/\b(?:luggage|suitcases?|backpacks?|duffel|weekender|packing cubes?)\b/i,"travel","travel gear"],
 [/\b(?:dumbbells?|kettlebells?|gym|boxing|weight bench|resistance bands?|fitness|training vest|massage gun|exercise)\b/i,"fitness","training equipment"],
 [/\b(?:golf|tennis|padel|basketball|football|cycling|sports equipment)\b/i,"fitness","sport"],
 [/\b(?:headphones?|earbuds?|amplifiers?|speakers?|turntables?|audio|vinyl player|synthesizers?)\b/i,"tech","audio"],
 [/\b(?:keyboard|keypad|gaming mouse|monitor|desk setup|microphone|webcam)\b/i,"tech","desk technology"],
 [/\b(?:gaming console|arcade|game console|gaming handheld|handheld console|controller)\b/i,"tech","gaming"],
 [/\b(?:projector|camera|microscope|robot|charging station|charger|smart home|led matrix)\b/i,"tech","gadgets"],
 [/\b(?:espresso|coffee machine|coffee grinder|coffee brewing|coffee maker|coffee cups?)\b/i,"kitchen","coffee culture"],
 [/\b(?:dinnerware|tableware|cookware|cutlery|kettle|plates?|bowls?|mugs?)\b/i,"kitchen","tableware"],
 [/\b(?:pendant lights?|pendant lamps?|chandeliers?|floor lamps?|table lamps?|wall lights?|lamps?|lighting)\b/i,"home","lighting"],
 [/\b(?:sofas?|couches|sectional|loveseats?|armchairs?|lounge chairs?|dining chairs?|chairs?|ottomans?|benches?)\b/i,"home","seating"],
 [/\b(?:coffee tables?|side tables?|dining tables?|desks?|cabinets?|sideboards?|shelving|bookcases?|shelves|tables?)\b/i,"home","furniture"],
 [/\b(?:mirrors?|clocks?|vases?|rugs?|sculptures?|art prints?|decor)\b/i,"home","decor"]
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
const closeGroups:Record<string,string[]>={home:["objects","kitchen","outdoor","tech"],objects:["home","tech","jewelry","kitchen"],tech:["objects","mobility","home","fitness"],kitchen:["home","objects","outdoor"],fashion:["jewelry","beauty","travel","fitness"],jewelry:["fashion","beauty","objects"],beauty:["fashion","jewelry"],fitness:["mobility","outdoor","tech","fashion"],mobility:["tech","fitness","outdoor","travel"],outdoor:["travel","mobility","home","fitness"],travel:["outdoor","fashion","mobility"],pets:["home","outdoor"],kids:["objects","home","tech"]};
const closeTones:Record<string,string[]>={black:["silver","brown","white","gold","blue"],silver:["black","white","blue","cream","purple"],white:["cream","silver","black","blue","pink"],cream:["white","brown","gold","green","orange"],brown:["cream","black","gold","green","orange"],gold:["brown","cream","black","yellow","orange"],green:["cream","brown","yellow","blue"],blue:["silver","white","black","green","purple"],pink:["white","purple","cream","red"],red:["pink","orange","black","brown"],orange:["brown","cream","red","yellow"],yellow:["gold","orange","green","cream"],purple:["pink","blue","silver","white"]};
export function mosaicProfile(p:ClusterProduct):Profile{
 const title=String(p.title||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"");
 const hit=rules.find(([re])=>re.test(title));
 const group=hit?.[1]||groups[p.category]||"objects",niche=hit?.[2]||p.mosaicNiche||group;
 const tone=tones.find(([re])=>re.test(title))?.[1]||p.mosaicTone||"neutral";
 // A product subtype key distinguishes actual variety within a niche.
 const family=(title.toLowerCase().match(/\b(?:headphones?|earbuds?|speakers?|keyboards?|monitors?|projectors?|sofas?|armchairs?|chairs?|lamps?|chandeliers?|desks?|tables?|watches?|sneakers?|boots?|rings?|necklaces?|backpacks?|bicycles?|scooters?|dumbbells?|perfumes?|serums?|vases?|mirrors?|clocks?)\b/)||[])[0]?.replace(/s$/,"")||niche;
 return {group,niche,tone,family};
}
export function clusterMetadata(p:ClusterProduct){const v=mosaicProfile(p);return {mosaicNiche:v.niche,mosaicTone:v.tone}}
const groupDistance=(a:string,b:string)=>a===b?0:closeGroups[a]?.includes(b)||closeGroups[b]?.includes(a)?1:3;
const toneDistance=(a:string,b:string)=>a===b?0:a==="neutral"||b==="neutral"?1:closeTones[a]?.includes(b)||closeTones[b]?.includes(a)?1:3;
// Index inverse uses the same square spiral as the renderer.
export function clusterCoordinate(index:number){
 if(index<=0)return {x:0,y:0};
 const r=Math.ceil((Math.sqrt(index+1)-1)/2),d=index-(2*r-1)**2;
 if(d<2*r)return {x:-r+1+d,y:-r};
 if(d<4*r)return {x:r,y:-r+1+d-2*r};
 if(d<6*r)return {x:r-1-(d-4*r),y:r};
 return {x:-r,y:r-1-(d-6*r)};
}
function mode(values:string[]):string{const counts=new Map<string,number>();for(const v of values)counts.set(v,(counts.get(v)||0)+1);return [...counts].sort((a,b)=>b[1]-a[1])[0]?.[0]||"neutral"}
function chunkProfile<T extends ClusterProduct>(items:T[]):Profile{
 const ps=items.map(mosaicProfile);return {group:mode(ps.map(p=>p.group)),niche:mode(ps.map(p=>p.niche)),tone:mode(ps.map(p=>p.tone)),family:mode(ps.map(p=>p.family))};
}
// Append completed neighbourhoods only; existing placed tiles never move.
export function appendMosaicClusters<T extends ClusterProduct>(placed:readonly T[],incoming:readonly T[],flush=false,homeFirst=false):{placed:T[];pending:T[]}{
 const out=[...placed],seen=new Set(out.map(p=>p.id));
 const pool:Entry<T>[]=incoming.filter(p=>!seen.has(p.id)&&(seen.add(p.id),true)).map((p,order)=>({p,profile:mosaicProfile(p),order}));
 // Fill an initial partial chunk with the closest available matching objects.
 while(pool.length&&(pool.length>=MOSAIC_COUNT||flush||out.length%MOSAIC_COUNT!==0)){
  const index=Math.floor(out.length/MOSAIC_COUNT),remainder=out.length%MOSAIC_COUNT,need=MOSAIC_COUNT-remainder;
  if(pool.length<need&&!flush)break;
  const {x,y}=clusterCoordinate(index);
  const neighbours:Profile[]=[];
  for(const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1]]){const j=mosaicChunkIndex(x+dx,y+dy);if(j<index){const rows=out.slice(j*MOSAIC_COUNT,(j+1)*MOSAIC_COUNT);if(rows.length)neighbours.push(chunkProfile(rows))}}
  const prior=remainder?chunkProfile(out.slice(-remainder)):null;
  // Consecutive spiral cells share edges. Hold a department for three chunks
  // (39 objects), rather than changing aesthetic every 13 products.
  const zoneStart=Math.floor(index/3)*3;
  const zone=index>zoneStart?chunkProfile(out.slice(zoneStart*MOSAIC_COUNT,index*MOSAIC_COUNT)):null;
  const entrance=homeFirst&&index<7;
  const homeAvailable=pool.filter(e=>e.profile.group==="home").length;
  // Let the next parallel catalogue batch supply furniture before using another
  // category at the entrance. Relax only if the provider is genuinely sparse.
  if(entrance&&!flush&&homeAvailable<need&&pool.length<156)break;
  const recent=new Map<string,number>();for(let j=Math.max(0,index-7);j<index;j++){const rows=out.slice(j*MOSAIC_COUNT,(j+1)*MOSAIC_COUNT);if(rows.length){const p=chunkProfile(rows);recent.set(p.niche,(recent.get(p.niche)||0)+1)}}
  const buckets=new Map<string,Entry<T>[]>();for(const e of pool){const k=e.profile.group+"|"+e.profile.niche;const b=buckets.get(k)||[];b.push(e);buckets.set(k,b)}
  const byGroup=new Map<string,number>();for(const e of pool)byGroup.set(e.profile.group,(byGroup.get(e.profile.group)||0)+1);
  let anchor:Profile|null=null,best=-Infinity;const fullGroup=[...byGroup.values()].some(n=>n>=need),strongGroup=[...byGroup.values()].some(n=>n>=Math.min(8,need));
  for(const rows of buckets.values()){
   const p={...rows[0].profile,tone:mode(rows.map(e=>e.profile.tone))},groupCount=byGroup.get(p.group)||0;
   if(entrance&&homeAvailable>=need&&p.group!=="home")continue;
   if(!prior&&fullGroup&&groupCount<need)continue;
   if(!prior&&!fullGroup&&strongGroup&&groupCount<Math.min(8,need))continue;
   // Prefer full groups, but let small specialist niches share a category.
   let score=Math.min(13,rows.length)*2+Math.min(39,groupCount)*1.5-(recent.get(p.niche)||0)*8;
   if(entrance&&p.group==="home")score+=250;
   if(zone&&p.group===zone.group)score+=120;
   else if(zone&&groupDistance(zone.group,p.group)===1)score+=28;
   // Maintain a broader interior-led mix even after the initial centre.
   if(homeFirst&&p.group==="home")score+=22;
   if(neighbours.length)score+=neighbours.reduce((n,a)=>n+(3-groupDistance(a.group,p.group))*4+(3-toneDistance(a.tone,p.tone))*2,0)/neighbours.length;
   if(prior)score+=prior.group===p.group?80:0;
   score-=rows[0].order*.002;
   if(score>best){best=score;anchor=p}
  }
  if(!anchor)break;
  const a=anchor,chosen:Entry<T>[]=[],families=new Map<string,number>();
  const priorRows=remainder?out.slice(-remainder):[];for(const p of priorRows){const f=mosaicProfile(p).family;families.set(f,(families.get(f)||0)+1)}
  const groupAvailable=pool.filter(e=>e.profile.group===a.group).length;
  // Hold a sparse tail for the next API batch rather than making a random mix.
  if(!flush&&!remainder&&groupAvailable<8&&pool.length<78)break;
  // If a zone is already underway and more related stock may arrive, wait
  // briefly rather than splitting it unnecessarily. A bounded fallback avoids
  // blocking exploration in rare categories.
  if(zone&&!flush&&a.group!==zone.group&&pool.length<78&&pool.some(e=>e.profile.group===zone.group))break;
  const compatible=pool.filter(e=>groupDistance(a.group,e.profile.group)<=1).length;
  if(!flush&&!remainder&&compatible<need&&pool.length<104)break;
  for(let i=0;i<Math.min(need,pool.length);i++){
   let bestIndex=-1,bestScore=-Infinity;
   for(let j=0;j<pool.length;j++){
    const e=pool[j];if(chosen.includes(e))continue;const p=e.profile;
    let score=(p.group===a.group?200:groupDistance(a.group,p.group)===1?80:0)+(p.niche===a.niche?23:0)+(3-toneDistance(a.tone,p.tone))*5;
    score-=(families.get(p.family)||0)*19;
    if(chosen.length){const last=chosen[chosen.length-1].profile;score+=(3-toneDistance(last.tone,p.tone))*2}
    score-=e.order*.002;
    if(score>bestScore){bestScore=score;bestIndex=j}
   }
   if(bestIndex<0)break;
   const e=pool[bestIndex];chosen.push(e);families.set(e.profile.family,(families.get(e.profile.family)||0)+1);
  }
  if(!chosen.length)break;
  out.push(...chosen.map(e=>e.p));const ids=new Set(chosen.map(e=>e.p.id));for(let j=pool.length-1;j>=0;j--)if(ids.has(pool[j].p.id))pool.splice(j,1);
 }
 return {placed:out,pending:pool.map(e=>e.p)};
}
