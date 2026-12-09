// Deterministic, source-only formatting across catalogue categories.
// Explicit supplier headings take precedence over keyword classification.
type Group = "overview"|"details"|"dimensions"|"materials"|"size"|"ingredients"|"skin"|"benefits"|"usage"|"safety"|"energy"|"technical"|"power"|"compatibility"|"installation"|"comfort"|"care"|"warranty"|"contents"|"nutrition";
const fields: [Group,string][] = [
 ["overview","summary|overview|description|about this product|product description|description du produit|descripción"],
 ["details","product details|product specifications|specifications|product information|product type|model(?: number)?|style|design|colou?r(?: options)?|details"],
 ["dimensions","overall dimensions|product dimensions|package dimensions|dimensions|measurements|seat height|seat depth|overall height|diameter|width|depth|height|weight capacity|maximum load|net weight|weight|length|medidas|dimensiones|largeur|hauteur|poids"],
 ["size","size(?: guide| chart| range)?|available sizes|fit(?: and sizing)?|sizing|volume|capacity|net content|net volume|taille|pointure|contenance|talla"],
 ["materials","materials? (?:and|&) finish|fabric composition|fabric content|composition|materials?|fabric|finish|lining|outer material|construction|metal type|matériaux|matière|materiales|tejido"],
 ["ingredients","full ingredient list|active ingredients|key ingredients|ingredients(?: list)?|inci|formulation|formula|texture|ingredient list|ingrédients|ingredientes|fórmula"],
 ["skin","skin type(?:s)?|hair type(?:s)?|skin concerns?|hair concerns?|ideal for|suitable for|recommended for|skin compatibility|type de peau|tipo de piel"],
 ["benefits","key features?|key benefits?|main benefits?|benefits|features|what it does|results|advantages|bienfaits|beneficios"],
 ["usage","directions for use|instructions for use|how to use|how to apply|application|usage instructions|recommended use|dosage|directions|mode d'emploi|conseils d'utilisation|modo de uso"],
 ["safety","safety information|safety warnings?|warning[s]?|precautions?|caution[s]?|contraindications?|allergen(?:s| information)?|age recommendations?|age range|age suitability|safety standards?|avertissements?|advertencias"],
 ["energy","bulb type|bulb included|light source|wattage|voltage|colou?r temperature|lumens|energy rating|dimmable|cri|beam angle|ip rating"],
 ["technical","technical specifications|technical details|processor|chipset|ram|memory|storage|display|screen size|resolution|refresh rate|connectivity|bluetooth version|wireless standard|ports|interface|frequency response|driver size|sensor|water resistance|waterproof rating|operating system|performance|speed|resistance levels?|motor power"],
 ["power","battery life|battery capacity|battery type|battery|charging time|charging|power supply|power consumption|input power|output power|power rating"],
 ["compatibility","compatible devices|device compatibility|vehicle compatibility|compatibility|compatible with|supported devices|system requirements|requirements"],
 ["installation","installation instructions|installation|mounting|assembly instructions|assembly|setup|montage|instalación"],
 ["comfort","comfort|seating|support|adjustability|ergonomics"],
 ["care","care instructions|washing instructions|cleaning instructions|maintenance|storage instructions|care|entretien|lavage|instrucciones de cuidado"],
 ["warranty","manufacturer warranty|supplier warranty|warranty|guarantee|garantie|garantía"],
 ["contents","what's included|what is included|package contents|box contents|in the box|included accessories|included items|set includes|package includes"],
 ["nutrition","nutrition facts|nutritional information|nutrition|serving size|calories|protein|carbohydrates|fat content"]
];
const headingSource=fields.map(([,pattern])=>pattern).join("|");
const inlineHeading=new RegExp("\\b("+headingSource.replace("|care|","|")+ ")\\s*[:：]","gi");
const standaloneHeading=new RegExp("^("+headingSource+")\\s*[:：]?$","i");
const headingAtStart=new RegExp("^("+headingSource+")\\s*[:：]\\s*","i");
// Supplier exports frequently flatten uppercase section headings without a colon.
const capsHeading=/\b(PRODUCT DETAILS|PRODUCT SPECIFICATIONS|KEY FEATURES?|KEY BENEFITS?|HOW TO USE|INGREDIENTS|SUMMARY|OVERVIEW|NUTRITION FACTS|CARE INSTRUCTIONS|PACKAGE CONTENTS|TECHNICAL SPECIFICATIONS|WARNINGS)\b(?:\s*[:：])?(?=\s|$)/g;
function fieldGroup(label:string):Group|undefined{return fields.find(([,p])=>new RegExp("^(?:"+p+")$","i").test(label))?.[0]}
export function formatProductDescription(raw: unknown, title="", category=""){
 const clean=String(raw??"").slice(0,24000).replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi," ").replace(/<br\s*\/?>|<\/?(?:p|div|li|ul|ol|h[1-6]|tr|td|th|section|dt|dd)\b[^>]*>/gi,"\n").replace(/<[^>]*>/g," ").replace(/&(?:nbsp|#160);/gi," ").replace(/&amp;/gi,"&").replace(/&quot;|&#34;/gi,'"').replace(/&#39;|&apos;/gi,"'").replace(/&times;/gi,"×").replace(/&deg;/gi,"°").replace(/[ \t]+/g," ").trim();
 const context=title+" "+category;
 const beauty=/\b(?:beauty|skincare|skin care|cosmetics?|serum|ampoule|moisturi[sz]er|cleanser|shampoo|conditioner|haircare|sunscreen|makeup|lipstick|perfume|fragrance|toner|face cream|skin1004)\b/i.test(context);
 const fashion=/\b(?:fashion|clothing|apparel|dress|shirt|trousers|jeans|shoes?|sneakers?|jacket|hoodie|swimwear|lingerie|jewell?ery|necklace|ring|bracelet|earrings?)\b/i.test(context);
 const lighting=!beauty&&/\b(?:lamp|lamps|lighting|pendant light|chandelier|sconce|luminaire|lustre|applique|lámpara|lampe|éclairage|leuchte)\b/i.test(context);
 const tech=/\b(?:tech|electronics?|electrical|speaker|headphones?|earbuds?|phone|laptop|computer|monitor|camera|charger|smartwatch|electric|gadget|projector)\b/i.test(context);
 const furniture=/\b(?:chair|sofa|couch|table|stool|bench|bed|armchair|fauteuil|chaise|canapé|silla|mesa|sillón)\b/i.test(title);
 const food=/\b(?:food|nutrition|supplement|protein powder|snack|beverage)\b/i.test(context);
 const buckets: Record<Group,string[]>={overview:[],details:[],dimensions:[],materials:[],size:[],ingredients:[],skin:[],benefits:[],usage:[],safety:[],energy:[],technical:[],power:[],compatibility:[],installation:[],comfort:[],care:[],warranty:[],contents:[],nutrition:[]};
 const seen=new Set<string>();
 const noise=/\b(?:our promise to you|white glove|our trusted teams|our commitment|from our heart to your home|contact us|if you have any questions|subscribe|newsletter|add to cart|buy now|shipping and refunds|shipping policy|returns policy|refund policy|free shipping|free delivery|checkout|payment methods|secure payments|customer service|all rights reserved|limited time offer)\b|[\w.+-]+@[\w.-]+\.[a-z]{2,}/i;
 const route=(group:Group,label=""):Group=>{
  if(group==="energy"&&!lighting)return /wattage|voltage|energy rating/i.test(label)?"power":"technical";
  if(group==="materials"&&beauty&&/composition/i.test(label))return "ingredients";
  if(group==="size"&&/capacity/i.test(label)&&/\b(?:tech|electronics?|computer|laptop|phone|tablet|power bank|battery)\b/i.test(context))return "technical";
  return group;
 };
 const classify=(s:string):Group=>{
  if(/\b(?:warranty|guarantee|garantie|garantía)\b/i.test(s))return "warranty";
  if(/\b(?:warning|caution|keep out of reach|avoid contact with eyes|external use only|do not use|choking hazard|allergen|not suitable for|flammable|patch test|consult (?:a|your) doctor)\b/i.test(s))return "safety";
  if(/\b(?:clean(?:ing)? instructions|wipe clean|wipe with|dust with|machine wash|hand wash|dry clean|care instructions|do not wash|avoid abrasive|nettoyer|entretien|lavado)\b/i.test(s))return "care";
  if(beauty){
   if(/\b(?:apply|massage|rinse|use (?:daily|twice|once)|after cleansing|before moisturiz|how to use|directions)\b/i.test(s))return "usage";
   if(/\b(?:ingredient|extract|inci|formulated with|contains|formulation|fragrance.free|water.based|concentration|centella asiatica|hyaluronic acid|niacinamide|retinol|salicylic acid|ceramides?)\b/i.test(s))return "ingredients";
   if(/\b(?:suitable for|skin types?|hair types?|ideal for|recommended for)\b/i.test(s))return "skin";
   if(/\b(?:soothing|soothes?|calm(?:s|ing)?|redness|moisturi[sz]|hydrat|irritation|breakout|glow|brighten|rejuvenat|hypoallergenic|barrier|anti.aging)\w*/i.test(s))return "benefits";
  }
  if(/\b(?:package|box|set)\s+(?:includes|contains)|\bincluded accessories\b/i.test(s))return "contents";
  if(/\b(?:compatible with|compatibility|supported devices|system requirements|fits (?:models?|vehicles?))\b/i.test(s))return "compatibility";
  if(lighting&&/\b(?:bulbs?|wattage|voltage|dimmable|dimming|lumens?|kelvin|led|light source|energy rating|colou?r temperature|cri|ip\d{2}|e14|e27|e26|gu10|g9|potencia|voltaje)\b|\b\d+(?:[.,]\d+)?\s*(?:w|v|lm|k)\b/i.test(s))return "energy";
  if(/\b(?:battery|charging|rechargeable|usb.c charging|power supply|wattage|voltage|power consumption|mAh)\b|\b\d+(?:[.,]\d+)?\s*(?:mAh|Wh|W|V)\b/i.test(s))return "power";
  if(/\b(?:bluetooth|wi.fi|usb.c|hdmi|processor|ram|resolution|refresh rate|waterproof|water.resistant|ip\d{2}|connectivity|resistance levels?|motor|rpm)\b|\b\d+\s*(?:gb|tb|hz|mhz|ghz|mbps)\b/i.test(s))return "technical";
  if(/\b(?:dimensions?|measurements?|diameter|seat height|seat depth|overall height|width|depth|height|weight|maximum load|medidas|dimensiones|largeur|hauteur|profondeur|abmessungen)\b|(?:\d+(?:[.,]\d+)?\s*(?:cm|mm|inches|inch|kg|lbs?|["″])(?:\b|(?=\s|$|[x×/]))|\d+(?:[.,]\d+)?\s*["″]?\s*[x×]\s*\d)/i.test(s))return "dimensions";
  if(/\b\d+(?:[.,]\d+)?\s*(?:ml|fl\.?\s*oz|litres?|liters?)\b/i.test(s))return "size";
  if(fashion&&/\b(?:true to size|runs small|runs large|slim fit|regular fit|relaxed fit|oversized fit|size guide|model wears|stretch fit|waist size)\b/i.test(s))return "size";
  if(/\b(?:installation|hardwired|hard-wired|plug-in|ceiling mount|wall mount|mounting|assembly|assemble|assemblage|montage|instalación)\b/i.test(s))return "installation";
  if(/\b(?:materials?|finish|steel|aluminium|aluminum|brass|glass|wood|oak|walnut|plastic|polyester|cotton|linen|leather|ceramic|marble|rattan|powder.coated|recycled|molded|moulded|matériaux|acier|verre|bois|madera|vidrio|metal|elastane|spandex|viscose|nylon|silk|wool|sterling silver)\b/i.test(s))return "materials";
  if(furniture&&/\b(?:comfort|cushions?|upholstery|ergonomic|recline|stackable|foldable|seating)\b/i.test(s))return "comfort";
  if(food&&/\b(?:calories|protein|carbohydrates|sodium|sugars?|serving size|nutritional)\b/i.test(s))return "nutrition";
  return "details";
 };
 // Insert boundaries for every explicit field, including inline supplier exports.
 // Preserve punctuation and pipe-separated values rather than changing the facts.
 const chunks=clean.replace(capsHeading,(_m,label)=>"\n"+label+": ").replace(inlineHeading,m=>"\n"+m).replace(/\b(Our promise to you|If you have any questions|Contact us|Sign up for our newsletter)\b/gi,"\n$1").split(/\n+|[•▪●]+|;\s+|(?<=[.!?])\s+(?=[A-ZÀ-ÖØ-Þ])/u);
 let inherited:Group|undefined;
 for(const chunk of chunks){
  const s=chunk.replace(/^[\s–—\-:]+|[\s]+$/g,"").trim();
  if(!s||noise.test(s))continue;
  const standalone=s.match(standaloneHeading);
  if(standalone){inherited=route(fieldGroup(standalone[1])||"details",standalone[1]);continue}
  if(s.length<4)continue;
  if(/^(?:restrictions|terms|conditions|exclusions) apply[.!]?$/i.test(s)&&buckets.warranty.length){buckets.warranty[buckets.warranty.length-1]+=" "+s;continue;}
  const explicit=s.match(headingAtStart);
  let group:Group;
  let value=s;
  if(explicit){
   group=route(fieldGroup(explicit[1])||"details",explicit[1]);
   inherited=group;
   if(group==="overview"||/^(?:key features?|key benefits?|benefits|features|details|product details|product specifications|specifications)$/i.test(explicit[1]))value=s.slice(explicit[0].length).trim();
   else value=explicit[1].charAt(0).toUpperCase()+explicit[1].slice(1).toLowerCase()+": "+s.slice(explicit[0].length).trim();
  }else{
   const inferred=classify(s);
   group=inferred!=="details"?inferred:inherited&&inherited!=="overview"?inherited:"details";
   if(group==="details"&&buckets.overview.length<2&&s.length<=260&&!/[:=]/.test(s)&&(!inherited||inherited==="overview"))group="overview";
  }
  if(!value||value.endsWith(": "))continue;
  if(group==="overview"&&(buckets.overview.length>=2||value.length>360))group=beauty?"benefits":"details";
  const key=value.toLowerCase().replace(/[\W_]+/g," ").trim();if(!key||seen.has(key))continue;seen.add(key);
  buckets[group].push(value);
 }
 const sections: [Group,string][]=[
 ["details","Product details"],["size",beauty?"Size & volume":fashion?"Size & fit":"Size & capacity"],["skin",beauty?"Skin & hair suitability":"Suitability"],["ingredients",beauty?"Ingredients & formulation":"Ingredients"],["benefits","Benefits & features"],["usage","How to use"],["dimensions","Dimensions & weight"],["materials",fashion?"Materials & composition":"Materials & finish"],["energy","Lighting & energy"],["technical","Technical specifications"],["power","Power & charging"],["compatibility","Compatibility"],["installation",lighting?"Installation":"Assembly & installation"],["comfort","Comfort & seating"],["nutrition","Nutrition information"],["contents","What's included"],["care","Care instructions"],["safety","Safety & precautions"],["warranty","Supplier warranty information"]];
 return {overview:buckets.overview,sections:sections.map(([key,label])=>({key,label,items:buckets[key]})).filter(s=>s.items.length>0)};
}
