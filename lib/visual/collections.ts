export const visualCollections=[
 {id:"liquid-metal",title:"Liquid Metal",subtitle:"Chrome · Silver · Reflective",description:"Reflective finishes, polished metal and sculptural forms.",terms:["chrome table lamp","chrome chair","silver metallic handbag","stainless steel sculptural vase","chrome floor lamp","chrome side table","silver metallic sneakers","chrome mirror","polished stainless steel coffee maker","silver headphones"],match:/\b(chrome|chromed|silver|metallic|stainless steel|polished steel)\b/i,tone:"#78848b"},
 {id:"soft-living",title:"Soft Living",subtitle:"Bouclé · Cream · Curves",description:"Tactile fabrics, gentle curves and quiet neutral tones.",terms:["cream boucle chair","curved boucle sofa","ivory textured cushion","cream knit cardigan","boucle ottoman","cream lounge chair","ivory rug","cream linen bedding","curved upholstered bed","cream shoulder bag"],match:/boucl[eé]|\b(cream|ivory|curved|sherpa|teddy|knit)\b/i,tone:"#aa9580"},
 {id:"transparent-world",title:"Transparent World",subtitle:"Glass · Acrylic · Light",description:"Translucent materials and objects that let light through.",terms:["clear acrylic chair","transparent glass lamp","clear glass vase","transparent acrylic handbag","clear acrylic side table","clear glass pendant light","transparent storage","clear acrylic desk","glass coffee table","transparent phone case"],match:/\b(transparent|clear|glass|acrylic|lucite|translucent)\b/i,tone:"#758e98"},
 {id:"black-edition",title:"Black Edition",subtitle:"Black · Matte · Industrial",description:"Deep black finishes, bold silhouettes and understated technology.",terms:["matte black electric bike","black wireless headphones","matte black floor lamp","black leather handbag","black dining chair","black sunglasses","black sneakers","black coffee machine","black desk","black watch"],match:/\b(black|obsidian|noir)\b/i,tone:"#303237"},
 {id:"future-objects",title:"Future Objects",subtitle:"Space age · Sculptural · Unexpected",description:"Unconventional forms and playful, forward-looking design.",terms:["space age table lamp","futuristic sculptural chair","levitating lamp","futuristic digital clock","sculptural pendant light","space age mirror","futuristic speaker","sculptural coffee table","levitating planter","sculptural handbag"],match:/space.?age|futurist|levitat|sculptur|\b(ufo|orbital)\b/i,tone:"#8a6b8e"},
 {id:"earth-elements",title:"Earth Elements",subtitle:"Stone · Wood · Nature",description:"Natural materials, earthy textures and organic shapes.",terms:["travertine coffee table","walnut table lamp","rattan chair","linen handbag","oak desk","natural stone lamp","walnut mirror","wooden dining chair","rattan pendant light","linen clothing"],match:/travertine|walnut|rattan|linen|\b(stone|wood|wooden|oak)\b/i,tone:"#887660"},
 {id:"retro-future",title:"Retro Future",subtitle:"Orange · Chrome · Space age",description:"Retro silhouettes with futuristic finishes and bold accents.",terms:["space age orange lamp","retro chrome chair","orange retro sofa","chrome mushroom lamp","retro futuristic speaker","space age pendant light","orange retro clock","retro metallic handbag","chrome retro side table","space age mirror"],match:/space[ -]?age|retro|\b(orange|chrome|mushroom)\b/i,tone:"#b16d43"},
 {id:"midnight-luxe",title:"Midnight Luxe",subtitle:"Black · Gold · Velvet",description:"Dark finishes, warm metallic details and plush textures.",terms:["black gold table lamp","black velvet sofa","black brass pendant light","black gold mirror","black velvet chair","black gold handbag","black marble coffee table","gold black watch","black brass floor lamp","black gold side table"],match:/\b(black|noir|gold|brass|velvet|onyx)\b/i,tone:"#4e4033"},
 {id:"coastal-calm",title:"Coastal Calm",subtitle:"Ivory · Blue · Rattan",description:"Airy coastal shades, woven textures and relaxed shapes.",terms:["blue ivory rug","white rattan chair","blue linen sofa","natural rattan pendant light","ivory linen bedding","blue ceramic vase","white oak side table","blue woven handbag","coastal table lamp","rattan outdoor lounge chair"],match:/\b(blue|ivory|white|linen|rattan|coastal|woven)\b/i,tone:"#8ba2b0"},
 {id:"warm-minimal",title:"Warm Minimal",subtitle:"Beige · Oak · Travertine",description:"A restrained palette of soft neutrals, pale timber and natural stone.",terms:["travertine coffee table","beige minimalist sofa","oak lounge chair","cream linen pendant light","travertine table lamp","beige leather handbag","oak bedside table","cream textured rug","sand ceramic vase","natural oak desk"],match:/\b(beige|sand|cream|oak|travertine|linen|minimalist)\b/i,tone:"#b5a28a"},
 {id:"botanical-living",title:"Botanical Living",subtitle:"Olive · Walnut · Organic",description:"Earthy greens, rich wood and natural forms.",terms:["olive green velvet chair","sage green sofa","walnut coffee table","olive green pendant light","green ceramic vase","walnut floor lamp","green woven rug","sage linen bedding","olive leather handbag","organic walnut mirror"],match:/\b(olive|sage|green|walnut|organic|botanical)\b/i,tone:"#63754b"},
 {id:"candy-pop",title:"Candy Pop",subtitle:"Pink · Lilac · Yellow",description:"Playful pastel shades and expressive statement pieces.",terms:["pink accent chair","lilac table lamp","yellow sculptural chair","pastel pink sofa","lavender handbag","yellow pendant light","pink ceramic vase","lilac sneakers","pastel yellow rug","pink retro speaker"],match:/\b(pink|lilac|lavender|yellow|pastel|blush|mustard)\b/i,tone:"#c88fae"},
 {id:"after-dark",title:"After Dark",subtitle:"Smoked glass · LED · Charcoal",description:"Atmospheric lighting, smoky finishes and illuminated technology.",terms:["smoked glass pendant light","black LED floor lamp","charcoal lounge chair","ambient LED table lamp","smoked glass coffee table","black RGB speaker","charcoal rug","smoked glass mirror","LED wall light","black illuminated desk"],match:/smok(?:ed|y)|\b(led|rgb|ambient|charcoal|illuminated|black)\b/i,tone:"#424653"},
 {id:"cobalt-chrome",title:"Cobalt & Chrome",subtitle:"Cobalt · Silver · Glass",description:"Electric blues meet reflective metal and clear glass.",terms:["cobalt blue table lamp","blue chrome chair","silver metallic handbag","cobalt blue sofa","chrome floor lamp","blue glass pendant light","silver headphones","cobalt blue sneakers","chrome side table","blue glass vase"],match:/\b(cobalt|blue|silver|chrome|metallic|glass)\b/i,tone:"#385a9c"}
] as const;
export type VisualCollection=typeof visualCollections[number];

