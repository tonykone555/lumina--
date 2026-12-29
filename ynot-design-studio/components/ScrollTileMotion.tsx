"use client";
import {useEffect} from "react";
import {usePathname} from "next/navigation";

export function ScrollTileMotion(){
 const path=usePathname();
 useEffect(()=>{
  const tiles=Array.from(document.querySelectorAll<HTMLElement>("#main .scroll-caption-tile"));
  let frame=0;
  // Each mosaic starts in ivory, passes through sand and wood and
  // ends in deep charcoal; colours follow the image group sequence.
  const groups=new Map<Element,HTMLElement[]>();
  for(const el of tiles){
   const group=el.closest(".render-catalogue-grid,.chapter-tiles,.service-visual-grid,.vp-index-grid,.gallery-mosaic,.collection-project-grid,.project-puzzle,.category-grid")??el.parentElement;
   if(group){const list=groups.get(group)??[];list.push(el);groups.set(group,list)}
  }
  const glassEntrances=new Set<HTMLElement>();
  for(const list of groups.values())list.forEach((el,i)=>{
   const tone=list.length===1?2:Math.round(5*i/(list.length-1));
   el.dataset.reverseTone=String(tone);
   // About one in three cells keeps its photography and receives a glass
   // sheet. Others retain the graded opaque title flip. No random layout
   // changes or extra media are needed when the user revisits a chapter.
   const glass=list.length>=2&&i%3===1;
   el.dataset.reverseStyle=glass?"glass":"colour";
   if(glass){
    const mosaic=el.closest<HTMLElement>(".chapter-tiles>.chapter-tile,.gallery-mosaic>figure,.collection-project-grid>.collection-project-tile,.project-puzzle>.puzzle-tile,.vp-index-grid>.vp-index-card,.render-catalogue-grid>.render-catalogue-card,.service-visual-grid>.service-visual-card");
    if(mosaic){mosaic.dataset.mosaicGlass="true";delete mosaic.dataset.mosaicFlip;glassEntrances.add(mosaic)}
   }
  });
  const near=new Set<HTMLElement>();
  const update=()=>{
   frame=0;
   const h=innerHeight;
   const changes=Array.from(near).map(el=>{
    const r=el.getBoundingClientRect(),panel=el.closest<HTMLElement>("[data-deck-panel]");
    const parent=el.parentElement;const i=parent?Array.prototype.indexOf.call(parent.children,el):0;
    const edge=h*(.34+(i%3)*.035);
    const visible=panel?.dataset.active!=="false"&&r.width>0&&r.height>0&&r.left<innerWidth&&r.right>0&&r.bottom>30&&r.top<h;
    // The picture remains clean on entry. Only after passing the upper
    // reading area does its title turn over, then it reverses on scroll up.
    return {el,back:visible&&r.top+Math.min(r.height*.5,h*.45)<edge};
   });
   for(const {el,back} of changes){if(back)el.dataset.scrollFace="back";else delete el.dataset.scrollFace}
  };
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(update)};
  const observer=new IntersectionObserver(entries=>{
   for(const entry of entries){const el=entry.target as HTMLElement;if(entry.isIntersecting)near.add(el);else{near.delete(el);delete el.dataset.scrollFace}}
   schedule();
  },{rootMargin:"120px 0px 120px 0px"});
  for(const el of tiles)observer.observe(el);
  window.addEventListener("scroll",schedule,{capture:true,passive:true});
  window.addEventListener("resize",schedule);
  window.addEventListener("studio:chapterchange",schedule);
  return()=>{observer.disconnect();cancelAnimationFrame(frame);window.removeEventListener("scroll",schedule,true);window.removeEventListener("resize",schedule);window.removeEventListener("studio:chapterchange",schedule);for(const el of tiles){delete el.dataset.scrollFace;delete el.dataset.reverseTone;delete el.dataset.reverseStyle}for(const el of glassEntrances)delete el.dataset.mosaicGlass}
 },[path]);
 return null;
}
