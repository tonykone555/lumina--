export type Audience="all"|"men"|"women";
export type Pair=readonly [string,string];
export function mosaicAudience(value:unknown):Audience{return value==="men"||value==="women"?value:"all"}
export const audienceLabel=(a:Audience)=>a==="men"?"Men":a==="women"?"Women":"All";
const men=/\b(?:men|mens|menswear|male|gentleman|beard|shaving|cufflinks|homme|herren|hombre|uomo)\b/i;
const women=/\b(?:women|womens|womenswear|female|ladies|for her|femme|femmes|damen|mujer|mujeres|donna|donne)\b/i;
const unisex=/\b(?:unisex|gender neutral|for everyone)\b/i;
const personal=new Set(["fashion","jewelry","beauty","fitness"]);
const feminineGarment=/\b(?:dress(?:es)?|gown(?:s)?|skirts?|blouses?|lingerie|bras?|bralet(?:te)?s?|bikinis?|maternity wear|high heels|stilettos?|eveningwear gown|robe de soiree|vestidos?|kleider|abendkleid)\b/i;
const wearable=/\b(?:wear|clothing|apparel|shirt|shirts|sneakers?|shoes?|boots?|wallets?|handbags?|watches?|wristwatch|jewelry|jewellery|necklaces?|earrings?|bracelets?|rings?|perfume|fragrance|skincare|grooming|makeup|make-up|lipstick|trousers|pants|jackets?|coats?|hoodies?|swimwear|leggings?|socks?|scarves?)\b/i;
// The title is independent of the provider's inferred category. Never pass a dress
// just because a broad colour search happened to label it Home or Tech.
export function menSuitable(title:string,category:string):boolean{
 const t=title.normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[’‘]/g,"'");
 const garments=t.replace(/\bdress\s+(?:shirts?|shoes?|boots?|watches?|watch|socks?|belts?|pants|trousers|codes?)\b/gi,"").replace(/\b(?:mens?|men's)\s+(?:dressing gown|bathrobe)\b/gi,"");
 if(feminineGarment.test(garments))return false;
 if((personal.has(category)||wearable.test(t))&&women.test(t)&&!men.test(t)&&!unisex.test(t))return false;
 return true;
}
// Applies to Mosaic only; does not remove products from the store or Studio.
export function mosaicLifestyleSuitable(title:string,category:string):boolean{
 const t=title.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
 if(/\b(?:bicycles?|bikes?|e[- ]?bikes?|ebikes?|motorcycles?|motorbikes?|cycling bikes?|velos?|bicicletas?|fahrrad(?:er)?)\b/.test(t))return false;
 // Remove footwear in every audience, not just formal men's shoes. Retain
 // unrelated equipment such as a boxing trainer, boot storage or a shoe rack.
 const footwearStorage=/\b(?:shoe|boot|footwear)\s+(?:rack|cabinet|storage|organizer|organiser|bench|shelf|shelves)\b/.test(t);
 const nonFootwear=/\b(?:boxing|golf|balance|fitness|suspension|abdominal|elliptical|smart boxing|personal|strength|swing)\s+trainers?\b/.test(t)||/\b(?:boot loader|car boot|boot tray|boot jack)\b/.test(t);
 const shoes=/\b(?:shoes?|sneakers?|trainers?|footwear|boots?|sandals?|slippers?|flip[- ]?flops?|loafers?|moccasins?|espadrilles?|oxfords?|brogues?|stilettos?|pumps|clogs?|high heels?|monk straps?|ballet flats?|chaussures?|baskets de sport|baskets femme|baskets homme|bottines?|bottes?|sandales?|chaussons?|zapatos?|zapatillas?|botas?|sandalias?|scarpe|stivali|schuhe|stiefel|sneaker)\b/.test(t);
 if(shoes&&!footwearStorage&&!nonFootwear){
  // A pump may be a genuine mechanical object, not women's footwear.
  if(!/\b(?:air|water|vacuum|heat|coffee|electric|hydraulic|inflation|inflator|sump|fuel|submersible|aquarium|breast|pressure)\s+pumps?\b/.test(t))return false;
 }
 // Exclude personal fragrances and perfume discovery sets. Fragrance-free
 // skincare and home furnishings are not perfume.
 const scent=t.replace(/\b(?:fragrance|perfume|parfum)[ -]free\b|\b(?:sans parfum|sin perfume|ohne parfum|unscented)\b/g,"");
 if(/\b(?:perfumes?|parfums?|perfumeria|perfumery|fragrances?|colognes?|eau de (?:parfum|toilette|cologne)|edp|edt|attar|parfum extrait|body mists?|scent discovery set|duftwasser|profumo|profumi)\b/.test(scent))return false;
 return true;
}
export function audienceSuitable(title:string,category:string,audience:Audience):boolean{return audience!=="men"||menSuitable(title,category)}
// Each lane starts with genuinely distinct, searchable specialist objects.
const MEN_HOME:Pair[]=[["home","kinetic desk sculpture"],["home","sculptural concrete lamp"],["home","flip clock"],["home","modular metal shelving"],["home","magnetic levitation lamp"],["home","industrial floor lamp"],["home","mid century lounge chair"],["home","architectural desk organizer"],["home","minimalist record storage"],["home","industrial bar cart"],["home","mechanical wall clock"],["home","walnut acoustic panels"],["home","modern sculptural furniture"]];
const MEN_TECH:Pair[]=[["tech","retro handheld gaming console"],["tech","transparent mechanical keyboard"],["tech","mini desktop robot"],["tech","portable short throw projector"],["tech","desktop digital microscope"],["tech","analog synthesizer"],["tech","smart chess board"],["tech","desktop headphone amplifier"],["tech","miniature arcade machine"],["tech","portable vinyl turntable"],["tech","magnetic wireless charging station"],["tech","macro keypad"],["tech","compact digital camera"],["tech","desktop LED matrix display"],["tech","open ear headphones"],["tech","3D printing pen"]];
const MEN_STYLE:Pair[]=[["jewelry","men automatic skeleton watch"],["fashion","men technical sling bag"],["fashion","men architectural sneakers"],["fashion","men modular utility vest"],["fashion","men Japanese denim"],["jewelry","men titanium ring"],["fashion","men minimalist leather card holder"],["fashion","men polarized sunglasses"],["fashion","men techwear cargo trousers"],["fashion","men minimalist weekender bag"],["jewelry","men mechanical chronograph"],["fashion","men linen overshirt"],["fashion","men retro running shoes"],["fashion","men structured bomber jacket"],["jewelry","men silver signet ring"]];
const MEN_OBJECTS:Pair[]=[["home","mechanical wooden model kit"],["home","magnetic levitation globe"],["home","kinetic sand art sculpture"],["kitchen","portable manual espresso maker"],["home","metal desk puzzle"],["home","miniature architecture model"],["home","gravity balance sculpture"],["home","desktop orrery solar system model"],["home","mechanical music box"],["home","designer hourglass"],["kitchen","manual coffee grinder"],["home","precision metal spinning top"],["home","magnetic ferrofluid display"],["home","desktop terrarium"],["home","retro flip desk calendar"],["kitchen","specialty coffee brewing set"]];
const MEN_FIT:Pair[]=[["fitness","smart boxing trainer"],["fitness","compact adjustable kettlebell"],["sports","golf swing analyzer"],["fitness","smart jump rope"],["fitness","portable cable gym"],["sports","table tennis robot"],["fitness","recovery massage gun"],["sports","padel training equipment"],["sports","balance board"],["fitness","grip strength trainer"],["sports","portable basketball rebounder"],["fitness","weighted training vest"]];
const MEN_MOBILITY:Pair[]=[["auto","sim racing steering wheel"],["electric","electric longboard"],["auto","digital tire pressure inflator"],["electric","folding electric bicycle"],["auto","portable car detailing vacuum"],["electric","compact electric scooter"],["auto","wireless car display"],["auto","retro car model collectible"],["electric","electric mountain bike"],["auto","car camping organizer"]];
const MEN_OUTDOOR:Pair[]=[["outdoor","compact astronomy telescope"],["outdoor","rechargeable camping lantern"],["travel","modular travel backpack"],["outdoor","portable solar charger"],["outdoor","folding camping table"],["travel","compression packing cubes"],["outdoor","compact binoculars"],["travel","waterproof technical duffel bag"],["outdoor","portable outdoor projector screen"],["outdoor","compact portable power station"],["outdoor","outdoor pizza oven"]];
const MEN_GROOMING:Pair[]=[["beauty","men solid cologne"],["beauty","beard care kit"],["beauty","men electric grooming trimmer"],["beauty","men charcoal skincare"],["beauty","men fragrance discovery set"],["beauty","men travel grooming kit"],["beauty","men scalp massager"],["beauty","men facial moisturizer"]];
export const MEN_NICHE_QUERIES:readonly Pair[]=[...MEN_HOME,...MEN_TECH,...MEN_STYLE,...MEN_OBJECTS,...MEN_FIT,...MEN_MOBILITY,...MEN_OUTDOOR,...MEN_GROOMING];
export function menCatalogueSchedule(full:readonly Pair[]):Pair[]{
 const lanes=[MEN_HOME,MEN_TECH,MEN_STYLE,MEN_OBJECTS,MEN_FIT,MEN_MOBILITY,MEN_OUTDOOR,MEN_GROOMING];
 const varied=Array.from({length:Math.max(...lanes.map(l=>l.length))},(_,i)=>lanes.flatMap(l=>l[i]?[l[i]]:[])).flat();
 return [...varied,...full.filter(([c,q])=>menSuitable(q,c))];
}
export function audienceScore(title:string,category:string,audience:Audience):number{
 if(audience==="all"||!personal.has(category)||unisex.test(title))return 0;
 const m=men.test(title),w=women.test(title);
 if(m&&w)return 0;
 return audience==="men"?(m?80:w?-80:0):(w?80:m?-80:0);
}
export function audienceSchedule(schedule:readonly Pair[],audience:Audience):Pair[]{
 if(audience==="all")return [...schedule];
 const out:Pair[]=[],seen=new Set<string>();
 const add=(c:string,q:string)=>{const k=c+"|"+q.toLowerCase();if(!seen.has(k)){seen.add(k);out.push([c,q])}};
 for(const [c,q] of schedule){
  if(audience==="men"&&!menSuitable(q,c))continue;
  const relevant=personal.has(c)||c==="all"&&/\b(?:clothing|shirt|dress|shoes|sneakers|fragrance|perfume|grooming|watch|jewellery|jewelry|sportswear|handbag|wallet)\b/i.test(q);
  if(relevant&&!men.test(q)&&!women.test(q)&&!unisex.test(q))add(c,audience+" "+q);
  add(c,q);
 }
 return out;
}
type Lane={weight:number;queries:Pair[]};
export function mosaicLanes(full:readonly Pair[],audience:Audience):Lane[]{
 const seating:Pair[]=[["home","modern sculptural sofa"],["home","boucle armchair"],["home","modular sofa"],["home","lounge chair"],["home","sectional sofa"],["home","dining chairs"],["home","upholstered bench"]];
 const furniture:Pair[]=[["home","travertine coffee table"],["home","walnut sideboard"],["home","sculptural side table"],["home","modern dining table"],["home","minimalist shelving"],["home","platform bed"],["home","walnut desk"],["home","architectural cabinet"],["home","bedside table"]];
 const decor:Pair[]=[["home","sculptural pendant light"],["home","architectural floor lamp"],["home","designer table lamp"],["home","organic wall mirror"],["home","textured rug"],["home","ceramic decorative vase"],["home","kinetic desk sculpture"],["home","modern wall clock"],["home","alabaster lighting"]];
 const tech:Pair[]=[["tech","desktop audio equipment"],["tech","transparent mechanical keyboard"],["tech","portable projector"],["tech","retro handheld gaming console"],["tech","compact digital camera"],["tech","smart home objects"],["tech","analog synthesizer"],["tech","desktop LED matrix display"]];
 const kitchen:Pair[]=[["kitchen","specialty coffee brewing equipment"],["kitchen","designer ceramic tableware"],["kitchen","espresso coffee machine"],["kitchen","glassware"],["kitchen","cast iron cookware"],["kitchen","kitchen appliances"]];
 const outdoor:Pair[]=[["outdoor","architectural outdoor furniture"],["outdoor","garden lounge chair"],["outdoor","patio dining table"],["outdoor","garden lighting"],["outdoor","pergola"],["outdoor","compact camping lantern"]];
 const neutralStyle:Pair[]=[["fashion","minimalist leather card holder"],["jewelry","mechanical watch"],["fashion","technical sling bag"],["fashion","designer sunglasses"],["jewelry","sculptural silver jewelry"]];
 const mens:Pair[]=[["fashion","men technical bag"],["jewelry","men automatic watch"],["fashion","men linen overshirt"],["fashion","men utility jacket"]];
 const womens:Pair[]=[["fashion","women designer bag"],["jewelry","women sculptural jewelry"],["fashion","women linen clothing"],["fashion","women sunglasses"]];
 const mixedStyle=audience==="men"?[...neutralStyle,...mens]:audience==="women"?[...neutralStyle,...womens]:[...neutralStyle,...womens,...mens];
 const other:Pair[]=[["home","magnetic levitation globe"],["home","mechanical wooden model kit"],["beauty","facial cleansing device"],["home","kinetic sand art sculpture"],["fitness","compact adjustable dumbbells"],["travel","modular travel backpack"],["beauty","precision grooming tools"],["sports","table tennis equipment"],["pets","modern pet furniture"],["kids","mechanical model building kits"]];
 const tail=(cats:string[])=>full.filter(([c,q])=>cats.includes(c)&&audienceSuitable(q,c,audience)&&mosaicLifestyleSuitable(q,c));
 const unique=(rows:Pair[])=>{const seen=new Set<string>();return rows.filter(([c,q])=>{const k=c+"|"+q.toLowerCase();if(seen.has(k)||!audienceSuitable(q,c,audience)||!mosaicLifestyleSuitable(q,c))return false;seen.add(k);return true})};
 const furnishing=tail(["home"]).filter(([,q])=>!/lamp|light|mirror|rug|vase|decor|clock|kinetic|sculpture/i.test(q));
 const seatingTail=furnishing.filter(([,q])=>/sofa|chair|couch|seating|bench|ottoman/i.test(q));
 const furnitureTail=furnishing.filter(([,q])=>!/sofa|chair|couch|seating|bench|ottoman/i.test(q));
 const decorTail=tail(["home"]).filter(([,q])=>/lamp|light|mirror|rug|vase|decor|clock|kinetic|sculpture/i.test(q));
 const interleave=(a:Pair[],b:Pair[]):Pair[]=>Array.from({length:Math.max(a.length,b.length)},(_,i)=>[a[i],b[i]].filter((p):p is Pair=>!!p)).flat();
 const tableQueries=furniture.filter(([,q])=>/table|desk/.test(q)),storageQueries=furniture.filter(([,q])=>!/table|desk/.test(q));
 const lightingQueries=decor.filter(([,q])=>/light|lamp/.test(q)),accentQueries=decor.filter(([,q])=>!/light|lamp/.test(q));
 const tableTail=furnitureTail.filter(([,q])=>/table|desk/.test(q)),storageTail=furnitureTail.filter(([,q])=>!/table|desk/.test(q));
 const style=unique([...mixedStyle,...tail(["fashion","jewelry"]).filter(([,q])=>!/shoes?|sneakers?|trainers?|boots?/i.test(q)).map(([c,q])=>[c,audience==="all"?q:audience+" "+q] as const)]);
 return [
 {weight:26,queries:unique([...seating,...seatingTail])},
 {weight:14,queries:unique([...tableQueries,...tableTail])},
 {weight:12,queries:unique([...storageQueries,...storageTail])},
 {weight:10,queries:unique([...lightingQueries,...decorTail.filter(([,q])=>/light|lamp/.test(q))])},
 {weight:7,queries:unique([...accentQueries,...decorTail.filter(([,q])=>!/light|lamp/.test(q))])},
 {weight:12,queries:unique([...tech,...(audience==="men"?MEN_TECH:[]),...tail(["tech"])])},
 {weight:14,queries:unique([...interleave(kitchen,outdoor),...interleave(tail(["kitchen"]),tail(["outdoor"]))])},
 {weight:5,queries:unique(interleave(style,[...other,...tail(["beauty","fitness","sports","travel","pets","kids","auto","electric"])]))}
 ];
}
// Smooth weighted round-robin. Preserve every result, never discard excess rows.
export function weaveMosaic<T>(buckets:T[][],weights:number[]):T[]{
 const out:T[]=[],indices=buckets.map(()=>0),credits=buckets.map(()=>0);
 while(true){const available=buckets.map((b,i)=>indices[i]<b.length?i:-1).filter(i=>i>=0);if(!available.length)break;
  const total=available.reduce((n,i)=>n+weights[i],0);for(const i of available)credits[i]+=weights[i];
  const next=available.reduce((a,b)=>credits[b]>credits[a]?b:a);credits[next]-=total;out.push(buckets[next][indices[next]++]);
 }
 return out;
}

