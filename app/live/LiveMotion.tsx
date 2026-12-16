"use client";
import {useEffect} from "react";
export default function LiveMotion(){
 useEffect(()=>{
  const root=document.querySelector(".yl");if(!root)return;
  const hero=root.querySelector(".hero");const talks=root.querySelectorAll<HTMLButtonElement>("[data-yl-talk]");
  const begin=()=>{document.body.classList.add("yl-voice-open");window.dispatchEvent(new Event("ynot:live-landing-talk"))};
  talks.forEach(t=>t.addEventListener("click",begin));
  const status=(event:Event)=>{const value=(event as CustomEvent<string>).detail;root.querySelectorAll<HTMLElement>("[data-yl-voice-status]").forEach(el=>{el.textContent=value==="idle"?"Tap the bubble to talk":value==="Listening"?"Listening — tap to end":value})};window.addEventListener("ynot:live-status",status);
  if(hero)document.body.classList.add("yl-hero-in-view");
  let visibility:IntersectionObserver|undefined,reveals:IntersectionObserver|undefined;
  if("IntersectionObserver" in window){
   if(hero){visibility=new IntersectionObserver(([entry])=>{document.body.classList.toggle("yl-hero-in-view",entry.isIntersecting&&entry.intersectionRatio>.25)},{threshold:[0,.25,.5]});visibility.observe(hero)}
   if(!window.matchMedia("(prefers-reduced-motion: reduce)").matches){
    reveals=new IntersectionObserver(entries=>{for(const entry of entries){if(!entry.isIntersecting)continue;(entry.target as HTMLElement).dataset.ylRevealed="true";reveals?.unobserve(entry.target)}},{threshold:.12});
    root.querySelectorAll<HTMLElement>(".rail-heading,.product-tile,.flow-panel,.industry,.plan,.end").forEach((el,i)=>{el.style.setProperty("--yl-delay",String((i%3)*65)+"ms");reveals?.observe(el)});
   }
  }else if(hero){document.body.classList.remove("yl-hero-in-view")}
  return()=>{talks.forEach(t=>t.removeEventListener("click",begin));window.removeEventListener("ynot:live-status",status);visibility?.disconnect();reveals?.disconnect();document.body.classList.remove("yl-hero-in-view","yl-voice-open")};
 },[]);
 return null;
}
