"use client";
import {useEffect,useRef,useState} from "react";
import type {Media} from "../content/config";

export function MediaView({media,priority=false,playing=false,controls=false,className=""}:{media:Media;priority?:boolean;playing?:boolean;controls?:boolean;className?:string}){
 const ref=useRef<HTMLVideoElement>(null);
 const [failed,setFailed]=useState(false);
 const [videoFailed,setVideoFailed]=useState(false);
 useEffect(()=>{setFailed(false);setVideoFailed(false)},[media.src]);
 useEffect(()=>{const v=ref.current;if(!v)return;if(playing&&!window.matchMedia("(prefers-reduced-motion: reduce)").matches){v.play().catch(()=>{});}else if(!controls)v.pause();},[playing,controls,media.src,videoFailed]);
 const img=media.kind==="image"?media.src:media.poster;
 return <div className={"media "+className} style={{"--focus":media.focus} as React.CSSProperties}>
  {media.kind==="video"&&!videoFailed ? <video key={media.src} ref={ref} src={media.src} poster={media.poster} muted playsInline loop={!controls} controls={controls} preload={priority?"auto":"metadata"} aria-label={media.alt} onError={()=>setVideoFailed(true)}/> : img&&!failed ? <img key={img} src={img} alt={media.alt} loading={priority?"eager":"lazy"} fetchPriority={priority?"high":"auto"} decoding="async" onError={()=>setFailed(true)}/> : <div className="media-fallback" role="img" aria-label={media.alt}><span>Image unavailable</span></div>}
 </div>
}
