"use client";
import {useEffect} from "react";
export default function LiveMotion(){
 useEffect(()=>{
  const root=document.querySelector(".yl");if(!root)return;
  const hero=root.querySelector(".hero");const talks=root.querySelectorAll<HTMLButtonElement>("[data-yl-talk]");
  const slider=root.querySelector<HTMLAnchorElement>("[data-yl-open]");
  const track=root.querySelector<HTMLElement>("[data-yl-track]");
  let drag:{id:number;start:number;max:number;moved:boolean;distance:number}|null=null;
  let suppressClick=false,opening=false;
  const paintSlider=(distance:number,max:number)=>{track?.style.setProperty("--slide-x",distance+"px");track?.style.setProperty("--yl-progress",(max>0?distance/max*100:0)+"%")};
  const resetSlider=()=>{slider?.removeAttribute("data-dragging");paintSlider(0,1)};
  const onDown=(e:PointerEvent)=>{if(!slider||!track||opening||e.button!==0)return;suppressClick=false;drag={id:e.pointerId,start:e.clientX,max:Math.max(1,track.clientWidth-slider.offsetWidth-10),moved:false,distance:0};slider.setPointerCapture(e.pointerId);slider.setAttribute("data-dragging","true")};
  const onMove=(e:PointerEvent)=>{if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.start;drag.moved=drag.moved||Math.abs(dx)>5;drag.distance=Math.max(0,Math.min(drag.max,dx));paintSlider(drag.distance,drag.max)};
  const onUp=(e:PointerEvent)=>{if(!drag||drag.id!==e.pointerId)return;const finished=drag;drag=null;slider?.removeAttribute("data-dragging");suppressClick=finished.moved;if(finished.distance>=finished.max*.72&&finished.moved){opening=true;paintSlider(finished.max,finished.max);window.location.assign("/worlds")}else resetSlider()};
  const onCancel=()=>{drag=null;suppressClick=true;resetSlider()};
  const onClick=(e:MouseEvent)=>{if(suppressClick||opening){e.preventDefault();suppressClick=false}};
  slider?.addEventListener("pointerdown",onDown);slider?.addEventListener("pointermove",onMove);slider?.addEventListener("pointerup",onUp);slider?.addEventListener("pointercancel",onCancel);slider?.addEventListener("click",onClick);
  const begin=()=>{document.body.classList.add("yl-voice-open");window.dispatchEvent(new Event("ynot:live-landing-talk"))};
  talks.forEach(t=>t.addEventListener("click",begin));
  const status=(event:Event)=>{const value=(event as CustomEvent<string>).detail;root.querySelectorAll<HTMLElement>("[data-yl-voice-status]").forEach(el=>{el.textContent=value==="idle"?(el.closest(".hero-orb-button")?"Tap to talk":"Tap the bubble to talk"):value==="Listening"?"Listening — tap to end":value;el.closest(".hero-orb-button")?.setAttribute("data-voice-active",String(value==="Listening"||value==="Connecting…"))})};window.addEventListener("ynot:live-status",status);
  if(hero)document.body.classList.add("yl-hero-in-view");
  let visibility:IntersectionObserver|undefined,reveals:IntersectionObserver|undefined;
  if("IntersectionObserver" in window){
   if(hero){visibility=new IntersectionObserver(([entry])=>{document.body.classList.toggle("yl-hero-in-view",entry.isIntersecting&&entry.intersectionRatio>.25)},{threshold:[0,.25,.5]});visibility.observe(hero)}
   if(!window.matchMedia("(prefers-reduced-motion: reduce)").matches){
    reveals=new IntersectionObserver(entries=>{for(const entry of entries){if(!entry.isIntersecting)continue;(entry.target as HTMLElement).dataset.ylRevealed="true";reveals?.unobserve(entry.target)}},{threshold:.12});
    root.querySelectorAll<HTMLElement>(".rail-heading,.product-tile,.flow-panel,.industry,.plan,.end").forEach((el,i)=>{el.style.setProperty("--yl-delay",String((i%3)*65)+"ms");reveals?.observe(el)});
   }
  }else if(hero){document.body.classList.remove("yl-hero-in-view")}
  return()=>{slider?.removeEventListener("pointerdown",onDown);slider?.removeEventListener("pointermove",onMove);slider?.removeEventListener("pointerup",onUp);slider?.removeEventListener("pointercancel",onCancel);slider?.removeEventListener("click",onClick);talks.forEach(t=>t.removeEventListener("click",begin));window.removeEventListener("ynot:live-status",status);visibility?.disconnect();reveals?.disconnect();document.body.classList.remove("yl-hero-in-view","yl-voice-open")};
 },[]);
 return null;
}
