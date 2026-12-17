"use client";
import {useEffect,useRef,useState} from "react";
import type {PointerEvent} from "react";

export function OpenYnot(){
 const track=useRef<HTMLAnchorElement>(null),drag=useRef<{id:number;x:number;y:number;max:number;moved:boolean}|null>(null),cancelClick=useRef(false),opening=useRef(false);
 const [distance,setDistance]=useState(0),[progress,setProgress]=useState(0),[moving,setMoving]=useState(false);
 const open=()=>{if(opening.current)return;opening.current=true;window.location.assign("/worlds/vision")};
 const reset=()=>{drag.current=null;setDistance(0);setProgress(0);setMoving(false)};
 const move=(e:PointerEvent<HTMLAnchorElement>)=>{const d=drag.current;if(!d||d.id!==e.pointerId)return;const dx=e.clientX-d.x;d.moved=d.moved||Math.abs(dx)>5||Math.abs(e.clientY-d.y)>5;const n=Math.max(0,Math.min(d.max,dx));setDistance(n);setProgress(n/d.max*100);if(dx>=d.max*.78){cancelClick.current=true;open()}};
 return <a ref={track} href="/worlds/vision" className="open-slider bubble-track direct-slider" aria-label="Slide or tap to open YNOT Vision" style={{"--slide-x":distance+"px","--yl-progress":progress+"%"} as React.CSSProperties}
 onPointerDown={e=>{if(e.pointerType==="mouse"&&e.button!==0)return;cancelClick.current=false;const max=Math.max(1,e.currentTarget.clientWidth-64);drag.current={id:e.pointerId,x:e.clientX,y:e.clientY,max,moved:false};setMoving(true);try{e.currentTarget.setPointerCapture(e.pointerId)}catch{}}}
 onPointerMove={move}
 onPointerUp={e=>{const d=drag.current;if(!d)return;cancelClick.current=d.moved;if(e.clientX-d.x>=d.max*.7||!d.moved)open();reset()}}
 onPointerCancel={()=>{cancelClick.current=true;reset()}}
 onClick={e=>{if(cancelClick.current||opening.current){e.preventDefault();cancelClick.current=false}}}
 onDragStart={e=>e.preventDefault()}>
 <span className="open-slider-label" aria-hidden="true">Slide to open YNOT Vision <span>→</span></span><span className="slider-orb" data-dragging={moving} aria-hidden="true"><span className="slider-glint"/></span>
 </a>
}

export function TalkOrb({hero=false}:{hero?:boolean}){
 const [status,setStatus]=useState("idle"),[offset,setOffset]=useState({x:0,y:0}),[moving,setMoving]=useState(false);
 const gesture=useRef<{id:number;x:number;y:number;ox:number;oy:number;moved:boolean}|null>(null),ignore=useRef(false);
 useEffect(()=>{const onStatus=(e:Event)=>setStatus((e as CustomEvent<string>).detail);window.addEventListener("ynot:live-status",onStatus);return()=>window.removeEventListener("ynot:live-status",onStatus)},[]);
 const start=()=>{document.body.classList.add("yl-voice-open");window.dispatchEvent(new Event("ynot:live-landing-talk"))};
 const active=status==="Listening"||status==="Connecting…"||status==="Allow microphone access";
 const label=status==="idle"?(hero?"Tap to talk":"Tap the bubble to talk"):status==="Listening"?"Listening — tap to end":status;
 const button=<button type="button" className={hero?"hero-orb-button":"conversation-talk"} aria-label={active?"End YNOT conversation":"Talk to YNOT"} data-voice-active={active} data-moving={moving} style={hero?{translate:offset.x+"px "+offset.y+"px",touchAction:"none"}:undefined}
 onPointerDown={e=>{if(!hero)return;if(e.pointerType==="mouse"&&e.button!==0)return;ignore.current=false;gesture.current={id:e.pointerId,x:e.clientX,y:e.clientY,ox:offset.x,oy:offset.y,moved:false};try{e.currentTarget.setPointerCapture(e.pointerId)}catch{}}}
 onPointerMove={e=>{const g=gesture.current;if(!g||g.id!==e.pointerId)return;const dx=e.clientX-g.x,dy=e.clientY-g.y;if(Math.hypot(dx,dy)>6)g.moved=true;if(g.moved){setMoving(true);setOffset({x:Math.max(-90,Math.min(90,g.ox+dx)),y:Math.max(-70,Math.min(70,g.oy+dy))})}}}
 onPointerUp={()=>{if(!hero||!gesture.current)return;ignore.current=gesture.current.moved;gesture.current=null;setMoving(false);if(!ignore.current){ignore.current=true;start()}}}
 onPointerCancel={()=>{gesture.current=null;ignore.current=true;setMoving(false)}}
 onClick={()=>{if(ignore.current){ignore.current=false;return}start()}}>
 <span className={hero?"orb":"glass-orb"} aria-hidden="true"/>{hero&&<span aria-live="polite">{label}</span>}</button>;
 return hero?button:<>{button}<div><strong aria-live="polite">{label}</strong><small>Try your own request using the live assistant.</small></div></>
}
