"use client";
import {useEffect,useRef} from "react";

export function ScrollStatement({eyebrow,text,tone="light",tags,headingId,detail,motionEnabled=true}:{eyebrow:string;text:string;tone?:"light"|"dark";tags?:string[];headingId?:string;detail?:string;motionEnabled?:boolean}){
 const ref=useRef<HTMLElement>(null);
 useEffect(()=>{
  const el=ref.current;if(!el||!motionEnabled)return;
  const words=Array.from(el.querySelectorAll<HTMLElement>("[data-statement-word]"));
  if(!words.length)return;
  const preference=window.matchMedia("(prefers-reduced-motion: reduce)");
  let frame=0;
  const sync=()=>{
   if(preference.matches){el.dataset.highlight="off";return}
   const r=el.getBoundingClientRect();if(r.right<=0||r.left>=innerWidth)return;const h=window.innerHeight,start=h*.83,end=-Math.min(r.height*.12,h*.12);
   const p=Math.max(0,Math.min(1,(start-r.top)/(start-end)));
   el.dataset.highlight="on";
   words.forEach((word,index)=>{
    const step=p*(words.length+2)-index;
    word.style.setProperty("--word-highlight",Math.max(0,Math.min(1,step/2)).toFixed(3));
   });
  };
  const schedule=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(sync)};
  sync();window.addEventListener("scroll",schedule,{passive:true,capture:true});window.addEventListener("resize",schedule);preference.addEventListener("change",schedule);
  return()=>{cancelAnimationFrame(frame);window.removeEventListener("scroll",schedule,true);window.removeEventListener("resize",schedule);preference.removeEventListener("change",schedule)};
 },[text,motionEnabled]);
 return <section ref={ref} className={"scroll-statement scroll-statement-"+tone} data-header-tone={tone} aria-label={headingId?undefined:eyebrow} aria-labelledby={headingId}>
  {headingId?<h2 id={headingId} className="scroll-statement-eyebrow">{eyebrow}</h2>:<p className="scroll-statement-eyebrow">{eyebrow}</p>}
  <p className="scroll-statement-words"><span className="statement-sr-only">{text}</span><span aria-hidden="true">{text.split(/\s+/).map((word,i)=><span key={i} data-statement-word>{word}{" "}</span>)}</span></p>
  <div className="scroll-statement-foot">{detail&&<p>{detail}</p>}{tags?.length?<div className="scroll-statement-tags">{tags.map(tag=><span key={tag}>{tag}</span>)}</div>:null}</div>
 </section>
}