/** Representative photographs from verified YNOT catalogue search responses. */
export const collectionCovers:Record<string,string>={
 "liquid-metal":"https://cdn.shopify.com/s/files/1/0355/1320/4874/files/Domo_Chrome_Mushroom_Table_Lamp363.png",
 "soft-living":"https://cdn.shopify.com/s/files/1/0613/3107/9307/files/DEQ24WES56687-220836_df0723070d3c83262b14eb885ae5f2fb_dtl_1.jpg",
 "transparent-world":"https://cdn.shopify.com/s/files/1/0700/9052/2658/files/clear-acrylic-folding-chair-modern-transparent-dining-chair-space-saving-design-6892292.png",
 "black-edition":"https://cdn.shopify.com/s/files/1/2699/8854/files/Ace_Two-Matte_Black.png",
 "future-objects":"https://cdn.shopify.com/s/files/1/0710/5386/9302/files/Space_Age_Ambient_UFO_Acrylic_Table_Lamp_orange.jpg",
 "earth-elements":"https://cdn.shopify.com/s/files/1/0613/3107/9307/files/DEQ24FER45467-214085_75409afc066d72f3ce88d050bce82764_dtl_1.jpg",
 "retro-future":"https://cdn.shopify.com/s/files/1/0253/3752/8367/products/1684.jpg",
 "midnight-luxe":"https://cdn.shopify.com/s/files/1/0957/3354/7347/files/1678193109-50963300.jpg",
 "coastal-calm":"https://cdn.shopify.com/s/files/1/0864/2114/files/C-443-Blue-Gray-Ivory-20_x30_Oval-OnWood.jpg",
 "warm-minimal":"https://cdn.shopify.com/s/files/1/0613/3107/9307/files/DEQ21WES09758-166422_e6b7bad0bcd0db5c6d4426930b8b76b2_dtl_1.jpg",
 "botanical-living":"https://cdn.shopify.com/s/files/1/0540/2827/1781/files/DSC_1453_1.jpg",
 "candy-pop":"https://cdn.shopify.com/s/files/1/0609/3094/9367/files/sculptural-boucle-accent-chair-series-with-arched-back-in-lavender-coral-pink-an-5502.webp",
 "after-dark":"https://cdn.shopify.com/s/files/1/0703/9526/5338/files/gunes-3-piece-modern-smoked-globe-glass-plafonier-chandelier-1.avif",
 "cobalt-chrome":"https://cdn.shopify.com/s/files/1/0838/4023/7833/files/E90FEEA5-6DF2-4B3F-97C3-A7A51FD57DE9.jpg"
};

