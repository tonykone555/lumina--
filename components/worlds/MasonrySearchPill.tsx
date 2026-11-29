"use client";
import {useEffect,useRef,useState,type ReactNode} from "react";

export default function MasonrySearchPill({children}:{children:ReactNode}){
 const [open,setOpen]=useState(false);
 const root=useRef<HTMLDivElement>(null);
 const trigger=useRef<HTMLButtonElement>(null);
 useEffect(()=>{
  if(!open)return;
  const outside=(e:PointerEvent)=>{if(e.target instanceof Node&&!root.current?.contains(e.target))setOpen(false)};
  const escape=(e:KeyboardEvent)=>{if(e.key==="Escape"){setOpen(false);trigger.current?.focus()}};
  document.addEventListener("pointerdown",outside);document.addEventListener("keydown",escape);
  return()=>{document.removeEventListener("pointerdown",outside);document.removeEventListener("keydown",escape)};
 },[open]);
 const expand=()=>{setOpen(true);requestAnimationFrame(()=>root.current?.querySelector<HTMLInputElement>("form input")?.focus())};
 return <div ref={root} className="ynot-masonic-pill" data-open={open?"true":"false"} onSubmitCapture={()=>{setOpen(false)}} style={{width:open?"100%":"174px",maxWidth:"100%",pointerEvents:"auto",transition:"width .3s cubic-bezier(.2,.8,.2,1)",margin:"0 auto"}}>
  <button ref={trigger} type="button" className="ynot-masonic-pill-trigger" aria-label="Open Masonic search" aria-expanded={open} onClick={expand} style={{display:open?"none":"flex",alignItems:"center",justifyContent:"center",width:"100%",height:44,borderRadius:999,border:"1px solid rgba(255,255,255,.22)",background:"rgba(35,36,39,.20)",backdropFilter:"blur(18px) saturate(1.15)",WebkitBackdropFilter:"blur(18px) saturate(1.15)",boxShadow:"0 3px 14px #0002",color:"#fff",fontSize:12,fontWeight:600,letterSpacing:".19em",textShadow:"0 1px 5px #0006",cursor:"pointer"}}>MASONIC</button>
  <div className="ynot-masonic-pill-field" hidden={!open} style={{display:open?"block":"none",width:"100%"}}>{children}</div>
  <style jsx global>{`
   .ynot-masonic-pill .ynot-masonic-pill-trigger{width:100%!important;min-width:0!important;height:44px!important;padding:0 12px!important;font-family:inherit!important;font-size:12px!important;background:rgba(35,36,39,.20)!important;border:1px solid rgba(255,255,255,.22)!important;border-radius:999px!important;color:white!important}
   .ynot-masonic-pill[data-open="true"] .ynot-masonic-pill-trigger{display:none!important}
   .ynot-masonic-pill[data-open="false"] .ynot-masonic-pill-field{display:none!important}
   .ynot-masonic-pill .ynot-masonic-pill-field form{width:100%!important;max-width:100%!important;background:rgba(35,36,39,.20)!important;backdrop-filter:blur(18px) saturate(1.15)!important;-webkit-backdrop-filter:blur(18px) saturate(1.15)!important;border:1px solid rgba(255,255,255,.22)!important;border-radius:999px!important}
   @media(prefers-reduced-motion:reduce){.ynot-masonic-pill{transition:none!important}}
  `}</style>
 </div>;
}
