"use client";

import {useEffect,useRef,useState} from "react";
import {originalMp4,originalPoster,type YnotOriginal} from "@/lib/catalog/ynot-originals";

export default function StudioProductMedia({image,title,clip,active}:{
 image:string;title:string;clip?:YnotOriginal;active:boolean;
}){
 const player=useRef<HTMLVideoElement>(null);
 const [photo,setPhoto]=useState(false);
 const [failed,setFailed]=useState(false);
 const [paused,setPaused]=useState(true);
 const manual=useRef(false);
 const showFilm=Boolean(clip&&!photo&&!failed);
 useEffect(()=>{
  const el=player.current;
  if(!el)return;
  const reduced=window.matchMedia("(prefers-reduced-motion: reduce)");
  function sync(){
   if(!el)return;
   if(!active||document.hidden||reduced.matches){el.pause();return}
   if(!manual.current)void el.play().catch(()=>{});
  }
  sync();
  document.addEventListener("visibilitychange",sync);
  reduced.addEventListener("change",sync);
  return()=>{
   document.removeEventListener("visibilitychange",sync);
   reduced.removeEventListener("change",sync);
   el.pause();
  };
 },[active,showFilm]);
 const stop=(e:React.PointerEvent)=>e.stopPropagation();
 return <div className={"studio-glass-media"+(showFilm?" studio-glass-media-film":"")}>
  {clip&&showFilm ? <>
   <video ref={player} src={originalMp4(clip.id)} poster={originalPoster(clip.id)}
    muted loop playsInline preload={active?"metadata":"none"}
    aria-label={title+" product film"}
    onError={()=>setFailed(true)} onPlay={()=>setPaused(false)} onPause={()=>setPaused(true)}/>
   {active&&<div className="studio-film-controls" onPointerDown={stop} onPointerUp={stop}>
    <button type="button" onClick={()=>{const el=player.current;if(!el)return;if(el.paused){manual.current=false;void el.play().catch(()=>{});}else{manual.current=true;el.pause();}}}>{paused?"Play film":"Pause film"}</button>
    <button type="button" onClick={()=>{setPhoto(true);manual.current=false;}}>Photo</button>
   </div>}
  </> : <>
   <img src={image} alt={title} decoding="async" draggable={false}
    onLoad={e=>{e.currentTarget.style.visibility="visible"}}
    onError={e=>{e.currentTarget.style.visibility="hidden"}}/>
   {clip&&!failed&&active&&<div className="studio-film-controls" onPointerDown={stop} onPointerUp={stop}>
    <button type="button" onClick={()=>{setPhoto(false);manual.current=false;}}>Show film</button>
   </div>}
  </>}
 </div>;
}
