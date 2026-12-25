"use client";
import {useEffect,useRef} from "react";
import type {ReactNode} from "react";
export function Reveal({children,className="",enabled=true}:{children:ReactNode;className?:string;enabled?:boolean}){
 const ref=useRef<HTMLDivElement>(null);
 useEffect(()=>{const el=ref.current;if(!el||!enabled||window.matchMedia("(prefers-reduced-motion: reduce)").matches||!("IntersectionObserver"in window))return;
  if(el.getBoundingClientRect().top<innerHeight*0.94)return;
  el.dataset.reveal="waiting";const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){el.dataset.reveal="visible";observer.disconnect()}},{threshold:0.08,rootMargin:"0px 0px -2% 0px"});observer.observe(el);
  return()=>{observer.disconnect();delete el.dataset.reveal};
 },[enabled]);
 return <div ref={ref} className={"reveal "+className}>{children}</div>
}