export type CollectionDefinition={id:string;title:string;subtitle:string;description:string;terms:readonly string[];match:RegExp;tone:string};
const colourTypes=["accent chair","table lamp","pendant light","lounge chair","sofa","rug","coffee table","handbag","sneakers","jacket","ceramic vase","cushion","floor lamp","dining chair","side table","throw blanket","bedding","mirror","wall light","sunglasses","watch","headphones","backpack","suitcase","desk","ottoman","bar stool","dining table","outdoor chair","planter","storage basket","curtains","dinnerware","kettle","toaster","coffee maker","glassware","cutlery","serving tray","wall clock","phone case","speaker","keyboard","mouse","desk organizer","desk lamp","tote bag","wallet","crossbody bag","boots","dress","shirt","knit sweater","scarf","coat","hat","sandal","water bottle","yoga mat","bike helmet","hair accessory","bath towel","bedside table","bench","bookcase","console table"];
const shades:Record<string,string[]>={white:["ivory","off white","ecru","pearl white"],beige:["cream","sand","taupe","oatmeal"],black:["matte black","noir","obsidian"],grey:["charcoal","graphite","slate","grey"],brown:["cognac","caramel","chestnut","tan"],red:["burgundy","crimson","scarlet","cherry red","wine red","ruby red","brick red"],orange:["terracotta","burnt orange","coral","apricot orange","peach orange","rust orange","tangerine"],yellow:["mustard yellow","butter yellow","lemon yellow","sunflower yellow","ochre","golden yellow","amber yellow"],green:["olive green","sage green","emerald green","forest green","mint green"],blue:["navy blue","cobalt blue","indigo","sky blue","azure"],purple:["lilac","lavender","violet","mauve"],pink:["blush pink","fuchsia","dusty rose","rose pink"],silver:["chrome","polished steel","metallic silver"],gold:["brass","champagne gold","antique gold"]};
const french:Record<string,string[]>={white:["blanc","ivoire"],beige:["beige","sable"],black:["noir"],grey:["gris","anthracite"],brown:["marron","brun"],red:["rouge","bordeaux","rouge brique","rouge cerise"],orange:["orange","terre cuite","corail","abricot"],yellow:["jaune","jaune moutarde","jaune citron","ocre","jaune soleil"],green:["vert","vert sauge"],blue:["bleu","bleu marine"],purple:["violet","lilas","mauve"],pink:["rose poudré","rose pâle","fuchsia"],silver:["argenté","chromé"],gold:["doré","laiton"]};
const translations:Record<string,string[]>={red:["rot","rojo","rosso","rood"],orange:["naranja","arancione","oranje","mandarin orange"],yellow:["gelb","amarillo","giallo","geel","saffron yellow"],green:["verde","grün"],blue:["azul","blau"],pink:["rosa"],white:["blanco","weiß"],black:["negro","schwarz"]};
const frenchTypes=["fauteuil","lampe de table","suspension","canapé","tapis","table basse","sac à main","chaise","vase","coussin","lampadaire","valise","manteau","basket"];
function expandedColourMatch(id:string,base:RegExp):RegExp{
 const words=[...(shades[id]||[]),...(french[id]||[]),...(translations[id]||[])].filter(w=>/^[\p{L} -]+$/u.test(w));
 return new RegExp("(?:"+base.source+")|(?<![\\p{L}\\p{N}])(?:"+words.map(w=>w.replace(/ /g,"[ -]")).join("|")+")(?![\\p{L}\\p{N}])","iu");
}
function colourDiscoveryTerms(id:string,word:string,secondary:string):string[]{
 const aliases=[...new Set([secondary,...(shades[id]||[])])];
 const terms=[word,aliases[0],(french[id]||[word])[0],word+" upholstered chair",word+" velvet sofa",word+" painted lamp",word+" ceramic vase",word+" leather bag","chair with "+word+" upholstery","lamp with "+word+" finish","rug in "+word,word+" coloured glass",word+" fabric furniture",...colourTypes.map((type,i)=>(i%4===2?aliases[i%aliases.length]:word)+" "+type)];
 for(const [i,shade] of aliases.entries())for(let j=0;j<4;j++)terms.push(shade+" "+colourTypes[(i*5+j*7)%colourTypes.length]);
 for(const [i,type] of frenchTypes.entries())terms.push(type+" "+(french[id]||[word])[i%(french[id]||[word]).length]);
 return [...new Set(terms)];
}
const palettes=[
 {id:"white",title:"White & Ivory",tone:"#eeebe5",words:"white",match:/\b(white|ivory|off[ -]white|ecru|pearl white)\b/i,secondary:"ivory"},
 {id:"beige",title:"Beige & Sand",tone:"#c8b095",words:"beige",match:/\b(beige|sand|taupe|oatmeal|cream)\b/i,secondary:"cream"},
 {id:"black",title:"Black",tone:"#232326",words:"black",match:/\b(black|noir|obsidian|ebony)\b/i,secondary:"matte black"},
 {id:"grey",title:"Grey & Charcoal",tone:"#858991",words:"grey",match:/\b(gr[ae]y|charcoal|graphite|slate)\b/i,secondary:"charcoal"},
 {id:"brown",title:"Brown & Cognac",tone:"#81543c",words:"brown",match:/\b(brown|cognac|tan|chocolate|caramel)\b/i,secondary:"cognac"},
 {id:"red",title:"Red & Burgundy",tone:"#a82139",words:"red",match:/\b(red|burgundy|crimson|scarlet|maroon|bordeaux)\b/i,secondary:"burgundy"},
 {id:"orange",title:"Orange & Terracotta",tone:"#cc6d36",words:"orange",match:/\b(orange|terracotta|rust|burnt orange)\b/i,secondary:"terracotta"},
 {id:"yellow",title:"Yellow",tone:"#edc54a",words:"yellow",match:/\b(yellow|mustard|lemon|ochre)\b/i,secondary:"mustard"},
 {id:"green",title:"Green & Olive",tone:"#597747",words:"green",match:/\b(green|olive|sage|emerald|forest green)\b/i,secondary:"sage"},
 {id:"blue",title:"Blue & Navy",tone:"#325ea2",words:"blue",match:/\b(blue|navy|cobalt|indigo|azure)\b/i,secondary:"navy"},
 {id:"purple",title:"Purple & Lilac",tone:"#8363a2",words:"purple",match:/\b(purple|lilac|lavender|violet|plum|mauve)\b/i,secondary:"lilac"},
 {id:"pink",title:"Pink & Rose",tone:"#d58fa7",words:"pink",match:/\b(pink|blush|fuchsia|dusty rose|rose pink)\b/i,secondary:"blush"},
 {id:"silver",title:"Silver & Chrome",tone:"#b8c0c6",words:"silver",match:/\b(silver|chrome|chromed|polished steel)\b/i,secondary:"chrome"},
 {id:"gold",title:"Gold & Brass",tone:"#bd9850",words:"gold",match:/\b(gold|golden|brass|champagne gold)\b/i,secondary:"brass"}
] as const;
export const colourCollections:CollectionDefinition[]=palettes.map(c=>({id:"colour-"+c.id,title:c.title,subtitle:c.words+" · "+c.secondary,description:"Discover "+c.title.toLowerCase()+" products across different worlds.",tone:c.tone,match:expandedColourMatch(c.id,c.match),terms:colourDiscoveryTerms(c.id,c.words,c.secondary)}));
colourCollections.push({id:"colour-multicolour",title:"Multicolour",subtitle:"Rainbow · Colour block · Mixed shades",description:"Explore expressive pieces that combine multiple colours.",tone:"#9b6caf",terms:[...colourTypes.map((t,i)=>["multicolour","multicolor","rainbow","colour block","two tone"][i%5]+" "+t),...frenchTypes.map(t=>t+" multicolore")],match:/multi[ -]?colou?r|rainbow|colou?r[ -]?block|two[ -]?tone|tri[ -]?colou?r|multi[ -]?tone/i});
export const collectionColourBackground=(id:string,tone:string)=>id==="colour-multicolour"?"linear-gradient(135deg,#d94e64 0%,#e6a650 22%,#e6d65d 36%,#65a771 53%,#507dc8 72%,#9464b1 90%)":tone;
export const allCollections:readonly CollectionDefinition[]=[...visualCollections,...colourCollections];

