// Object-first departments span six adjacent 13-object chunks (78 objects).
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
 ["fashion","technical sling bags"],["fashion","minimalist leather card holders"],["fashion","linen clothing"],["fashion","utility jackets"],["fashion","designer sunglasses"],
 ["jewelry","mechanical watches"],["jewelry","sculptural silver jewelry"],["jewelry","signet rings"],
 ["outdoor","architectural outdoor furniture"],["outdoor","portable camping lanterns"],["outdoor","compact astronomy telescopes"],["outdoor","modular camping equipment"],
 ["tech","desktop headphone amplifiers"],["electric","electric skateboards"],["auto","sim racing equipment"],["auto","portable car detailing equipment"],
 ["fitness","compact strength training equipment"],["fitness","recovery massage equipment"],["sports","golf training gadgets"],["sports","table tennis equipment"],
 ["travel","modular travel backpacks"],["travel","technical luggage"],["beauty","facial cleansing devices"],["beauty","precision grooming tools"],
 ["pets","modern pet furniture"],["kids","mechanical model building kits"]
];
const groups:Record<string,string>={home:"home",kitchen:"kitchen",tech:"tech",fashion:"fashion",jewelry:"jewelry",beauty:"beauty",fitness:"fitness",sports:"fitness",auto:"mobility",electric:"mobility",outdoor:"outdoor",travel:"travel",pets:"pets",kids:"kids"};
const rules:readonly [RegExp,string,string][]=[
 [/\b(?:pet beds?|dog beds?|cat beds?|dog houses?|cat trees?|cat scratchers?)\b/i,"pets","pet furniture"],
 [/\b(?:smart watches?|smartwatches?|fitness trackers?)\b/i,"tech","wearable technology"],
 [/\b(?:floor lamps?|table lamps?|pendant lights?|pendant lamps?|chandeliers?|wall lights?|desk lamps?|ceiling lights?)\b/i,"home","lighting"],
 [/\b(?:outdoor|patio|garden)\s+(?:sofas?|chairs?|tables?|loungers?|furniture|benches?|dining)\b/i,"outdoor","outdoor furniture"],
 [/\b(?:sofa beds?|sleeper sofas?)\b/i,"home","seating"],
 [/\b(?:headboards?|platform beds?|bed frames?|mattresses?|beds?)\b/i,"home","bedroom"],
 [/\b(?:dressers?|wardrobes?|nightstands?|bedside tables?|sideboards?|cabinets?|bookcases?|shelving|shelves|storage furniture)\b/i,"home","storage"],
 [/\b(?:coffee tables?|side tables?|dining tables?|console tables?|desks?|workstations?)\b/i,"home","tables and desks"],
 [/\b(?:sofas?|couches|sectionals?|loveseats?|armchairs?|lounge chairs?|dining chairs?|chairs?|ottomans?|benches?)\b/i,"home","seating"],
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
 [/\b(?:tables?|desks?)\b/i,"home","tables and desks"],
 [/\b(?:mirrors?|wall clocks?|art prints?)\b/i,"home","wall decor"],
 [/\b(?:rugs?|carpets?|throws?|cushions?|curtains?)\b/i,"home","textiles"],
 [/\b(?:vases?|sculptures?|decor)\b/i,"home","decor"]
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
// Commit a whole department when possible, not one independently selected tile
// chunk at a time. The 78-object run is a contiguous path through the existing
// spiral geometry. Sparse inventory can form a smaller related section.
const DEPARTMENT_SIZE=6*MOSAIC_COUNT;
export function appendMosaicClusters<T extends ClusterProduct>(placed:readonly T[],incoming:readonly T[],flush=false,homeFirst=false):{placed:T[];pending:T[]}{
 const out=[...placed],seen=new Set(out.map(p=>p.id));
 const pool:Entry<T>[]=incoming.filter(p=>!seen.has(p.id)&&(seen.add(p.id),true)).map((p,order)=>({p,profile:mosaicProfile(p),order}));
 while(pool.length){
  const remainder=out.length%MOSAIC_COUNT,index=Math.floor(out.length/MOSAIC_COUNT);
  const zoneStart=Math.floor(out.length/DEPARTMENT_SIZE)*DEPARTMENT_SIZE;
  const room=DEPARTMENT_SIZE-(out.length-zoneStart);
  const prior=out.length>zoneStart?chunkProfile(out.slice(zoneStart)):null;
  const entrance=homeFirst&&out.length<91;
  const counts=new Map<string,number>();for(const e of pool)counts.set(e.profile.group,(counts.get(e.profile.group)||0)+1);
  const homeAvailable=counts.get("home")||0;
  if(entrance&&!flush&&homeAvailable<Math.min(room,MOSAIC_COUNT)&&pool.length<156)break;
  const neighbours:Profile[]=[];
  const {x,y}=clusterCoordinate(index);
  for(const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1]]){const j=mosaicChunkIndex(x+dx,y+dy);if(j<index){const rows=out.slice(j*MOSAIC_COUNT,(j+1)*MOSAIC_COUNT);if(rows.length)neighbours.push(chunkProfile(rows))}}
  const previous=out.length?chunkProfile(out.slice(Math.max(0,out.length-DEPARTMENT_SIZE))):null;
  let group="",best=-Infinity;
  const eligible=[...counts].filter(([g])=>!entrance||homeAvailable<Math.min(room,MOSAIC_COUNT)||g==="home");
  const priorCount=prior?counts.get(prior.group)||0:0;
  if(prior&&priorCount>=room&&(!entrance||prior.group==="home"||homeAvailable<Math.min(room,MOSAIC_COUNT)))group=prior.group;
  else if(prior&&priorCount>0&&(!entrance||prior.group==="home")&&!flush&&pool.length<234){
   // A partially committed department stays coherent while further pages load.
   if(priorCount<room)break;
   group=prior.group;
  }else{
   const hasFull=eligible.some(([,n])=>n>=room);
   for(const [g,n] of eligible){
    if(hasFull&&n<room)continue;
    const entries=pool.filter(e=>e.profile.group===g);
    const tone=mode(entries.map(e=>e.profile.tone));
    let score=Math.min(room,n)*5+Math.min(156,n)*.18;
    if(prior?.group===g)score+=160;
    else if(previous?.group===g&&!entrance)score-=32;
    if(entrance&&g==="home")score+=500;
    if(homeFirst&&g==="home")score+=10;
    if(neighbours.length)score+=neighbours.reduce((n,a)=>n+(3-groupDistance(a.group,g))*9+(3-toneDistance(a.tone,tone))*3,0)/neighbours.length;
    if(score>best){best=score;group=g}
   }
  }
  if(!group)break;
  const available=counts.get(group)||0;
  // Reserve whole departments. A second page can complete a 78-object area;
  // cap the wait for sparse search results instead of halting exploration.
  if(!flush&&available<room&&pool.length<156){
   if(!(entrance&&available>=Math.min(room,2*MOSAIC_COUNT)))break;
  }
  let take=Math.min(room,available);
  if(!flush){take=remainder?Math.floor((take+remainder)/MOSAIC_COUNT)*MOSAIC_COUNT-remainder:Math.floor(take/MOSAIC_COUNT)*MOSAIC_COUNT;
   if(take<=0){
    // Once the buffer is large, combine tiny related groups into a single
    // chunk. This is a fallback, not the normal department layout.
    if(pool.length<234)break;
    take=Math.min(room,MOSAIC_COUNT-remainder,pool.length);
   }
  }
  if(flush&&take<MOSAIC_COUNT-remainder&&pool.length>take)take=Math.min(room,MOSAIC_COUNT-remainder,pool.length);
  const chosen:Entry<T>[]=[],used=new Set<string>();
  let last=prior||previous;
  for(let i=0;i<take;){
   const chunkSize=Math.min(take-i,MOSAIC_COUNT-(out.length+i)%MOSAIC_COUNT);
   const candidates=pool.filter(e=>!used.has(e.p.id));
   const own=candidates.filter(e=>e.profile.group===group);
   const byNiche=new Map<string,Entry<T>[]>();for(const e of own){const b=byNiche.get(e.profile.niche)||[];b.push(e);byNiche.set(e.profile.niche,b)}
   let niche="",nicheScore=-Infinity;
   for(const [n,b] of byNiche){
    const t=mode(b.map(e=>e.profile.tone));
    const s=Math.min(chunkSize,b.length)*20+Math.min(78,b.length)*.8+(last?.group===group&&last.niche===n?22:0)+(last?(3-toneDistance(last.tone,t))*3:0);
    if(s>nicheScore){nicheScore=s;niche=n}
   }
   const tone=mode((byNiche.get(niche)||own).map(e=>e.profile.tone));
   const local:Entry<T>[]=[],families=new Map<string,number>();
   for(let j=0;j<chunkSize;j++){
    let pick:Entry<T>|undefined,rank=-Infinity;
    for(const e of candidates){if(used.has(e.p.id))continue;const p=e.profile;
     const s=(p.group===group?1000:groupDistance(group,p.group)===1?150:0)+(p.group===group&&p.niche===niche?400:0)+(3-toneDistance(tone,p.tone))*10+(local.length?(3-toneDistance(local[local.length-1].profile.tone,p.tone))*4:0)-Math.min(8,families.get(p.family)||0)*4-e.order*.002;
     if(s>rank){rank=s;pick=e}
    }
    if(!pick)break;
    used.add(pick.p.id);local.push(pick);families.set(pick.profile.family,(families.get(pick.profile.family)||0)+1);
   }
   if(!local.length)break;
   chosen.push(...local);i+=local.length;last=chunkProfile(local.map(e=>e.p));
  }
  if(!chosen.length)break;
  out.push(...chosen.map(e=>e.p));for(let j=pool.length-1;j>=0;j--)if(used.has(pool[j].p.id))pool.splice(j,1);
 }
 return {placed:out,pending:pool.map(e=>e.p)};
}
