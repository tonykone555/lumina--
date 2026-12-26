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
  // Never hide existing content in the visible viewport or behind an anchor.
  if(preference.matches||el.getBoundingClientRect().top<innerHeight*0.92)return;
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
 },[enabled,pathname]);
 const props={className:"reveal "+className,"data-reveal-kind":kind,style:{"--reveal-delay":Math.max(0,Math.min(delay,350))+"ms"} as CSSProperties};
 return as==="figure"?<figure ref={ref} {...props}>{children}</figure>:<div ref={ref as RefObject<HTMLDivElement>} {...props}>{children}</div>
}
