"use client";
import {useEffect} from "react";
export default function LiveMotion(){
 useEffect(()=>{
  if(!("IntersectionObserver" in window)||window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  const root=document.querySelector(".yl");if(!root)return;
  const observer=new IntersectionObserver(entries=>{
   for(const entry of entries){if(!entry.isIntersecting)continue;
    (entry.target as HTMLElement).dataset.ylRevealed="true";observer.unobserve(entry.target);
   }
  },{threshold:0.12});
  root.querySelectorAll<HTMLElement>(".rail-heading,.product-tile,.flow-panel,.industry,.plan,.end").forEach((el,i)=>{
   el.style.setProperty("--yl-delay",String((i%3)*65)+"ms");observer.observe(el);
  });
  return()=>observer.disconnect();
 },[]);
 return null;
}
