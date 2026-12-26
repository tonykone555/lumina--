const dossierDialog=document.getElementById("dossierDialog");
const dossierContent=document.getElementById("dossierContent");
const svgNS="http://www.w3.org/2000/svg";
const zoneColors={living:"#cbb79a",private:"#b2a38e",service:"#8b9b97",circulation:"#d8cbb7",terrace:"#9b8b73",pool:"#457d89",garden:"#71835b"};
const dom=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt)e.textContent=txt;return e};
function makePlanSvg(plan,villaName){
 const svg=document.createElementNS(svgNS,"svg");svg.setAttribute("viewBox","0 0 640 410");svg.setAttribute("role","img");svg.setAttribute("aria-label",villaName+" "+plan.name+" conceptual zoning plan");
 const add=(tag,attrs,txt)=>{const el=document.createElementNS(svgNS,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,String(v));if(txt)el.textContent=txt;svg.append(el);return el};
 add("rect",{x:10,y:15,width:620,height:382,rx:0,fill:"#1a1b19",stroke:"#44463f","stroke-width":1});
 for(const r of [...plan.outdoor,...plan.rooms]){
  const outer=plan.outdoor.includes(r)||r.kind==="garden";
  add("rect",{x:r.x,y:r.y,width:r.w,height:r.h,rx:r.kind==="pool"?2:0,fill:zoneColors[r.kind]||"#c7b598",stroke:outer?"#393c35":"#1c1d19","stroke-width":outer?2:4});
  if(r.kind==="pool"){for(let j=1;j<=2;j++)add("line",{x1:r.x+6,x2:r.x+r.w-6,y1:r.y+j*r.h/3,y2:r.y+j*r.h/3,stroke:"#a5c5c6","stroke-width":.6,opacity:.65})}
  const words=r.name.split(" "),lines=[];let line="";for(const word of words){if((line+" "+word).trim().length>Math.max(8,Math.floor(r.w/7.2))&&line){lines.push(line);line=word}else line=(line+" "+word).trim()}if(line)lines.push(line);
  const font=Math.min(13,Math.max(10,Math.floor(r.w/8)));const text=add("text",{x:r.x+r.w/2,y:r.y+r.h/2-(lines.length-1)*font*.55,fill:["pool","garden"].includes(r.kind)?"#fff":"#171713","font-family":"Arial,Helvetica,sans-serif","font-size":font,"font-weight":500,"text-anchor":"middle","dominant-baseline":"middle"});
  lines.forEach((v,i)=>{const t=document.createElementNS(svgNS,"tspan");t.setAttribute("x",r.x+r.w/2);if(i)t.setAttribute("dy",font*1.1);t.textContent=v;text.append(t)});
 }
 return svg;
}
function makeMaterialList(dossier,limit=dossier.materials.length){
 const list=dom("div","dossier-material-list");for(const m of dossier.materials.slice(0,limit)){
  const row=dom("div","dossier-material-row"),swatch=dom("i","dossier-swatch");swatch.style.background=m.color;swatch.setAttribute("aria-hidden","true");const copy=dom("div","");copy.append(dom("strong","",m.name),dom("small","",m.use));row.append(swatch,copy);list.append(row)
 }return list;
}
function openDossier(kind,dossier,villaName){
 if(!dossierDialog)return;dossierContent.replaceChildren();
 const eyebrow=dom("p","dossier-kicker",villaName+" · Architectural study");
 dossierContent.append(eyebrow,dom("h2","dossier-modal-title",kind==="plan"?"Floor plans":kind==="materials"?"Material study":"Design intent"));
 if(kind==="plan"){
  const controls=dom("div","dossier-levels"),drawing=dom("div","dossier-plan-large");
  const show=(i)=>{const f=dossier.plans[i];drawing.replaceChildren(makePlanSvg(f,villaName),dom("p","dossier-caption",f.note));Array.from(controls.children).forEach((b,j)=>b.setAttribute("aria-pressed",String(i===j)))};
  dossier.plans.forEach((f,i)=>{const btn=dom("button","",f.name);btn.type="button";btn.onclick=()=>show(i);controls.append(btn)});
  dossierContent.append(controls,drawing);show(0);
 }else if(kind==="materials"){
  dossierContent.append(dom("p","dossier-modal-copy","Proposed exterior and interior finishes for this architectural visualisation."),makeMaterialList(dossier));
 }else{
  dossierContent.append(dom("h3","dossier-style",dossier.style),dom("p","dossier-modal-copy",dossier.description));
  const dl=dom("dl","dossier-details");for(const [label,value] of [["Architectural form",dossier.form],["Interior direction",dossier.interior],["Landscape",dossier.landscape]])dl.append(dom("dt","",label),dom("dd","",value));dossierContent.append(dl)
 }
 if(!dossierDialog.open)dossierDialog.showModal();
 document.getElementById("closeDossier").focus();
}
function makeDossierTile(kind,dossier,villaName){
 const cell=dom("button","pov-dossier-tile dossier-"+kind);cell.type="button";cell.dataset.cell=kind==="plan"?"p":kind==="materials"?"m":"i";cell.setAttribute("aria-label",kind==="plan"?"Explore floor plans":kind==="materials"?"Explore proposed materials":"Explore architectural design");
 cell.append(dom("span","dossier-kicker",kind==="plan"?"Design layout":kind==="materials"?"Proposed finishes":"Architectural character"),dom("strong","dossier-tile-title",kind==="plan"?"Floor plan":kind==="materials"?"Materials":dossier.style));
 if(kind==="plan")cell.append(makePlanSvg(dossier.plans[0],villaName),dom("small","dossier-caption","Conceptual · Not to scale"));
 if(kind==="materials")cell.append(makeMaterialList(dossier,5));
 if(kind==="design")cell.append(dom("p","dossier-tile-copy",dossier.form),dom("p","dossier-tile-copy",dossier.landscape));
 cell.onclick=()=>openDossier(kind,dossier,villaName);return cell;
}
document.getElementById("closeDossier").onclick=()=>dossierDialog.close();
dossierDialog.addEventListener("click",e=>{if(e.target===dossierDialog)dossierDialog.close()});
