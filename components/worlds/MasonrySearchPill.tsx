"use client";
import {useEffect,useRef,useState,type ReactNode} from "react";

export default function MasonrySearchPill({children,categories=[]}:{children:ReactNode;categories?:{id:string;label:string;image:string;onSelect:()=>void}[]}){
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
 return <div ref={root} className="ynot-masonic-pill" data-open={open?"true":"false"} onSubmitCapture={()=>{setOpen(false)}} style={{width:open?"100%":"174px",maxWidth:"100%",pointerEvents:"auto",transition:"width .3s cubic-bezier(.2,.8,.2,1)",margin:"0 auto",borderRadius:open?28:999,background:open?"rgba(35,36,39,.20)":"transparent",backdropFilter:open?"blur(18px) saturate(1.15)":undefined,WebkitBackdropFilter:open?"blur(18px) saturate(1.15)":undefined}}>
  <button ref={trigger} type="button" className="ynot-masonic-pill-trigger" aria-label="Open search" aria-expanded={open} onClick={expand} style={{display:open?"none":"flex",alignItems:"center",justifyContent:"center",width:"100%",height:44,borderRadius:999,border:"1px solid rgba(255,255,255,.22)",background:"rgba(35,36,39,.20)",backdropFilter:"blur(18px) saturate(1.15)",WebkitBackdropFilter:"blur(18px) saturate(1.15)",boxShadow:"none",color:"#fff",fontSize:12,fontWeight:600,letterSpacing:".19em",textShadow:"none",cursor:"pointer"}}>SEARCH</button>
  {open&&<div className="ynot-masonic-pill-field" style={{width:"100%"}}>{children}{open&&categories.length>0&&<div aria-label="Browse categories" style={{display:"flex",gap:12,overflowX:"auto",scrollbarWidth:"none",touchAction:"pan-x",padding:"12px 8px 8px"}}>{categories.map(c=><button type="button" key={c.id} onClick={()=>{setOpen(false);c.onSelect()}} style={{flex:"0 0 64px",minWidth:0,width:64,height:"auto",display:"flex",flexDirection:"column",alignItems:"center",gap:5,background:"transparent",border:0,color:"#fff",padding:0,cursor:"pointer"}}><span style={{display:"block",width:56,height:56,borderRadius:"50%",overflow:"hidden",border:"1px solid #ffffff55"}}><img src={c.image} alt="" style={{width:"100%",height:"100%",objectFit:"cover"}}/></span><span style={{fontSize:9,lineHeight:1.2,textAlign:"center"}}>{c.label}</span></button>)}</div>}</div>}
  <style jsx global>{`
   .ynot-masonic-pill,.ynot-masonic-pill .ynot-masonic-pill-trigger,.ynot-masonic-pill .ynot-masonic-pill-field form{box-shadow:none!important;filter:none!important;text-shadow:none!important}
   .ynot-masonic-pill .ynot-masonic-pill-trigger{width:100%!important;min-width:0!important;height:44px!important;padding:0 12px!important;font-family:inherit!important;font-size:12px!important;background:rgba(35,36,39,.20)!important;border:1px solid rgba(255,255,255,.22)!important;border-radius:999px!important;color:white!important}
   .ynot-masonic-pill[data-open="true"] .ynot-masonic-pill-trigger{display:none!important}
   .ynot-masonic-pill[data-open="false"] .ynot-masonic-pill-field{display:none!important}
   .ynot-masonic-pill .ynot-masonic-pill-field form{width:100%!important;max-width:100%!important;background:rgba(35,36,39,.20)!important;backdrop-filter:blur(18px) saturate(1.15)!important;-webkit-backdrop-filter:blur(18px) saturate(1.15)!important;border:1px solid rgba(255,255,255,.22)!important;border-radius:999px!important}
   .subFloat:has(.ynot-masonic-pill[data-open="false"]),.productFloat:has(.ynot-masonic-pill[data-open="false"]){background:none!important;box-shadow:none!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;height:auto!important;min-height:0!important;padding-bottom:0!important}
   .subFloat:has(.ynot-masonic-pill[data-open="false"])::before,.subFloat:has(.ynot-masonic-pill[data-open="false"])::after,.productFloat:has(.ynot-masonic-pill[data-open="false"])::before,.productFloat:has(.ynot-masonic-pill[data-open="false"])::after,.ynot-masonic-pill[data-open="false"]::before,.ynot-masonic-pill[data-open="false"]::after{display:none!important;content:none!important}
   .ynot-masonic-pill[data-open="false"]{height:44px!important;min-height:0!important;overflow:hidden!important;background:none!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}
   @media(prefers-reduced-motion:reduce){.ynot-masonic-pill{transition:none!important}}
  `}</style>
 </div>;
}
