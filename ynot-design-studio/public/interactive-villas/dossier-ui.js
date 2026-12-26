const dossierDialog=document.getElementById("dossierDialog");
const dossierContent=document.getElementById("dossierContent");
const svgNS="http://www.w3.org/2000/svg";
const zoneColors={living:"#eee7db",private:"#e9e1d4",service:"#dfe4df",circulation:"#f5f0e7",terrace:"#ded1bb",pool:"#92b8be",garden:"#c4ceba"};
const dom=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt)e.textContent=txt;return e};
function makePlanSvg(plan,villaName){
 const svg=document.createElementNS(svgNS,"svg");svg.setAttribute("viewBox","0 0 640 410");svg.setAttribute("role","img");svg.setAttribute("aria-label",villaName+" "+plan.name+" conceptual architectural floor plan");
 const add=(tag,attrs,txt)=>{const e=document.createElementNS(svgNS,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));if(txt)e.textContent=txt;svg.append(e);return e};
 const line=(x1,y1,x2,y2,stroke="#6d665c",width=1)=>add("line",{x1,y1,x2,y2,stroke,"stroke-width":width,"stroke-linecap":"round"});
 const rect=(x,y,w,h,fill="#f7f2e7",stroke="#8b8172",rx=1)=>add("rect",{x,y,width:w,height:h,rx,fill,stroke,"stroke-width":.9});
 const ellipse=(cx,cy,rx,ry,fill="#f7f2e7")=>add("ellipse",{cx,cy,rx,ry,fill,stroke:"#887d6e","stroke-width":.8});
 add("rect",{x:10,y:15,width:620,height:382,fill:"#d7d1c5",stroke:"#615e56","stroke-width":1});
 // Plot landscaping and textured exterior zones.
 for(const r of [...plan.outdoor,...plan.rooms]){
  const outer=plan.outdoor.includes(r)||r.kind==="garden";
  add("rect",{x:r.x,y:r.y,width:r.w,height:r.h,rx:r.kind==="pool"?2:0,fill:zoneColors[r.kind]||"#e6dfd4",stroke:outer?"#8e887b":"#272923","stroke-width":outer?1.1:4.2});
  if(r.kind==="pool"){for(let j=1;j<=3;j++)line(r.x+5,r.y+j*r.h/4,r.x+r.w-5,r.y+j*r.h/4,"#d1e4e6",.65)}
  else if(r.kind==="terrace"){for(let x=r.x+17;x<r.x+r.w-3;x+=17)line(x,r.y+1,x,r.y+r.h-1,"#b5a58b",.45)}
  else if(r.kind==="garden"){for(const [dx,dy] of [[.22,.29],[.73,.26],[.55,.65]]){const cx=r.x+r.w*dx,cy=r.y+r.h*dy;add("circle",{cx,cy,r:Math.min(11,r.h*.14),fill:"#9aa98e",stroke:"#718267","stroke-width":.7});add("circle",{cx,cy,r:3,fill:"#7f9272"})}}
 }
 // Furniture symbols communicate intended use without implying certified dimensions.
 for(const r of plan.rooms){
  const n=r.name.toLowerCase(),x=r.x,y=r.y,w=r.w,h=r.h,cx=x+w/2;
  if(h<58)continue;
  const avail=h-30,fy=y+10,s=Math.min(1,w/125,avail/65);
  if(/suite|bedroom|guest room/.test(n)){
   const bw=43*s,bh=52*s,bx=cx-bw/2,by=fy+1;
   rect(bx,by,bw,bh,"#f5f0e7","#958774",1.5);rect(bx+2,by+3,(bw-6)/2,11*s,"#d4c7b5","#a99a85",1);rect(cx+1,by+3,(bw-6)/2,11*s,"#d4c7b5","#a99a85",1);
   line(bx+1,by+15*s,bx+bw-1,by+15*s);rect(bx-11*s,by+2,8*s,10*s,"#c4b197");rect(bx+bw+3,by+2,8*s,10*s,"#c4b197");
  }else if(/kitchen|utility/.test(n)){
   rect(x+8,fy,w-16,14*s,"#c7bba8","#8d806e");for(let k=1;k<4;k++)line(x+8+(w-16)*k/4,fy,x+8+(w-16)*k/4,fy+14*s);
   if(avail>42){rect(cx-28*s,fy+25*s,56*s,17*s,"#e1d5c0","#9a8b76",2);ellipse(cx+10*s,fy+33*s,5*s,4*s,"#b3c2c0");ellipse(cx-10*s,fy+33*s,3*s,3*s,"#b9ada1")}
  }else if(/bath|wardrobe|dressing/.test(n)){
   rect(x+9,fy,32*s,16*s,"#f8f6f0","#8f9188",3);ellipse(x+51*s,fy+7*s,7*s,9*s);if(w>86)rect(x+w-30*s,fy,20*s,18*s,"#f7f4ed","#93958b",1);
  }else if(/dining/.test(n)&&!/lounge/.test(n)){
   rect(cx-26*s,fy+12*s,52*s,28*s,"#c9b394","#8d7a60",3);
   for(const dx of [-16,16]){rect(cx+dx*s-5*s,fy+1*s,10*s,8*s);rect(cx+dx*s-5*s,fy+43*s,10*s,8*s)}
  }else if(/lounge|living/.test(n)){
   const sofaW=Math.min(w-32,68*s);
   rect(cx-sofaW/2,fy,sofaW,16*s,"#c9bea9","#8e806b",2);
   for(let j=1;j<3;j++)line(cx-sofaW/2+sofaW*j/3,fy,cx-sofaW/2+sofaW*j/3,fy+16*s);
   ellipse(cx,fy+33*s,19*s,9*s,"#d9c8ac");if(w>170)rect(x+13,fy+24*s,22*s,19*s,"#e5ded2","#928673",2)
  }else if(/study|entry/.test(n)){rect(cx-25*s,fy+4,50*s,15*s,"#c9b79c");ellipse(cx,fy+27*s,7*s,7*s)}
 }
 // In the illustrative plan, mark shared-wall openings near the circulation
 // zones and exterior glazing. This is intentionally schematic, not measured.
 const linked=new Set(),rooms=plan.rooms;
 function touching(a,b){
  const ox1=Math.max(a.x,b.x),ox2=Math.min(a.x+a.w,b.x+b.w),oy1=Math.max(a.y,b.y),oy2=Math.min(a.y+a.h,b.y+b.h);
  if(ox2-ox1>24&&(a.y+a.h===b.y||b.y+b.h===a.y))return {h:true,x:(ox1+ox2)/2,y:a.y+a.h===b.y?b.y:a.y};
  if(oy2-oy1>24&&(a.x+a.w===b.x||b.x+b.w===a.x))return {h:false,x:a.x+a.w===b.x?b.x:a.x,y:(oy1+oy2)/2};
  return null;
 }
 rooms.forEach((r,i)=>{
  if(r.kind==="circulation"||r.kind==="garden")return;
  const adjacent=rooms.map((other,j)=>({other,j,edge:touching(r,other)})).filter(a=>a.j!==i&&a.edge).sort((a,b)=>(b.other.kind==="circulation")-(a.other.kind==="circulation")|| (b.other.kind==="living")-(a.other.kind==="living"));
  const choice=adjacent[0];if(!choice)return;const key=[i,choice.j].sort().join(":");if(linked.has(key))return;linked.add(key);
  const a=choice.edge,door=12;
  if(a.h){line(a.x-door,a.y,a.x+door,a.y,"#eee7db",5);line(a.x-door,a.y,a.x-door,a.y-door*1.35,"#544f45",.8);add("path",{d:"M "+(a.x+door)+" "+a.y+" A "+(door*2)+" "+(door*2)+" 0 0 0 "+(a.x-door)+" "+(a.y-door*2),fill:"none",stroke:"#8c8373","stroke-width":.6})}
  else {line(a.x,a.y-door,a.x,a.y+door,"#eee7db",5);line(a.x,a.y-door,a.x+door*1.35,a.y-door,"#544f45",.8);add("path",{d:"M "+a.x+" "+(a.y+door)+" A "+(door*2)+" "+(door*2)+" 0 0 0 "+(a.x+door*2)+" "+(a.y-door),fill:"none",stroke:"#8c8373","stroke-width":.6})}
 });
 for(const r of rooms){
  if(!["living","private"].includes(r.kind))continue;
  const neighbors=rooms.filter(n=>n!==r&&touching(r,n));const hasBottom=neighbors.some(n=>n.y===r.y+r.h&&Math.min(n.x+n.w,r.x+r.w)-Math.max(n.x,r.x)>20),hasTop=neighbors.some(n=>n.y+n.h===r.y&&Math.min(n.x+n.w,r.x+r.w)-Math.max(n.x,r.x)>20);
  if(!hasBottom||!hasTop){const y=!hasBottom?r.y+r.h:r.y;const cx=r.x+r.w/2,l=Math.min(42,r.w*.58);line(cx-l/2,y,cx+l/2,y,"#a8c9ca",4);line(cx-l/2,y-2,cx+l/2,y-2,"#52767b",.9)}
 }
 // Labels sit below the furniture, with a quiet, readable drawing hierarchy.
 for(const r of [...plan.outdoor,...rooms]){
  const words=r.name.split(" "),lines=[];let label="";for(const word of words){if((label+" "+word).trim().length>Math.max(8,Math.floor(r.w/6.7))&&label){lines.push(label);label=word}else label=(label+" "+word).trim()}if(label)lines.push(label);
  const fs=Math.min(12,Math.max(9,Math.floor(r.w/9)));const outdoor=plan.outdoor.includes(r)||r.kind==="garden";
  const ty=outdoor||r.h<58?r.y+r.h/2:r.y+r.h-11-(lines.length-1)*fs;
  const t=add("text",{x:r.x+r.w/2,y:ty,fill:"#282720","font-family":"Arial,Helvetica,sans-serif","font-size":fs,"font-weight":600,"text-anchor":"middle","dominant-baseline":"middle","paint-order":"stroke","stroke":zoneColors[r.kind]||"#e3ded2","stroke-width":1.8,"stroke-linejoin":"round"});
  lines.forEach((v,i)=>{const line=document.createElementNS(svgNS,"tspan");line.setAttribute("x",r.x+r.w/2);if(i)line.setAttribute("dy",fs*1.06);line.textContent=v;t.append(line)});
 }
 return svg;
}
function makeMaterialList(dossier,limit=dossier.materials.length){
 const list=dom("div","dossier-material-list");for(const m of dossier.materials.slice(0,limit)){
  const row=dom("div","dossier-material-row"),swatch=dom("i","dossier-swatch");swatch.style.background=m.color;swatch.setAttribute("aria-hidden","true");const copy=dom("div","");copy.append(dom("strong","",m.name),dom("small","",m.use));row.append(swatch,copy);list.append(row)
 }return list;
}
// A full-viewport architectural document viewer. The original mosaic stays
// in place underneath so returning to the residence never resets its scroll.
const reduceDossierMotion=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
function dossierButton(label,text,cls="dossier-square"){
 const button=dom("button",cls,text);button.type="button";button.setAttribute("aria-label",label);return button;
}
function makePlanPanel(dossier,villaName){
 const panel=dom("section","dossier-plan-panel");
 const side=dom("aside","dossier-plan-sidebar");
 side.append(dom("p","dossier-kicker","Select a level"));
 const controls=dom("div","dossier-levels");
 const levelName=dom("h3","dossier-panel-heading");
 const notes=dom("p","dossier-caption");
 const roomList=dom("div","dossier-room-list");
 const levelCount=dom("p","dossier-kicker","Spaces");
 side.append(controls,levelName,notes,levelCount,roomList);
 const drawing=dom("div","dossier-plan-large");
 const paper=dom("div","dossier-plan-paper");
 const stage=dom("div","dossier-plan-stage");
 stage.tabIndex=0;stage.setAttribute("aria-label","Floor plan drawing. Scroll to explore when zoomed in.");
 stage.append(paper);
 const bar=dom("div","dossier-plan-toolbar");
 const status=dom("span","dossier-plan-zoom-label","Fit to panel");
 const fit=dossierButton("Fit floor plan","Fit","dossier-square dossier-fit");
 const minus=dossierButton("Zoom out of floor plan","−");
 const plus=dossierButton("Zoom in to floor plan","+");
 bar.append(status,fit,minus,plus);drawing.append(stage,bar);panel.append(side,drawing);
 let zoom=1,selected=0;
 function setZoom(value){
  zoom=Math.min(3,Math.max(1,value));
  paper.style.setProperty("--plan-scale",String(zoom));
  stage.classList.toggle("is-zoomed",zoom>1);
  status.textContent=zoom===1?"Fit to panel":Math.round(zoom*100)+"%";
  plus.disabled=zoom>=3;minus.disabled=zoom<=1;
  if(zoom===1)stage.scrollTo({top:0,left:0,behavior:"instant"});
 }
 fit.onclick=()=>setZoom(1);minus.onclick=()=>setZoom(zoom-.5);plus.onclick=()=>setZoom(zoom+.5);
 const show=(i)=>{
  selected=i;const f=dossier.plans[i];
  const svg=makePlanSvg(f,villaName);
  // On narrow screens, devote the width to the rooms instead of the large
  // drawing-sheet margins. The original paper remains on desktop.
  if(matchMedia("(max-width: 800px) and (orientation: portrait)").matches){
   const zones=[...f.rooms,...f.outdoor],pad=14;
   const x=Math.min(...zones.map(z=>z.x))-pad,y=Math.min(...zones.map(z=>z.y))-pad;
   const width=Math.max(...zones.map(z=>z.x+z.w))-x+pad,height=Math.max(...zones.map(z=>z.y+z.h))-y+pad;
   svg.setAttribute("viewBox",[x,y,width,height].join(" "));
  }
  paper.replaceChildren(svg);
  levelName.textContent=f.name;notes.textContent=f.note;
  roomList.replaceChildren(...[...f.rooms,...f.outdoor].map(r=>dom("span","",r.name)));
  Array.from(controls.children).forEach((b,j)=>b.setAttribute("aria-pressed",String(i===j)));
  setZoom(1);
 };
 dossier.plans.forEach((f,i)=>{
  const btn=dossierButton("Show "+f.name,f.name,"dossier-level-button");
  btn.onclick=()=>show(i);controls.append(btn);
 });
 show(selected);
 return panel;
}
function materialTexture(name){
 const n=name.toLowerCase();
 if(/oak|cedar|timber|wood/.test(n))return "wood";
 if(/linen|wool|bouclé/.test(n))return "textile";
 if(/glass|bronze|zinc/.test(n))return "metal";
 if(/plant/.test(n))return "plant";
 if(/clay|terracotta|ceramic/.test(n))return "clay";
 return "stone";
}
function makeMaterialSlider(dossier,{inline=false,initial=0}={}){
 const root=dom("section","dossier-material-viewer"+(inline?" material-viewer-inline":""));
 const rail=dom("div","dossier-material-rail");
 rail.tabIndex=0;rail.setAttribute("aria-label","Proposed materials. Swipe left or right to explore.");
 rail.setAttribute("role","region");
 const navigation=dom("div","dossier-material-navigation");
 const thumbStrip=dom("div","dossier-material-thumbs");
 const prev=dossierButton("Previous material","‹"),next=dossierButton("Next material","›");
 const status=dom("span","dossier-material-status");status.setAttribute("aria-live","polite");status.setAttribute("aria-atomic","true");
 const arrows=dom("div","dossier-material-arrows");arrows.append(prev,next);
 navigation.append(thumbStrip);if(!inline)navigation.append(arrows);root.append(rail,navigation,status);
 const cards=[],thumbs=[];
 let active=0,raf=0,pending=null;
 dossier.materials.forEach((m,i)=>{
  const card=dom("article","dossier-material-slide");card.setAttribute("aria-label",m.name+" — "+m.use);
  const swatch=dom("div","dossier-finish-sample texture-"+materialTexture(m.name));swatch.style.setProperty("--finish",m.color);swatch.setAttribute("aria-hidden","true");
  const caption=dom("div","dossier-material-caption");
  caption.append(dom("p","dossier-kicker","Proposed finish · "+m.use),dom("h3","",m.name));
  card.append(swatch,caption);rail.append(card);cards.push(card);
  const thumb=dossierButton("Show "+m.name,"","dossier-material-thumb");
  const sample=dom("span","dossier-thumb-sample");sample.style.backgroundColor=m.color;sample.setAttribute("aria-hidden","true");
  thumb.append(sample);if(!inline)thumb.append(dom("span","",m.name));
  thumb.onclick=()=>go(i);thumbStrip.append(thumb);thumbs.push(thumb);
 });
 function select(i){
  active=i;thumbs.forEach((b,j)=>b.setAttribute("aria-pressed",String(i===j)));
  cards.forEach((c,j)=>c.classList.toggle("active",j===i));
  prev.disabled=i===0;next.disabled=i===cards.length-1;
  status.textContent=dossier.materials[i].name+" · "+dossier.materials[i].use;
 }
 function go(i){
  i=Math.max(0,Math.min(cards.length-1,i));
  pending=i;select(i);
  rail.scrollTo({left:rail.scrollLeft+cards[i].getBoundingClientRect().left-rail.getBoundingClientRect().left,behavior:reduceDossierMotion()?"instant":"smooth"});
 }
 function sync(){
  if(raf)return;
  raf=requestAnimationFrame(()=>{
   raf=0;if(!root.isConnected)return;
   const box=rail.getBoundingClientRect();const i=cards.reduce((best,c,j)=>Math.abs(c.getBoundingClientRect().left-box.left)<Math.abs(cards[best].getBoundingClientRect().left-box.left)?j:best,0);
   if(pending!==null){
    if(i===pending&&Math.abs(cards[i].getBoundingClientRect().left-box.left)<3)pending=null;
    else return;
   }
   if(i!==active)select(i);
  });
 }
 rail.addEventListener("scroll",sync,{passive:true});
 rail.addEventListener("pointerdown",()=>{pending=null},{passive:true});
 rail.addEventListener("touchstart",()=>{pending=null},{passive:true});
 rail.addEventListener("wheel",()=>{pending=null},{passive:true});
 rail.addEventListener("scrollend",()=>{pending=null;sync()});
 prev.onclick=()=>go(active-1);next.onclick=()=>go(active+1);
 rail.addEventListener("keydown",e=>{
  if(!["ArrowLeft","ArrowRight","Home","End"].includes(e.key))return;e.preventDefault();
  go(e.key==="Home"?0:e.key==="End"?cards.length-1:active+(e.key==="ArrowLeft"?-1:1));
 });
 // Mouse drag complements native touch and trackpad scrolling.
 let drag=null;
 rail.addEventListener("pointerdown",e=>{
  if((!inline&&e.pointerType!=="mouse")||e.button!==0||!e.isPrimary)return;
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,left:rail.scrollLeft,moved:false};pending=null;
 });
 rail.addEventListener("pointermove",e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const delta=e.clientX-drag.x;
  if(!drag.moved&&(Math.abs(delta)<6||Math.abs(delta)<Math.abs(e.clientY-drag.y)))return;
  if(!drag.moved){drag.moved=true;rail.setPointerCapture(e.pointerId);rail.classList.add("dragging")}
  rail.scrollLeft=drag.left-delta;
 });
 function finishDrag(e){
  if(!drag||drag.id!==e.pointerId)return;
  const moved=drag.moved;drag=null;rail.classList.remove("dragging");
  if(moved){pending=null;const box=rail.getBoundingClientRect();const i=cards.reduce((best,c,j)=>Math.abs(c.getBoundingClientRect().left-box.left)<Math.abs(cards[best].getBoundingClientRect().left-box.left)?j:best,0);go(i)}
 }
 rail.addEventListener("pointerup",finishDrag);rail.addEventListener("pointercancel",finishDrag);
 select(initial);root.activeMaterial=()=>active;
 if(initial)requestAnimationFrame(()=>{if(root.isConnected)go(initial)});
 return root;
}
function openDossier(kind,dossier,villaName,initialMaterial=0){
 if(!dossierDialog)return;dossierContent.replaceChildren();
 dossierDialog.dataset.kind=kind;
 const header=dom("header","dossier-modal-header");
 const eyebrow=dom("p","dossier-kicker",villaName+" · Architectural study");
 const title=dom("h2","dossier-modal-title",kind==="plan"?"Floor plans":kind==="materials"?"Material study":"Design intent");
 title.id="dossierTitle";header.append(eyebrow,title);dossierContent.append(header);
 dossierDialog.setAttribute("aria-labelledby","dossierTitle");
 if(kind==="plan"){
  dossierContent.append(makePlanPanel(dossier,villaName));
 }else if(kind==="materials"){
  dossierContent.append(makeMaterialSlider(dossier,{initial:initialMaterial}));
 }else{
  const body=dom("section","dossier-design-body");
  body.append(dom("h3","dossier-style",dossier.style),dom("p","dossier-modal-copy",dossier.description));
  const dl=dom("dl","dossier-details");for(const [label,value] of [["Architectural form",dossier.form],["Interior direction",dossier.interior],["Landscape",dossier.landscape]])dl.append(dom("dt","",label),dom("dd","",value));body.append(dl);dossierContent.append(body);
 }
 if(!dossierDialog.open)dossierDialog.showModal();
 dossierContent.scrollTop=0;
 document.getElementById("closeDossier").focus({preventScroll:true});
}
function makeDossierTile(kind,dossier,villaName){
 if(kind==="materials"){
  const cell=dom("section","pov-dossier-tile dossier-materials dossier-materials-inline");
  cell.dataset.cell="m";cell.setAttribute("aria-label","Proposed villa materials");
  const heading=dom("header","dossier-material-inline-header");
  const copy=dom("div","dossier-material-inline-copy");
  copy.append(dom("span","dossier-kicker","Proposed finishes"),dom("strong","dossier-tile-title","Materials"));
  const slider=makeMaterialSlider(dossier,{inline:true});
  const expand=dossierButton("Open full-screen material study","Full view","dossier-material-expand");
  expand.onclick=()=>openDossier("materials",dossier,villaName,slider.activeMaterial());
  heading.append(copy,expand);cell.append(heading,slider);return cell;
 }
 const cell=dom("button","pov-dossier-tile dossier-"+kind);cell.type="button";cell.dataset.cell=kind==="plan"?"p":kind==="materials"?"m":"i";cell.setAttribute("aria-label",kind==="plan"?"Explore floor plans":kind==="materials"?"Explore proposed materials":"Explore architectural design");
 cell.append(dom("span","dossier-kicker",kind==="plan"?"Design layout":kind==="materials"?"Proposed finishes":"Architectural character"),dom("strong","dossier-tile-title",kind==="plan"?"Floor plan":kind==="materials"?"Materials":dossier.style));
 if(kind==="plan")cell.append(makePlanSvg(dossier.plans[0],villaName),dom("small","dossier-caption","Conceptual · Not to scale"));

 if(kind==="design")cell.append(dom("p","dossier-tile-copy",dossier.form),dom("p","dossier-tile-copy",dossier.landscape));
 cell.onclick=()=>openDossier(kind,dossier,villaName);return cell;
}
document.getElementById("closeDossier").onclick=()=>dossierDialog.close();

