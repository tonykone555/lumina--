"use client";
import Link from "next/link";
import {useEffect,useRef,useState} from "react";
import type {Site,Project} from "../content/config";
import {MediaView} from "./MediaView";
import {FilmPlayer} from "./FilmPlayer";
import {ThumbnailNav} from "./ThumbnailNav";
export function Hero({hero,motion,previewLabel="Image previews"}:{hero:Site["hero"];motion:Site["motion"];navigation?:Site["theme"]["galleryNavigation"];previewLabel?:string}){
 const [index,setIndex]=useState(0),[paused,setPaused]=useState(false),[reduced,setReduced]=useState(true);
 const [inView,setInView]=useState(true),[pageVisible,setPageVisible]=useState(true);const ref=useRef<HTMLElement>(null);
 useEffect(()=>{let q=matchMedia("(prefers-reduced-motion: reduce)");const on=()=>setReduced(q.matches);on();q.addEventListener("change",on);return()=>q.removeEventListener("change",on)},[]);
 useEffect(()=>{const el=ref.current;if(!el||!("IntersectionObserver"in window))return;const o=new IntersectionObserver(([entry])=>setInView(entry.isIntersecting),{threshold:0.1});o.observe(el);return()=>o.disconnect()},[]);
 useEffect(()=>{const on=()=>setPageVisible(!document.hidden);on();document.addEventListener("visibilitychange",on);return()=>document.removeEventListener("visibilitychange",on)},[]);
 const canPlay=motion.enabled&&!paused&&!reduced&&inView&&pageVisible;
 useEffect(()=>{if(!canPlay||hero.slides.length<2)return;const id=setInterval(()=>setIndex(i=>(i+1)%hero.slides.length),motion.heroIntervalMs);return()=>clearInterval(id)},[canPlay,index,hero.slides.length,motion.heroIntervalMs]);
 return <section ref={ref} className={"hero "+hero.height+" align-"+hero.alignment} aria-label={hero.eyebrow}>
  {hero.slides.map((m,i)=><div key={m.src+i} className={"hero-slide "+(i===index?"active":"")} aria-hidden={i!==index} style={{transitionDuration:motion.enabled?motion.heroTransitionMs+"ms":"0ms"}}>{(i===index||i===(index+1)%hero.slides.length||i===(index-1+hero.slides.length)%hero.slides.length)&&<MediaView media={m} priority={i===0} playing={canPlay&&i===index}/>}</div>)}
  <div className="hero-shade"/>{motion.enabled&&!reduced&&<div className="hero-motion-surface" role="button" tabIndex={0} aria-label={paused?hero.playLabel:hero.pauseLabel} onClick={()=>setPaused(v=>!v)} onKeyDown={e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();setPaused(v=>!v)}}}/>}<div className="hero-inner"><div className="hero-copy"><p className="eyebrow">{hero.eyebrow}</p><h1>{hero.title}</h1><p>{hero.subtitle}</p><Link className="hero-cta line-link" href={hero.cta.href}>{hero.cta.label}</Link></div>
  <div className="hero-controls">{hero.slides.length>1&&<ThumbnailNav media={hero.slides} active={index} onSelect={i=>{setIndex(i);setPaused(false)}} label={previewLabel}/>}</div></div>
 </section>
}
export function ProjectHero({project,categoryTitle,exploreLabel,filmLabels,motion}:{project:Project;categoryTitle:string;exploreLabel:string;filmLabels:Site["filmLabels"];motion:Site["motion"]}){
 return <section className="hero project-hero align-center">{project.film?<FilmPlayer media={project.film} labels={filmLabels} motionEnabled={motion.enabled} priority className="project-hero-film"/>:<MediaView media={project.cover} priority/>}<div className="hero-shade"/><div className="project-hero-copy"><p className="eyebrow">{categoryTitle}</p><h1>{project.heroTitle||project.title}</h1><p>{project.location}{project.year?" · "+project.year:""}</p><a href="#project-intro" className="project-hero-cta line-link">{exploreLabel}</a></div></section>
}

