"use client";
import {useEffect,useRef,useState} from "react";
import {Icon} from "./Icon";
import type {Media,Chapter,Site} from "../content/config";
import {MediaView} from "./MediaView";
import {ThumbnailNav} from "./ThumbnailNav";
import {Reveal} from "./Motion";
export function Gallery({media,layout,labels,motion}:{media:Media[];layout:Chapter["layout"];labels:Site["labels"];navigation?:Site["theme"]["galleryNavigation"];motion:Site["motion"]}){
 const [active,setActive]=useState<number|null>(null),dialog=useRef<HTMLDialogElement>(null),origin=useRef<HTMLButtonElement|null>(null),touch=useRef<number|null>(null);
 const next=(n:number)=>setActive(i=>i===null?null:(i+n+media.length)%media.length);
 useEffect(()=>{const d=dialog.current;if(!d)return;if(active!==null&&!d.open)d.showModal();else if(active===null&&d.open)d.close()},[active]);
 useEffect(()=>{if(active===null)return;const old=document.body.style.overflow;document.body.style.overflow="hidden";return()=>{document.body.style.overflow=old}},[active===null]);
 const close=()=>{setActive(null);origin.current?.focus()};
 return <><div className={"gallery-grid gallery-"+layout}>{media.map((m,i)=><Reveal key={m.src+i} as="figure" kind="media" enabled={motion.enabled} delay={(i%3)*motion.staggerMs}><button className="gallery-tile" aria-label={labels.openGallery+": "+m.alt} onClick={e=>{origin.current=e.currentTarget;setActive(i)}}><MediaView media={m}/></button>{m.caption&&<figcaption>{m.caption}</figcaption>}</Reveal>)}</div>
 <dialog ref={dialog} className="gallery-dialog" onClose={close} onCancel={e=>{e.preventDefault();close()}} onKeyDown={e=>{if(e.key==="ArrowLeft")next(-1);if(e.key==="ArrowRight")next(1)}} aria-label={labels.openGallery}>{active!==null&&<div className="gallery-modal" onTouchStart={e=>{touch.current=e.touches[0].clientX}} onTouchEnd={e=>{if(touch.current!==null){let d=e.changedTouches[0].clientX-touch.current;if(Math.abs(d)>45)next(d<0?1:-1);touch.current=null}}}>
 <div className="gallery-toolbar"><ThumbnailNav media={media} active={active} onSelect={setActive} label={labels.imagePreviews}/><button autoFocus onClick={close} aria-label={labels.closeGallery}><Icon name="close"/></button></div><div className="gallery-stage"><MediaView media={media[active]} priority controls/></div><p>{media[active].caption||media[active].alt}</p></div>}</dialog></>
}
