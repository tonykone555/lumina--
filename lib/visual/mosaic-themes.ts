// Shared definitions for Mosaic, its catalogue API and recording links.
export const MOSAIC_COLORS=[
 {id:"all",label:"All colours",hex:"#a3a3a3",words:[]},
 {id:"cream",label:"Cream",hex:"#e5d7bf",words:["cream","ivory","beige","off white","off-white","ecru","sand","oatmeal","offwhite","champagne","beige clair","crema","creme","elfenbein"]},
 {id:"white",label:"White",hex:"#f6f5f0",words:["white","ivory","off white","off-white","blanc","blanche","blanco","bianco","weiss"]},
 {id:"black",label:"Black",hex:"#222222",words:["black","ebony","noir","schwarz","negro","nero"]},
 {id:"silver",label:"Silver",hex:"#bcc3ca",words:["silver","grey","gray","chrome","stainless steel","metallic grey","metallic gray","brushed aluminium","brushed aluminum","polished aluminium","polished aluminum","light grey","light gray","graphite","pewter","gris","grau","grigio","argent","argente","plata","silber","argento","brushed silver"]},
 {id:"gold",label:"Gold",hex:"#bd9850",words:["gold","golden","brass","dore","dorado","oro","gold tone"]},
 {id:"brown",label:"Brown",hex:"#886247",words:["brown","walnut","chocolate","cognac","tan","marron","brun","braun","marrone","mocha","espresso brown"]},
 {id:"green",label:"Green",hex:"#628365",words:["green","olive","sage","emerald","forest green","vert","verde","grun","mint green","khaki"]},
 {id:"blue",label:"Blue",hex:"#587ca6",words:["blue","navy","cobalt","azure","indigo","bleu","azul","blau","blu","teal","turquoise"]},
 {id:"pink",label:"Pink",hex:"#dea3ba",words:["pink","blush","rose pink","fuchsia","rose","rosa","rosado","magenta","dusty pink"]},
 {id:"red",label:"Red",hex:"#b73e3e",words:["red","burgundy","crimson","scarlet","rouge","rojo","rot","rosso","wine red"]},
 {id:"yellow",label:"Yellow",hex:"#e5c34b",words:["yellow","mustard","ochre","jaune","amarillo","gelb","giallo","lemon yellow"]},
 {id:"orange",label:"Orange",hex:"#d98049",words:["orange","terracotta","rust","naranja","arancione","coral","burnt orange","abricot"]},
 {id:"purple",label:"Purple",hex:"#9679a9",words:["purple","lavender","lilac","violet","mauve","lilas","lila","violeta","morado","lilac purple","aubergine","plum"]}
] as const;
type SearchPair=readonly [string,string];
type Theme={id:string;label:string;note:string;palette:string[];queries:SearchPair[];keywords:string[]};
export const MOSAIC_THEMES:Theme[]=[
 {id:"all",label:"All themes",note:"Explore everything",palette:["#999","#c5c5c5","#777"],queries:[],keywords:[]},
 {id:"chrome-world",label:"Chrome World",note:"Reflective metals and modern objects",palette:["#a8b2bc","#e5e9ec","#343c46"],queries:[["home","chrome table lamp"],["jewelry","silver necklace"],["home","chrome chair"],["kitchen","stainless steel coffee machine"],["tech","silver headphones"],["home","chrome mirror"],["fashion","silver handbag"],["home","chrome side table"]],keywords:["chrome","silver","stainless steel","aluminium","aluminum","metallic"]},
 {id:"soft-minimalism",label:"Soft Minimalism",note:"Cream, stone and quiet textures",palette:["#ede2ce","#bba98c","#faf6ed"],queries:[["home","beige boucle sofa"],["home","travertine table"],["fashion","cream linen dress"],["home","cream ceramic lamp"],["kitchen","ivory dinnerware"],["home","beige rug"],["fashion","beige handbag"],["home","oak minimalist chair"]],keywords:["beige","cream","ivory","boucle","bouclé","travertine","linen","minimalist","oak","ecru"]},
 {id:"dark-luxury",label:"Dark Luxury",note:"Black, walnut and dramatic materials",palette:["#262527","#573e30","#b59a65"],queries:[["home","black marble coffee table"],["fashion","black leather handbag"],["home","walnut sideboard"],["home","black pendant light"],["jewelry","black onyx ring"],["tech","black headphones"],["home","black velvet armchair"],["kitchen","black espresso machine"]],keywords:["black","noir","walnut","onyx","dark","charcoal","ebony"]},
 {id:"colour-theory",label:"Colour Theory",note:"Playful shapes and saturated colour",palette:["#e3bf39","#ec6d8a","#4e76bf"],queries:[["home","colourful table lamp"],["fashion","pink handbag"],["home","blue armchair"],["kitchen","colourful ceramic mug"],["home","yellow stool"],["tech","colourful speaker"],["home","green velvet sofa"],["fashion","red sneakers"]],keywords:["colourful","colorful","pink","blue","yellow","green","red","orange","purple","multicolor","multicolour"]},
 {id:"future-objects",label:"Future Objects",note:"Smart tech and innovative design",palette:["#aab9cf","#4a5669","#cbd9ce"],queries:[["tech","transparent wireless speaker"],["tech","smart ring"],["home","smart LED lamp"],["tech","portable projector"],["electric","electric scooter"],["tech","robot vacuum"],["kitchen","smart coffee machine"],["tech","smart glasses"]],keywords:["smart","wireless","transparent","robot","electric","portable projector","led","digital"]},
 {id:"mediterranean",label:"Mediterranean",note:"Warm stone, linen and outdoor living",palette:["#d5a77c","#dcd4b9","#7b8960"],queries:[["home","terracotta vase"],["outdoor","rattan outdoor chair"],["fashion","linen dress"],["home","travertine side table"],["kitchen","ceramic dinnerware"],["outdoor","wooden outdoor lounge"],["home","olive green cushion"],["outdoor","garden pergola"]],keywords:["terracotta","rattan","linen","travertine","ceramic","outdoor","olive","wicker","pergola"]},
 {id:"everyday-luxury",label:"Everyday Luxury",note:"Beauty, fashion and refined accessories",palette:["#f0d7ce","#b59876","#66514d"],queries:[["beauty","luxury perfume"],["jewelry","gold earrings"],["fashion","leather handbag"],["beauty","face serum"],["fashion","silk scarf"],["jewelry","pearl necklace"],["beauty","luxury skincare"],["kitchen","designer coffee cups"]],keywords:["perfume","fragrance","serum","leather","silk","gold","pearl","skincare","earrings","handbag"]},
 {id:"architectural",label:"Architectural Objects",note:"Sculptural forms and statement furniture",palette:["#b5b3ad","#53564f","#d8cbb8"],queries:[["home","sculptural armchair"],["home","architectural pendant light"],["home","curved sofa"],["home","sculptural mirror"],["home","organic coffee table"],["home","alabaster lamp"],["home","geometric bookcase"],["home","statement vase"]],keywords:["sculptural","architectural","curved","organic","alabaster","geometric","statement"]},
 {id:"outdoor-living",label:"Outdoor Living",note:"Gardens, terraces and open air",palette:["#647d66","#cab68d","#9b7860"],queries:[["outdoor","outdoor lounge chair"],["outdoor","garden pergola"],["outdoor","outdoor sofa"],["outdoor","garden lantern"],["outdoor","patio dining table"],["outdoor","hanging egg chair"],["outdoor","sun lounger"],["outdoor","outdoor heater"]],keywords:["outdoor","garden","patio","pergola","sun lounger","hanging chair","terrace"]},
 {id:"fashion-beauty",label:"Fashion & Beauty",note:"Style, skincare and personal objects",palette:["#d9b2b6","#a78880","#f4e2d9"],queries:[["fashion","designer handbag"],["beauty","face serum"],["fashion","linen dress"],["jewelry","silver earrings"],["beauty","lipstick"],["fashion","sneakers"],["beauty","perfume"],["jewelry","necklace"]],keywords:["handbag","serum","dress","earrings","lipstick","sneakers","perfume","necklace","skincare"]},
 {id:"industrial-living",label:"Industrial Living",note:"Steel, concrete, leather and loft interiors",palette:["#34373a","#8e8d88","#765743"],queries:[["home","industrial coffee table"],["home","black leather armchair"],["home","concrete side table"],["home","steel bookcase"],["home","industrial pendant lamp"],["home","walnut desk"],["kitchen","stainless steel espresso machine"],["tech","industrial desk speaker"]],keywords:["industrial","steel","concrete","black leather","walnut","smoked glass","loft","dark wood","brutalist","metal frame"]},
 {id:"modern-gentleman",label:"Modern Gentleman",note:"Menswear, timepieces and grooming",palette:["#233344","#795841","#b6a281"],queries:[["fashion","men blazer"],["jewelry","men wristwatch"],["fashion","men leather loafers"],["beauty","men fragrance"],["fashion","men sneakers"],["beauty","beard grooming kit"],["fashion","men leather wallet"],["fashion","men linen shirt"],["travel","leather weekender bag"]],keywords:["men","mens","menswear","gentleman","wristwatch","watch","loafers","blazer","wallet","beard","grooming","shaving","cologne","cufflinks","leather weekender"]},
 {id:"digital-lifestyle",label:"Digital Lifestyle",note:"Gaming, audio and creative workspaces",palette:["#25272c","#667b8e","#c0c6c8"],queries:[["tech","mechanical keyboard"],["tech","wireless headphones"],["tech","gaming monitor"],["home","gaming desk"],["home","ergonomic office chair"],["tech","desktop speakers"],["tech","monitor light bar"],["tech","streaming microphone"]],keywords:["gaming","keyboard","headphones","monitor","speaker","desk","office chair","workstation","streaming","microphone","computer","mouse","audio","ergonomic"]},
 {id:"performance",label:"Performance",note:"Training, sport and active lifestyles",palette:["#333b3d","#9b9f91","#ce653e"],queries:[["fitness","adjustable dumbbells"],["fitness","weight bench"],["sports","boxing gloves"],["fitness","running shoes"],["fashion","men sportswear"],["sports","training equipment"],["fitness","resistance bands"],["tech","sports smart watch"]],keywords:["fitness","gym","training","sport","sports","running","boxing","dumbbells","kettlebell","workout","activewear","athletic","performance","weight bench","cycling"]},
 {id:"adventure",label:"Adventure",note:"Travel, mobility and outdoor exploration",palette:["#596347","#ad9471","#32383b"],queries:[["outdoor","camping tent"],["electric","electric mountain bike"],["travel","hiking backpack"],["outdoor","portable lantern"],["travel","duffel bag"],["auto","car roof rack"],["outdoor","camping chair"],["travel","rugged suitcase"]],keywords:["adventure","rugged","hiking","camping","travel","outdoor","electric bike","e-bike","mountain bike","luggage","backpack","duffel","trekking","lantern","roof rack"]},
 {id:"urban-culture",label:"Urban Culture",note:"Streetwear, sneakers and city essentials",palette:["#35363b","#a9b0a9","#c2a789"],queries:[["fashion","men streetwear hoodie"],["fashion","cargo trousers"],["fashion","men sneakers"],["fashion","oversized t-shirt"],["fashion","bomber jacket"],["fashion","streetwear cap"],["jewelry","men silver chain"],["travel","urban backpack"]],keywords:["streetwear","sneaker","sneakers","oversized","cargo","hoodie","cap","bomber jacket","graphic tee","urban","skate","silver chain","trainer","trainers"]}
];
export function mosaicColor(id:unknown){return MOSAIC_COLORS.find(c=>c.id===id)||MOSAIC_COLORS[0]}
// A Vision palette is a union of independently searched colours, not a
// multi-word colour query. Canonical order keeps share URLs/cache keys stable.
export function mosaicColourIds(value:unknown):string[]{
 const requested=new Set(String(value||"").split(",").map(x=>x.trim().toLowerCase()));
 return MOSAIC_COLORS.filter(c=>c.id!=="all"&&requested.has(c.id)).map(c=>c.id);
}
export function mosaicColourSelection(value:unknown){return mosaicColourIds(value).join(",")||"all"}
export function mosaicToggleColour(value:unknown,id:string){
 if(id==="all")return "all";
 const selected=new Set(mosaicColourIds(value));if(selected.has(id))selected.delete(id);else selected.add(id);
 return mosaicColourSelection([...selected].join(","));
}
export function mosaicColourLabel(value:unknown){return mosaicColourIds(value).map(c=>mosaicColor(c).label).join(" + ")||"All colours"}
export function mosaicColourMatches(title:string,matched:string|undefined,value:unknown){
 const ids=mosaicColourIds(value);return !ids.length||(matched&&matched!=="all"?ids.includes(matched):ids.some(id=>mosaicMatchesColor(title,id)))
}
// The local instant-preview is deliberately conservative. It only uses
// actual product names/brands; the full catalogue then expands using richer
// metadata, variants, multilingual aliases and price constraints.
function quickTokens(value:string){
 return value.normalize("NFKD").replace(/\p{M}/gu,"").toLowerCase().match(/[\p{L}\p{N}]+/gu)?.map(w=>w.length>4&&w.endsWith("ies")?w.slice(0,-3)+"y":w.length>3&&w.endsWith("s")&&!w.endsWith("ss")?w.slice(0,-1):w)||[];
}
export function mosaicQuickSearchMatches(query:string,title:string,brand=""){
 const words=quickTokens(query),actual=new Set(quickTokens(title+" "+brand));
 return words.length>0&&words.every(word=>actual.has(word));
}
// Keep the selected department in the foreground, with a separate uncapped
// catalogue cursor for warming every other department.
export function mosaicBackgroundTurn(active:boolean,background:boolean,rounds:number,backgroundReadyAt:number,now:number){
 if(!active)return background?"background":null;
 return background&&rounds>=3&&backgroundReadyAt<=now?"background":"active";
}
export function mosaicColourNext(ids:readonly string[],pages:ReadonlyMap<string,{more:boolean;readyAt?:number}>,round:number,now:number){
 const ordered=ids.map((_,i)=>ids[(round+i)%ids.length]).filter(id=>pages.get(id)?.more!==false);
 return ordered.find(id=>(pages.get(id)?.readyAt||0)<=now)||ordered.sort((a,b)=>(pages.get(a)?.readyAt||0)-(pages.get(b)?.readyAt||0))[0];
}

