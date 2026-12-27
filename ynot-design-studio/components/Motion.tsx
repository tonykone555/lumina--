"use client";
import {useEffect,useRef} from "react";
import {usePathname} from "next/navigation";
import type {CSSProperties,ReactNode,RefObject} from "react";
type RevealKind="text"|"media"|"card"|"section";
export function Reveal({children,className="",enabled=true,kind="section",delay=0,as="div"}:{children:ReactNode;className?:string;enabled?:boolean;kind?:RevealKind;delay?:number;as?:"div"|"figure"}){
 const ref=useRef<HTMLElement>(null);const pathname=usePathname();
 useEffect(()=>{
  const el=ref.current;if(!el||!enabled||!("IntersectionObserver"in window))return;
  const preference=window.matchMedia("(prefers-reduced-motion: reduce)");
  // In soft mode, follow the actual text rather than the parent photo.
  // This is especially important for captions pinned at the bottom of a
  // full-screen film: their photo may already have finished its own reveal.
  if(kind==="text"&&document.body.dataset.revealStyle==="soft"&&!preference.matches){
   const targets=Array.from(el.children).flatMap(child=>child.classList.contains("chapter-text")?Array.from(child.children):[child]).filter((child):child is HTMLElement=>child instanceof HTMLElement&&!child.hidden);
   const reveal=(target:HTMLElement,immediate=false)=>{target.dataset.textFade="visible";if(immediate)target.style.setProperty("--text-fade-delay","0ms");observer.unobserve(target)};
   const observer=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting)reveal(entry.target as HTMLElement)}},{threshold:.08,rootMargin:"0px 0px -9% 0px"});
   el.dataset.reveal="visible";
   targets.forEach((target,i)=>{
    target.style.setProperty("--text-fade-delay",Math.min(650,Math.max(0,delay)+i*210)+"ms");
    // Content already on-screen must not flash out after hydration.
    if(target.getBoundingClientRect().top>=innerHeight*.91||target.getBoundingClientRect().left>=innerWidth||target.getBoundingClientRect().right<=0){target.dataset.textFade="waiting";observer.observe(target)}
    else target.dataset.textFade="visible";
   });
   const showAll=()=>targets.forEach(target=>reveal(target,true));
   const onPreference=()=>{if(preference.matches)showAll()};
   el.addEventListener("focusin",showAll);preference.addEventListener("change",onPreference);
   return()=>{observer.disconnect();el.removeEventListener("focusin",showAll);preference.removeEventListener("change",onPreference);delete el.dataset.reveal;targets.forEach(target=>{delete target.dataset.textFade;target.style.removeProperty("--text-fade-delay")})};
  }
  // Never hide existing content in the visible viewport or behind an anchor.
  const r=el.getBoundingClientRect();if(preference.matches||(r.top<innerHeight*.92&&r.left<innerWidth&&r.right>0))return;
  let observer:IntersectionObserver|null=null;
  const show=()=>{el.dataset.reveal="visible";observer?.disconnect()};
  el.dataset.reveal="waiting";
  observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting))show()},{threshold:0.03,rootMargin:"0px 0px -7% 0px"});
  observer.observe(el);
  const preferenceChanged=()=>{if(preference.matches)show()};
  preference.addEventListener("change",preferenceChanged);
  // Keyboard navigation must never land on invisible content.
  el.addEventListener("focusin",show);
  return()=>{observer?.disconnect();preference.removeEventListener("change",preferenceChanged);el.removeEventListener("focusin",show);delete el.dataset.reveal};
 },[enabled,pathname,kind,delay]);
 const props={className:"reveal "+className,"data-reveal-kind":kind,style:{"--reveal-delay":Math.max(0,Math.min(delay,350))+"ms"} as CSSProperties};
 return as==="figure"?<figure ref={ref} {...props}>{children}</figure>:<div ref={ref as RefObject<HTMLDivElement>} {...props}>{children}</div>
}

