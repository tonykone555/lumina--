"use client";
import {useEffect,useRef,useState} from "react";
import {Icon} from "./Icon";
import type {Media,Chapter,Site} from "../content/config";
import {MediaView} from "./MediaView";
import {ThumbnailNav} from "./ThumbnailNav";
export function Gallery({media,layout,labels,navigation="thumbnails"}:{media:Media[];layout:Chapter["layout"];labels:Site["labels"];navigation?:Site["theme"]["galleryNavigation"]}){
 const [active,setActive]=useState<number|null>(null),dialog=useRef<HTMLDialogElement>(null),origin=useRef<HTMLButtonElement|null>(null),touch=useRef<number|null>(null);
 const next=(n:number)=>setActive(i=>i===null?null:(i+n+media.length)%media.length);
 useEffect(()=>{const d=dialog.current;if(!d)return;if(active!==null&&!d.open)d.showModal();else if(active===null&&d.open)d.close()},[active]);
 useEffect(()=>{if(active===null)return;const old=document.body.style.overflow;document.body.style.overflow="hidden";return()=>{document.body.style.overflow=old}},[active===null]);
 const close=()=>{setActive(null);origin.current?.focus()};
 return <><div className={"gallery-grid gallery-"+layout}>{media.map((m,i)=><figure key={m.src+i}><button className="gallery-tile" aria-label={labels.openGallery+": "+m.alt} onClick={e=>{origin.current=e.currentTarget;setActive(i)}}><MediaView media={m}/><span className="zoom-badge" aria-hidden="true"><Icon name="plus"/></span></button>{m.caption&&<figcaption>{m.caption}</figcaption>}</figure>)}</div>
 <dialog ref={dialog} className="gallery-dialog" onClose={close} onCancel={e=>{e.preventDefault();close()}} onKeyDown={e=>{if(e.key==="ArrowLeft")next(-1);if(e.key==="ArrowRight")next(1)}} aria-label={labels.openGallery}>{active!==null&&<div className="gallery-modal" onTouchStart={e=>{touch.current=e.touches[0].clientX}} onTouchEnd={e=>{if(touch.current!==null){let d=e.changedTouches[0].clientX-touch.current;if(Math.abs(d)>45)next(d<0?1:-1);touch.current=null}}}>
 <div className="gallery-toolbar">{navigation==="thumbnails"?<ThumbnailNav media={media} active={active} onSelect={setActive} label={labels.imagePreviews}/>:<span>{String(active+1).padStart(2,"0")} / {String(media.length).padStart(2,"0")}</span>}<button autoFocus onClick={close} aria-label={labels.closeGallery}><Icon name="close"/></button></div><div className="gallery-stage"><button onClick={()=>next(-1)} aria-label={labels.previous} disabled={media.length<2}><Icon name="left"/></button><MediaView media={media[active]} priority controls/><button onClick={()=>next(1)} aria-label={labels.next} disabled={media.length<2}><Icon name="right"/></button></div><p>{media[active].caption||media[active].alt}</p></div>}</dialog></>
}