export function mosaicTheme(id:unknown){return MOSAIC_THEMES.find(t=>t.id===id)||MOSAIC_THEMES[0]}
const generic:SearchPair[]=[["home","table lamp"],["fashion","handbag"],["jewelry","necklace"],["home","armchair"],["tech","headphones"],["kitchen","dinnerware"],["beauty","lipstick"],["home","sofa"],["outdoor","outdoor chair"],["fashion","sneakers"],["home","mirror"],["fitness","yoga mat"],["home","coffee table"],["travel","suitcase"]];
const norm=(s:string)=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g," ").trim();
const mentions=(value:string,words:readonly string[])=>{const s=" "+norm(value)+" ";return words.some(w=>s.includes(" "+norm(w)+" "))};

/** Match product nouns, not the category of the upstream query. */
const mosaicCategoryWords:Record<string,RegExp>={
 home:/\b(?:furniture|sofas?|couches?|loveseats?|sectionals?|armchairs?|chairs?|stools?|tables?|desks?|consoles?|sideboards?|cabinets?|dressers?|shelves|shelf|shelving|bookcases?|beds?|headboards?|ottomans?|rugs?|vases?|mirrors?|lamps?|lights?|lighting|chandeliers?|luminaires?|pendants?|cushions?|curtains?|decor|décor|canapés?|fauteuils?|chaises?|suspensions?)\b/i,
 fashion:/\b(?:dresses|dress|shirts?|t shirts?|tees?|tops?|blouses?|sweaters?|cardigans?|hoodies?|trousers?|pants?|jeans|skirts?|coats?|jackets?|sneakers?|trainers?|boots?|shoes?|loafers?|sandals?|handbags?|totes?|purses?|jumpsuits?|blazers?|shorts|leggings|clothing|apparel|swimwear|bikinis?|swimsuits?|scarves|hats?|caps?|wallets?|suits?|waistcoats?|vests?|socks|robes?|chemises?|pantalons?)\b/i,
 beauty:/\b(?:serums?|skincare|moisturiz\w*|moisturis\w*|creams?|lipsticks?|makeup|make up|concealers?|foundation|mascara|shampoo|conditioners?|perfumes?|fragrance|hair|cosmetics?|cleansers?|sunscreen|grooming|beard|nail|blush|eyeshadow|balms?)\b/i,
 tech:/\b(?:headphones?|earbuds?|earphones?|speakers?|smartwatches?|watches|cameras?|smartphones?|phones?|laptops?|macbooks?|notebooks?|tablets?|keyboards?|mouse|mice|monitors?|projectors?|electronics|microphones?|computers?|gaming|routers?|chargers?|power banks?|robot vacuums?|smart rings?)\b/i,
 fitness:/\b(?:yoga|dumbbells?|kettlebells?|resistance bands?|exercise|gym|fitness|running|training|pilates|workout|weight benches?|treadmills?|barbells?|weights|exercise bikes?)\b/i,
 jewelry:/\b(?:necklaces?|earrings?|bracelets?|rings?|jewelry|jewellery|gemstones?|chains?|cufflinks?|charms?|bijoux|colliers?)\b/i,
 kitchen:/\b(?:coffee|espresso|air fryers?|cookware|cooking|dinnerware|plates?|cups?|mugs?|pots?|pans?|cutlery|kettles?|blenders?|toasters?|kitchen|bowls?|tableware|utensils?)\b/i,
 outdoor:/\b(?:outdoor|patio|garden|camping|tents?|pergolas?|lanterns?|lawn|grills?|balcony|terrace|sun loungers?|hammocks?|gazebos?|poolside|picnic|deck chairs?)\b/i,
 pets:/\b(?:dogs?|cats?|pets?|leashes|leash|scratchers?|kennels?|aquariums?|puppies|kittens|pet carriers?)\b/i,
 travel:/\b(?:suitcases?|luggage|backpacks?|rucksacks?|travel|weekenders?|duffles?|duffels?|packing cubes?|carry on|passport holders?)\b/i,
 kids:/\b(?:baby|babies|toddler|kids|children|childrens|strollers?|toys?|nursery|playsets?|prams?|pushchairs?|infant|cribs?)\b/i,
 auto:/\b(?:cars?|auto|vehicle|automotive|detailing|dashboard|seat covers?|carphone|motorcycle accessories|roof racks?)\b/i,
 electric:/\b(?:electric (?:bikes?|bicycles?|scooters?|motorcycles?|dirt bikes?|surfboards?|skateboards?)|ebikes?|e bikes?|escooters?|e scooters?|efoils?|e foils?|electric mobility)\b/i,
 sports:/\b(?:football|soccer|basketball|tennis|rackets?|racquets?|sports?|golf|cycling|swimming|padel|badminton|volleyball|boxing|cricket|rugby|baseball|skateboarding|surfboards?)\b/i
};
export function mosaicCategoryMatches(title:string,category:string){
 if(category==="all"||!category)return true;
 const t=norm(title);
 if(/\b(?:gift cards?|digital downloads?|replacement parts?|slipcovers?|wall stickers?)\b/.test(t))return false;
 if(category==="home"&&/\b(?:phone cases?|necklace|earrings?|pendant jewelry|pendant jewellery|dollhouse|miniature furniture|table tennis|desk mats?|chair covers?|sofa covers?)\b/.test(t))return false;
 if(category==="jewelry"&&/\b(?:lamp|light|lighting|chandelier|curtain rings?|smart ring)\b/.test(t))return false;
 if(category==="fashion"&&/\b(?:shoe racks?|shoe cabinets?|bag organizers?|laundry bags?|dress forms?|dress racks?|chair covers?|phone cases?)\b/.test(t))return false;
 return mosaicCategoryWords[category]?.test(t)??false;
}
/** Normalize curated source categories without trusting query-derived categories. */
export function mosaicProductCategory(title:string,category:string){
 const aliases:Record<string,string>={lighting:"home",furniture:"home",chairs:"home",decor:"home",homeware:"home",jewellery:"jewelry",electronics:"tech",outdoors:"outdoor",clothing:"fashion",skin:"beauty",hair:"beauty"};
 const cat=aliases[category]||category;
 if(cat&&cat!=="all"&&mosaicCategoryMatches(title,cat))return cat;
 return ["electric","pets","kids","auto","outdoor","jewelry","beauty","tech","travel","fashion","kitchen","fitness","sports","home"].find(c=>mosaicCategoryMatches(title,c))||"";
}

