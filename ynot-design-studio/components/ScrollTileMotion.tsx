"use client";
import {useEffect} from "react";
import {usePathname} from "next/navigation";

export function ScrollTileMotion(){
 const path=usePathname();
 useEffect(()=>{
  const tiles=Array.from(document.querySelectorAll<HTMLElement>("#main .scroll-caption-tile"));
  let frame=0;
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
  return()=>{observer.disconnect();cancelAnimationFrame(frame);window.removeEventListener("scroll",schedule,true);window.removeEventListener("resize",schedule);window.removeEventListener("studio:chapterchange",schedule);for(const el of tiles)delete el.dataset.scrollFace}
 },[path]);
 return null;
}
