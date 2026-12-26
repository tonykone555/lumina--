const editorial=$('#editorial'), editorialScroll=$('#editorialScroll'), openMenuButton=$('#openMenu');
let editorialReturn=false,collectionScroll=0;
function el(tag,cls,text){const node=document.createElement(tag);if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node}
function makeResidence(a,v,i){
 const row=el('article','editorial-project reveal-on-scroll');row.classList.toggle('reverse',i%2===1);
 const figure=el('button','editorial-figure');figure.setAttribute('aria-label','View '+v.name);const photo=el('img');photo.src=a.interiorPrefix+v.id+'.webp';photo.loading='lazy';photo.alt=v.name+' concept interior';figure.append(photo);figure.onclick=()=>openEditorialVilla(a.id,v.id);
 const text=el('div','editorial-project-copy');text.append(el('span','project-location',a.name+' · '+v.position),el('h3','',v.name),el('p','',v.description));
 const specs=el('div','editorial-specs');for(const [value,title] of [[v.beds,'Bedrooms'],[v.area+' m²','Interior'],[v.land+' m²','Plot']]){const item=el('div');item.append(el('strong','',value),el('span','',title));specs.append(item)}text.append(specs);
 const action=el('button','editorial-link','Discover residence');action.onclick=()=>openEditorialVilla(a.id,v.id);text.append(action);row.append(figure,text);return row;
}
for(const a of areas){const group=el('div','residence-group');group.append(el('h3','group-title reveal-on-scroll',a.name));a.villas.forEach((v,i)=>group.append(makeResidence(a,v,i)));$('#residenceCollection').append(group)}
for(const [i,h] of hotels.entries()){
 const row=el('article','hotel-project reveal-on-scroll');const media=el('div','hotel-motion');const photo=el('img');photo.src=h.image;photo.alt=h.name+' concept hotel';photo.loading='lazy';media.append(photo);const copy=el('div','hotel-copy');copy.append(el('span','project-location',h.location),el('h3','',h.name),el('p','',h.description));const list=el('ul','hotel-features');h.features.forEach(f=>list.append(el('li','',f)));copy.append(list);row.classList.toggle('reverse',i%2===1);row.append(media,copy);$('#hotelCollection').append(row);
}
const editorialObserver=new IntersectionObserver(entries=>{entries.forEach(e=>{e.target.classList.toggle('visible',e.isIntersecting);if(e.isIntersecting)e.target.classList.add('revealed')})},{root:editorialScroll,threshold:.13});
editorial.querySelectorAll('.reveal-on-scroll').forEach(e=>editorialObserver.observe(e));
const sectionObserver=new IntersectionObserver(entries=>{for(const e of entries){if(e.isIntersecting)editorial.querySelectorAll('.editorial-tab').forEach(b=>b.classList.toggle('active',b.dataset.scroll===e.target.id))}},{root:editorialScroll,rootMargin:'-18% 0px -52% 0px',threshold:0});
['residences','hotels','information'].forEach(id=>sectionObserver.observe($('#'+id)));
let rafPending=false;
editorialScroll.addEventListener('scroll',()=>{if(rafPending)return;rafPending=true;requestAnimationFrame(()=>{rafPending=false;if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;const top=editorialScroll.scrollTop;let active='residences';for(const id of ['residences','hotels','information'])if($('#'+id).offsetTop<top+editorialScroll.clientHeight*.45)active=id;editorial.querySelectorAll('.editorial-tab').forEach(b=>b.classList.toggle('active',b.dataset.scroll===active));$('.hero-parallax').style.transform='translate3d(0,'+Math.min(top*.25,160)+'px,0)';for(const item of editorial.querySelectorAll('.editorial-project.visible .editorial-figure img')){const b=item.parentElement.getBoundingClientRect();const progress=Math.max(-1,Math.min(1,(b.top+b.height/2-innerHeight/2)/innerHeight));item.style.transform='translate3d(0,'+(-progress*24)+'px,0) scale(1.075)'}})},{passive:true});
function showEditorial(restore=false){angleToken++;resetMap(false);editorial.hidden=false;app.classList.add('editorial-mode');openMenuButton.setAttribute('aria-expanded','true');editorialScroll.scrollTop=restore?collectionScroll:0;$('#closeMenu').focus({preventScroll:true});requestAnimationFrame(()=>editorial.querySelector('.editorial-hero')?.classList.add('ready'))}
function closeEditorial(restoreMap=true){editorial.hidden=true;app.classList.remove('editorial-mode');openMenuButton.setAttribute('aria-expanded','false');if(restoreMap){editorialReturn=false;requestAnimationFrame(()=>{fit();openMenuButton.focus({preventScroll:true})})}}
openMenuButton.onclick=()=>{editorialReturn=false;showEditorial()};
$('#closeMenu').onclick=()=>closeEditorial();
function openEditorialVilla(area,id){collectionScroll=editorialScroll.scrollTop;closeEditorial(false);loadArea(area);editorialReturn=true;selected=villas.find(v=>v.id===id);openInterior();$('#returnMap').textContent='Back to collection';$('#closeDetail').setAttribute('aria-label','Back to collection')}
function exitVilla(){if(editorialReturn){editorialReturn=false;showEditorial(true)}else resetMap()}
$('#returnMap').onclick=exitVilla;$('#closeDetail').onclick=exitVilla;
editorial.querySelectorAll('[data-scroll]').forEach(b=>b.onclick=()=>{const target=$('#'+b.dataset.scroll);editorial.querySelectorAll('.editorial-tab').forEach(t=>t.classList.toggle('active',t.dataset.scroll===b.dataset.scroll));editorialScroll.scrollTo({top:target.offsetTop,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})});
$('.brand-word').onclick=e=>{e.preventDefault();editorialScroll.scrollTo({top:0,behavior:'smooth'})};
editorial.querySelectorAll('[data-area]').forEach(b=>b.onclick=()=>{closeEditorial(false);loadArea(b.dataset.area)});
addEventListener('keydown',e=>{if(e.key==='Escape'){if(!editorial.hidden)closeEditorial();else if(editorialReturn&&mode==='pov'){e.stopImmediatePropagation();exitVilla()}}},true);
