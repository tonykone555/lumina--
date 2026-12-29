"use client";
import Link from "next/link";
import {useEffect,useRef,useState} from "react";
import "./HomeEditorialRail.css";

type RailImage={id?:string;src:string;alt:string;credit?:string;focus?:string;title:string;subtitle?:string;href:string};
type RailCopy={eyebrow:string;title:string;detail:string;href:string;action:string;tone:"light"|"dark"};
export function HomeEditorialRail({images,copy,motionEnabled=true}:{images:RailImage[];copy:RailCopy;motionEnabled?:boolean}){
 const viewport=useRef<HTMLDivElement>(null),cycle=useRef<HTMLDivElement>(null);
 const hold=useRef(0),pointer=useRef(false),hover=useRef(false),focused=useRef(false),pausedRef=useRef(false);
 const [paused,setPaused]=useState(false);
 const delay=()=>{hold.current=performance.now()+2400};
 useEffect(()=>{
  const el=viewport.current,first=cycle.current;
  if(!el||!first||!motionEnabled||!("IntersectionObserver"in window))return;
  const preference=window.matchMedia("(prefers-reduced-motion: reduce)");
  let visible=false,timer=0,last=0,position=el.scrollLeft;
  const tick=()=>{
   if(!visible||preference.matches)return;
   const now=performance.now();
   const width=first.getBoundingClientRect().width,dt=last?Math.min(1000,now-last):0;
   last=now;
   const active=el.closest<HTMLElement>("[data-deck-panel]")?.dataset.active!=="false";
   if(active&&!document.hidden&&!pointer.current&&!hover.current&&!focused.current&&!pausedRef.current&&now>=hold.current&&width>0){
    // Accumulate the fractional movement instead of rounding it away at each frame.
    if(Math.abs(position-el.scrollLeft)>2)position=el.scrollLeft;
    position+=dt*(innerWidth<768 ? .031 : .043);
    if(position>=width)position%=width;
    el.scrollLeft=position;
   }else position=el.scrollLeft;
  };
  // Use elapsed time rather than frame count so the rail also advances on slower devices.
  const sync=()=>{window.clearInterval(timer);timer=0;last=performance.now();position=el.scrollLeft;if(visible&&!preference.matches&&!document.hidden)timer=window.setInterval(tick,32)};
  const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()},{threshold:.08});
  io.observe(el);preference.addEventListener("change",sync);document.addEventListener("visibilitychange",sync);
  return()=>{io.disconnect();preference.removeEventListener("change",sync);document.removeEventListener("visibilitychange",sync);window.clearInterval(timer)};
 },[motionEnabled]);
 const toggle=()=>{pausedRef.current=!pausedRef.current;setPaused(pausedRef.current);delay()};
 const copyCell=(clone:boolean)=><div className={"home-rail-cell home-rail-copy home-rail-"+copy.tone} data-header-tone={copy.tone}>
  <p className="home-rail-eyebrow">{copy.eyebrow}</p><h3>{copy.title}</h3><p className="home-rail-detail">{copy.detail}</p><Link href={copy.href} tabIndex={clone?-1:undefined}>{copy.action}</Link>
 </div>;
 const cells=(clone:boolean)=>images.flatMap((entry,index)=>{
  const photo=<Link key={entry.src} id={clone?undefined:entry.id} className="home-rail-cell home-rail-image home-rhythm-still" href={entry.href} aria-label={entry.title+(entry.subtitle?" — "+entry.subtitle:"")} tabIndex={clone?-1:undefined} data-header-tone="dark">
   <img src={entry.src} alt={clone?"":entry.alt} title={entry.credit} loading="lazy" decoding="async" draggable={false} style={{objectPosition:entry.focus}}/>
   <span className="home-rail-image-title">{entry.title}</span>
  </Link>;
  return index===0?[photo,<div className="home-rail-copy-wrap" key="writing">{copyCell(clone)}</div>]:[photo];
 });
 return <section className="home-editorial-rail" aria-label={copy.eyebrow+" — editorial slider"} onFocusCapture={()=>{focused.current=true}} onBlurCapture={e=>{if(!e.currentTarget.contains(e.relatedTarget as Node)){focused.current=false;delay()}}}>
  <button type="button" className="home-rail-accessible-control" onClick={toggle} aria-pressed={paused}>{paused?"Resume automatic slider":"Pause automatic slider"}</button>
  <div ref={viewport} className="gallery-rail home-rail-viewport" tabIndex={0} role="region" aria-label="Swipe to explore images and text"
   onPointerDown={()=>{pointer.current=true;delay()}} onPointerUp={()=>{pointer.current=false;delay()}} onPointerCancel={()=>{pointer.current=false;delay()}}
   onPointerEnter={e=>{if(e.pointerType==="mouse")hover.current=true}} onPointerLeave={e=>{if(e.pointerType==="mouse")hover.current=false;pointer.current=false;delay()}} onWheel={delay}
   onKeyDown={e=>{if(e.target!==e.currentTarget)return;if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();e.currentTarget.scrollBy({left:(e.key==="ArrowLeft"?-1:1)*e.currentTarget.clientWidth*.68,behavior:"smooth"});delay()}}}>
   <div ref={cycle} className="home-rail-cycle" data-rail-original>{cells(false)}</div>
   <div className="home-rail-cycle home-rail-clone" aria-hidden="true">{cells(true)}</div>
  </div>
 </section>;
}
