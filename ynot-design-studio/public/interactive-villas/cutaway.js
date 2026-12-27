(async()=>{
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)],ns='http://www.w3.org/2000/svg';
const rooms=await fetch('cutaway/rooms.json').then(r=>{if(!r.ok)throw Error('Floor plan unavailable');return r.json()});
let level='roof',mode='aerial',selected=null;
const render=$('#render'),zones=$('#zones'),markers=$('#markers'),planCanvas=$('#planCanvas'),roomNav=$('#roomNav');
const svg=(tag,attrs,text)=>{const e=document.createElementNS(ns,tag);Object.entries(attrs).forEach(([k,v])=>e.setAttribute(k,v));if(text)e.textContent=text;return e};
function makeInteractive(e,room){e.setAttribute('tabindex','0');e.setAttribute('role','button');e.setAttribute('aria-label','Open '+room.name+' plan');e.setAttribute('aria-pressed',String(selected===room.id));e.addEventListener('click',()=>pick(room.id,true));e.addEventListener('keydown',v=>{if(v.key==='Enter'||v.key===' '){v.preventDefault();pick(room.id,true)}})}
function pick(id,show=false){selected=id;if(show)mode='plan';refresh()}
function switchLevel(next){level=next;selected=null;if(next==='roof')mode='aerial';refresh()}
function refresh(){
 $$('[data-level]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.level===level)));
 $('#aerial').setAttribute('aria-pressed',String(mode==='aerial'));$('#plan').setAttribute('aria-pressed',String(mode==='plan'));
 $('#scene').hidden=mode==='plan';planCanvas.toggleAttribute('hidden',mode!=='plan');
 const src='cutaway/'+level+'.webp';if(render.getAttribute('src')!==src)render.src=src;
 render.alt=level==='roof'?'Original exterior render of Casa Luma':'Furnished roof-off aerial of '+level+' level';
 $('#levelLabel').textContent=level==='roof'?'EXTERIOR':level.toUpperCase()+' LEVEL';
 $('#enter').hidden=level!=='roof';zones.replaceChildren();markers.replaceChildren();roomNav.replaceChildren();planCanvas.replaceChildren();
 let current=(rooms[level]||[]).find(r=>r.id===selected);
 $('#roomLevel').textContent=level==='roof'?'THE RESIDENCE':level.toUpperCase()+' LEVEL';
 $('#roomName').textContent=current?.name||(level==='roof'?'From the outside in':'Explore the '+level+' level');
 $('#roomText').textContent=current?.description||(level==='roof'?'Select Ground or Upper to reveal the furnished cutaway. Each room opens its corresponding floor plan.':'Choose any of the furnished rooms to see its position in the architectural plan.');
 $('#showPlan').textContent=mode==='plan'?'Return to aerial':'Reveal the floor plan';
 if(level==='roof'){
 const house=svg('polygon',{points:'22,31 41,10 83,34 80,68 61,78 23,53','aria-label':'Open the villa cutaway',role:'button',tabindex:'0'});
 house.onclick=()=>switchLevel('ground');house.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();switchLevel('ground')}};
 zones.append(house);return;
}
 // Same coordinates used by render model and plan, no guessed image hotspots.
 planCanvas.append(svg('rect',{x:-7.18,y:-5.48,width:14.36,height:10.85,fill:'#c8b99a',stroke:'#797664','stroke-width':'.035'}));
 planCanvas.append(svg('rect',{x:-7,y:-5.33,width:14,height:1.9,fill:'#bcb3a0'}));
 if(level==='ground'){planCanvas.append(svg('rect',{x:-3.6,y:-6.3,width:10.8,height:.85,fill:'#5a969b'}));planCanvas.append(svg('text',{x:1.8,y:-5.88},'POOL TERRACE'))}
 for(const r of rooms[level]){
  const active=r.id===selected;
  const polygon=svg('polygon',{points:r.polygon.map(pt=>pt.join(',')).join(' '),class:active?'active':''});makeInteractive(polygon,r);zones.append(polygon);
  const marker=document.createElement('button');marker.className='marker'+(active?' active':'');marker.style.left=r.point[0]+'%';marker.style.top=r.point[1]+'%';marker.textContent=innerWidth<=480?({'Primary suite':'Suite','Private lounge':'Lounge','Upper terrace':'Terrace','Guest bedroom':'Guest room','Living room':'Living','Dining room':'Dining'}[r.name]||r.name):r.name;marker.setAttribute('aria-label','Open '+r.name+' plan');marker.onclick=()=>pick(r.id,true);markers.append(marker);
  const [x,y,X,Y]=r.rect;const rect=svg('rect',{x,y,width:X-x,height:Y-y,class:'room'+(active?' active':'')});makeInteractive(rect,r);planCanvas.append(rect);
  // North-up plan: flip projected y so terrace appears at bottom.
  rect.setAttribute('y',-Y);const cx=(x+X)/2,cy=-(y+Y)/2;
  const furniture=(x,y,w,h,fill='#c5b79e')=>planCanvas.append(svg('rect',{x,y,width:w,height:h,rx:'.05',fill,stroke:'#777566','stroke-width':'.035','pointer-events':'none'}));
  if(['guest','primary','bedroom'].includes(r.id)){
   furniture(cx-.9,cy-1.0,1.8,2.0,'#f9f4e8');furniture(cx-.8,cy-.90,.73,.45);furniture(cx+.07,cy-.90,.73,.45);
  }else if(['living','lounge','terrace'].includes(r.id)){
   furniture(cx-1.3,cy-.9,2.6,.8);planCanvas.append(svg('circle',{cx,cy:cy+.45,r:'.48',fill:'#e8e1d3',stroke:'#777566','stroke-width':'.035','pointer-events':'none'}));
  }else if(r.id==='kitchen'){furniture(X-.6,-Y+.15,.5,Y-y-.3);furniture(cx-.5,cy-1,.8,2)}
  else if(r.id==='dining'){furniture(cx-.85,cy-.5,1.7,1);for(const off of [-.6,.6])for(const side of [-1,1])furniture(cx+off-.2,cy+side*.85-.2,.4,.4)}
  else if(['bath','en-suite'].includes(r.id)){furniture(cx-.43,cy-1,.86,1.55,'#fffdf7');furniture(cx-.7,cy+1,.95,.4)}
  else {for(let j=0;j<7;j++)furniture(x+.3+j*.31,cy-.55,.29,1.05)}
  const label=svg('text',{x:cx,y:-y-.22},r.name);planCanvas.append(label);
  const b=document.createElement('button');b.textContent=r.name;b.setAttribute('aria-pressed',String(active));b.onclick=()=>pick(r.id,true);roomNav.append(b);
 }
 // Place terrace at front (south), below the plan rooms.
 const base=planCanvas.firstElementChild;base.setAttribute('y',-5.38);base.setAttribute('height',10.7);
 const terrace=planCanvas.children[1];terrace.setAttribute('y',3.3);
 if(level==='ground'){planCanvas.children[2].setAttribute('y',5.45);planCanvas.children[3].setAttribute('y',5.87)}
 planCanvas.setAttribute('viewBox','-8 -6 16 13');
}
$$('[data-level]').forEach(b=>b.onclick=()=>switchLevel(b.dataset.level));
$('#enter').onclick=()=>switchLevel('ground');
$('#aerial').onclick=()=>{mode='aerial';refresh()};
function togglePlan(){if(level==='roof')level='ground';mode='plan';refresh()}
$('#plan').onclick=togglePlan;$('#showPlan').onclick=()=>{if(mode==='plan'){mode='aerial';refresh()}else togglePlan()};
refresh();
})().catch(err=>{document.querySelector('#roomText').textContent='The conceptual floor plan could not be loaded. Please reload to try again.';console.error(err)});
