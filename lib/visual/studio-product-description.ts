// Deterministic, source-only formatting. Do not infer missing specifications.
export function formatProductDescription(raw: unknown, title="", category=""){
 const clean=String(raw??"").slice(0,24000).replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi," ").replace(/<\/?(?:p|div|li|ul|ol|br|h[1-6]|tr|td|section)\b[^>]*>/gi,"\n").replace(/<[^>]*>/g," ").replace(/&(?:nbsp|#160);/gi," ").replace(/&amp;/gi,"&").replace(/&quot;|&#34;/gi,'"').replace(/&#39;|&apos;/gi,"'").replace(/&times;/gi,"×").replace(/&deg;/gi,"°").replace(/[ \t]+/g," ").trim();
 const lighting=/\b(?:lamp|lamps|lighting|pendant|chandelier|sconce|luminaire|lustre|applique|lámpara|lampe|éclairage|leuchte)\b/i.test(title+" "+category);
 const furniture=/\b(?:chair|sofa|couch|table|stool|bench|bed|armchair|fauteuil|chaise|canapé|silla|mesa|sillón)\b/i.test(title);
 const labels=/(?:overall dimensions|product dimensions|dimensions|measurements|seat height|seat depth|overall height|diameter|width|depth|height|weight capacity|weight|materials? (?:and|&) finish|materials?|finish|bulb type|bulb included|light source|wattage|voltage|colour temperature|color temperature|lumens|energy rating|dimmable|installation|assembly|care instructions|warranty|shipping policy|returns policy|our promise to you)\s*[:：]/gi;
 const chunks=clean.replace(labels,m=>"\n"+m).replace(/\b(Our promise to you|If you have any questions|Contact us|Sign up for our newsletter)\b/gi,"\n$1").split(/\n+|[•▪●]+|;\s+|(?<=[.!?])\s+(?=[A-ZÀ-ÖØ-Þ])/u);
 const buckets: Record<string,string[]>={overview:[],details:[],dimensions:[],materials:[],energy:[],installation:[],comfort:[],care:[],warranty:[]};
 const seen=new Set();
 const noise=/\b(?:our promise to you|white glove|our trusted teams|our commitment|from our heart to your home|contact us|if you have any questions|subscribe|newsletter|add to cart|buy now|shipping and refunds|shipping policy|returns policy|refund policy|free shipping|free delivery|checkout|payment methods|secure payments|customer service|all rights reserved|limited time offer)\b|[\w.+-]+@[\w.-]+\.[a-z]{2,}/i;
 for(const chunk of chunks){
  const s=chunk.replace(/^[\s–—\-:]+|[\s]+$/g,"").trim();
  if(s.length<4||noise.test(s)||/^(?:description|overview|product details|specifications|features|dimensions|materials|care|warranty|details)[:.]?$/i.test(s))continue;
  if(/^(?:restrictions|terms|conditions|exclusions) apply[.!]?$/i.test(s)&&buckets.warranty.length){buckets.warranty[buckets.warranty.length-1]+=" "+s;continue;}
  const key=s.toLowerCase().replace(/[\W_]+/g," ").trim();if(!key||seen.has(key))continue;seen.add(key);
  let group="details";
  if(/\b(?:warranty|guarantee|garantie|garantía)\b/i.test(s))group="warranty";
  else if(/\b(?:clean(?:ing)? instructions|wipe clean|wipe with|dust with|machine wash|hand wash|dry clean|care instructions|do not wash|avoid abrasive|nettoyer|entretien|lavado)\b/i.test(s))group="care";
  else if(/\b(?:dimensions?|measurements?|diameter|seat height|seat depth|overall height|width|depth|height|weight|maximum load|medidas|dimensiones|largeur|hauteur|profondeur|abmessungen)\b|(?:\d+(?:[.,]\d+)?\s*(?:cm|mm|inches|inch|kg|lbs?|["″])(?:\b|(?=\s|$|[x×/]))|\d+(?:[.,]\d+)?\s*["″]?\s*[x×]\s*\d)/i.test(s))group="dimensions";
  else if(lighting&&/\b(?:bulbs?|wattage|voltage|dimmable|dimming|lumens?|kelvin|led|light source|energy rating|colour temperature|color temperature|cri|ip\d{2}|e14|e27|e26|gu10|g9|ampoule|potencia|voltaje)\b|\b\d+(?:[.,]\d+)?\s*(?:w|v|lm|k)\b/i.test(s))group="energy";
  else if(/\b(?:installation|hardwired|hard-wired|plug-in|ceiling mount|wall mount|mounting|assembly|assemble|assemblage|montage|instalación)\b/i.test(s))group="installation";
  else if(/\b(?:materials?|finish|steel|aluminium|aluminum|brass|glass|wood|oak|walnut|plastic|polyester|cotton|linen|leather|ceramic|marble|rattan|powder.coated|recycled|molded|moulded|matériaux|acier|verre|bois|madera|vidrio|metal)\b/i.test(s))group="materials";
  else if(furniture&&/\b(?:comfort|cushions?|upholstery|ergonomic|recline|stackable|foldable|seating)\b/i.test(s))group="comfort";
  else if(buckets.overview.length<2&&s.length<=260&&!/[:=]/.test(s))group="overview";
  buckets[group].push(s);
 }
 const sections=[["details","Product details"],["dimensions","Dimensions"],["materials","Materials & finish"],["energy","Lighting & energy"],["installation",lighting?"Installation":"Assembly & installation"],["comfort","Comfort & seating"],["care","Care instructions"],["warranty","Supplier warranty information"]].map(([key,label])=>({key,label,items:buckets[key]})).filter(s=>s.items.length>0);
 return {overview:buckets.overview,sections};
}
