"use client";
import {useEffect,useRef,useState} from "react";
import type {CSSProperties} from "react";
import type {Media} from "../content/config";
import {prepareStudioVideo,useVideoPaint} from "./FilmPlayer";

type Props={media:Media;priority?:boolean;playing?:boolean;controls?:boolean;className?:string};
export function MediaView(props:Props){
 return <MediaFrame key={props.media.src} {...props}/>;
}
function MediaFrame({media,priority=false,playing=false,controls=false,className=""}:Props){
 const ref=useRef<HTMLVideoElement>(null);
 const [failed,setFailed]=useState(false),[videoFailed,setVideoFailed]=useState(false);
 const {ready,hide,reveal,cancel}=useVideoPaint();
 useEffect(()=>{
  const video=ref.current;if(!video||videoFailed)return;
  const preference=matchMedia("(prefers-reduced-motion: reduce)");
  const sync=()=>{
   if(playing&&!preference.matches&&!document.hidden){prepareStudioVideo(video,media.src,"auto");video.muted=true;
    if(video.paused)video.play().catch(()=>hide());else reveal(video);
   }else if(!controls){hide();video.pause()}
   else if(document.hidden){video.pause()}
  };
  sync();preference.addEventListener("change",sync);document.addEventListener("visibilitychange",sync);
  return()=>{preference.removeEventListener("change",sync);document.removeEventListener("visibilitychange",sync);cancel()};
 },[playing,controls,media.src,videoFailed,hide,reveal,cancel]);
 const img=media.kind==="image"?media.src:media.poster,video=media.kind==="video";
 const isReady=video&&!videoFailed&&(ready||controls);
 return <div className={"media "+className} style={{"--focus":media.focus} as CSSProperties} data-video-poster={video?!!img:undefined} data-video-frame={video?(isReady?"ready":"poster"):undefined}>
  {img&&!failed?<img className={video?"studio-video-poster":undefined} src={img} alt={isReady?"":media.alt} aria-hidden={isReady?true:undefined} loading={priority?"eager":"lazy"} fetchPriority={priority?"high":"auto"} decoding="async" onError={()=>setFailed(true)}/>:(!video||videoFailed)&&<div className="media-fallback" role="img" aria-label={media.alt}><span>Image unavailable</span></div>}
  {video&&!videoFailed&&<video ref={ref} src={priority||controls?media.src:undefined} poster={priority||controls?media.poster:undefined} muted playsInline loop={!controls} controls={controls} preload={priority?"auto":controls?"metadata":"none"} aria-label={media.alt} aria-hidden={!isReady?true:undefined}
    onPlaying={e=>reveal(e.currentTarget)} onTimeUpdate={e=>reveal(e.currentTarget)}
    onPause={cancel} onEmptied={hide}
    onWaiting={e=>{if(e.currentTarget.readyState<2||!e.currentTarget.videoWidth)hide()}}
    onError={()=>{setVideoFailed(true);hide()}}/>}
 </div>
}
