"use client";
import {useEffect} from "react";
import {usePathname} from "next/navigation";

const SELECTOR=".chapter-tiles>.chapter-tile,.gallery-mosaic>figure,.collection-project-grid>.collection-project-tile,.project-puzzle>.puzzle-tile,.vp-index-grid>.vp-index-card,.render-catalogue-grid>.render-catalogue-card,.service-visual-grid>.service-visual-card";
const order=[5,0,7,2,6,1,4,3];
const cadence=[480,620,390,550,450,700];
export function MosaicMotion({enabled}:{enabled:boolean}){
 const path=usePathname();
 useEffect(()=>{
  if(!enabled||!("IntersectionObserver"in window))return;
  const preference=window.matchMedia("(prefers-reduced-motion: reduce)");
  if(preference.matches)return;
  const tiles=Array.from(document.querySelectorAll<HTMLElement>(SELECTOR));
  const pending=new Set<HTMLElement>(),queued=new Set<HTMLElement>();
  const priority=new Map<HTMLElement,number>();
  let frame=0,timer=0,nextAt=0,step=0,stillIndex=0;
  const entrancePattern=["turn","fade","turn","turn","fade","turn","turn","turn","fade"];
  const active=(el:HTMLElement)=>el.closest<HTMLElement>("[data-deck-panel]")?.dataset.active!=="false";
  const visible=(el:HTMLElement)=>{
   if(!active(el))return false;
   const r=el.getBoundingClientRect(),p=el.closest<HTMLElement>("[data-deck-panel]")?.getBoundingClientRect();
   const left=Math.max(0,p?.left??0,r.left),right=Math.min(innerWidth,p?.right??innerWidth,r.right);
   const top=Math.max(0,p?.top??0,r.top),bottom=Math.min(innerHeight*.98,p?.bottom??innerHeight,r.bottom);
   return right-left>4&&bottom-top>1;
  };
  const show=(el:HTMLElement,instant=false)=>{
   el.style.setProperty("--mosaic-delay","0ms");
   if(instant){delete el.dataset.mosaicEntrance;delete el.dataset.mosaicFlip;delete el.dataset.mosaicFade;delete el.dataset.mosaicEnteredAt}
   else el.dataset.mosaicEnteredAt=String(performance.now());
   el.dataset.mosaicState="shown";pending.delete(el);queued.delete(el);observer.unobserve(el);
  };
  // Start only one visible tile at a time, even if several rows or grids
  // intersect in the same frame. Skip anything the visitor has scrolled past.
  const pump=()=>{
   if(timer)return;
   for(const el of queued)if(!pending.has(el)||!visible(el))queued.delete(el);
   if(!queued.size)return;
   const now=performance.now(),delay=nextAt-now;
   if(delay>0){timer=window.setTimeout(()=>{timer=0;pump()},Math.ceil(delay));return}
   const candidates=Array.from(queued,el=>({el,top:el.getBoundingClientRect().top}));
   candidates.sort((a,b)=>Math.floor(a.top/110)-Math.floor(b.top/110)||(priority.get(a.el)??0)-(priority.get(b.el)??0));
   show(candidates[0].el);
   nextAt=performance.now()+cadence[step++%cadence.length];
   if(queued.size)pump();
  };
  const observer=new IntersectionObserver(entries=>{
   for(const entry of entries){const el=entry.target as HTMLElement;if(entry.isIntersecting&&pending.has(el)&&active(el))queued.add(el);else queued.delete(el)}
   pump();
  },{threshold:.035,rootMargin:"0px 0px -2% 0px"});
  tiles.forEach(el=>{
   const siblings=el.parentElement?Array.from(el.parentElement.children):[];
   const i=Math.max(0,siblings.indexOf(el));
   priority.set(el,order[i%order.length]+Math.random()*.2);
   el.style.setProperty("--mosaic-delay","0ms");
   if(visible(el)){el.dataset.mosaicState="shown";return}
   el.dataset.mosaicEntrance="true";
   // Mix gentle dissolves with the existing picture turns and glass slides.
   // The global pattern continues across even the shortest mosaic groups.
   if(el.matches(".chapter-picture,.vp-index-card,.collection-project-tile,.puzzle-tile,.render-catalogue-card,.gallery-mosaic>figure")&&!el.querySelector("video")&&el.querySelector("img")){
    if(entrancePattern[stillIndex++%entrancePattern.length]==="fade")el.dataset.mosaicFade="true";
    else el.dataset.mosaicFlip=i%2===0?"left":"right";
   }
   el.dataset.mosaicState="waiting";pending.add(el);observer.observe(el);
  });
  const flush=()=>{frame=0;for(const el of pending)if(visible(el))queued.add(el);pump()};
  const chapter=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(flush)};
  const focus=(event:FocusEvent)=>{const tile=(event.target instanceof Element?event.target.closest<HTMLElement>(SELECTOR):null);if(tile&&pending.has(tile))show(tile,true)};
  const onPreference=()=>{if(preference.matches){window.clearTimeout(timer);timer=0;for(const el of Array.from(pending))show(el,true)}};
  window.addEventListener("studio:chapterchange",chapter);
  document.addEventListener("focusin",focus);
  preference.addEventListener("change",onPreference);
  return()=>{cancelAnimationFrame(frame);window.clearTimeout(timer);observer.disconnect();window.removeEventListener("studio:chapterchange",chapter);document.removeEventListener("focusin",focus);preference.removeEventListener("change",onPreference);tiles.forEach(el=>{delete el.dataset.mosaicState;delete el.dataset.mosaicEntrance;delete el.dataset.mosaicFlip;delete el.dataset.mosaicFade;delete el.dataset.mosaicEnteredAt;el.style.removeProperty("--mosaic-delay")})}
 },[enabled,path]);
 return null;
}
