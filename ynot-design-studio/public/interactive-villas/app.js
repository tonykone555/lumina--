const $=s=>document.querySelector(s),app=$('#app'),map=$('#mapView'),world=$('#world'),hotspots=$('#hotspots'),detail=$('#detail'),interior=$('#interiorView'),povStage=$('#povStage'),img=$('#interiorImage'),aerial=$('#aerial');
let currentArea=areas[0],villas=[],IW=1672,IH=941,layout='',selected=null,mode='map',baseW=0,baseH=0,z=1,x=0,y=0,povX=50,povY=50,povZoom=1.03,suppressUntil=0,openingTimer=null,photoIndex=0,photoLoadToken=0,angleIndex=0,requestedAngle=null,angleToken=0;
const MAX_MAP_ZOOM=6;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),fmt=n=>n.toFixed(3);
const portrait=()=>innerWidth<=800&&innerHeight>innerWidth;
const pad=n=>String(n).padStart(2,'0');
function getDossier(v){return architectureDossiers[currentArea.id+'-'+v.id]}
function getPhotos(v){
 const rooms=galleryRooms.map((room,i)=>({room,copy:roomDetails[currentArea.id+'-'+v.id]?.[i]||v.description,src:i===0?currentArea.interiorPrefix+v.id+'.webp':currentArea.galleryPrefix+v.id+'-'+pad(i+1)+'.webp'}));
 const dossier=getDossier(v);
 if(dossier)rooms.push({room:"Aerial exterior detail",copy:dossier.description,src:dossier.exterior});
 return rooms;
}
function makeHotspots(){
 hotspots.replaceChildren();
 villas.forEach(v=>{
  const button=document.createElement('button');button.className='house';button.dataset.id=v.id;
  button.style.clipPath='polygon('+v.poly.map(([px,py])=>fmt(px/IW*100)+'% '+fmt(py/IH*100)+'%').join(',')+')';
  button.setAttribute('aria-label','Explore '+v.name);button.setAttribute('aria-pressed','false');
  button.onclick=()=>{if(performance.now()>suppressUntil)selectVilla(v.id)};
  hotspots.append(button);
  const label=document.createElement('button');label.className='house-tag';label.dataset.id=v.id;label.style.left=v.tag[0]/IW*100+'%';label.style.top=v.tag[1]/IH*100+'%';label.textContent=v.name;
  label.setAttribute('aria-label','Explore '+v.name);label.tabIndex=-1;label.setAttribute('aria-hidden','true');label.onclick=()=>{if(performance.now()>suppressUntil)selectVilla(v.id)};hotspots.append(label);
 });
}
function currentAngle(){
 const alt=angleIndex>0?angleViews[currentArea.id]?.[angleIndex-1]:null;
 return alt||{desktop:{...currentArea.desktop,geometry:null},mobile:{...currentArea.mobile,geometry:currentArea.mobileGeometry}};
}
function applyLayout(animate=false){
 const view=currentAngle(),useMobile=portrait()&&view.mobile;
 layout=useMobile?'mobile':'desktop';const a=view[layout];IW=a.w;IH=a.h;
 villas=currentArea.villas.map(v=>({...v,...(a.geometry?.[v.id]||{})}));
 if(selected)selected=villas.find(v=>v.id===selected.id)||null;
 aerial.src=a.src;aerial.alt='Photorealistic concept aerial of '+currentArea.name+', perspective '+(angleIndex+1);
 makeHotspots();fit();
 $('#angleCounter').textContent='Aerial '+(angleIndex+1)+' / 4';
 if(animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches)world.animate([{opacity:.18},{opacity:1}],{duration:540,easing:'ease-out'});
}
function loadArea(id){
 currentArea=areas.find(a=>a.id===id)||areas[0];angleIndex=0;requestedAngle=null;angleToken++;
 resetMap(false);applyLayout();
 document.querySelectorAll('.area-button').forEach(b=>{b.classList.toggle('active',b.dataset.id===currentArea.id);b.setAttribute('aria-pressed',String(b.dataset.id===currentArea.id))});
 $('#hint').textContent=currentArea.name+'. Select a residence to explore its interior.';
 preloadAngle(1);
}
function preloadAngle(index){const view=angleViews[currentArea.id]?.[index-1];if(view){const n=new Image();n.src=(portrait()&&view.mobile?view.mobile:view.desktop).src}}
function switchAngle(delta){
 if(mode!=='map')return; const target=((requestedAngle??angleIndex)+delta+4)%4,token=++angleToken,view=target?angleViews[currentArea.id]?.[target-1]:{desktop:currentArea.desktop,mobile:currentArea.mobile};requestedAngle=target;
 if(!view)return;const a=portrait()&&view.mobile?view.mobile:view.desktop;
 clearTimeout(openingTimer);const next=new Image();let done=false;next.onload=()=>{if(done||token!==angleToken)return;done=true;angleIndex=target;requestedAngle=null;resetMap(false);applyLayout(true);$('#hint').textContent=currentArea.name+', aerial perspective '+(target+1)+' of 4.';preloadAngle((target+1)%4)};next.onerror=()=>{if(token===angleToken){requestedAngle=null;$('#hint').textContent='Aerial perspective could not be loaded.'}};next.src=a.src;if(next.complete&&next.naturalWidth)next.onload();
}
function limits(px,py,scale){
 const w=map.clientWidth,h=map.clientHeight,sw=baseW*scale,sh=baseH*scale;
 return{x:sw<=w?(w-sw)/2:clamp(px,w-sw,0),y:sh<=h?(h-sh)/2:clamp(py,h-sh,0)};
}
function transform(animate=true,constrain=true){
 if(constrain){const b=limits(x,y,z);x=b.x;y=b.y}
 world.classList.toggle('instant',!animate);world.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+z+')';world.style.setProperty('--inverse',1/z);
 $('#zoomOut').disabled=z<=1.01;$('#zoomIn').disabled=z>=MAX_MAP_ZOOM;
}
function fit(){
 const w=map.clientWidth,h=map.clientHeight;if(!w||!h)return;
 const scale=Math.max(w/IW,h/IH);
 baseW=IW*scale;baseH=IH*scale;world.style.width=baseW+'px';world.style.height=baseH+'px';
 z=1;x=(w-baseW)/2;y=(h-baseH)/2;transform(false);
}
function zoomAt(newZ,px,py,animate=true){
 const old=z;newZ=clamp(newZ,1,MAX_MAP_ZOOM);if(old===newZ)return;
 x=px-(px-x)*(newZ/old);y=py-(py-y)*(newZ/old);z=newZ;transform(animate,true);
}
function centerZoom(delta){zoomAt(z*delta,map.clientWidth/2,map.clientHeight/2)}
function focusSelected(){
 if(!selected||mode!=='map')return;
 const w=map.clientWidth,h=map.clientHeight,b=selected.box;
 const bw=(b[2]-b[0])/IW*baseW,bh=(b[3]-b[1])/IH*baseH;
 z=clamp(Math.min(w*.8/bw,h*.78/bh),1.5,4.1);
 const cx=(b[0]+b[2])/2/IW*baseW,cy=(b[1]+b[3])/2/IH*baseH;
 x=w/2-cx*z;y=h/2-cy*z;transform(true);
}
function updateDetail(){
 const v=selected;
 $('#detailType').textContent=getDossier(v)?.style||v.position;$('#detailName').textContent=v.name;
 $('#povArea').textContent=currentArea.name;$('#detailRoom').textContent=galleryRooms[0];$('#detailDescription').textContent=v.description;
}
function setPov(){img.style.objectPosition=povX+'% '+povY+'%';img.style.transform='scale('+povZoom+')';img.style.transformOrigin=povX+'% '+povY+'%';}
function resetPov(){povX=povY=50;povZoom=1.03;setPov()}
function renderMosaic(photos){
 const mosaic=$('#gallerySteps'),dossier=getDossier(selected),cells=["a","b","c","d","e","f"];
 const photoTiles=photos.flatMap((photo,i)=>{
  if(i===photoIndex)return [];
  const tile=document.createElement('button');tile.className='pov-mosaic-tile';tile.setAttribute('aria-label','View '+photo.room);
  const image=document.createElement('img');image.src=photo.src;image.alt=selected.name+' — '+photo.room+' (illustrative view)';image.loading='lazy';image.decoding='async';
  const label=document.createElement('span');label.textContent=photo.room;
  tile.append(image,label);tile.onclick=()=>{updatePhoto(i);interior.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})};return [tile];
 });
 photoTiles.forEach((tile,i)=>tile.dataset.cell=cells[i]);
 mosaic.classList.toggle('pov-dossier-grid',!!dossier);
 if(dossier){
  const [a,b,c,d,e,f]=photoTiles;
  mosaic.replaceChildren(a,b,makeDossierTile('plan',dossier,selected.name),c,d,makeDossierTile('materials',dossier,selected.name),e,makeDossierTile('design',dossier,selected.name),f);
 }else mosaic.replaceChildren(...photoTiles);
}
function updatePhoto(index,instant=false){
 if(!selected)return;
 const photos=getPhotos(selected);photoIndex=(index+photos.length)%photos.length;const photo=photos[photoIndex],token=++photoLoadToken;
 const panorama=$('#openPanorama');panorama.hidden=currentArea.id!=='coastal'||selected.id!=='01';panorama.href='panorama.html?room='+(['living','kitchen','bedroom','bathroom','dining','terrace'][photoIndex]||'living');
 $('#detailRoom').textContent=photo.room;$('#detailDescription').textContent=photo.copy;renderMosaic(photos);
 resetPov();
 const next=new Image();let displayed=false;next.onload=()=>{if(displayed||token!==photoLoadToken)return;displayed=true;img.src=photo.src;img.alt=selected.name+' — '+photo.room+' (illustrative image)';if(!instant&&!matchMedia('(prefers-reduced-motion: reduce)').matches)img.animate([{opacity:.42},{opacity:1}],{duration:420,easing:'ease-out'});};
 next.onerror=()=>{if(token===photoLoadToken){$('#hint').textContent='This view could not be loaded.'}};next.src=photo.src;
 if(next.complete&&next.naturalWidth)next.onload();
 for(const off of [-1,1]){const n=new Image();n.src=photos[(photoIndex+off+photos.length)%photos.length].src;}
 $('#hint').textContent=selected.name+', '+photo.room+'.';
}
function openInterior(){
 if(!selected)return;clearTimeout(openingTimer);angleToken++;requestedAngle=null;
 const backLabel=typeof editorialReturn!=='undefined'&&editorialReturn?'Back to collection':'Back to area';
 $('#returnMap').textContent=backLabel;mode='pov';app.classList.add('interior-mode');map.hidden=true;interior.hidden=false;detail.hidden=false;
 interior.scrollTop=0;updateDetail();updatePhoto(0,true);
}
function selectVilla(id){
 const v=villas.find(o=>o.id===id);if(!v)return;angleToken++;requestedAngle=null;selected=v;
 if(mode==='pov'){openInterior();return}
 clearTimeout(openingTimer);document.querySelectorAll('.house,.house-tag').forEach(e=>{e.classList.toggle('selected',e.dataset.id===id);if(e.classList.contains('house'))e.setAttribute('aria-pressed',String(e.dataset.id===id))});
 const pre=new Image();pre.src=getPhotos(v)[0].src;focusSelected();$('#hint').textContent='Opening '+v.name+'…';
 openingTimer=setTimeout(()=>{if(selected?.id===id)openInterior()},matchMedia('(prefers-reduced-motion: reduce)').matches?30:580);
}
function resetMap(animate=true){
 const wasInside=mode==='pov';clearTimeout(openingTimer);photoLoadToken++;selected=null;mode='map';detail.hidden=true;interior.hidden=true;map.hidden=false;app.classList.remove('interior-mode');
 document.querySelectorAll('.house,.house-tag').forEach(e=>{e.classList.remove('selected');if(e.classList.contains('house'))e.setAttribute('aria-pressed','false')});
 $('#hint').textContent='Select a residence to explore its interior.';
 if(wasInside){fit()}else if(baseW){z=1;x=(map.clientWidth-baseW)/2;y=(map.clientHeight-baseH)/2;transform(animate)}
}
function switchVilla(delta){if(selected){const i=villas.findIndex(v=>v.id===selected.id);selectVilla(villas[(i+delta+villas.length)%villas.length].id)}}
$('#areaButtons').replaceChildren(...areas.map(a=>{const b=document.createElement('button');b.className='area-button';b.dataset.id=a.id;b.textContent=a.name;b.onclick=()=>loadArea(a.id);return b}));
$('#zoomIn').onclick=()=>centerZoom(1.35);$('#zoomOut').onclick=()=>centerZoom(1/1.35);$('#resetMap').onclick=()=>resetMap();$('#returnMap').onclick=()=>resetMap();$('#resetPOV').onclick=resetPov;
$('#prevAngle').onclick=()=>switchAngle(-1);$('#nextAngle').onclick=()=>switchAngle(1);
addEventListener('keydown',e=>{if(dossierDialog.open||app.classList.contains('editorial-mode'))return;if(e.key==='Escape')resetMap();if(e.key==='ArrowRight'){if(mode==='pov')updatePhoto(photoIndex+1);else switchAngle(1)}if(e.key==='ArrowLeft'){if(mode==='pov')updatePhoto(photoIndex-1);else switchAngle(-1)}});
map.addEventListener('wheel',e=>{e.preventDefault();const r=map.getBoundingClientRect();zoomAt(z*Math.exp(-e.deltaY*.0015),e.clientX-r.left,e.clientY-r.top,false)},{passive:false});
// A tap on open landscape rotates the illustrated map. A horizontal drag
// at overview scale rotates, while zoomed gestures pan without changing view.
let pointers=new Map(),initial=null,moved=false,prevCenter=null,prevDistance=0,gesture=null;
function point(e){return{x:e.clientX,y:e.clientY}}
function pinch(list=pointers){const [a,b]=[...list.values()];return{center:{x:(a.x+b.x)/2,y:(a.y+b.y)/2},d:Math.hypot(a.x-b.x,a.y-b.y)}}
function capture(el,id){try{el.setPointerCapture(id)}catch{}}
map.addEventListener('pointerdown',e=>{
 if(e.button!==0&&e.pointerType==='mouse')return;
 if(pointers.size===0)suppressUntil=0; // A deliberate new tap is not the drag's synthetic click.
 pointers.set(e.pointerId,point(e));
 if(pointers.size===1){initial={p:point(e),x,y,zoom:z};moved=false;gesture=null}
 if(pointers.size===2){const p=pinch();prevCenter=p.center;prevDistance=p.d;moved=true;gesture='pinch';for(const id of pointers.keys())capture(map,id);map.classList.add('dragging')}
});
map.addEventListener('pointermove',e=>{
 if(!pointers.has(e.pointerId))return;const p=point(e);pointers.set(e.pointerId,p);
 if(pointers.size>=2){const q=pinch();if(prevDistance>0){const old=z;z=clamp(z*q.d/prevDistance,1,MAX_MAP_ZOOM);x=q.center.x-(prevCenter.x-x)*z/old;y=q.center.y-(prevCenter.y-y)*z/old;transform(false,true)}prevCenter=q.center;prevDistance=q.d;moved=true;return}
 if(!initial)return;const dx=p.x-initial.p.x,dy=p.y-initial.p.y;
 if(!moved&&Math.hypot(dx,dy)>8){
  moved=true;capture(map,e.pointerId);map.classList.add('dragging');
  gesture=initial.zoom<=1.02&&Math.abs(dx)>Math.abs(dy)*1.25?'angle':'pan';
  if(gesture==='pan'&&z<=1.02){zoomAt(1.22,initial.p.x,initial.p.y,false);initial.x=x;initial.y=y}
 }
 if(moved&&gesture==='pan'){x=initial.x+dx;y=initial.y+dy;transform(false,true)}
 if(gesture==='angle')map.dataset.gesture='rotate';
});
function pointerEnd(e){
 if(!pointers.has(e.pointerId))return;const end=point(e);pointers.delete(e.pointerId);
 if(moved)suppressUntil=performance.now()+240;
 if(pointers.size===1){const p=[...pointers.values()][0];initial={p,x,y,zoom:z};gesture='pan';prevDistance=0}
 else if(pointers.size===0){
  if(e.type==='pointerup'&&gesture==='angle'&&initial){const dx=end.x-initial.p.x,dy=end.y-initial.p.y;if(Math.abs(dx)>35&&Math.abs(dx)>Math.abs(dy)*1.1)switchAngle(dx<0?1:-1)}
  initial=null;moved=false;gesture=null;prevDistance=0;delete map.dataset.gesture;map.classList.remove('dragging')
 }
}
map.addEventListener('pointerup',pointerEnd);map.addEventListener('pointercancel',pointerEnd);
map.addEventListener('click',e=>{
 if(mode!=='map'||performance.now()<=suppressUntil||e.target.closest('.house,.house-tag'))return;
 const r=map.getBoundingClientRect();switchAngle(e.clientX-r.left<r.width/2?-1:1);
});
// The interior is an image-led portfolio. Slow horizontal/desktop drag pans
// the main image, a quick swipe or tap changes view, and vertical scrolling
// on a phone still reaches the photo mosaic underneath.
let povPointers=new Map(),povDrag=null,povDistance=0,povPinched=false;
povStage.addEventListener('pointerdown',e=>{
 if(mode!=='pov'||e.target.closest('button,a')||(e.pointerType==='mouse'&&e.button!==0))return;
 povPointers.set(e.pointerId,point(e));
 if(povPointers.size===1){povDrag={x:e.clientX,y:e.clientY,px:povX,py:povY,time:performance.now(),touch:e.pointerType!=='mouse',moved:false};povPinched=false}
 if(povPointers.size===2){povDistance=pinch(povPointers).d;povPinched=true;for(const id of povPointers.keys())capture(povStage,id);povStage.classList.add('dragging')}
});
povStage.addEventListener('pointermove',e=>{
 if(!povPointers.has(e.pointerId)||!povDrag)return;povPointers.set(e.pointerId,point(e));
 if(povPointers.size>=2){const q=pinch(povPointers);if(povDistance>0)povZoom=clamp(povZoom*q.d/povDistance,1.03,3);povDistance=q.d;setPov();return}
 const dx=e.clientX-povDrag.x,dy=e.clientY-povDrag.y;
 if(!povDrag.moved&&Math.hypot(dx,dy)>7){povDrag.moved=true;capture(povStage,e.pointerId);povStage.classList.add('dragging');if(povZoom<=1.04)povZoom=1.14}
 if(!povDrag.moved)return;
 povX=clamp(povDrag.px-dx/Math.max(1,povStage.clientWidth)*140,0,100);
 povY=clamp(povDrag.py-dy/Math.max(1,povStage.clientHeight)*120,0,100);setPov();
});
function stopPov(e){
 if(!povPointers.has(e.pointerId))return;povPointers.delete(e.pointerId);
 if(povPointers.size===1){const p=[...povPointers.values()][0];povDrag={x:p.x,y:p.y,px:povX,py:povY,time:performance.now(),touch:true,moved:true};povDistance=0;return}
 if(povPointers.size===0){
  const drag=povDrag;povDrag=null;povStage.classList.remove('dragging');povDistance=0;
  if(e.type!=='pointerup'||!drag||povPinched)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y,elapsed=performance.now()-drag.time;
  if(Math.abs(dx)>65&&Math.abs(dx)>Math.abs(dy)*1.3&&elapsed<520&&povZoom<=1.16)updatePhoto(photoIndex+(dx<0?1:-1));
  else if(!drag.moved&&Math.hypot(dx,dy)<8){const r=povStage.getBoundingClientRect();updatePhoto(photoIndex+(e.clientX-r.left<r.width/2?-1:1))}
 }
}
povStage.addEventListener('pointerup',stopPov);povStage.addEventListener('pointercancel',stopPov);
povStage.addEventListener('wheel',e=>{if(!e.ctrlKey)return;e.preventDefault();povZoom=clamp(povZoom*Math.exp(-e.deltaY*.002),1.03,3);setPov()},{passive:false});
loadArea('coastal');if(new URLSearchParams(location.search).get('villa')==='oliva'){selected=villas.find(v=>v.id==='01');openInterior()}addEventListener('resize',()=>{const should=portrait()&&currentAngle().mobile?'mobile':'desktop';if(should!==layout)applyLayout();else if(mode==='map')fit()});
aerial.addEventListener('load',()=>{if(mode==='map'&&!selected)fit()});