/** A small, curated combination of colours. Match ANY selected colour. */
export const MAX_PALETTE_COLOURS=5;
export function paletteIds(slug?:string):string[]{
 if(!slug?.startsWith("palette-"))return colourCollections.some(c=>c.id===slug)?[slug!]:[];
 const ids=slug.slice(8).split("~").map(s=>"colour-"+s);
 if(ids.length<2||ids.length>MAX_PALETTE_COLOURS||new Set(ids).size!==ids.length||ids.some(id=>!colourCollections.some(c=>c.id===id)))return [];
 return ids;
}
export function paletteSlug(ids:readonly string[]):string{
 const valid=[...new Set(ids)].filter(id=>colourCollections.some(c=>c.id===id)).slice(0,MAX_PALETTE_COLOURS);
 return valid.length===1?valid[0]:valid.length>1?"palette-"+valid.map(id=>id.slice(7)).join("~"):"colours";
}
export function getCollection(slug?:string):CollectionDefinition|undefined{
 const direct=allCollections.find(c=>c.id===slug);if(direct)return direct;
 const ids=paletteIds(slug);if(ids.length<2)return undefined;
 const selected=ids.map(id=>colourCollections.find(c=>c.id===id)!);
 const terms:string[]=[];for(let i=0;i<Math.max(...selected.map(c=>c.terms.length));i++)for(const c of selected){if(c.terms[i])terms.push(c.terms[i])}
 return {id:slug!,title:selected.map(c=>c.title).join(" + "),subtitle:"Your palette · Match any selected colour",description:"Discover products that match at least one of your selected colours.",tone:selected[0].tone,terms:[...new Set(terms)],match:new RegExp(selected.map(c=>"(?:"+c.match.source+")").join("|"),"iu")};
}

