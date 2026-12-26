"use client";
import {useEffect,useRef,useState,type RefObject} from "react";

/** Advance the real scroll rail only while it is visible. At either edge,
 * gently reverse direction instead of jumping to a duplicate slide. */
export function useAutoRail(ref:RefObject<HTMLDivElement|null>,enabled:boolean,interval:number,duration:number,blocked=false,continuous=false){
 const [paused,setPaused]=useState(false),[reduced,setReduced]=useState(false);
 const holdUntil=useRef(0),cancelMotion=useRef<()=>void>(()=>{});
 const hold=()=>{holdUntil.current=performance.now()+Math.max(interval*2,10000);cancelMotion.current()};
 useEffect(()=>{
  const el=ref.current;if(!el||!enabled)return;
  const preference=matchMedia("(prefers-reduced-motion: reduce)");
  const syncReduced=()=>setReduced(preference.matches);syncReduced();preference.addEventListener("change",syncReduced);
  let frame=0,timer=0,visible=false,hover=false,pressed=false,direction=1;
  const stop=()=>{if(frame)cancelAnimationFrame(frame);frame=0;delete el.dataset.autoSliding};
  cancelMotion.current=stop;
  const eligible=()=>visible&&!document.hidden&&!paused&&!blocked&&!preference.matches&&!hover&&!pressed&&!el.contains(document.activeElement)&&performance.now()>=holdUntil.current;
  const next=()=>{
   if(!eligible()||frame)return;
   const max=Math.max(0,el.scrollWidth-el.clientWidth);if(max<4)return;
   const left=el.scrollLeft;
   if(left>=max-4)direction=-1;else if(left<=4)direction=1;
   if(continuous){
    let position=left,last=performance.now();
    const speed=Math.max(26,Math.min(62,el.clientWidth/15));
    el.dataset.autoSliding="true";
    const drift=(now:number)=>{
     if(!eligible()){stop();return}
     const end=Math.max(0,el.scrollWidth-el.clientWidth);if(end<4){stop();return}
     const elapsed=Math.min(.09,Math.max(0,(now-last)/1000));last=now;
     position=Math.max(0,Math.min(end,position));
     const remaining=direction>0?end-position:position;
     const easedSpeed=speed*(.35+.65*Math.min(1,remaining/55));
     position+=direction*easedSpeed*elapsed;
     if(position>=end){position=Math.max(0,end-(position-end));direction=-1}
     else if(position<=0){position=Math.min(end,-position);direction=1}
     el.scrollLeft=position;frame=requestAnimationFrame(drift);
    };
    frame=requestAnimationFrame(drift);return;
   }
   const bounds=el.getBoundingClientRect();
   const positions=Array.from(el.children).map(child=>Math.max(0,Math.min(max,(child as HTMLElement).getBoundingClientRect().left-bounds.left+left)));
   const snaps=[...new Set([0,...positions,max])].sort((a,b)=>a-b);
   const target=direction>0?snaps.find(n=>n>left+4)??max:[...snaps].reverse().find(n=>n<left-4)??0;
   if(Math.abs(target-left)<4)return;
   const start=performance.now();el.dataset.autoSliding="true";
   const glide=(now:number)=>{
    if(!eligible()){stop();return}
    const t=Math.min(1,(now-start)/duration),ease=t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
    el.scrollLeft=left+(target-left)*ease;
    if(t<1)frame=requestAnimationFrame(glide);
    else{el.scrollLeft=target;stop()}
   };
   frame=requestAnimationFrame(glide);
  };
  const reset=()=>{if(timer)window.clearInterval(timer);timer=0;stop();if(visible&&!document.hidden&&!preference.matches&&!paused&&!blocked){timer=window.setInterval(next,continuous?200:interval);if(continuous)next()}};
  const io=new IntersectionObserver(([entry])=>{const current=entry.isIntersecting&&entry.intersectionRatio>=.3;if(current!==visible){visible=current;reset()}},{threshold:[0,.3]});
  io.observe(el);
  const enter=(e:PointerEvent)=>{if(e.pointerType==="mouse"){hover=true;stop()}};
  const leave=(e:PointerEvent)=>{if(e.pointerType==="mouse"){hover=false;reset()}};
  const down=()=>{pressed=true;holdUntil.current=performance.now()+Math.max(interval*2,10000);stop()};
  const up=()=>{if(pressed){pressed=false;holdUntil.current=performance.now()+Math.max(interval*2,10000)}};
  const interaction=()=>{holdUntil.current=performance.now()+Math.max(interval*2,10000);stop()};
  const onFocus=()=>stop();
  el.addEventListener("pointerenter",enter);el.addEventListener("pointerleave",leave);el.addEventListener("pointerdown",down);
  window.addEventListener("pointerup",up,true);window.addEventListener("pointercancel",up,true);
  el.addEventListener("wheel",interaction,{passive:true});el.addEventListener("keydown",interaction);el.addEventListener("focusin",onFocus);
  document.addEventListener("visibilitychange",reset);preference.addEventListener("change",reset);
  return()=>{io.disconnect();window.clearInterval(timer);stop();cancelMotion.current=()=>{};
   el.removeEventListener("pointerenter",enter);el.removeEventListener("pointerleave",leave);el.removeEventListener("pointerdown",down);
   window.removeEventListener("pointerup",up,true);window.removeEventListener("pointercancel",up,true);
   el.removeEventListener("wheel",interaction);el.removeEventListener("keydown",interaction);el.removeEventListener("focusin",onFocus);
   document.removeEventListener("visibilitychange",reset);preference.removeEventListener("change",reset);preference.removeEventListener("change",syncReduced);
  };
 },[ref,enabled,interval,duration,paused,blocked,continuous]);
 return {enabled:enabled&&!reduced,paused,toggle:()=>{cancelMotion.current();setPaused(p=>!p)},hold};
}
