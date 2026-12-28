"use client";
import Link from "next/link";
import {useLayoutEffect,useRef,useState} from "react";
import type {CSSProperties} from "react";
import type {Site} from "../content/config";

export function ScrollWalkthroughHero({hero,motion,showCopy=true}:{hero:Site["hero"];motion:Site["motion"];showCopy?:boolean}){
 const config=hero.walkthrough!;
 const section=useRef<HTMLElement>(null),stage=useRef<HTMLDivElement>(null),video=useRef<HTMLVideoElement>(null);
 const runway=useRef<{width:number;length:number;ratio:number}|null>(null);
 const intro=useRef({taken:false,base:0,done:false});
 const introSeconds=config.autoplayIntroSeconds??0;
 const [failed,setFailed]=useState(false),[compactFailure,setCompactFailure]=useState(false),[reduced,setReduced]=useState(false);
 const hidden=failed||reduced||!motion.enabled,compact=compactFailure||reduced||!motion.enabled;
 useLayoutEffect(()=>{
  const root=section.current,screen=stage.current,v=video.current;if(!root||!screen)return;
  const panel=root.closest<HTMLElement>("[data-deck-panel]");
  const preference=matchMedia("(prefers-reduced-motion: reduce)");
  const onPreference=()=>setReduced(preference.matches);onPreference();preference.addEventListener("change",onPreference);
  let frame=0,active=true,releaseTimer=0,releaseDeadline=0,playPending=false,playBlocked=false;
  const clearRelease=()=>{window.clearTimeout(releaseTimer);releaseTimer=0;releaseDeadline=0};
  const dimensions=()=>{
   // Use actual browser viewport pixels rather than relying on sticky + svh
   // inside iOS in-app browsers. Browser toolbar changes resize the film
   // without changing the amount of scrolling needed to finish it.
   const height=panel?Math.max(1,panel.clientHeight):Math.max(1,Math.round(window.innerHeight),Math.round(window.visualViewport?.height??0));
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
   const {distance,height}=dimensions(),bounds=root.getBoundingClientRect(),scrollTop=panel?.getBoundingClientRect().top??0;
   if(panel&&(bounds.right<=0||bounds.left>=window.innerWidth||panel.dataset.active==="false")){v?.pause();root.dataset.walkthroughFrame="poster";return;}
   const top=bounds.top-scrollTop;
   const p=distance?Math.max(0,Math.min(1,-top/distance)):0;
   root.style.setProperty("--walkthrough-progress",String(p));
   root.style.setProperty("--walkthrough-copy-opacity",String(Math.max(0,1-3.1*p)));
   root.dataset.walkthroughProgress=p.toFixed(3);
   root.dataset.walkthroughCopyHidden=p>.32?"true":"false";
   let phase=distance===0?"static":top>0?"before":p<1?"pinned":"released";
   let target=0;
   // The independent poster also covers a video layer discarded by iOS on reverse scroll.
   const returnedToStart=intro.current.taken&&p<=.005&&phase==="pinned";
   if(returnedToStart)intro.current.base=0;
   root.dataset.walkthroughFrame=returnedToStart||!v||failed||v.readyState<2||distance===0?"poster":"video";
   const hasPlayableFrame=!!v&&!failed&&distance>0&&v.readyState>=1&&Number.isFinite(v.duration)&&v.duration>0;
   const introLimit=hasPlayableFrame&&v?Math.min(introSeconds,v.duration*.42):introSeconds;
   // One video plays naturally at the top. On the first scroll, freeze at
   // the exact visible frame and scrub the remaining timeline from there.
   if(introSeconds>0&&!intro.current.taken&&(p>.001||phase==="released")){
    intro.current.taken=true;
    intro.current.base=hasPlayableFrame&&v?Math.min(v.currentTime,Math.max(0,v.duration-1/24)):0;
    v?.pause();
   }
   const playingOpening=introSeconds>0&&!intro.current.taken&&!intro.current.done&&p<=.001&&phase==="pinned";
   if(playingOpening&&v&&hasPlayableFrame){
    if(v.currentTime>=introLimit||v.ended){intro.current.done=true;intro.current.base=v.currentTime;v.pause()}
    else if(document.hidden){v.pause()}
    else {startOpening();if(!v.paused)schedule()}
   }else if(hasPlayableFrame&&v&&(introSeconds===0||intro.current.taken)){
    const end=Math.max(0,v.duration-1/24),base=Math.min(intro.current.base,end);
    target=base+p*(end-base);
    if((bounds.bottom>0||p===1)&&!v.seeking&&Math.abs(v.currentTime-target)>.025){
     try{v.currentTime=target}catch{/* The poster provides a safe fallback. */}
    }
   }
   const zoomProgress=introSeconds>0&&v&&hasPlayableFrame?Math.min(1,v.currentTime/Math.max(.5,introLimit)):0;
   const zoom=widthIsMobile()?100+3*zoomProgress:100+5*zoomProgress;
   root.style.setProperty("--walkthrough-media-size",introSeconds&&!preference.matches&&motion.enabled?zoom.toFixed(2)+"%":"100%");
   root.dataset.walkthroughPlayback=distance===0?"static":introSeconds>0&&!intro.current.taken?(intro.current.done?"opening-hold":"opening"):"scroll";

   if(phase==="released"&&v&&!failed&&distance>0&&bounds.bottom>-height*.5){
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
  function widthIsMobile(){return window.innerWidth<=767}
  function schedule(){if(!frame)frame=requestAnimationFrame(sync)}
  const ready=()=>schedule();
  function startOpening(){
   if(!root||!v||playPending||playBlocked||!v.paused||intro.current.taken||intro.current.done||preference.matches||!motion.enabled||failed||document.hidden||(root.getBoundingClientRect().top-(panel?.getBoundingClientRect().top??0))>1||(panel&&panel.dataset.active==="false"))return;
   playPending=true;v.muted=true;
   v.play().then(()=>{playPending=false;if(!active||intro.current.taken||intro.current.done||document.hidden)v.pause();else schedule()}).catch(()=>{playPending=false;playBlocked=true;schedule()});
  }
  const prime=()=>{if(!v||preference.matches||!motion.enabled||failed||document.hidden)return;if(introSeconds>0){startOpening();return}v.muted=true;v.play().then(()=>{v.pause();schedule()}).catch(()=>schedule())};
  const unlock=()=>{if(introSeconds>0){playBlocked=false;startOpening()}else if(v&&v.readyState<2)prime()};
  root.addEventListener("touchstart",unlock,{passive:true});
  window.addEventListener("scroll",schedule,{passive:true,capture:true});window.addEventListener("studio:chapterchange",schedule);window.addEventListener("resize",schedule);window.visualViewport?.addEventListener("resize",schedule);window.visualViewport?.addEventListener("scroll",schedule);
  v?.addEventListener("loadedmetadata",ready);v?.addEventListener("loadeddata",ready);v?.addEventListener("seeked",ready);v?.addEventListener("timeupdate",ready);v?.addEventListener("play",ready);
  document.addEventListener("visibilitychange",schedule);preference.addEventListener("change",schedule);
  sync();if(!preference.matches&&motion.enabled&&!failed)prime();
  return()=>{active=false;cancelAnimationFrame(frame);clearRelease();root.removeEventListener("touchstart",unlock);window.removeEventListener("scroll",schedule,true);window.removeEventListener("studio:chapterchange",schedule);window.removeEventListener("resize",schedule);window.visualViewport?.removeEventListener("resize",schedule);window.visualViewport?.removeEventListener("scroll",schedule);v?.removeEventListener("loadedmetadata",ready);v?.removeEventListener("loadeddata",ready);v?.removeEventListener("seeked",ready);v?.removeEventListener("timeupdate",ready);v?.removeEventListener("play",ready);document.removeEventListener("visibilitychange",schedule);preference.removeEventListener("change",onPreference);preference.removeEventListener("change",schedule);v?.pause()};
 },[motion.enabled,failed,reduced,compact,config.media.src,config.mobileScrollScreens,config.scrollScreens,introSeconds]);
 const scrollStyle={"--walkthrough-screens":config.scrollScreens,"--walkthrough-mobile-screens":config.mobileScrollScreens} as CSSProperties;
 return <section ref={section} style={scrollStyle} className={"scroll-walkthrough"+(compact?" walkthrough-static":"")+(showCopy?"":" walkthrough-visual-only")+(introSeconds>0?" walkthrough-with-opening":"")} aria-label={config.media.alt} data-walkthrough-frame="poster" data-walkthrough-progress="0" data-walkthrough-copy-hidden="false" data-walkthrough-exiting="false" data-walkthrough-phase="before" data-walkthrough-playback={introSeconds>0?"opening":"scroll"}>
  <div ref={stage} className={"hero walkthrough-stage align-"+hero.alignment}>
   <div className="walkthrough-media">
    <img className="walkthrough-poster" src={config.media.poster} alt={hidden?config.media.alt:""} aria-hidden={hidden?undefined:true} fetchPriority="high"/>
    {!hidden&&<video ref={video} src={config.media.src} poster={config.media.poster} muted playsInline preload="auto" aria-label={config.media.alt} disablePictureInPicture onError={()=>{setCompactFailure((section.current?.getBoundingClientRect().top??0)>=-1&&(section.current?.closest<HTMLElement>("[data-deck-panel]")?.scrollTop??window.scrollY)<=1);setFailed(true)}}/>}
   </div><div className="hero-shade"/>
   {showCopy&&<div className="hero-inner walkthrough-inner"><div className="hero-copy"><p className="eyebrow">{hero.eyebrow}</p><h1>{hero.title}</h1><p>{hero.subtitle}</p></div></div>}
   <div className="walkthrough-navigation">{showCopy&&<Link className="line-link" href={hero.cta.href}>{hero.cta.label}</Link>}{!hidden&&<div className="walkthrough-cue">{config.cue&&<span>{config.cue}</span>}<div className="walkthrough-track" aria-hidden="true"><i/></div></div>}</div>
  </div>
 </section>
}
