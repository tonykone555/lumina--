"use client";
import Link from "next/link";
import {useLayoutEffect,useRef,useState} from "react";
import type {CSSProperties} from "react";
import type {Site} from "../content/config";

export function ScrollWalkthroughHero({hero,motion,showCopy=true}:{hero:Site["hero"];motion:Site["motion"];showCopy?:boolean}){
 const config=hero.walkthrough!;
 const section=useRef<HTMLElement>(null),stage=useRef<HTMLDivElement>(null),video=useRef<HTMLVideoElement>(null);
 const runway=useRef<{width:number;length:number;ratio:number}|null>(null);
 const [failed,setFailed]=useState(false),[compactFailure,setCompactFailure]=useState(false),[reduced,setReduced]=useState(false);
 const hidden=failed||reduced||!motion.enabled,compact=compactFailure||reduced||!motion.enabled;
 useLayoutEffect(()=>{
  const root=section.current,screen=stage.current,v=video.current;if(!root||!screen)return;
  const preference=matchMedia("(prefers-reduced-motion: reduce)");
  const onPreference=()=>setReduced(preference.matches);onPreference();preference.addEventListener("change",onPreference);
  let frame=0,active=true,releaseTimer=0,releaseDeadline=0;
  const clearRelease=()=>{window.clearTimeout(releaseTimer);releaseTimer=0;releaseDeadline=0};
  const dimensions=()=>{
   // Use actual browser viewport pixels rather than relying on sticky + svh
   // inside iOS in-app browsers. Browser toolbar changes resize the film
   // without changing the amount of scrolling needed to finish it.
   const height=Math.max(1,Math.round(window.innerHeight),Math.round(window.visualViewport?.height??0));
   const width=window.innerWidth,ratio=width<=767?config.mobileScrollScreens:config.scrollScreens;
   if(!runway.current||Math.abs(width-runway.current.width)>2||runway.current.ratio!==ratio){
    runway.current={width,ratio,length:Math.max(1,Math.round(height*(ratio-1)))};
   }
   const distance=compact||preference.matches||!motion.enabled?0:runway.current.length;
   const viewportValue=height+"px",runwayValue=distance+"px";
   if(root.style.getPropertyValue("--walkthrough-viewport")!==viewportValue)root.style.setProperty("--walkthrough-viewport",viewportValue);
   if(root.style.getPropertyValue("--walkthrough-runway")!==runwayValue)root.style.setProperty("--walkthrough-runway",runwayValue);
   return {distance,height};
  };
  const sync=()=>{
   frame=0;if(!active)return;
   const {distance,height}=dimensions(),bounds=root.getBoundingClientRect();
   const p=distance?Math.max(0,Math.min(1,-bounds.top/distance)):0;
   root.style.setProperty("--walkthrough-progress",String(p));
   root.style.setProperty("--walkthrough-copy-opacity",String(Math.max(0,1-3.1*p)));
   root.dataset.walkthroughProgress=p.toFixed(3);
   root.dataset.walkthroughCopyHidden=p>.32?"true":"false";
   let phase=distance===0?"static":bounds.top>0?"before":p<1?"pinned":"released";
   let target=0;
   const hasPlayableFrame=!!v&&!failed&&distance>0&&v.readyState>=1&&Number.isFinite(v.duration)&&v.duration>0;
   if(hasPlayableFrame&&v){
    target=p*Math.max(0,v.duration-1/24);
    if((bounds.bottom>0||p===1)&&!v.seeking&&Math.abs(v.currentTime-target)>.025){
     try{v.currentTime=target}catch{/* The poster provides a safe fallback. */}
    }
   }
   if(phase==="released"&&v&&!failed&&distance>0){
    // If a fast swipe reaches the exit before the last video frame decodes,
    // keep the film covering the viewport briefly. No scroll interception.
    const waiting=!hasPlayableFrame||v.seeking||Math.abs(v.currentTime-target)>.07;
    if(waiting){
     if(!releaseDeadline){releaseDeadline=performance.now()+360;releaseTimer=window.setTimeout(schedule,370)}
     if(performance.now()<releaseDeadline)phase="pinned";
    }else clearRelease();
   }else if(p<1||distance===0)clearRelease();
   root.dataset.walkthroughPhase=phase;
   root.dataset.walkthroughExiting=phase==="released"?"true":"false";
  };
  function schedule(){if(!frame)frame=requestAnimationFrame(sync)}
  const ready=()=>schedule();
  const prime=()=>{if(!v||preference.matches||!motion.enabled||failed||document.hidden)return;v.muted=true;v.play().then(()=>{v.pause();schedule()}).catch(()=>schedule())};
  const unlock=()=>{if(v&&v.readyState<2)prime()};
  root.addEventListener("touchstart",unlock,{passive:true});
  window.addEventListener("scroll",schedule,{passive:true});window.addEventListener("resize",schedule);window.visualViewport?.addEventListener("resize",schedule);window.visualViewport?.addEventListener("scroll",schedule);
  v?.addEventListener("loadedmetadata",ready);v?.addEventListener("loadeddata",ready);v?.addEventListener("seeked",ready);
  document.addEventListener("visibilitychange",schedule);preference.addEventListener("change",schedule);
  sync();if(!preference.matches&&motion.enabled&&!failed)prime();
  return()=>{active=false;cancelAnimationFrame(frame);clearRelease();root.removeEventListener("touchstart",unlock);window.removeEventListener("scroll",schedule);window.removeEventListener("resize",schedule);window.visualViewport?.removeEventListener("resize",schedule);window.visualViewport?.removeEventListener("scroll",schedule);v?.removeEventListener("loadedmetadata",ready);v?.removeEventListener("loadeddata",ready);v?.removeEventListener("seeked",ready);document.removeEventListener("visibilitychange",schedule);preference.removeEventListener("change",onPreference);preference.removeEventListener("change",schedule);v?.pause()};
 },[motion.enabled,failed,reduced,compact,config.media.src,config.mobileScrollScreens,config.scrollScreens]);
 const scrollStyle={"--walkthrough-screens":config.scrollScreens,"--walkthrough-mobile-screens":config.mobileScrollScreens} as CSSProperties;
 return <section ref={section} style={scrollStyle} className={"scroll-walkthrough"+(compact?" walkthrough-static":"")+(showCopy?"":" walkthrough-visual-only")} aria-label={config.media.alt} data-walkthrough-progress="0" data-walkthrough-copy-hidden="false" data-walkthrough-exiting="false" data-walkthrough-phase="before">
  <div ref={stage} className={"hero walkthrough-stage align-"+hero.alignment}>
   <div className="walkthrough-media">
    {hidden?<img src={config.media.poster} alt={config.media.alt} fetchPriority="high"/>:<video ref={video} src={config.media.src} poster={config.media.poster} muted playsInline preload="auto" aria-label={config.media.alt} disablePictureInPicture onError={()=>{setCompactFailure((section.current?.getBoundingClientRect().top??0)>=-1&&window.scrollY<=1);setFailed(true)}}/>}
   </div><div className="hero-shade"/>
   {showCopy&&<div className="hero-inner walkthrough-inner"><div className="hero-copy"><p className="eyebrow">{hero.eyebrow}</p><h1>{hero.title}</h1><p>{hero.subtitle}</p></div></div>}
   <div className="walkthrough-navigation">{showCopy&&<Link className="line-link" href={hero.cta.href}>{hero.cta.label}</Link>}{!hidden&&<div className="walkthrough-cue">{config.cue&&<span>{config.cue}</span>}<div className="walkthrough-track" aria-hidden="true"><i/></div></div>}</div>
  </div>
 </section>
}
