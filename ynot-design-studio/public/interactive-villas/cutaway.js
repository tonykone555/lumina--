(async()=>{
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)],ns='http://www.w3.org/2000/svg';
if(new URLSearchParams(location.search).get('embed')==='1')document.body.classList.add('embedded');
const rooms=await fetch('cutaway/rooms.json').then(r=>{if(!r.ok)throw Error('Floor plan unavailable');return r.json()});
let level='roof',mode='aerial',selected=null;
const render=$('#render'),zones=$('#zones'),markers=$('#markers'),planCanvas=$('#planCanvas'),roomNav=$('#roomNav');
const svg=(tag,attrs,text)=>{const e=document.createElementNS(ns,tag);Object.entries(attrs).forEach(([k,v])=>e.setAttribute(k,v));if(text)e.textContent=text;return e};
function makeInteractive(e,room){e.setAttribute('tabindex','0');e.setAttribute('role','button');e.setAttribute('aria-label','Open '+room.name+' plan');e.setAttribute('aria-pressed',String(selected===room.id));e.addEventListener('click',()=>pick(room.id,true));e.addEventListener('keydown',v=>{if(v.key==='Enter'||v.key===' '){v.preventDefault();pick(room.id,true)}})}

const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const scene=$('#scene'),dialog=$('#tourDialog'),frame=$('#tourFrame'),film=$('#openingFilm');
let transitionId=0,panoSelection=null,panoReadyTimer=0;
const experience=$('.experience');
const cachedViews=new Map();
function getView(name){if(!cachedViews.has(name)){const image=new Image();image.src='cutaway/'+name+'.webp';cachedViews.set(name,image.decode().then(()=>image).catch(err=>{cachedViews.delete(name);throw err}))}return cachedViews.get(name)}
function animatePlan(){if(reduce.matches)return;planCanvas.classList.remove('plan-enter');void planCanvas.getBoundingClientRect();planCanvas.classList.add('plan-enter')}
function pick(id,show=false){const changed=mode!=='plan';selected=id;if(show)mode='plan';refresh();if(show&&changed)animatePlan()}
async function switchLevel(next){
 const id=++transitionId,old=level,previous=render.getAttribute('src'),previousMode=mode;
 scene.querySelectorAll('.lift-overlay').forEach(el=>el.remove());scene.classList.remove('busy');
 if(mode==='film'){film.pause();scene.classList.remove('film-ready')}
 if(level===next){if(mode==='film'||(mode==='plan'&&next==='roof')){mode='aerial';refresh()}return}
 // Decode the matching next level while the previous scene remains visible.
 // Rapid switching is cancelled without removing the current image.
 try{await getView(next)}catch{if(id===transitionId)$('#roomText').textContent='This view is unavailable. Try selecting the level again.';return}
 if(id!==transitionId)return;
 scene.querySelectorAll('.lift-overlay').forEach(el=>el.remove());scene.classList.remove('busy');
 level=next;selected=null;if(next==='roof'||mode==='film')mode='aerial';
 const useTransition=previousMode==='aerial'&&mode==='aerial'&&!reduce.matches&&!!scene.animate;
 let cover;
 if(useTransition){cover=new Image();cover.src=previous;cover.className='lift-overlay';cover.alt='';cover.setAttribute('aria-hidden','true');scene.append(cover);scene.classList.add('busy')}
 refresh();if(!cover)return;
 try{await Promise.all([render.decode(),cover.decode()]);if(id!==transitionId)return;
  // Only the architectural cutaway changes; the previous render dissolves into the matching new level.
  const lift=(old==='roof'&&next!=='roof')||(old==='upper'&&next==='ground');
  await cover.animate(lift?[{transform:'translateY(0)',opacity:1},{transform:'translateY(-5%)',opacity:.8,offset:.35},{transform:'translateY(-15%)',opacity:0}]:[{opacity:1},{opacity:0}],{duration:lift?1500:900,easing:'cubic-bezier(.22,.7,.25,1)',fill:'forwards'}).finished;
 }catch{}finally{cover.remove();if(id===transitionId)scene.classList.remove('busy')}
}
function openTour(){
 if(!selected||level==='roof')return;
 panoSelection=level+'-'+selected;
 dialog.classList.remove('room-ready');dialog.style.setProperty('--dialog-scene',"url('cutaway/"+level+".webp')");
 frame.src='cutaway-tour.html?embed=1&room='+encodeURIComponent(panoSelection);
 dialog.showModal();document.body.style.overflow='hidden';$('#closeTour').focus();clearTimeout(panoReadyTimer);panoReadyTimer=setTimeout(()=>{if(dialog.open)dialog.classList.add('room-ready')},3500);
}
function closeTour(){if(dialog.open)dialog.close()}
$('#walkInside').onclick=openTour;$('#closeTour').onclick=closeTour;
dialog.addEventListener('close',()=>{document.body.style.overflow='';clearTimeout(panoReadyTimer);frame.removeAttribute('src');dialog.classList.remove('room-ready');$('#walkInside').focus()});
addEventListener('message',e=>{
 if(e.origin!==location.origin||e.source!==frame.contentWindow||!dialog.open)return;
 if(e.data?.type==='ynot-panorama-exit')closeTour();
 if(e.data?.type==='luma-room'){clearTimeout(panoReadyTimer);dialog.classList.add('room-ready');
  const id=e.data.room, nextLevel=id?.startsWith('upper-')?'upper':'ground',nextRoom=id?.slice(nextLevel.length+1);
  if(rooms[nextLevel]?.some(r=>r.id===nextRoom)){level=nextLevel;selected=nextRoom;mode='plan';refresh()}
 }
});

