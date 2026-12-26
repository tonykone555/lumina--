"use client";
import Link from "next/link";
import {Icon} from "./Icon";
import {useEffect,useRef,useState} from "react";
import type {Site,Project} from "../content/config";
import {MediaView} from "./MediaView";
import {ThumbnailNav} from "./ThumbnailNav";
export function Hero({hero,motion,navigation="thumbnails",previewLabel="Image previews"}:{hero:Site["hero"];motion:Site["motion"];navigation?:Site["theme"]["galleryNavigation"];previewLabel?:string}){
 const [index,setIndex]=useState(0),[paused,setPaused]=useState(false),[reduced,setReduced]=useState(true);
 const [inView,setInView]=useState(true);const ref=useRef<HTMLElement>(null);
 useEffect(()=>{let q=matchMedia("(prefers-reduced-motion: reduce)");const on=()=>setReduced(q.matches);on();q.addEventListener("change",on);return()=>q.removeEventListener("change",on)},[]);
 useEffect(()=>{const el=ref.current;if(!el||!("IntersectionObserver"in window))return;const o=new IntersectionObserver(([entry])=>setInView(entry.isIntersecting),{threshold:0.1});o.observe(el);return()=>o.disconnect()},[]);
 const canPlay=motion.enabled&&!paused&&!reduced&&inView;
 useEffect(()=>{if(!canPlay||hero.slides.length<2)return;const id=setInterval(()=>setIndex(i=>(i+1)%hero.slides.length),motion.heroIntervalMs);return()=>clearInterval(id)},[canPlay,hero.slides.length,motion.heroIntervalMs]);
 const change=(delta:number)=>setIndex(i=>(i+delta+hero.slides.length)%hero.slides.length);
 return <section ref={ref} className={"hero "+hero.height+" align-"+hero.alignment} aria-label={hero.eyebrow}>
  {hero.slides.map((m,i)=><div key={m.src+i} className={"hero-slide "+(i===index?"active":"")} aria-hidden={i!==index} style={{transitionDuration:motion.enabled?motion.heroTransitionMs+"ms":"0ms"}}>{(i===index||i===(index+1)%hero.slides.length||i===(index-1+hero.slides.length)%hero.slides.length)&&<MediaView media={m} priority={i===0} playing={canPlay&&i===index}/>}</div>)}
  <div className="hero-shade"/><div className="hero-inner"><div className="hero-copy"><p className="eyebrow">{hero.eyebrow}</p><h1>{hero.title}</h1><p>{hero.subtitle}</p><Link className="hero-cta line-link" href={hero.cta.href}>{hero.cta.label}<Icon name="down"/></Link></div>
  <div className="hero-controls">{hero.slides.length>1&&<><button aria-label={hero.previousLabel} onClick={()=>change(-1)}><Icon name="left"/></button>{navigation==="thumbnails"?<ThumbnailNav media={hero.slides} active={index} onSelect={i=>{setIndex(i);setPaused(true)}} label={previewLabel}/>:<span>{String(index+1).padStart(2,"0")} / {String(hero.slides.length).padStart(2,"0")}</span>}<button aria-label={hero.nextLabel} onClick={()=>change(1)}><Icon name="right"/></button></>}{motion.enabled&&!reduced&&<button aria-label={paused?hero.playLabel:hero.pauseLabel} onClick={()=>setPaused(v=>!v)}><Icon name={paused?"play":"pause"}/></button>}</div></div>
 </section>
}
export function ProjectHero({project,categoryTitle,exploreLabel}:{project:Project;categoryTitle:string;exploreLabel:string}){
 return <section className="hero project-hero align-center"><MediaView media={project.cover} priority playing={false}/><div className="hero-shade"/><div className="project-hero-copy"><p className="eyebrow">{categoryTitle}</p><h1>{project.heroTitle||project.title}</h1><p>{project.location}{project.year?" · "+project.year:""}</p><a href="#project-intro" className="down-control" aria-label={exploreLabel}><Icon name="down"/></a></div></section>
}
