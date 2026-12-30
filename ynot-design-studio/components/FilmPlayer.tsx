"use client";
import {useCallback,useEffect,useRef,useState} from "react";
import type {CSSProperties} from "react";
import type {Media,Site} from "../content/config";
import "./StableVideo.css";

/** Keep an independent decoded poster mounted beneath the video layer.
 * Only reveal the moving layer once a frame has actually been presented.
 */
export function useVideoPaint(){
 const [ready,setReady]=useState(false),shown=useRef(false);
 const pending=useRef<{video:HTMLVideoElement;callback:number;fallback:number;raf:number}|null>(null);
 const cancel=useCallback(()=>{
  const request=pending.current;pending.current=null;
  if(!request)return;
  if(request.callback&&typeof request.video.cancelVideoFrameCallback==="function")request.video.cancelVideoFrameCallback(request.callback);
  window.clearTimeout(request.fallback);cancelAnimationFrame(request.raf);
 },[]);
 const hide=useCallback(()=>{cancel();shown.current=false;setReady(false)},[cancel]);
 const reveal=useCallback((video:HTMLVideoElement)=>{
  if(shown.current||pending.current?.video===video||video.paused||video.seeking||video.readyState<2||!video.videoWidth||document.hidden)return;
  cancel();
  const request={video,callback:0,fallback:0,raf:0};pending.current=request;
  const valid=()=>pending.current===request&&video.isConnected&&!video.paused&&!video.seeking&&video.readyState>=2&&video.videoWidth>0&&!document.hidden;
  const present=()=>{if(!valid()){if(pending.current===request)cancel();return}cancel();shown.current=true;setReady(true)};
  const start=video.currentTime;
  // Modern WebKit and Chromium report the first composited decoded frame.
  // Some devices defer presentation callbacks on transparent videos; in
  // that case require real playback progress and two browser paint turns.
  const progressed=()=>{if(!valid()){if(pending.current===request)cancel();return}
   if(Math.abs(video.currentTime-start)>.025){request.raf=requestAnimationFrame(()=>{request.raf=requestAnimationFrame(present)})}
   else request.fallback=window.setTimeout(progressed,200)
  };
  if(typeof video.requestVideoFrameCallback==="function"){
   request.callback=video.requestVideoFrameCallback(present);
   request.fallback=window.setTimeout(progressed,1200);
  }else request.fallback=window.setTimeout(progressed,80);
 },[cancel]);
 useEffect(()=>cancel,[cancel]);
 return {ready,hide,reveal,cancel};
}

export function prepareStudioVideo(video:HTMLVideoElement,src:string,preload:"metadata"|"auto"="metadata"){
 // Do not hand a URL to a non-priority video until it approaches the
 // viewport or the visitor explicitly asks to play. Keep it attached
 // afterwards so a chapter revisit does not download the same film again.
 if(video.getAttribute("src")!==src){video.preload=preload;video.setAttribute("src",src)}
 else if(preload==="auto"&&video.preload!=="auto")video.preload="auto";
}

type Props={media:Media;labels:Site["filmLabels"];automatic?:boolean;portrait?:boolean;motionEnabled?:boolean;interactive?:boolean;priority?:boolean;className?:string};
export function FilmPlayer(props:Props){
 return <FilmPlayerFrame key={props.media.src} {...props}/>;
}
function FilmPlayerFrame({media,labels,automatic=true,portrait=false,motionEnabled=true,interactive=true,priority=false,className=""}:Props){
 const ref=useRef<HTMLVideoElement>(null),frame=useRef<HTMLDivElement>(null),manual=useRef<boolean|null>(null);
 const [playing,setPlaying]=useState(false),[failed,setFailed]=useState(false);
 const {ready,hide,reveal,cancel}=useVideoPaint();
 const play=useCallback(()=>{const video=ref.current;if(!video||video.error)return;prepareStudioVideo(video,media.src,"auto");video.muted=true;
  if(video.paused)video.play().catch(()=>{setPlaying(false);hide()});else reveal(video);
 },[media.src,hide,reveal]);
 const pause=useCallback((conceal=false)=>{if(conceal)hide();else cancel();ref.current?.pause()},[hide,cancel]);
 useEffect(()=>{
  const el=frame.current;if(!el||failed)return;
  const preference=matchMedia("(prefers-reduced-motion: reduce)");
  let ratio=0;
  const sync=()=>{
   const video=ref.current;if(!video)return;
   if(ratio<.12||document.hidden){pause(true);return}
   if(manual.current===true){play();return}
   const shouldAutoPlay=automatic&&motionEnabled&&!preference.matches&&manual.current!==false;
   if(shouldAutoPlay){
    prepareStudioVideo(video,media.src);
    if(ratio>=.28)play();else pause(true);
   }else if(automatic&&manual.current!==false)pause(true);
   else if(manual.current===false)pause();
  };
  let io:IntersectionObserver|undefined;
  if("IntersectionObserver"in window){
   io=new IntersectionObserver(([entry])=>{ratio=entry.intersectionRatio;sync()},{threshold:[0,.12,.28]});
   io.observe(el);
  }else{ratio=1;sync()}
  preference.addEventListener("change",sync);document.addEventListener("visibilitychange",sync);
  return()=>{io?.disconnect();preference.removeEventListener("change",sync);document.removeEventListener("visibilitychange",sync);pause(true)};
 },[automatic,motionEnabled,media.src,failed,play,pause]);
 const toggle=()=>{const video=ref.current;if(!video)return;if(playing||!video.paused||manual.current===true){manual.current=false;pause();setPlaying(false)}else{manual.current=true;play()}};
 return <div ref={frame} className={"film-media"+(portrait?" portrait-film":"")+(interactive?" film-interactive":"")+" "+className} style={{"--focus":media.focus} as CSSProperties} data-playing={playing} data-failed={failed} data-video-poster={!!media.poster} data-video-frame={ready&&!failed?"ready":"poster"} role={interactive&&!failed?"button":undefined} tabIndex={interactive&&!failed?0:undefined} aria-label={interactive&&!failed?(playing?labels.pause:labels.play)+": "+media.alt:undefined} onClick={interactive&&!failed?toggle:undefined} onKeyDown={interactive&&!failed?e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();toggle()}}:undefined}>
  {media.poster&&<img className="studio-video-poster" src={media.poster} alt={interactive||ready&&!failed?"":media.alt} aria-hidden={interactive||ready&&!failed?true:undefined} loading={priority?"eager":"lazy"} fetchPriority={priority?"high":"auto"} decoding="async"/>}
  {!failed&&<video ref={ref} src={priority?media.src:undefined} poster={priority?media.poster:undefined} aria-label={media.alt} aria-hidden={!ready||interactive?true:undefined} muted playsInline loop preload={priority?"auto":"none"}
    onPlaying={e=>{setPlaying(true);reveal(e.currentTarget)}} onTimeUpdate={e=>reveal(e.currentTarget)}
    onPause={()=>{setPlaying(false);cancel()}} onEmptied={()=>{setPlaying(false);hide()}}
    onWaiting={e=>{if(e.currentTarget.readyState<2||!e.currentTarget.videoWidth)hide()}}
    onError={()=>{setFailed(true);setPlaying(false);hide()}}/>}
  {failed&&<span className="film-error" role="status">{labels.error}</span>}
 </div>
}
