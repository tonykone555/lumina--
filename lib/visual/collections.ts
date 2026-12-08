export const visualCollections=[
 {id:"liquid-metal",title:"Liquid Metal",subtitle:"Chrome · Silver · Reflective",description:"Reflective finishes, polished metal and sculptural forms.",terms:["chrome table lamp","chrome chair","silver metallic handbag","stainless steel sculptural vase","chrome floor lamp","chrome side table","silver metallic sneakers","chrome mirror","polished stainless steel coffee maker","silver headphones"],match:/\b(chrome|chromed|silver|metallic|stainless steel|polished steel)\b/i,tone:"#78848b"},
 {id:"soft-living",title:"Soft Living",subtitle:"Bouclé · Cream · Curves",description:"Tactile fabrics, gentle curves and quiet neutral tones.",terms:["cream boucle chair","curved boucle sofa","ivory textured cushion","cream knit cardigan","boucle ottoman","cream lounge chair","ivory rug","cream linen bedding","curved upholstered bed","cream shoulder bag"],match:/boucl[eé]|\b(cream|ivory|curved|sherpa|teddy|knit)\b/i,tone:"#aa9580"},
 {id:"transparent-world",title:"Transparent World",subtitle:"Glass · Acrylic · Light",description:"Translucent materials and objects that let light through.",terms:["clear acrylic chair","transparent glass lamp","clear glass vase","transparent acrylic handbag","clear acrylic side table","clear glass pendant light","transparent storage","clear acrylic desk","glass coffee table","transparent phone case"],match:/\b(transparent|clear|glass|acrylic|lucite|translucent)\b/i,tone:"#758e98"},
 {id:"black-edition",title:"Black Edition",subtitle:"Black · Matte · Industrial",description:"Deep black finishes, bold silhouettes and understated technology.",terms:["matte black electric bike","black wireless headphones","matte black floor lamp","black leather handbag","black dining chair","black sunglasses","black sneakers","black coffee machine","black desk","black watch"],match:/\b(black|obsidian|noir)\b/i,tone:"#303237"},
 {id:"future-objects",title:"Future Objects",subtitle:"Space age · Sculptural · Unexpected",description:"Unconventional forms and playful, forward-looking design.",terms:["space age table lamp","futuristic sculptural chair","levitating lamp","futuristic digital clock","sculptural pendant light","space age mirror","futuristic speaker","sculptural coffee table","levitating planter","sculptural handbag"],match:/space.?age|futurist|levitat|sculptur|\b(ufo|orbital)\b/i,tone:"#8a6b8e"},
 {id:"earth-elements",title:"Earth Elements",subtitle:"Stone · Wood · Nature",description:"Natural materials, earthy textures and organic shapes.",terms:["travertine coffee table","walnut table lamp","rattan chair","linen handbag","oak desk","natural stone lamp","walnut mirror","wooden dining chair","rattan pendant light","linen clothing"],match:/travertine|walnut|rattan|linen|\b(stone|wood|wooden|oak)\b/i,tone:"#887660"}
] as const;
export type VisualCollection=typeof visualCollections[number];

/** Representative photographs from verified YNOT catalogue search responses. */
export const collectionCovers:Record<string,string>={
 "liquid-metal":"https://cdn.shopify.com/s/files/1/0355/1320/4874/files/Domo_Chrome_Mushroom_Table_Lamp363.png",
 "soft-living":"https://cdn.shopify.com/s/files/1/0613/3107/9307/files/DEQ24WES56687-220836_df0723070d3c83262b14eb885ae5f2fb_dtl_1.jpg",
 "transparent-world":"https://cdn.shopify.com/s/files/1/0700/9052/2658/files/clear-acrylic-folding-chair-modern-transparent-dining-chair-space-saving-design-6892292.png",
 "black-edition":"https://cdn.shopify.com/s/files/1/2699/8854/files/Ace_Two-Matte_Black.png",
 "future-objects":"https://cdn.shopify.com/s/files/1/0710/5386/9302/files/Space_Age_Ambient_UFO_Acrylic_Table_Lamp_orange.jpg",
 "earth-elements":"https://cdn.shopify.com/s/files/1/0613/3107/9307/files/DEQ24FER45467-214085_75409afc066d72f3ce88d050bce82764_dtl_1.jpg"
};

export type CollectionDefinition={id:string;title:string;subtitle:string;description:string;terms:readonly string[];match:RegExp;tone:string};
const colourTypes=["accent chair","table lamp","handbag","sneakers","headphones","coffee table","sofa","jacket","watch","kitchen appliance","rug","desk"];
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
export const colourCollections:CollectionDefinition[]=palettes.map(c=>({id:"colour-"+c.id,title:c.title,subtitle:c.words+" · "+c.secondary,description:"Discover "+c.title.toLowerCase()+" products across different worlds.",tone:c.tone,match:c.match,terms:[...colourTypes.map((type,i)=>(i%3===2?c.secondary:c.words)+" "+type),...["pendant light","lounge chair","accessories"].map(type=>c.secondary+" "+type)]}));
colourCollections.push({id:"colour-multicolour",title:"Multicolour",subtitle:"Rainbow · Colour block · Mixed shades",description:"Explore expressive pieces that combine multiple colours.",tone:"#9b6caf",terms:["multicolour accent chair","multicolor table lamp","rainbow rug","colour block handbag","multicolor sneakers","multicolour pendant light","color block jacket","multicolor sofa","multicolour cushion","rainbow glass vase","multicolor watch","two tone furniture","multicolour decor","colorblock accessories"],match:/multi[ -]?colou?r|rainbow|colou?r[ -]?block|two[ -]?tone|tri[ -]?colou?r|multi[ -]?tone/i});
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
 return {id:slug!,title:selected.map(c=>c.title).join(" + "),subtitle:"Your palette · Match any selected colour",description:"Discover products that match at least one of your selected colours.",tone:selected[0].tone,terms:[...new Set(terms)],match:new RegExp(selected.map(c=>"(?:"+c.match.source+")").join("|"),"i")};
}
