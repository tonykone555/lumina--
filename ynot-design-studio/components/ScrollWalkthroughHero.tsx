"use client";
import Link from "next/link";
import {useEffect,useRef,useState} from "react";
import type {CSSProperties} from "react";
import type {Site} from "../content/config";

export function ScrollWalkthroughHero({hero,motion}:{hero:Site["hero"];motion:Site["motion"]}){
 const config=hero.walkthrough!;
 const section=useRef<HTMLElement>(null),stage=useRef<HTMLDivElement>(null),video=useRef<HTMLVideoElement>(null);
 const [failed,setFailed]=useState(false),[compactFailure,setCompactFailure]=useState(false),[reduced,setReduced]=useState(false);
 const hidden=failed||reduced||!motion.enabled;
 const compact=compactFailure||reduced||!motion.enabled;
 useEffect(()=>{
  const root=section.current,screen=stage.current,v=video.current;if(!root||!screen)return;
  const preference=matchMedia("(prefers-reduced-motion: reduce)");
  const onPreference=()=>setReduced(preference.matches);onPreference();preference.addEventListener("change",onPreference);
  let frame=0,active=true;
  const sync=()=>{
   frame=0;if(!active||preference.matches||!motion.enabled)return;
   const bounds=root.getBoundingClientRect();
   const distance=Math.max(1,root.offsetHeight-screen.offsetHeight);
   const p=compact?0:Math.max(0,Math.min(1,-bounds.top/distance));
   root.style.setProperty("--walkthrough-progress",String(p));
   root.style.setProperty("--walkthrough-copy-opacity",String(Math.max(0,1-3.1*p)));
   root.dataset.walkthroughProgress=p.toFixed(3);
   root.dataset.walkthroughCopyHidden=p>.32?"true":"false";
   root.dataset.walkthroughExiting=bounds.bottom<=screen.offsetHeight?"true":"false";
   if(!v||failed||compact||bounds.bottom<=0||bounds.top>=window.innerHeight)return;
   if(v.readyState>=1&&Number.isFinite(v.duration)&&v.duration>0&&!v.seeking){
    const time=p*Math.max(0,v.duration-1/24);
    if(Math.abs(v.currentTime-time)>.025){
     try{v.currentTime=time}catch{/* Poster remains visible if seeking is unavailable. */}
    }
   }
  };
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(sync)};
  const ready=()=>schedule();
  const prime=()=>{if(!v||preference.matches||!motion.enabled||failed||document.hidden)return;v.muted=true;v.play().then(()=>{v.pause();schedule()}).catch(()=>schedule())};
  const unlock=()=>{if(v&&v.readyState<2)prime()};
  root.addEventListener("touchstart",unlock,{passive:true});
  window.addEventListener("scroll",schedule,{passive:true});window.addEventListener("resize",schedule);window.visualViewport?.addEventListener("resize",schedule);
  v?.addEventListener("loadedmetadata",ready);v?.addEventListener("loadeddata",ready);v?.addEventListener("seeked",ready);
  document.addEventListener("visibilitychange",schedule);preference.addEventListener("change",schedule);
  if(!preference.matches&&motion.enabled){if(!failed)prime();schedule()}
  return()=>{active=false;cancelAnimationFrame(frame);root.removeEventListener("touchstart",unlock);window.removeEventListener("scroll",schedule);window.removeEventListener("resize",schedule);window.visualViewport?.removeEventListener("resize",schedule);v?.removeEventListener("loadedmetadata",ready);v?.removeEventListener("loadeddata",ready);v?.removeEventListener("seeked",ready);document.removeEventListener("visibilitychange",schedule);preference.removeEventListener("change",onPreference);preference.removeEventListener("change",schedule);v?.pause()};
 },[motion.enabled,failed,reduced,compact,config.media.src]);
 const scrollStyle={"--walkthrough-screens":config.scrollScreens,"--walkthrough-mobile-screens":config.mobileScrollScreens} as CSSProperties;
 return <section ref={section} style={scrollStyle} className={"scroll-walkthrough"+(compact?" walkthrough-static":"")} aria-label={config.media.alt} data-walkthrough-progress="0" data-walkthrough-copy-hidden="false" data-walkthrough-exiting="false">
  <div ref={stage} className={"hero walkthrough-stage align-"+hero.alignment}>
   <div className="walkthrough-media">
    {hidden?<img src={config.media.poster} alt={config.media.alt} fetchPriority="high"/>:<video ref={video} src={config.media.src} poster={config.media.poster} muted playsInline preload="auto" aria-label={config.media.alt} disablePictureInPicture onError={()=>{setCompactFailure((section.current?.getBoundingClientRect().top??0)>=-1&&window.scrollY<=1);setFailed(true)}}/>}
   </div><div className="hero-shade"/>
   <div className="hero-inner walkthrough-inner"><div className="hero-copy"><p className="eyebrow">{hero.eyebrow}</p><h1>{hero.title}</h1><p>{hero.subtitle}</p></div></div>
   <div className="walkthrough-navigation"><Link className="line-link" href={hero.cta.href}>{hero.cta.label}</Link>{!hidden&&<div className="walkthrough-cue">{config.cue&&<span>{config.cue}</span>}<div className="walkthrough-track" aria-hidden="true"><i/></div></div>}</div>
  </div>
 </section>
}
