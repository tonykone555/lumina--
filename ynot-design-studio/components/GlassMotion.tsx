"use client";
import {useEffect} from "react";
import {usePathname} from "next/navigation";

const SELECTOR=".studio-intro,.category-copy,.index-heading,.breadcrumb,.project-summary,.project-chapter>.reveal:first-child,.chapter-glass,.film-collection-heading,.journal-head";
function safeImage(el:Element|null|undefined){
 const src=el?.getAttribute("poster")??el?.getAttribute("src");
 return src&&/^\/(?!\/)[\w/.-]+\.(?:webp|jpg|jpeg|png|avif)$/i.test(src)?src:null;
}
export function GlassMotion({enabled,motionEnabled}:{enabled:boolean;motionEnabled:boolean}){
 const route=usePathname();
 useEffect(()=>{
  if(!enabled)return;
  const preference=matchMedia("(prefers-reduced-motion: reduce)");
  // Reflect the actual adjacent project image/poster rather than a generic texture.
  const surfaces=Array.from(document.querySelectorAll<HTMLElement>(SELECTOR)).filter(el=>!el.matches(".category-copy")||document.body.dataset.categoryHeading==="interlude"||el.closest(".category-puzzle"));
  const findImage=(el:HTMLElement)=>{
   const parent=el.closest(".category,.project-chapter,.film-collection,.journal,.index-section");
   if(parent)return safeImage(parent.querySelector("video[poster],img[src]"));
   if(el.matches(".studio-intro,.breadcrumb,.project-summary"))return safeImage(document.querySelector(".walkthrough-stage video[poster],.walkthrough-stage img,.hero-slide.active video[poster],.hero-slide.active img,.project-hero video[poster],.project-hero img"));
   return null;
  };
  surfaces.forEach(el=>{el.dataset.glass="true";const image=findImage(el);if(image)el.style.setProperty("--glass-art","url("+image+")")});
  let frame=0;
  const update=()=>{
   frame=0;const still=preference.matches||!motionEnabled, height=Math.max(1,window.innerHeight);
   for(const el of surfaces){const r=el.getBoundingClientRect();if(!still&&(r.bottom<0||r.top>height||r.right<0||r.left>innerWidth))continue;
    const t=still?.5:Math.max(0,Math.min(1,(height-r.top)/(height+r.height)));
    el.style.setProperty("--glass-shine",(12+t*76).toFixed(2)+"%");
    el.style.setProperty("--glass-drift",((t-.5)*68).toFixed(2)+"px");
   }
  };
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(update)};
  update();window.addEventListener("scroll",schedule,{passive:true,capture:true});window.addEventListener("resize",schedule);preference.addEventListener("change",schedule);
  return()=>{cancelAnimationFrame(frame);window.removeEventListener("scroll",schedule,true);window.removeEventListener("resize",schedule);preference.removeEventListener("change",schedule);surfaces.forEach(el=>{delete el.dataset.glass;el.style.removeProperty("--glass-art");el.style.removeProperty("--glass-shine");el.style.removeProperty("--glass-drift")})};
 },[route,enabled,motionEnabled]);
 return null;
}