function refresh(){
 const showingFilm=mode==='film';experience.dataset.mode=mode;film.hidden=!showingFilm;scene.classList.toggle('film-mode',showingFilm);if(!showingFilm){film.pause();scene.classList.remove('film-ready')}
 $$('[data-level]').forEach(b=>b.setAttribute('aria-pressed',String(!showingFilm&&b.dataset.level===level)));
 $('#aerial').setAttribute('aria-pressed',String(mode==='aerial'));$('#plan').setAttribute('aria-pressed',String(mode==='plan'));
 $('#scene').hidden=mode==='plan';planCanvas.toggleAttribute('hidden',mode!=='plan');
 const src='cutaway/'+level+'.webp';if(render.getAttribute('src')!==src)render.src=src;experience.style.setProperty('--scene-image',"url('"+src+"')");
 render.alt=level==='roof'?'Original exterior render of Casa Luma':'Furnished roof-off aerial of '+level+' level';
 $('#levelLabel').textContent=showingFilm?'CINEMATIC REVEAL':level==='roof'?'EXTERIOR':level.toUpperCase()+' LEVEL';
 $('#enter').hidden=level!=='roof'&&!showingFilm;zones.replaceChildren();markers.replaceChildren();roomNav.replaceChildren();planCanvas.replaceChildren();
 let current=(rooms[level]||[]).find(r=>r.id===selected);
 $('#roomLevel').textContent=level==='roof'?'THE RESIDENCE':level.toUpperCase()+' LEVEL';
 $('#roomName').textContent=current?.name||(level==='roof'?'From the outside in':'Explore the '+level+' level');
 $('#roomText').textContent=current?.description||(level==='roof'?'Choose a level to explore.':'Select a room to reveal its plan.');
 $('#showPlan').textContent=mode==='plan'?'Return to aerial':'Floor plan';$('#walkInside').hidden=!current;
 $('#finishes').hidden=!current||!['living','dining','lounge','primary','guest','bedroom'].includes(current.id);
 if(level==='roof'){
 const house=svg('polygon',{points:'22,31 41,10 83,34 80,68 61,78 23,53','aria-label':'Open the villa cutaway',role:'button',tabindex:'0'});
 house.onclick=()=>switchLevel('ground');house.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();switchLevel('ground')}};
 zones.append(house);return;
}
 // Same coordinates used by render model and plan, no guessed image hotspots.
 planCanvas.append(svg('rect',{x:-7.18,y:-5.48,width:14.36,height:10.85,fill:'#D8CFC0',stroke:'#777D6C','stroke-width':'.065'}));
 planCanvas.append(svg('rect',{x:-7,y:-5.33,width:14,height:1.9,fill:'#E6E0D6',stroke:'#A39C91','stroke-width':'.045'}));
 if(level==='ground'){planCanvas.append(svg('rect',{x:-3.6,y:-6.3,width:10.8,height:.85,fill:'#C6C9C0',stroke:'#777D6C','stroke-width':'.045'}));planCanvas.append(svg('text',{x:1.8,y:-5.88},'POOL TERRACE'))}
 for(const r of rooms[level]){
  const active=r.id===selected;
  const polygon=svg('polygon',{points:r.polygon.map(pt=>pt.join(',')).join(' '),class:active?'active':''});makeInteractive(polygon,r);zones.append(polygon);
  const marker=document.createElement('button');marker.className='marker'+(active?' active':'');marker.style.left=r.point[0]+'%';marker.style.top=r.point[1]+'%';marker.textContent=innerWidth<=480?({'Primary suite':'Suite','Private lounge':'Lounge','Upper terrace':'Terrace','Guest bedroom':'Guest room','Living room':'Living','Dining room':'Dining'}[r.name]||r.name):r.name;marker.setAttribute('aria-label','Open '+r.name+' plan');marker.onclick=()=>pick(r.id,true);markers.append(marker);
  const [x,y,X,Y]=r.rect;const rect=svg('rect',{x,y,width:X-x,height:Y-y,class:'room'+(active?' active':'')});makeInteractive(rect,r);planCanvas.append(rect);
  // North-up plan: flip projected y so terrace appears at bottom.
  rect.setAttribute('y',-Y);const cx=(x+X)/2,cy=-(y+Y)/2;
  const furniture=(x,y,w,h,fill='#E0DAD1')=>planCanvas.append(svg('rect',{x,y,width:w,height:h,rx:'.05',fill,stroke:'#928675','stroke-width':'.035','pointer-events':'none'}));
  if(['guest','primary','bedroom'].includes(r.id)){
   furniture(cx-.9,cy-1.0,1.8,2.0,'#F9F7F1');furniture(cx-.8,cy-.90,.73,.45);furniture(cx+.07,cy-.90,.73,.45);
  }else if(['living','lounge','terrace'].includes(r.id)){
   furniture(cx-1.3,cy-.9,2.6,.8);planCanvas.append(svg('circle',{cx,cy:cy+.45,r:'.48',fill:'#E9E5DD',stroke:'#928675','stroke-width':'.035','pointer-events':'none'}));
  }else if(r.id==='kitchen'){furniture(X-.6,-Y+.15,.5,Y-y-.3);furniture(cx-.5,cy-1,.8,2)}
  else if(r.id==='dining'){furniture(cx-.85,cy-.5,1.7,1);for(const off of [-.6,.6])for(const side of [-1,1])furniture(cx+off-.2,cy+side*.85-.2,.4,.4)}
  else if(['bath','en-suite'].includes(r.id)){furniture(cx-.43,cy-1,.86,1.55,'#F9F7F1');furniture(cx-.7,cy+1,.95,.4)}
  else {for(let j=0;j<7;j++)furniture(x+.3+j*.31,cy-.55,.29,1.05)}
  const label=svg('text',{x:cx,y:-y-.22},r.name);planCanvas.append(label);
  const b=document.createElement('button');b.textContent=r.name;b.setAttribute('aria-pressed',String(active));b.onclick=()=>pick(r.id,true);roomNav.append(b);
 }
 // Place terrace at front (south), below the plan rooms.
 const base=planCanvas.firstElementChild;base.setAttribute('y',-5.38);base.setAttribute('height',10.7);
 const terrace=planCanvas.children[1];terrace.setAttribute('y',3.3);
 if(level==='ground'){planCanvas.children[2].setAttribute('y',5.45);planCanvas.children[3].setAttribute('y',5.87)}
 planCanvas.append(svg('path',{d:'M-7.55 -5.3 L-7.55 -6.13 M-7.77 -5.85 L-7.55 -6.13 L-7.33 -5.85',fill:'none',stroke:'#111310','stroke-width':'.05','pointer-events':'none'}));planCanvas.append(svg('text',{x:-7.55,y:-6.43,class:'north-label'},'N'));
 planCanvas.setAttribute('viewBox','-8 -6.7 16 13.4');
}
$$('[data-level]').forEach(b=>b.onclick=()=>switchLevel(b.dataset.level));
$('#enter').onclick=()=>switchLevel('ground');film.onclick=()=>switchLevel('ground');
async function playFilm(){if(reduce.matches){switchLevel('roof');return}transitionId++;scene.querySelectorAll('.lift-overlay').forEach(el=>el.remove());scene.classList.remove('busy','arriving');level='roof';selected=null;mode='film';refresh();try{film.currentTime=0;await film.play()}catch{if(mode==='film'){mode='aerial';refresh()}}}
film.addEventListener('playing',()=>{if(mode==='film')scene.classList.add('film-ready')});film.addEventListener('ended',()=>{if(mode==='film'){mode='aerial';level='ground';selected=null;refresh()}});film.addEventListener('error',()=>{if(mode==='film'){mode='aerial';refresh()}});$('#replayFilm').onclick=playFilm;
$('#aerial').onclick=()=>{transitionId++;mode='aerial';refresh()};
async function togglePlan(){const id=++transitionId;if(level==='roof'){try{await getView('ground')}catch{return}if(id!==transitionId)return;level='ground'}mode='plan';refresh();animatePlan()}
$('#plan').onclick=togglePlan;$('#showPlan').onclick=()=>{if(mode==='plan'){mode='aerial';refresh()}else togglePlan()};
refresh();for(const n of ['roof','ground','upper'])getView(n).catch(()=>{});
})().catch(err=>{document.querySelector('#roomText').textContent='The conceptual floor plan could not be loaded. Please reload to try again.';console.error(err)});

// The dedicated cinematic film loops only while visible, independently of the floor-plan reveal.
(()=>{const video=document.getElementById("lumaCinematic");if(!video)return;const reduce=matchMedia("(prefers-reduced-motion: reduce)");let visible=false;function sync(){if(visible&&!reduce.matches&&!document.hidden){video.muted=true;video.play().catch(()=>{});}else video.pause();}const observer=new IntersectionObserver(([entry])=>{visible=entry.intersectionRatio>=.3;sync();},{threshold:[0,.3]});observer.observe(video);document.addEventListener("visibilitychange",sync);reduce.addEventListener("change",sync);})();
