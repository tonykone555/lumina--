const $=s=>document.querySelector(s),app=$('#app'),map=$('#mapView'),world=$('#world'),hotspots=$('#hotspots'),detail=$('#detail'),interior=$('#interiorView'),img=$('#interiorImage'),aerial=$('#aerial');
let currentArea=areas[0],villas=[],IW=1672,IH=941,layout='',selected=null,mode='map',baseW=0,baseH=0,z=1,x=0,y=0,povX=50,povY=50,suppressUntil=0,openingTimer=null,photoIndex=0,photoLoadToken=0,angleIndex=0,angleToken=0;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),fmt=n=>n.toFixed(3);
const portrait=()=>innerWidth<=800&&innerHeight>innerWidth;
const pad=n=>String(n).padStart(2,'0');
function getPhotos(v){
 return galleryRooms.map((room,i)=>({room,copy:roomDetails[currentArea.id+'-'+v.id]?.[i]||v.description,src:i===0?currentArea.interiorPrefix+v.id+'.webp':currentArea.galleryPrefix+v.id+'-'+pad(i+1)+'.webp'}));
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
 currentArea=areas.find(a=>a.id===id)||areas[0];angleIndex=0;angleToken++;
 resetMap(false);applyLayout();
 document.querySelectorAll('.area-button').forEach(b=>{b.classList.toggle('active',b.dataset.id===currentArea.id);b.setAttribute('aria-pressed',String(b.dataset.id===currentArea.id))});
 $('#hint').textContent=currentArea.name+'. Select a residence to explore its interior.';
 preloadAngle(1);
}
function preloadAngle(index){const view=angleViews[currentArea.id]?.[index-1];if(view){const n=new Image();n.src=(portrait()&&view.mobile?view.mobile:view.desktop).src}}
function switchAngle(delta){
 if(mode!=='map')return; const target=(angleIndex+delta+4)%4,token=++angleToken,view=target?angleViews[currentArea.id]?.[target-1]:{desktop:currentArea.desktop,mobile:currentArea.mobile};
 if(!view)return;const a=portrait()&&view.mobile?view.mobile:view.desktop;
 clearTimeout(openingTimer);const next=new Image();let done=false;next.onload=()=>{if(done||token!==angleToken)return;done=true;angleIndex=target;resetMap(false);applyLayout(true);$('#hint').textContent=currentArea.name+', aerial perspective '+(target+1)+' of 4.';preloadAngle((target+1)%4)};next.onerror=()=>{$('#hint').textContent='Aerial perspective could not be loaded.'};next.src=a.src;if(next.complete&&next.naturalWidth)next.onload();
}
function limits(px,py,scale){
 const w=map.clientWidth,h=map.clientHeight,sw=baseW*scale,sh=baseH*scale;
 return{x:sw<=w?(w-sw)/2:clamp(px,w-sw,0),y:sh<=h?(h-sh)/2:clamp(py,h-sh,0)};
}
function transform(animate=true,constrain=true){
 if(constrain){const b=limits(x,y,z);x=b.x;y=b.y}
 world.classList.toggle('instant',!animate);world.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+z+')';world.style.setProperty('--inverse',1/z);
 $('#zoomOut').disabled=z<=1.01;$('#zoomIn').disabled=z>=4.5;
}
function fit(){
 const w=map.clientWidth,h=map.clientHeight;if(!w||!h)return;
 const scale=Math.max(w/IW,h/IH);
 baseW=IW*scale;baseH=IH*scale;world.style.width=baseW+'px';world.style.height=baseH+'px';
 z=1;x=(w-baseW)/2;y=(h-baseH)/2;transform(false);
}
function zoomAt(newZ,px,py,animate=true){
 const old=z;newZ=clamp(newZ,1,4.5);if(old===newZ)return;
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
 $('#detailIndex').textContent='RESIDENCE '+v.id;$('#detailType').textContent=v.position;$('#detailName').textContent=v.name;$('#detailRoom').textContent=galleryRooms[0];$('#detailDescription').textContent=v.description;
 $('#specs').innerHTML=[['Bedrooms',v.beds],['Bathrooms',v.baths],['Interior',v.area+' m²'],['Plot',v.land+' m²']].map(([a,b])=>'<div><dt>'+a+'</dt><dd>'+b+'</dd></div>').join('');
 $('#detailCounter').textContent=pad(villas.findIndex(o=>o.id===v.id)+1)+' / '+pad(villas.length);
 $('#povArea').textContent=currentArea.name;$('#povTitle').textContent=v.name;
}
function setPov(){img.style.objectPosition=povX+'% '+povY+'%'}
function updatePhoto(index,instant=false){
 if(!selected)return;
 const photos=getPhotos(selected);photoIndex=(index+photos.length)%photos.length;const photo=photos[photoIndex],token=++photoLoadToken;
 $('#roomName').textContent=photo.room;$('#detailRoom').textContent=photo.room;$('#detailDescription').textContent=photo.copy;$('#photoCounter').textContent=pad(photoIndex+1)+' / '+pad(photos.length);
 $('#gallerySteps').querySelectorAll('button').forEach((b,i)=>{b.classList.toggle('active',i===photoIndex);b.setAttribute('aria-current',i===photoIndex?'true':'false')});
 povX=povY=50;setPov();
 const next=new Image();let displayed=false;next.onload=()=>{if(displayed||token!==photoLoadToken)return;displayed=true;img.src=photo.src;img.alt=selected.name+' — '+photo.room+' (concept image)';if(!instant&&!matchMedia('(prefers-reduced-motion: reduce)').matches)img.animate([{opacity:.42},{opacity:1}],{duration:280,easing:'ease-out'});};
 next.onerror=()=>{if(token===photoLoadToken){$('#hint').textContent='This photo could not be loaded.'}};next.src=photo.src;
 if(next.complete&&next.naturalWidth)next.onload();
 for(const off of [-1,1]){const n=new Image();n.src=photos[(photoIndex+off+photos.length)%photos.length].src;}
 $('#hint').textContent=selected.name+', '+photo.room+', photograph '+(photoIndex+1)+' of '+photos.length+'.';
}
function openInterior(){
 if(!selected)return;clearTimeout(openingTimer);angleToken++;const backLabel=typeof editorialReturn!=='undefined'&&editorialReturn?'Back to collection':'Back to area';$('#returnMap').textContent=backLabel;$('#closeDetail').setAttribute('aria-label',backLabel);mode='pov';app.classList.add('interior-mode');map.hidden=true;interior.hidden=false;detail.hidden=false;
 updateDetail();$('#gallerySteps').replaceChildren(...galleryRooms.map((room,i)=>{const b=document.createElement('button');b.setAttribute('aria-label','Photo '+(i+1)+': '+room);b.onclick=()=>updatePhoto(i);return b}));
 updatePhoto(0,true);
}
function selectVilla(id){
 const v=villas.find(o=>o.id===id);if(!v)return;angleToken++;selected=v;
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
$('#zoomIn').onclick=()=>centerZoom(1.35);$('#zoomOut').onclick=()=>centerZoom(1/1.35);$('#resetMap').onclick=()=>resetMap();$('#returnMap').onclick=()=>resetMap();$('#closeDetail').onclick=()=>resetMap();$('#resetPOV').onclick=()=>{povX=povY=50;setPov()};
$('#prevAngle').onclick=()=>switchAngle(-1);$('#nextAngle').onclick=()=>switchAngle(1);$('#prevVilla').onclick=()=>switchVilla(-1);$('#nextVilla').onclick=()=>switchVilla(1);$('#prevImage').onclick=()=>updatePhoto(photoIndex-1);$('#nextImage').onclick=()=>updatePhoto(photoIndex+1);
addEventListener('keydown',e=>{if(app.classList.contains('editorial-mode'))return;if(e.key==='Escape')resetMap();if(e.key==='ArrowRight'){if(mode==='pov')updatePhoto(photoIndex+1);else switchAngle(1)}if(e.key==='ArrowLeft'){if(mode==='pov')updatePhoto(photoIndex-1);else switchAngle(-1)}});
map.addEventListener('wheel',e=>{e.preventDefault();const r=map.getBoundingClientRect();zoomAt(z*Math.exp(-e.deltaY*.0015),e.clientX-r.left,e.clientY-r.top,false)},{passive:false});
let pointers=new Map(),initial=null,moved=false,prevCenter=null,prevDistance=0;
function point(e){return{x:e.clientX,y:e.clientY}}
function pinch(){const [a,b]=[...pointers.values()];return{center:{x:(a.x+b.x)/2,y:(a.y+b.y)/2},d:Math.hypot(a.x-b.x,a.y-b.y)}}
map.addEventListener('pointerdown',e=>{
 if(e.button!==0&&e.pointerType==='mouse')return;
 pointers.set(e.pointerId,point(e));
 if(pointers.size===1){initial={p:point(e),x,y};moved=false}
 if(pointers.size===2){const p=pinch();prevCenter=p.center;prevDistance=p.d;moved=true;map.classList.add('dragging')}
});
map.addEventListener('pointermove',e=>{
 if(!pointers.has(e.pointerId))return;const p=point(e);pointers.set(e.pointerId,p);
 if(pointers.size===2){const q=pinch();if(prevDistance>0){const old=z;z=clamp(z*q.d/prevDistance,1,4.5);x=q.center.x-(prevCenter.x-x)*z/old;y=q.center.y-(prevCenter.y-y)*z/old;transform(false,true)}prevCenter=q.center;prevDistance=q.d;moved=true;return}
 if(!initial)return;const dx=p.x-initial.p.x,dy=p.y-initial.p.y;if(Math.hypot(dx,dy)>6)moved=true;
 if(moved){try{map.setPointerCapture(e.pointerId)}catch{}map.classList.add('dragging');x=initial.x+dx;y=initial.y+dy;transform(false,true)}
});
function pointerEnd(e){if(!pointers.has(e.pointerId))return;pointers.delete(e.pointerId);if(moved)suppressUntil=performance.now()+170;if(pointers.size===1){const p=[...pointers.values()][0];initial={p,x,y}}else if(pointers.size===0){initial=null;moved=false;prevDistance=0;map.classList.remove('dragging')}}
map.addEventListener('pointerup',pointerEnd);map.addEventListener('pointercancel',pointerEnd);
let povDrag=null;
interior.addEventListener('pointerdown',e=>{if(e.target.closest('button')||e.target.closest('.gallery-controls'))return;povDrag={x:e.clientX,y:e.clientY,px:povX,py:povY,touch:e.pointerType!=='mouse'};interior.setPointerCapture(e.pointerId);interior.classList.add('dragging')});
interior.addEventListener('pointermove',e=>{if(!povDrag||povDrag.touch)return;povX=clamp(povDrag.px-(e.clientX-povDrag.x)/innerWidth*135,0,100);povY=clamp(povDrag.py-(e.clientY-povDrag.y)/innerHeight*100,0,100);setPov()});
function stopPov(e){if(povDrag?.touch&&e.type==='pointerup'){const dx=e.clientX-povDrag.x,dy=e.clientY-povDrag.y;if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.25)updatePhoto(photoIndex+(dx<0?1:-1))}povDrag=null;interior.classList.remove('dragging')}
interior.addEventListener('pointerup',stopPov);interior.addEventListener('pointercancel',stopPov);
loadArea('coastal');addEventListener('resize',()=>{const should=portrait()&&currentAngle().mobile?'mobile':'desktop';if(should!==layout)applyLayout();else if(mode==='map')fit()});
aerial.addEventListener('load',()=>{if(mode==='map'&&!selected)fit()});
