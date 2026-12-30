"use client";
import {useEffect,useRef,useState} from "react";
import Link from "./StudioLink";
import type {Media} from "../content/config";
import {ThumbnailNav} from "./ThumbnailNav";
import "./FeaturedRenderSlideshow.css";

export function FeaturedRenderSlideshow({media,title,href,motionEnabled=true,intervalMs=3400,eyebrow="SELECTED VISUAL STUDY",credit="Supplied portfolio imagery · Original authorship retained",actionLabel="Explore project"}:{media:Media[];title:string;href:string;motionEnabled?:boolean;intervalMs?:number;eyebrow?:string;credit?:string;actionLabel?:string}){
 const ref=useRef<HTMLElement>(null),stage=useRef<HTMLDivElement>(null),holdUntil=useRef(0),pauseRef=useRef(false),hover=useRef(false),focused=useRef(false),pointer=useRef<{x:number;y:number}|null>(null);
 const pictures=useRef<(HTMLImageElement|null)[]>([]),activeRef=useRef(0),request=useRef(0),pending=useRef(false);
 const [{active,previous},setSlide]=useState<{active:number;previous:number|null}>({active:0,previous:null});
 const [paused,setPaused]=useState(false),[captionIndex,setCaptionIndex]=useState(0);
 const captionTimer=useRef<number>(0);
 const hold=()=>{holdUntil.current=performance.now()+Math.max(4500,intervalMs)};
 const show=async(index:number)=>{
  if(media.length<2)return;
  const next=(index+media.length)%media.length,token=++request.current;
  if(next===activeRef.current){pending.current=false;return}
  const img=pictures.current[next];if(!img)return;
  pending.current=true;
  // Keep the entire outgoing photograph visible until its replacement has
  // decoded. The new image crossfades over the retained backing.
  try{img.loading="eager";await img.decode()}catch{if(token===request.current)pending.current=false;return}
  if(token!==request.current||!img.isConnected)return;
  const old=activeRef.current;activeRef.current=next;pending.current=false;
  setSlide({active:next,previous:old});
  window.clearTimeout(captionTimer.current);
  if(matchMedia("(prefers-reduced-motion: reduce)").matches)setCaptionIndex(next);
  else captionTimer.current=window.setTimeout(()=>setCaptionIndex(next),1150);
 };
 const select=(index:number)=>{hold();void show(index)};
 const move=(direction:number)=>{hold();void show(activeRef.current+direction)};
 useEffect(()=>{
  const el=ref.current;if(!el||media.length<2||!motionEnabled)return;
  const pref=matchMedia("(prefers-reduced-motion: reduce)");
  let visible=false,nextAt=0;
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;nextAt=performance.now()+intervalMs},{threshold:.18});
  observer.observe(el);
  const timer=window.setInterval(()=>{
   const now=performance.now();
   if(!visible||pref.matches||document.hidden||el.closest<HTMLElement>("[data-deck-panel]")?.dataset.active==="false")return;
   if(pauseRef.current||hover.current||focused.current||pointer.current){nextAt=now+intervalMs;return;}
   if(pending.current||now<Math.max(nextAt,holdUntil.current))return;
   void show(activeRef.current+1);nextAt=now+intervalMs;
  },200);
  return()=>{observer.disconnect();window.clearInterval(timer);request.current++;pending.current=false};
 },[media.length,motionEnabled,intervalMs]);
 useEffect(()=>()=>window.clearTimeout(captionTimer.current),[]);
 if(!media.length)return null;
 return <section ref={ref} id="featured-render-slideshow" className="featured-render-slideshow" aria-label="Featured render slideshow" data-header-tone="dark" onFocusCapture={e=>{focused.current=e.target.matches(":focus-visible")}} onBlurCapture={e=>{if(!e.currentTarget.contains(e.relatedTarget as Node)){focused.current=false;hold()}}} onPointerEnter={e=>{if(e.pointerType==="mouse")hover.current=true}} onPointerLeave={e=>{hover.current=false;pointer.current=null;hold()}}>
  <header className="featured-render-heading"><div><p>{eyebrow}</p><h2>{title}</h2></div><Link href={href}>{actionLabel}</Link></header>
  <div className="featured-render-thumbnails gallery-rail" onPointerDown={hold} onWheel={hold}><ThumbnailNav media={media} active={active} onSelect={select} label="Select a render" followActive/></div>
  <div ref={stage} className="featured-render-stage gallery-rail" role="region" aria-label="Swipe to view more renders" tabIndex={0} onKeyDown={e=>{if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();move(e.key==="ArrowLeft"?-1:1)}}} onPointerDown={e=>{if(e.button!==0)return;pointer.current={x:e.clientX,y:e.clientY};hold();e.currentTarget.setPointerCapture(e.pointerId)}} onPointerCancel={()=>{pointer.current=null;hold()}} onPointerUp={e=>{const start=pointer.current;pointer.current=null;if(!start)return;const dx=e.clientX-start.x,dy=e.clientY-start.y;if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.2)move(dx<0?1:-1)}}>
    {media.map((m,i)=><img key={m.src} ref={el=>{pictures.current[i]=el}} src={m.src} alt={i===active?m.alt:""} aria-hidden={i!==active} data-active={i===active} data-previous={i===previous} loading={i===0?"eager":"lazy"} fetchPriority="low" decoding="async" draggable={false} title={m.credit}/>)}
  </div>
  <div className="featured-render-caption"><p>{media[captionIndex].caption??media[captionIndex].alt}</p><small>{credit}</small></div>
  {motionEnabled&&<button className="featured-render-accessible-control" type="button" aria-pressed={paused} onClick={()=>{pauseRef.current=!pauseRef.current;setPaused(pauseRef.current);hold()}}>{paused?"Resume slideshow":"Pause slideshow"}</button>}
 </section>
}
