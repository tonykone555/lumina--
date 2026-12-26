"use client";
import {useEffect,useRef,useState} from "react";
import type {Media,Site} from "../content/config";
export function FilmPlayer({media,labels,automatic=false,portrait=false,motionEnabled=true}:{media:Media;labels:Site["filmLabels"];automatic?:boolean;portrait?:boolean;motionEnabled?:boolean}){
 const ref=useRef<HTMLVideoElement>(null),frame=useRef<HTMLDivElement>(null),manual=useRef<boolean|null>(null);
 const [playing,setPlaying]=useState(false),[failed,setFailed]=useState(false);
 const play=()=>{const v=ref.current;if(!v)return;v.muted=true;v.play().catch(()=>{setPlaying(false)})};
 const pause=()=>ref.current?.pause();
 useEffect(()=>{
  const el=frame.current;if(!el||!("IntersectionObserver"in window))return;
  const preference=matchMedia("(prefers-reduced-motion: reduce)");let ratio=0;
  const sync=()=>{if(ratio<=0||document.hidden){pause();return}
   if(automatic&&motionEnabled&&ratio>=.55&&!preference.matches&&manual.current!==false){play();return}
   if(automatic&&manual.current!==true)pause()
  };
  const io=new IntersectionObserver(([entry])=>{ratio=entry.intersectionRatio;sync()},{threshold:[0,.01,.55]});
  io.observe(el);preference.addEventListener("change",sync);document.addEventListener("visibilitychange",sync);
  return()=>{io.disconnect();preference.removeEventListener("change",sync);document.removeEventListener("visibilitychange",sync);pause()};
 },[automatic,motionEnabled,media.src]);
 const toggle=()=>{if(playing){manual.current=false;pause()}else{manual.current=true;play()}};
 const fullscreen=()=>{const v=ref.current;if(!v)return;const ios=v as HTMLVideoElement & {webkitEnterFullscreen?:()=>void};if(v.requestFullscreen){v.requestFullscreen().catch(()=>ios.webkitEnterFullscreen?.())}else ios.webkitEnterFullscreen?.()};
 return <div ref={frame} className={"film-media"+(portrait?" portrait-film":"")} data-playing={playing} data-failed={failed}>
  {failed?<><img src={media.poster} alt={media.alt} loading="lazy"/><span className="film-error">{labels.error}</span></>:<><video ref={ref} src={media.src} poster={media.poster} aria-label={media.alt} muted playsInline loop preload="none" onPlay={()=>setPlaying(true)} onPause={()=>setPlaying(false)} onError={()=>setFailed(true)}/><button type="button" className="film-toggle" onClick={toggle} aria-label={(playing?labels.pause:labels.play)+": "+media.alt}>{playing?<span className="film-pause" aria-hidden="true"/>:<span className="film-play" aria-hidden="true"/>}</button><button type="button" className="film-fullscreen" onClick={fullscreen} aria-label={labels.fullscreen+": "+media.alt}>{labels.fullscreen}</button></>}
 </div>
}
