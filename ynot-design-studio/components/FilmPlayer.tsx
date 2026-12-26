"use client";
import {useEffect,useRef,useState} from "react";
import type {Media,Site} from "../content/config";
export function FilmPlayer({media,labels,automatic=true,portrait=false,motionEnabled=true,interactive=true,priority=false,className=""}:{media:Media;labels:Site["filmLabels"];automatic?:boolean;portrait?:boolean;motionEnabled?:boolean;interactive?:boolean;priority?:boolean;className?:string}){
 const ref=useRef<HTMLVideoElement>(null),frame=useRef<HTMLDivElement>(null),manual=useRef<boolean|null>(null);
 const [playing,setPlaying]=useState(false),[failed,setFailed]=useState(false);
 const play=()=>{const v=ref.current;if(!v)return;v.muted=true;v.play().catch(()=>{setPlaying(false)})};
 const pause=()=>ref.current?.pause();
 useEffect(()=>{setFailed(false);manual.current=null},[media.src]);
 useEffect(()=>{
  const el=frame.current;if(!el||!("IntersectionObserver"in window))return;
  const preference=matchMedia("(prefers-reduced-motion: reduce)");let ratio=0;
  const sync=()=>{if(ratio<.12||document.hidden){pause();return}
   if(automatic&&motionEnabled&&ratio>=.28&&!preference.matches&&manual.current!==false){play();return}
   if(automatic&&manual.current!==true)pause()
  };
  const io=new IntersectionObserver(([entry])=>{ratio=entry.intersectionRatio;sync()},{threshold:[0,.12,.28]});
  io.observe(el);preference.addEventListener("change",sync);document.addEventListener("visibilitychange",sync);
  return()=>{io.disconnect();preference.removeEventListener("change",sync);document.removeEventListener("visibilitychange",sync);pause()};
 },[automatic,motionEnabled,media.src]);
 const toggle=()=>{if(playing){manual.current=false;pause()}else{manual.current=true;play()}};
 return <div ref={frame} className={"film-media"+(portrait?" portrait-film":"")+(interactive?" film-interactive":"")+" "+className} data-playing={playing} data-failed={failed} role={interactive&&!failed?"button":undefined} tabIndex={interactive&&!failed?0:undefined} aria-label={interactive&&!failed?(playing?labels.pause:labels.play)+": "+media.alt:undefined} onClick={interactive&&!failed?toggle:undefined} onKeyDown={interactive&&!failed?e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();toggle()}}:undefined}>
  {failed?<><img src={media.poster} alt={media.alt} loading={priority?"eager":"lazy"}/><span className="film-error">{labels.error}</span></>:<video ref={ref} key={media.src} src={media.src} poster={media.poster} aria-label={media.alt} muted playsInline loop preload={priority?"auto":"none"} onPlay={()=>setPlaying(true)} onPause={()=>setPlaying(false)} onError={()=>setFailed(true)}/>}
 </div>
}
