import type {Group,Model} from "./room-designer-engine";
export type RequestItem={id:string;label:string;path:string;query:string;features:string[];supported:boolean};
export type Match={request:RequestItem;options:{model:Model;hits:string[];score:number}[]};
const plain=(s:string)=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9\s-]/g," ").replace(/\s+/g," ").trim();
const terms:Record<string,string[]>={ivory:["ivory","cream","off white","ecru","creme"],white:["white","blanc","blanche"],beige:["beige","sand","sable"],olive:["olive","green","vert"],grey:["grey","gray","gris"],black:["black","noir","noire"],brown:["brown","chocolate","cognac","brun","marron"],red:["red","rouge"],gold:["gold","golden","dore","doree"],boucle:["boucle","bouclé"],velvet:["velvet","velours"],leather:["leather","cuir"],corduroy:["corduroy","cotele"],travertine:["travertine","travertin"],marble:["marble","marbre"],alabaster:["alabaster","alabatre"],walnut:["walnut","noyer"],oak:["oak","chene"],pine:["pine","pin"],mango:["mango","manguier"],wood:["wood","timber","bois","walnut","oak","pine","mango"],rattan:["rattan","woven","rotin","tresse"],paper:["paper","washi","papier"],brass:["brass","laiton"],bronze:["bronze"],smoked:["smoke","smoky","smoked","fume","fumee"],linen:["linen","lin"],fluted:["fluted","ribbed","canele"],glass:["glass","verre"],concrete:["concrete","beton"],metal:["metal","iron","acier","fer"],fabric:["fabric","tissu","upholstered"],round:["round","globe","rounded","sphere","circular","rond","ronde"],curved:["curved","organic","sculptural","courbe","organique"],modular:["modular","sectional","modules","modulaire","angle"],rectangular:["rectangular","rectangle","rectangulaire"],minimal:["minimal","minimalist","minimaliste"],scandinavian:["scandinavian","scandi","scandinave"],industrial:["industrial","industriel"],vintage:["vintage","antique","retro"],rustic:["rustic","rustique"]};
const aliases=Object.entries(terms).map(([k,v])=>[k,v.map(plain)] as const);
const has=(t:string,a:string)=>new RegExp("(^|\\s|-)"+a.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"($|\\s|-)").test(t);
const features=(s:string)=>{const t=plain(s);return aliases.filter(([,a])=>a.some(x=>has(t,x))).map(([k])=>k)};
const config=[
 {id:"sofa",label:"Sofa",path:"living/sofas",pattern:"(?:corner sofa|sectional sofa|sofas?|couch(?:es)?|sectionals?|canapes?)",supported:true},
 {id:"table",label:"Coffee table",path:"living/coffee-tables",pattern:"(?:coffee tables?|cocktail tables?|tables? basses?)",supported:true},
 {id:"light",label:"Pendant light",path:"lighting/pendants",pattern:"(?:pendant lights?|pendant lamps?|pendants?|hanging lamps?|ceiling lights?|suspensions?|lustres?)",supported:true},
 {id:"floor-lamp",label:"Floor lamp",path:"lighting/floor-lamps",pattern:"(?:floor lamps?|standing lamps?|lampadaires?|lampe de pied)",supported:true},
 {id:"accent-table",label:"Side table",path:"living/side-tables",pattern:"(?:side tables?|accent tables?|end tables?|tables? d appoint)",supported:true},
 {id:"rug",label:"Rug",path:"living/rugs",pattern:"(?:rugs?|carpets?|tapis)",supported:false},
 {id:"armchair",label:"Armchair",path:"living/armchairs",pattern:"(?:armchairs?|accent chairs?|fauteuils?)",supported:false},
 {id:"dining-table",label:"Dining table",path:"dining/dining-tables",pattern:"(?:dining tables?|tables? a manger)",supported:false},
 {id:"dining-chair",label:"Dining chair",path:"dining/dining-chairs",pattern:"(?:dining chairs?|chaises? de salle a manger)",supported:false},
 {id:"table-lamp",label:"Table lamp",path:"lighting/table-lamps",pattern:"(?:table lamps?|lampes? de table)",supported:false},
 {id:"wall-light",label:"Wall light",path:"lighting/wall-lights",pattern:"(?:wall lights?|sconces?|appliques?)",supported:false},
 {id:"bed",label:"Bed",path:"bedroom/beds",pattern:"(?:beds?|lits?)",supported:false},
 {id:"sideboard",label:"Sideboard",path:"dining/sideboards",pattern:"(?:sideboards?|buffets?)",supported:false},
 {id:"curtains",label:"Curtains",path:"decor/curtains",pattern:"(?:curtains?|drapes?|rideaux)",supported:false},
 {id:"vase",label:"Vase",path:"decor/vases",pattern:"(?:vases?)",supported:false},
 {id:"mirror",label:"Mirror",path:"decor/mirrors",pattern:"(?:mirrors?|miroirs?)",supported:false},
 {id:"cushions",label:"Cushions",path:"decor/cushions",pattern:"(?:cushions?|coussins?)",supported:false},
] as const;
const styles=[
 {key:"japandi",find:/japandi|japanese|japonais|zen|wabi sabi/,words:["wood","oak","paper","ivory","minimal","pine"]},
 {key:"mediterranean",find:/mediterranean|mediterraneen|marbella|coastal|cote d azur/,words:["ivory","travertine","rattan","oak","wood","beige"]},
 {key:"industrial",find:/industrial|industriel|loft/,words:["industrial","black","metal","glass","wood"]},
 {key:"luxury",find:/luxury|luxueux|luxe|hotel|glam/,words:["brass","marble","velvet","alabaster","glass","curved"]},
 {key:"scandinavian",find:/scandinavian|scandinave|nordic|nordique/,words:["scandinavian","oak","ivory","wood","minimal"]},
 {key:"warm minimal",find:/warm|chaleureux|minimal|neutral|neutre|organic|organique|earthy/,words:["ivory","beige","wood","curved","travertine","paper"]},
 {key:"vintage",find:/vintage|retro|mid century|antique/,words:["vintage","walnut","leather","brass","bronze","brown"]},
];
const kind=(id:string)=>config.find(c=>c.id===id);
export function catalogueLook(brief:string,groups:Group[]):{matches:Match[];style:string;searched:number;excluded:string[]}{
 const t=brief.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[,;.!?\n]/g," | ").replace(/[^a-z0-9\s|-]/g," ").replace(/\s+/g," ").trim(),style=styles.find(s=>s.find.test(t)),global=style?.words??features(t),excluded:string[]=[];
 const occurrences=config.flatMap(c=>Array.from(t.matchAll(new RegExp("\\b"+c.pattern+"\\b","g"))).map(m=>({c,index:m.index??0,end:(m.index??0)+m[0].length}))).sort((a,b)=>a.index-b.index);
 const explicit=occurrences.length>0;
 const requests:RequestItem[]=[];
 for(let i=0;i<occurrences.length;i++){
  const {c,index,end}=occurrences[i],before=t.slice(Math.max(0,index-65),index),after=t.slice(end,occurrences[i+1]?.index??t.length);
  const boundary=before.split(/\||\b(?:and|et|with|avec|plus|then)\b/).pop()??before;
  if(/\b(?:no|without|sans|pas de|avoid)\b/.test(boundary)){excluded.push(c.id);continue}
  if(requests.some(r=>r.id===c.id))continue;
  const post=after.split(/\||\b(?:and|et|with|avec|plus|then)\b/)[0];
  const specific=features(boundary+" "+post).filter(k=>!["wood","minimal"].includes(k)||!features(boundary+" "+post).some(f=>["oak","walnut","pine","mango"].includes(f)));
  requests.push({id:c.id,label:c.label,path:c.path,query:[...specific.slice(0,4),c.label.toLowerCase()].join(" "),features:specific,supported:c.supported});
 }
 if(!explicit){const defaults=/\b(?:bedroom|chambre)\b/.test(t)?["bed","accent-table","floor-lamp","light","curtains"]:/\b(?:dining room|salle a manger)\b/.test(t)?["dining-table","dining-chair","light","sideboard"]:["sofa","table","light","floor-lamp","accent-table"];for(const id of defaults){const c=kind(id)!;requests.push({id:c.id,label:c.label,path:c.path,query:[...global.slice(0,3),c.label.toLowerCase()].join(" "),features:[],supported:c.supported})}}
 const modelFeatures=(m:Model)=>features([m.label,m.description,m.product?.title??""].join(" "));
 const matches=requests.map(request=>{
  const g=groups.find(g=>g.id===request.id),options=(g?.options??[]).filter(m=>m.product&&m.sprite).map(model=>{
   const f=modelFeatures(model),hits=request.features.filter(w=>f.includes(w)),styleHits=global.filter(w=>f.includes(w));
   const score=hits.length*12+styleHits.length*3;
   return {model,hits,score};
  }).sort((a,b)=>b.score-a.score||a.model.label.localeCompare(b.model.label));
  const relevant=options[0]?global.filter(w=>modelFeatures(options[0].model).includes(w)).slice(0,2):[];
  return {request:request.features.length?request:{...request,query:[...relevant,request.label.toLowerCase()].join(" ")},options};
 });
 return {matches,style:style?.key??"Custom brief",searched:groups.reduce((n,g)=>n+g.options.filter(o=>o.product&&o.sprite).length,0),excluded};
}
export function catalogueSearchHref(r:RequestItem){return "https://ynotworld.app/worlds/home-interiors/"+r.path+"?q="+encodeURIComponent(r.query)}
