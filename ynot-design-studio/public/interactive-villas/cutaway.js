(async()=>{
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)],ns='http://www.w3.org/2000/svg';
const rooms=await fetch('cutaway/rooms.json').then(r=>{if(!r.ok)throw Error('Floor plan unavailable');return r.json()});
let level='roof',mode='aerial',selected=null;
const render=$('#render'),zones=$('#zones'),markers=$('#markers'),planCanvas=$('#planCanvas'),roomNav=$('#roomNav');
const svg=(tag,attrs,text)=>{const e=document.createElementNS(ns,tag);Object.entries(attrs).forEach(([k,v])=>e.setAttribute(k,v));if(text)e.textContent=text;return e};
function makeInteractive(e,room){e.setAttribute('tabindex','0');e.setAttribute('role','button');e.setAttribute('aria-label','Open '+room.name+' plan');e.setAttribute('aria-pressed',String(selected===room.id));e.addEventListener('click',()=>pick(room.id,true));e.addEventListener('keydown',v=>{if(v.key==='Enter'||v.key===' '){v.preventDefault();pick(room.id,true)}})}

const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const scene=$('#scene'),dialog=$('#tourDialog'),frame=$('#tourFrame'),film=$('#openingFilm');
let transitionId=0,panoSelection=null;
function animatePlan(){if(reduce.matches)return;planCanvas.classList.remove('plan-enter');void planCanvas.getBoundingClientRect();planCanvas.classList.add('plan-enter')}
function pick(id,show=false){const changed=mode!=='plan';selected=id;if(show)mode='plan';refresh();if(show&&changed)animatePlan()}
async function switchLevel(next){
 if(mode==='film'){film.pause();mode='aerial';level=next;selected=null;refresh();return}
 if(level===next){if(mode==='plan'&&next==='roof'){mode='aerial';refresh()}return}
 const old=level,wasAerial=mode==='aerial',previous=render.getAttribute('src'), id=++transitionId;
 scene.querySelectorAll('.lift-overlay').forEach(el=>el.remove());scene.classList.remove('busy');
 level=next;selected=null;if(next==='roof')mode='aerial';refresh();
 if(!wasAerial||mode!=='aerial'||reduce.matches||!scene.animate)return;
 scene.classList.remove('arriving');scene.querySelectorAll('.lift-overlay').forEach(el=>el.remove());
 const cover=new Image();cover.src=previous;cover.className='lift-overlay';cover.alt='';cover.setAttribute('aria-hidden','true');scene.append(cover);scene.classList.add('busy');
 try{await Promise.all([render.decode(),cover.decode()]);if(id!==transitionId)return;
  // The actual matching image is beneath the lifted silhouette; no geometry mismatch.
  const lift=(old==='roof'&&next!=='roof')||(old==='upper'&&next==='ground');
  if(lift)cover.style.clipPath=old==='roof'?'polygon(21% 31%,41% 9%,84% 33%,81% 69%,59% 79%,23% 53%)':'polygon(24% 38%,41% 19%,82% 40%,80% 65%,63% 74%,24% 54%)';
  await cover.animate(lift?[{transform:'translateY(0)',opacity:1},{transform:'translateY(-13%)',opacity:.88,offset:.46},{transform:'translateY(-38%)',opacity:0}]:[{opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale(1.035)'}],{duration:lift?2300:1500,easing:'cubic-bezier(.22,.7,.25,1)',fill:'forwards'}).finished;
 }catch{}finally{cover.remove();if(id===transitionId)scene.classList.remove('busy')}
}
function openTour(){
 if(!selected||level==='roof')return;
 panoSelection=level+'-'+selected;
 frame.src='cutaway-tour.html?embed=1&room='+encodeURIComponent(panoSelection);
 dialog.showModal();document.body.style.overflow='hidden';$('#closeTour').focus();
}
function closeTour(){if(dialog.open)dialog.close()}
$('#walkInside').onclick=openTour;$('#closeTour').onclick=closeTour;
dialog.addEventListener('close',()=>{document.body.style.overflow='';frame.removeAttribute('src');$('#walkInside').focus()});
addEventListener('message',e=>{
 if(e.origin!==location.origin||e.source!==frame.contentWindow||!dialog.open)return;
 if(e.data?.type==='ynot-panorama-exit')closeTour();
 if(e.data?.type==='luma-room'){
  const id=e.data.room, nextLevel=id?.startsWith('upper-')?'upper':'ground',nextRoom=id?.slice(nextLevel.length+1);
  if(rooms[nextLevel]?.some(r=>r.id===nextRoom)){level=nextLevel;selected=nextRoom;mode='plan';refresh()}
 }
});

function refresh(){
 const showingFilm=mode==='film';film.hidden=!showingFilm;scene.classList.toggle('film-mode',showingFilm);if(!showingFilm)film.pause();
 $$('[data-level]').forEach(b=>b.setAttribute('aria-pressed',String(!showingFilm&&b.dataset.level===level)));
 $('#aerial').setAttribute('aria-pressed',String(mode==='aerial'));$('#plan').setAttribute('aria-pressed',String(mode==='plan'));
 $('#scene').hidden=mode==='plan';planCanvas.toggleAttribute('hidden',mode!=='plan');
 const src='cutaway/'+level+'.webp';if(render.getAttribute('src')!==src)render.src=src;
 render.alt=level==='roof'?'Original exterior render of Casa Luma':'Furnished roof-off aerial of '+level+' level';
 $('#levelLabel').textContent=showingFilm?'CINEMATIC REVEAL':level==='roof'?'EXTERIOR':level.toUpperCase()+' LEVEL';
 $('#enter').hidden=level!=='roof'&&!showingFilm;zones.replaceChildren();markers.replaceChildren();roomNav.replaceChildren();planCanvas.replaceChildren();
 let current=(rooms[level]||[]).find(r=>r.id===selected);
 $('#roomLevel').textContent=level==='roof'?'THE RESIDENCE':level.toUpperCase()+' LEVEL';
 $('#roomName').textContent=current?.name||(level==='roof'?'From the outside in':'Explore the '+level+' level');
 $('#roomText').textContent=current?.description||(level==='roof'?'Select Ground or Upper to reveal the furnished cutaway. Each room opens its corresponding floor plan.':'Choose any of the furnished rooms to see its position in the architectural plan.');
 $('#showPlan').textContent=mode==='plan'?'Return to aerial':'Reveal the floor plan';$('#walkInside').hidden=!current;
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
$('#enter').onclick=()=>switchLevel('ground');film.onclick=()=>switchLevel('ground');
async function playFilm(){if(reduce.matches){switchLevel('roof');return}transitionId++;scene.querySelectorAll('.lift-overlay').forEach(el=>el.remove());scene.classList.remove('busy','arriving');level='roof';selected=null;mode='film';refresh();try{film.currentTime=0;await film.play()}catch{if(mode==='film'){mode='aerial';refresh()}}}
film.addEventListener('ended',()=>{if(mode==='film'){mode='aerial';level='ground';selected=null;refresh()}});film.addEventListener('error',()=>{if(mode==='film'){mode='aerial';refresh()}});$('#replayFilm').onclick=playFilm;
$('#aerial').onclick=()=>{mode='aerial';refresh()};
function togglePlan(){if(level==='roof')level='ground';mode='plan';refresh();animatePlan()}
$('#plan').onclick=togglePlan;$('#showPlan').onclick=()=>{if(mode==='plan'){mode='aerial';refresh()}else togglePlan()};
refresh();if(!reduce.matches)playFilm();for(const n of ['ground','upper']){const pre=new Image();pre.src='cutaway/'+n+'.webp'}
})().catch(err=>{document.querySelector('#roomText').textContent='The conceptual floor plan could not be loaded. Please reload to try again.';console.error(err)});

// The dedicated cinematic film loops only while visible, independently of the floor-plan reveal.
(()=>{const video=document.getElementById("lumaCinematic");if(!video)return;const reduce=matchMedia("(prefers-reduced-motion: reduce)");let visible=false;function sync(){if(visible&&!reduce.matches&&!document.hidden){video.muted=true;video.play().catch(()=>{});}else video.pause();}const observer=new IntersectionObserver(([entry])=>{visible=entry.intersectionRatio>=.3;sync();},{threshold:[0,.3]});observer.observe(video);document.addEventListener("visibilitychange",sync);reduce.addEventListener("change",sync);})();
