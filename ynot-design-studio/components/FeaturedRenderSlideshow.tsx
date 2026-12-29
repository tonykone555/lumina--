"use client";
import {useEffect,useRef,useState} from "react";
import Link from "next/link";
import type {Media} from "../content/config";
import {ThumbnailNav} from "./ThumbnailNav";
import "./FeaturedRenderSlideshow.css";

export function FeaturedRenderSlideshow({media,title,href,motionEnabled=true}:{media:Media[];title:string;href:string;motionEnabled?:boolean}){
 const ref=useRef<HTMLElement>(null),stage=useRef<HTMLDivElement>(null),holdUntil=useRef(0),pauseRef=useRef(false),hover=useRef(false),focused=useRef(false),pointer=useRef<{x:number;y:number}|null>(null);
 const [active,setActive]=useState(0),[paused,setPaused]=useState(false);
 const hold=()=>{holdUntil.current=performance.now()+4500};
 const select=(index:number)=>{hold();setActive((index+media.length)%media.length)};
 const move=(direction:number)=>{hold();setActive(i=>(i+direction+media.length)%media.length)};
 useEffect(()=>{
  const el=ref.current;if(!el||media.length<2||!motionEnabled)return;
  const pref=matchMedia("(prefers-reduced-motion: reduce)");
  let visible=false,nextAt=0;
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;nextAt=performance.now()+3400},{threshold:.18});
  observer.observe(el);
  const timer=window.setInterval(()=>{
   const now=performance.now();
   if(!visible||pref.matches||document.hidden||el.closest<HTMLElement>("[data-deck-panel]")?.dataset.active==="false")return;
   if(pauseRef.current||hover.current||focused.current||pointer.current){nextAt=now+3400;return;}
   if(now<Math.max(nextAt,holdUntil.current))return;
   setActive(i=>(i+1)%media.length);nextAt=now+3400;
  },200);
  return()=>{observer.disconnect();window.clearInterval(timer)};
 },[media.length,motionEnabled]);
 if(!media.length)return null;
 return <section ref={ref} id="featured-render-slideshow" className="featured-render-slideshow" aria-label="Featured render slideshow" data-header-tone="dark" onFocusCapture={e=>{focused.current=e.target.matches(":focus-visible")}} onBlurCapture={e=>{if(!e.currentTarget.contains(e.relatedTarget as Node)){focused.current=false;hold()}}} onPointerEnter={e=>{if(e.pointerType==="mouse")hover.current=true}} onPointerLeave={e=>{hover.current=false;pointer.current=null;hold()}}>
  <header className="featured-render-heading"><div><p>SELECTED VISUAL STUDY</p><h2>{title}</h2></div><Link href={href}>Explore project</Link></header>
  <div className="featured-render-thumbnails gallery-rail" onPointerDown={hold} onWheel={hold}><ThumbnailNav media={media} active={active} onSelect={select} label="Select a render" followActive/></div>
  <div ref={stage} className="featured-render-stage gallery-rail" role="region" aria-label="Swipe to view more renders" tabIndex={0} onKeyDown={e=>{if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();move(e.key==="ArrowLeft"?-1:1)}}} onPointerDown={e=>{if(e.button!==0)return;pointer.current={x:e.clientX,y:e.clientY};hold();e.currentTarget.setPointerCapture(e.pointerId)}} onPointerCancel={()=>{pointer.current=null;hold()}} onPointerUp={e=>{const start=pointer.current;pointer.current=null;if(!start)return;const dx=e.clientX-start.x,dy=e.clientY-start.y;if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.2)move(dx<0?1:-1)}}>
    {media.map((m,i)=><img key={m.src} src={m.src} alt={i===active?m.alt:""} aria-hidden={i!==active} data-active={i===active} loading="lazy" decoding="async" draggable={false} title={m.credit}/>)}
  </div>
  <div className="featured-render-caption"><p>{media[active].caption??media[active].alt}</p><small>Supplied portfolio imagery · Original authorship retained</small></div>
  {motionEnabled&&<button className="featured-render-accessible-control" type="button" aria-pressed={paused} onClick={()=>{pauseRef.current=!pauseRef.current;setPaused(pauseRef.current);hold()}}>{paused?"Resume slideshow":"Pause slideshow"}</button>}
 </section>
}
