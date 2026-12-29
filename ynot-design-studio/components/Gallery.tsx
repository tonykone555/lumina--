"use client";
import {useEffect,useRef,useState} from "react";
import type {PointerEvent} from "react";
import {Icon} from "./Icon";
import type {Media,Chapter,Site} from "../content/config";
import {MediaView} from "./MediaView";
import {ThumbnailNav} from "./ThumbnailNav";
import {Reveal} from "./Motion";
import {useAutoRail} from "./useAutoRail";
import {toneOrderStills} from "../content/visual-tone";
export function Gallery({media:sourceMedia,layout,labels,motion}:{media:Media[];layout:Chapter["layout"];labels:Site["labels"];navigation?:Site["theme"]["galleryNavigation"];motion:Site["motion"]}){
 const media=(layout==="mosaic"||layout==="slide")?toneOrderStills(sourceMedia,m=>m):sourceMedia;
 const [active,setActive]=useState<number|null>(null),dialog=useRef<HTMLDialogElement>(null),origin=useRef<HTMLButtonElement|null>(null),touch=useRef<number|null>(null);
 const rail=useRef<HTMLDivElement>(null),drag=useRef<{x:number;scroll:number;moving:boolean}|null>(null),suppress=useRef(false);
 const autoplay=useAutoRail(rail,motion.enabled&&motion.autoSlides&&layout==="slide"&&media.length>1,motion.slideIntervalMs,motion.slideDurationMs,active!==null,motion.slideMode==="continuous");
 const next=(n:number)=>setActive(i=>i===null?null:(i+n+media.length)%media.length);
 useEffect(()=>{const d=dialog.current;if(!d)return;if(active!==null&&!d.open)d.showModal();else if(active===null&&d.open)d.close()},[active]);
 useEffect(()=>{if(active===null)return;const old=document.body.style.overflow;document.body.style.overflow="hidden";return()=>{document.body.style.overflow=old}},[active===null]);
 const close=()=>{setActive(null);origin.current?.focus()};
 const moveRail=(direction:number)=>{autoplay.hold();const el=rail.current;if(!el)return;const first=el.querySelector("figure");el.scrollBy({left:direction*((first?.getBoundingClientRect().width??el.clientWidth)+3),behavior:motion.enabled&&!matchMedia("(prefers-reduced-motion: reduce)").matches?"smooth":"instant"})};
 const startDrag=(e:PointerEvent<HTMLDivElement>)=>{if(e.pointerType!=="mouse"||e.button!==0)return;drag.current={x:e.clientX,scroll:e.currentTarget.scrollLeft,moving:false};suppress.current=false};
 const moveDrag=(e:PointerEvent<HTMLDivElement>)=>{const state=drag.current;if(!state||e.buttons!==1)return;const diff=e.clientX-state.x;if(!state.moving&&Math.abs(diff)<8)return;if(!state.moving){state.moving=true;e.currentTarget.setPointerCapture(e.pointerId);e.currentTarget.dataset.dragging="true"}suppress.current=true;e.currentTarget.scrollLeft=state.scroll-diff};
 const endDrag=(e:PointerEvent<HTMLDivElement>)=>{if(drag.current?.moving){delete e.currentTarget.dataset.dragging;if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId);setTimeout(()=>{suppress.current=false},0)}drag.current=null};
 const tiles=(items:Media[],offset=0)=>items.map((m,i)=><Reveal key={m.src+(i+offset)} as="figure" className={layout==="mosaic"&&m.kind==="image"&&m.caption?"scroll-caption-tile":""} kind="media" enabled={motion.enabled} delay={(i%3)*motion.staggerMs}><button className="gallery-tile" aria-label={labels.openGallery+": "+m.alt} onClick={e=>{origin.current=e.currentTarget;setActive(i+offset)}}><MediaView media={m}/></button>{m.caption&&<figcaption className={layout==="mosaic"&&m.kind==="image"?"scroll-caption-face":undefined}>{m.caption}</figcaption>}</Reveal>);
 return <>{layout==="slide"&&media.length>1?<div className="gallery-slide-wrap"><div ref={rail} className="gallery-grid gallery-slide" data-autoplay-enabled={autoplay.enabled?"true":undefined} tabIndex={0} role="region" aria-label={labels.imagePreviews} onKeyDown={e=>{if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();moveRail(e.key==="ArrowLeft"?-1:1)}}} onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={endDrag} onPointerCancel={endDrag} onClickCapture={e=>{if(suppress.current){e.preventDefault();e.stopPropagation()}}}>{tiles(media)}</div><div className="slide-controls">{autoplay.enabled&&<button className={"autoplay-toggle"+(motion.slideMode==="continuous"?" stealth-toggle":"")} onClick={autoplay.toggle}>{autoplay.paused?labels.resumeSlides:labels.pauseSlides}</button>}<button onClick={()=>moveRail(-1)}>{labels.previous}</button><span aria-hidden="true"/><button onClick={()=>moveRail(1)}>{labels.next}</button></div></div>:layout==="mosaic"?Array.from({length:Math.ceil(media.length/8)},(_,group)=>{const batch=media.slice(group*8,group*8+8);return <div className={"gallery-grid gallery-mosaic mosaic-count-"+batch.length} key={group}>{tiles(batch,group*8)}</div>}):<div className={"gallery-grid gallery-"+layout}>{tiles(media)}</div>}
 <dialog ref={dialog} className="gallery-dialog" onClose={close} onCancel={e=>{e.preventDefault();close()}} onKeyDown={e=>{if(e.key==="ArrowLeft")next(-1);if(e.key==="ArrowRight")next(1)}} aria-label={labels.openGallery}>{active!==null&&<div className="gallery-modal" onTouchStart={e=>{touch.current=e.touches[0].clientX}} onTouchEnd={e=>{if(touch.current!==null){let d=e.changedTouches[0].clientX-touch.current;if(Math.abs(d)>45)next(d<0?1:-1);touch.current=null}}}>
 <div className="gallery-toolbar"><ThumbnailNav media={media} active={active} onSelect={setActive} label={labels.imagePreviews}/><button autoFocus onClick={close} aria-label={labels.closeGallery}><Icon name="close"/></button></div><div className="gallery-stage"><MediaView media={media[active]} priority controls/></div><p>{media[active].caption||media[active].alt}</p></div>}</dialog></>
}
