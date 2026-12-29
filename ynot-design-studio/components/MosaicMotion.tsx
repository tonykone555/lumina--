"use client";
import {useEffect} from "react";
import {usePathname} from "next/navigation";

const SELECTOR=".chapter-tiles>.chapter-tile,.gallery-mosaic>figure,.collection-project-grid>.collection-project-tile,.project-puzzle>.puzzle-tile,.vp-index-grid>.vp-index-card,.render-catalogue-grid>.render-catalogue-card,.service-visual-grid>.service-visual-card";
const stagger=[360,40,520,160,410,80,280,0];
export function MosaicMotion({enabled}:{enabled:boolean}){
 const path=usePathname();
 useEffect(()=>{
  if(!enabled||!("IntersectionObserver"in window))return;
  const preference=window.matchMedia("(prefers-reduced-motion: reduce)");
  if(preference.matches)return;
  const tiles=Array.from(document.querySelectorAll<HTMLElement>(SELECTOR));
  const pending=new Set<HTMLElement>();
  let frame=0;
  const active=(el:HTMLElement)=>el.closest<HTMLElement>("[data-deck-panel]")?.dataset.active!=="false";
  const visible=(el:HTMLElement)=>{
   if(!active(el))return false;
   const r=el.getBoundingClientRect(),p=el.closest<HTMLElement>("[data-deck-panel]")?.getBoundingClientRect();
   const left=Math.max(0,p?.left??0,r.left),right=Math.min(innerWidth,p?.right??innerWidth,r.right);
   const top=Math.max(0,p?.top??0,r.top),bottom=Math.min(innerHeight*.98,p?.bottom??innerHeight,r.bottom);
   return right-left>4&&bottom-top>Math.min(14,r.height*.06);
  };
  const show=(el:HTMLElement,instant=false)=>{
   if(instant){el.style.setProperty("--mosaic-delay","0ms");delete el.dataset.mosaicEntrance;delete el.dataset.mosaicFlip}
   el.dataset.mosaicState="shown";pending.delete(el);observer.unobserve(el);
  };
  const observer=new IntersectionObserver(entries=>{
   for(const entry of entries){const el=entry.target as HTMLElement;if(entry.isIntersecting&&pending.has(el)&&active(el))show(el)}
  },{threshold:.035,rootMargin:"0px 0px -2% 0px"});
  tiles.forEach(el=>{
   const siblings=el.parentElement?Array.from(el.parentElement.children):[];
   const i=Math.max(0,siblings.indexOf(el));
   el.style.setProperty("--mosaic-delay",(stagger[i%stagger.length]+Math.floor(Math.random()*45))+"ms");
   if(visible(el)){el.dataset.mosaicState="shown";return}
   el.dataset.mosaicEntrance="true";
   // Every incoming still turns into place. Keep the grid itself stationary.
   if(el.matches(".chapter-picture,.vp-index-card,.collection-project-tile,.puzzle-tile,.render-catalogue-card,.gallery-mosaic>figure")&&!el.querySelector("video")&&el.querySelector("img")){
    el.dataset.mosaicFlip=i%2===0?"left":"right";
   }
   el.dataset.mosaicState="waiting";pending.add(el);observer.observe(el);
  });
  const flush=()=>{frame=0;for(const el of pending)if(visible(el))show(el)};
  const chapter=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(flush)};
  const focus=(event:FocusEvent)=>{const tile=(event.target instanceof Element?event.target.closest<HTMLElement>(SELECTOR):null);if(tile&&pending.has(tile))show(tile,true)};
  const onPreference=()=>{if(preference.matches){for(const el of Array.from(pending))show(el,true)}};
  window.addEventListener("studio:chapterchange",chapter);
  document.addEventListener("focusin",focus);
  preference.addEventListener("change",onPreference);
  return()=>{cancelAnimationFrame(frame);observer.disconnect();window.removeEventListener("studio:chapterchange",chapter);document.removeEventListener("focusin",focus);preference.removeEventListener("change",onPreference);tiles.forEach(el=>{delete el.dataset.mosaicState;delete el.dataset.mosaicEntrance;delete el.dataset.mosaicFlip;el.style.removeProperty("--mosaic-delay")})}
 },[enabled,path]);
 return null;
}
