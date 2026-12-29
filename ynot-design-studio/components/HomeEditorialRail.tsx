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
  if(!el||!first)return;
  const preference=window.matchMedia("(prefers-reduced-motion: reduce)");
  const count=images.length+1;
  let visible=false,timer=0,animationTimer=0,settleTimer=0,previousWidth=0,nextAt=0,lastScroll=0;
  const step=()=>first.getBoundingClientRect().width/count;
  const instant=(left:number)=>{el.scrollLeft=left};
  const stopAnimation=()=>{window.clearInterval(animationTimer);animationTimer=0;delete el.dataset.autoMoving};
  const normalise=()=>{
   if(preference.matches||pointer.current||animationTimer||(focused.current&&document.activeElement!==el))return;
   const cell=step();if(cell<=0)return;
   const index=Math.round(el.scrollLeft/cell);
   // Three identical runs: after a move lands outside the middle run,
   // jump to the same tile in the middle, with no visible change of content.
   if(index<count||index>=count*2){
    const local=((index%count)+count)%count;
    instant((count+local)*cell);
   }
  };
  const measure=()=>{
   const width=first.getBoundingClientRect().width;
   if(width<=0||Math.abs(width-previousWidth)<.5)return;
   const local=previousWidth?Math.round(el.scrollLeft/(previousWidth/count))%count:0;
   previousWidth=width;instant((preference.matches?0:count)*width/count+local*width/count);
  };
  const settled=()=>{window.clearTimeout(settleTimer);settleTimer=0;normalise()};
  const onScroll=()=>{
   lastScroll=performance.now();
   if(animationTimer)return;
   window.clearTimeout(settleTimer);
   settleTimer=window.setTimeout(settled,260);
  };
  const release=()=>{if(pointer.current){pointer.current=false;hold.current=performance.now()+2400;}window.clearTimeout(settleTimer);settleTimer=window.setTimeout(settled,260)};
  const animateTo=(target:number)=>{
   stopAnimation();window.clearTimeout(settleTimer);settleTimer=0;
   const start=el.scrollLeft,started=performance.now(),duration=1000;
   el.dataset.autoMoving="true";
   animationTimer=window.setInterval(()=>{
    if(pointer.current||preference.matches||document.hidden||!visible){stopAnimation();return}
    const t=Math.min(1,(performance.now()-started)/duration),ease=t*t*(3-2*t);
    instant(start+(target-start)*ease);
    if(t>=1){
     window.clearInterval(animationTimer);animationTimer=0;
     // Reset while snapping is disabled, so the two identical tiles are continuous.
     const cell=step(),index=cell>0?Math.round(target/cell):count;
     if(cell>0&&(index<count||index>=2*count))instant((count+((index%count)+count)%count)*cell);
     delete el.dataset.autoMoving;nextAt=performance.now()+2400;
    }
   },32);
  };
  const advance=()=>{
   const now=performance.now();
   if(!visible||!motionEnabled||preference.matches||document.hidden||el.closest<HTMLElement>("[data-deck-panel]")?.dataset.active==="false")return;
   if(pointer.current||hover.current||focused.current||pausedRef.current){nextAt=now+1000;return}
   if(animationTimer||now<Math.max(nextAt,hold.current,lastScroll+400))return;
   const cell=step();if(cell<=0)return;
   normalise();
   const index=Math.round(el.scrollLeft/cell);
   animateTo((index+1)*cell);
   nextAt=now+3400;
  };
  const restart=()=>{
   window.clearInterval(timer);timer=0;stopAnimation();nextAt=performance.now()+1500;
   if(visible&&motionEnabled&&!preference.matches&&!document.hidden)timer=window.setInterval(advance,200);
  };
  const onPreference=()=>{
   stopAnimation();const cell=step();if(cell>0){const local=Math.round(el.scrollLeft/cell)%count;instant(((preference.matches?0:count)+local)*cell)}
   restart();
  };
  measure();
  const resize=new ResizeObserver(measure);resize.observe(first);
  const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;measure();restart()},{threshold:.08});
  io.observe(el);
  el.addEventListener("scroll",onScroll,{passive:true});el.addEventListener("scrollend",settled);el.addEventListener("pointerdown",stopAnimation,{passive:true});
  window.addEventListener("pointerup",release);window.addEventListener("pointercancel",release);
  preference.addEventListener("change",onPreference);document.addEventListener("visibilitychange",restart);
  return()=>{resize.disconnect();io.disconnect();window.clearInterval(timer);stopAnimation();window.clearTimeout(settleTimer);el.removeEventListener("scroll",onScroll);el.removeEventListener("pointerdown",stopAnimation);el.removeEventListener("scrollend",settled);window.removeEventListener("pointerup",release);window.removeEventListener("pointercancel",release);preference.removeEventListener("change",onPreference);document.removeEventListener("visibilitychange",restart)};
 },[images.length,motionEnabled]);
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
   onKeyDown={e=>{if(e.target!==e.currentTarget)return;if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();const el=e.currentTarget,cell=(cycle.current?.getBoundingClientRect().width??el.clientWidth)/(images.length+1);el.scrollTo({left:(Math.round(el.scrollLeft/cell)+(e.key==="ArrowLeft"?-1:1))*cell,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});delay()}}}>
   <div className="home-rail-cycle home-rail-clone" aria-hidden="true">{cells(true)}</div>
   <div ref={cycle} className="home-rail-cycle" data-rail-original>{cells(false)}</div>
   <div className="home-rail-cycle home-rail-clone" aria-hidden="true">{cells(true)}</div>
  </div>
 </section>;
}