/** Build live queries for the selected collection, without dropping its colours or aesthetic.
 * Indexed discovery uses the product query directly and applies the same collection match.
 */
export function collectionResearchTerms(slug:string,query:string,variants:readonly string[]=[]):string[]{
 const collection=getCollection(slug);if(!collection)return [];
 const product=query.trim().replace(/\s+/g," ");if(!product)return [...collection.terms];
 const colours=paletteIds(slug).map(id=>colourCollections.find(c=>c.id===id)).filter((c):c is CollectionDefinition=>Boolean(c));
 const groups=colours.length?colours.map(c=>c.id==="colour-multicolour"?["multicolour","multicolor","rainbow","colour block"]:[...new Set([...c.subtitle.split("·").map(s=>s.trim()).filter(Boolean),...(shades[c.id.slice(7)]||[]).slice(0,4),...(french[c.id.slice(7)]||[]).slice(0,2)])]):[collection.subtitle.split("·").map(s=>s.trim()).filter(Boolean)];
 const productTerms=[...new Set([product,...variants.map(v=>v.trim()).filter(Boolean)])].slice(0,8);
 const terms:string[]=[];
 for(const q of productTerms)for(let i=0;i<Math.max(...groups.map(g=>g.length));i++)for(const group of groups){const modifier=group[i];if(modifier)terms.push(modifier.toLowerCase()+" "+q)}
 return [...new Set(terms)].slice(0,240);
}