export function mosaicMatchesColor(title:string,color:string){const c=mosaicColor(color);return c.id==="all"||mentions(title,c.words)}
// Broader theme vocabulary is also used for catalogue-wide search, across all departments.
const themeDiscovery:Record<string,string[]>={
 "industrial-living":["industrial","black steel","concrete","leather","walnut","smoked glass","loft","brutalist","metal frame"],
 "modern-gentleman":["menswear","men","wristwatch","leather wallet","loafers","blazer","beard grooming","cologne","cufflinks"],
 "digital-lifestyle":["gaming","mechanical keyboard","audio","desk setup","monitor","ergonomic","workstation","streaming","headphones"],
 "performance":["fitness","gym","training","running","boxing","sportswear","workout","cycling","activewear"],
 "adventure":["camping","hiking","outdoor gear","rugged","travel","electric bike","trekking","backpack","luggage"],
 "urban-culture":["streetwear","sneakers","oversized","cargo","hoodie","bomber jacket","skate","urban"],
 "chrome-world":["chrome","silver metallic","polished metal","stainless steel","brushed aluminium","mirror finish","reflective","industrial chrome"],
 "soft-minimalism":["minimalist","cream beige","neutral tones","natural stone","boucle","linen","travertine","light oak","scandinavian","japandi","off white","sand"],
 "dark-luxury":["dark luxury","black marble","black leather","walnut","smoked glass","charcoal","onyx","dark velvet","ebony","black and brass"],
 "colour-theory":["colourful","colorful","multicolour","multicolor","colour block","color block","rainbow","bold colours","pastel","cobalt","fuchsia","mustard"],
 "future-objects":["futuristic","innovative technology","smart","transparent tech","wireless","robot","electric","modular technology","wearable","led"],
 "mediterranean":["mediterranean","terracotta","rattan","linen","travertine","ceramic","olive wood","olive green","wicker","coastal","natural woven","seagrass","warm stone","sisal","raffia","tuscan","resort"],
 "everyday-luxury":["luxury","premium","designer","silk","leather","gold","pearl","fragrance","handcrafted","cashmere","fine jewellery","luxury skincare"],
 "architectural":["sculptural","architectural","curved","organic shape","alabaster","geometric","brutalist","modular","abstract","statement","modernist"],
 "outdoor-living":["outdoor","garden","patio","terrace","pergola","camping","sun lounger","outdoor dining","weather resistant","balcony","poolside"],
 "fashion-beauty":["fashion","beauty","skincare","makeup","designer accessories","cosmetics","fragrance","jewellery","jewelry","handbag","dress","haircare"]
};
export function mosaicThemeWords(id:string):string[]{const theme=mosaicTheme(id);return [...new Set([...theme.keywords,...(themeDiscovery[theme.id]||[])])]}
export function mosaicMatchesTheme(title:string,theme:string){const t=mosaicTheme(theme);return t.id==="all"||mentions(title,mosaicThemeWords(t.id))}
export function mosaicSchedule(themeId:string,colorId:string,category:string,term:string,fullSchedule:readonly SearchPair[]=generic,termVariants:readonly string[]=[]):SearchPair[]{
 const theme=mosaicTheme(themeId),color=mosaicColor(colorId),selected=category!=="all"&&category!=="";
 const words:readonly string[]=color.id==="all"?[""]:color.words;
 const result:SearchPair[]=[],seen=new Set<string>();
 const add=(cat:string,q:string)=>{q=q.trim();const key=cat+"|"+norm(q);if(q&&!seen.has(key)){seen.add(key);result.push([cat,q])}};
 const combine=(word:string,q:string)=>{
  if(!word||mentions(q,color.words))return q;
  // Remove conflicting basic colour adjectives from preselected aesthetic queries,
  // but preserve the object's noun, material and the user's explicit search term.
  const neutral=term?q:q.replace(/\b(?:black|white|cream|beige|silver|grey|gray|gold|brown|green|blue|pink|red|yellow|orange|purple|ivory|navy|blush|burgundy|lavender|lilac)\b\s*/gi,"").trim();
  return word+" "+(neutral||q);
 };
 const aesthetics=theme.id==="all"?[]:themeDiscovery[theme.id]||theme.keywords;
 const expand=(q:string,a:string)=>!a||mentions(q,mosaicThemeWords(theme.id))?q:a+" "+q;
 const source=fullSchedule.filter(([c])=>!selected||c===category);
 if(term){for(const q of [...new Set([term,...termVariants])]){for(const w of words)add(selected?category:"all",combine(w,q));for(const a of aesthetics)for(const w of words)add(selected?category:"all",combine(w,expand(q,a)))}return result}
 const curated=theme.queries.filter(([c])=>!selected||c===category);
 // Mix broad and specific searches from the start. Each query retains its own
 // provider cursor, so a sparse first page never blocks other product types.
 const primary=words[0]||"";
 // Put grey/gray and chrome into the earliest independent search lanes.
 const early=color.id==="silver"?["silver","grey","gray","chrome"]:words.slice(0,4);
 if(theme.id==="all"&&color.id!=="all"&&!selected)for(const w of early)add("all",w);
 for(const [cat,q] of curated)add(cat,combine(primary,q));
 const leading=source.slice(0,selected?12:14);
 if(theme.id==="all"){for(let j=0;j<leading.length;j++){const [cat,q]=leading[j];add(cat,combine(early[j%early.length]||primary,q))}}
 else{for(const [cat,q] of leading)add(cat,combine(primary,expand(q,aesthetics[0]||"")))}
 // Keep broad aliases and aesthetic keywords accessible without exhausting them
 // before category-specific results. Retain the complete catalogue schedule.
 if(!selected){
  if(theme.id==="all"&&color.id!=="all")for(const w of words)add("all",w);
  else if(theme.id!=="all")for(const a of aesthetics)for(const w of words)add("all",combine(w,a));
 }
 for(const w of words)for(const [cat,q] of curated)add(cat,combine(w,q));
 if(theme.id==="all"){for(const w of words)for(const [cat,q] of source)add(cat,combine(w,q))}
 else{
  for(const a of aesthetics)for(const [cat,q] of source)for(const w of words)add(cat,combine(w,expand(q,a)));
  for(const w of words)for(const [cat,q] of source)add(cat,combine(w,q));
 }
 const all=[...curated,...source];
 if(selected&&!all.length)for(const w of words)add(category,combine(w,category));
 return result;
}