// Colour evidence is consumed server-side. Do not equate an incidental
// mention ("pairs with red", "available in yellow") with the product itself.
export type CollectionEvidence={id:string;method:"title"|"variant"|"description"|"merchant-image-name"|"colour-tag";colourId?:string};
const uncertainObject=/\b(?:juice|flavou?r|fragrance|perfume|supplement|scent|essential oil|recipe|seed|fruit|extract|wine|tea|shampoo|serum|soap|candle scent)\b/i;
const unrelated=/\b(?:available in|comes in|choose|options?|various|assorted|other colou?rs?|pairs? (?:well |beautifully |perfectly )?with|works? (?:well )?with|goes? (?:well )?with|styled with|compatible with|match(?:es|ing)? with|complement(?:s|ing)?|contrast(?:s|ing)? with|inspired by|shown with|background|not available|not colou?red|without|avoid|instead of|sold separately|can be|may be|disponible en|choix|assorti[eé]?|s'accorde|se marie|autres couleurs)\b/i;
function colourOf(slug:string,value:string):string|null{
 const selected=paletteIds(slug);
 const normalized=value.replace(/\bgolden yellow\b/gi,"yellow").replace(/\brose gold\b/gi,"gold").replace(/\bcoral pink\b/gi,"pink");
 const matches=colourCollections.filter(c=>c.match.test(normalized));
 // A single colour or several consistently selected colours are acceptable.
 if(!matches.length||matches.some(c=>!selected.includes(c.id)))return null;
 return matches[0].id;
}
function noConflictingTitle(slug:string,title:string){
 return !uncertainObject.test(title)&&!colourCollections.some(c=>!paletteIds(slug).includes(c.id)&&c.match.test(title));
}
export function collectionImageColour(slug:string,title:string,image:string):string|null{
 if(!paletteIds(slug).length||!noConflictingTitle(slug,title))return null;
 try{
  const path=new URL(image).pathname;
  const filename=decodeURIComponent(path.split("/").pop()||"").replace(/\.[a-z0-9]+$/i,"").replace(/([a-z])([A-Z])/g,"$1 $2").replace(/[_-]+/g," ");
  if(!filename||/\b(?:swatch|background|size chart|banner|logo|palette|color chart|colour chart|option chart|packaging)\b/i.test(filename))return null;
  return colourOf(slug,filename);
 }catch{return null}
}
export function collectionDescriptionColour(slug:string,title:string,description:string):string|null{
 if(!paletteIds(slug).length||!noConflictingTitle(slug,title)||!description)return null;
 const plain=description.slice(0,12000).replace(/<\/(?:p|li|div|tr|dd|ul|ol)>|<br\s*\/?>/gi,"\n").replace(/<[^>]*>/g," ").replace(/&nbsp;|&#160;/g," ").replace(/&amp;/g,"&");
 const clauses=plain.split(/[\n.;!?|]+/).map(x=>x.trim()).filter(Boolean);
 const evidence:string[]=[];
 for(const clause of clauses){
  if(unrelated.test(clause)||/\b(?:not|no|non|pas de|sans)\b/i.test(clause))continue;
  // Explicit colour specification or finish/material directly describing this item.
  const labelled=clause.match(/(?:^|[\s,])(?:colou?r(?:way)?|couleur|coloris|farbe|colore|kleur)\s*[:=]\s*([^;|]{1,120})/i);
  if(labelled){
   const value=labelled[1].split(/[,]\s*(?:size|material|weight|dimensions|taille|mati[eè]re)\s*[:=]/i)[0];
   if(!/\b(?:or|ou|and\/or)\b/i.test(value))evidence.push(value);
   continue;
  }
  const finish=clause.match(/\b(?:finished|upholstered|painted|coated|dyed|crafted|wrapped|covered|dressed|rendered)\s+in\s+(?:a\s+|an\s+)?([^,;]{1,100})|\b(?:finish|upholstery|fabric|fini|finition|revêtement)\s*[:=]\s*([^,;]{1,100})|\b(?:finition|revêtement|peint[e]?|recouvert[e]?|habill[eé]e?)\s+en\s+([^,;]{1,100})/i);
  if(finish){evidence.push(finish.slice(1).find(Boolean)||"");continue}
  // Common supplier wording: "features a rich red finish", "the colour
  // is blue", "in a soft yellow shade", "ce fauteuil est rouge".
  const property=clause.match(/\b(?:colou?r(?:way)?|shade|hue|couleur|coloris|teinte|farbe|colore|kleur)\s+(?:is|est|in|of|de|en)\s+([^,;]{1,70})/i);
  if(property){evidence.push(property[1]);continue}
  const attribute=clause.match(/\b(?:features?|has|with|in|offering|boasts?|sporting|adorned with|avec|dot[eé]e? de|en)\s+(?:a |an |the |un |une |du |de la )?((?:[\p{L}-]+\s+){1,5}(?:finish|upholstery|hue|tone|shade|colou?r|fabric|velvet|linen|leather|ceramic|metal|plastic|glass|lacquer|finition|teinte|couleur|velours|cuir|tissu|coton|c[eé]ramique))\b/iu);
  if(attribute){evidence.push(attribute[1]);continue}
  // Direct product description in Romance-language adjective order, or
  // "the chair is red". Avoid arbitrary colour mentions elsewhere.
  const predicate=clause.match(/\b(?:chair|sofa|lamp|bag|rug|dress|jacket|table|vase|cushion|suitcase|fauteuil|canap[eé]|lampe|sac|tapis|chaise|robe|vase)\s+(?:(?:is|est|en|de couleur|coloris)\s+)((?:[\p{L}-]+\s*){1,4})(?=[,;.]|$)/iu);
  if(predicate&&colourOf(slug,predicate[1])){evidence.push(predicate[1]);continue}
  // A direct adjective before the product or its material in descriptive text.
  if(/\b(?:this|the|our|these|a|an|ce|cette|notre|un|une)\b/i.test(clause)&&/\b(?:velvet|linen|leather|ceramic|cotton|fabric|metal|plastic|glass|wood|chair|sofa|lamp|bag|rug|dress|jacket|table|vase|cushion|suitcase|fauteuil|canap[eé]|lampe|sac|tapis|velours|cuir|coton|c[eé]ramique)\b/i.test(clause)){
   // Only the adjacent colour + item/material; not the rest of the sentence.
   const phrase=clause.match(/\b(?:this|the|our|these|a|an|ce|cette|notre|un|une)\s+((?:[\p{L}-]+\s+){1,4}(?:velvet|linen|leather|ceramic|cotton|fabric|metal|plastic|glass|wood|chair|sofa|lamp|bag|rug|dress|jacket|table|vase|cushion|suitcase|fauteuil|canap[eé]|lampe|sac|tapis|velours|cuir|coton|c[eé]ramique))\b/iu);
   if(phrase)evidence.push(phrase[1]);
  }
 }
 if(!evidence.length)return null;
 // Reject conflicting specifications rather than selecting a convenient shade.
 return colourOf(slug,evidence.join(" "));
}
export function collectionTagColour(slug:string,title:string,tags:unknown):string|null{
 if(!paletteIds(slug).length||!noConflictingTitle(slug,title)||!Array.isArray(tags))return null;
 const bare=new Set([...palettes.flatMap(p=>[p.words,p.secondary,...(shades[p.id]||[]),...(french[p.id]||[]),...(translations[p.id]||[])]),"gray","maroon","crimson","scarlet","rust","ochre","lemon","mustard","rainbow","multicolour","multicolor","two tone","colour block"].map(x=>x.toLowerCase().replace(/[-_]+/g," ")));
 const designated:string[]=[];
 for(const raw of tags){
  if(typeof raw!=="string")continue;
  const tag=raw.trim().toLowerCase();
  const explicit=tag.match(/^(?:colou?r(?:way)?|couleur|coloris|farbe|colore|kleur)\s*[:=_-]\s*(.+)$/i);
  if(explicit){if(!/\b(?:or|ou|and\/or)\b/i.test(explicit[1]))designated.push(explicit[1].replace(/[-_]+/g," "));continue}
  const normalized=tag.replace(/[-_]+/g," ").replace(/\s+/g," ");
  if(bare.has(normalized))designated.push(normalized);
 }
 return designated.length?colourOf(slug,designated.join(" ")):null;
}

// The same cached YNOT index serves every product search. Search original
// titles, genuine descriptions, intent tags and available variant names.
const queryWords=(q:string)=>q.normalize("NFKD").replace(/\p{M}/gu,"").toLowerCase().replace(/(?:under|below|less than|up to|max|over|above|more than|at least|min)\s*(?:€|eur|£|gbp|\$|usd)?\s*\d+(?:[.,]\d+)?/gi," ").match(/[\p{L}\p{N}]+/gu)?.filter(w=>w.length>1&&!["please","find","show","me","the","for","with","and","some","want","need","looking","products","product"].includes(w))||[];
const singularQueryWord=(w:string)=>w.endsWith("ies")?w.slice(0,-3)+"y":/(?:sses|ches|shes|xes|zzes)$/.test(w)?w.slice(0,-2):w.length>3&&w.endsWith("s")&&!/(?:ss|us|is)$/.test(w)?w.slice(0,-1):w;
export function collectionProductQueryMatches(query:string,alternatives:readonly string[],product:{title?:string;brand?:string;description?:string;tags?:unknown;variants?:unknown[]}):boolean{
 if(!query.trim())return true;
 const tags=Array.isArray(product.tags)?product.tags.filter((t):t is string=>typeof t==="string"):[];
 const variants=Array.isArray(product.variants)?product.variants.flatMap((v:any)=>v&&v.available!==false?[String(v.label||v.title||""),...(Array.isArray(v.selectedOptions)?v.selectedOptions.flatMap((o:any)=>[String(o?.name||""),String(o?.value||"")]):[])]:[]):[];
 const text=[product.title,product.brand,product.description,...tags,...variants].filter(Boolean).join(" ");
 const tokens=new Set(queryWords(text).map(singularQueryWord));
 const groups=[query,...alternatives].map(q=>queryWords(q).map(singularQueryWord)).filter(x=>x.length);
 return !groups.length||groups.some(group=>group.every(word=>tokens.has(word)));
}

