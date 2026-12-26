"use client";
import {useEffect,useRef,useState} from "react";
export function HomePanorama({href,label}:{href:string;label:string}){
 const [active,setActive]=useState(false),frame=useRef<HTMLIFrameElement>(null),toggle=useRef<HTMLButtonElement>(null);
 useEffect(()=>{
  const receive=(e:MessageEvent)=>{if(e.origin===location.origin&&e.source===frame.current?.contentWindow&&e.data?.type==="ynot-panorama-exit"){setActive(false);requestAnimationFrame(()=>toggle.current?.focus({preventScroll:true}))}};
  window.addEventListener("message",receive);return()=>window.removeEventListener("message",receive);
 },[]);
 return <section id="home-panorama" className="home-panorama" aria-label={label+" interactive room tour"} data-active={active}>
   <iframe ref={frame} src={href+(href.includes("?")?"&":"?")+"embed=1"} title={label+" interactive room tour"} loading="lazy" tabIndex={active?0:-1}/>
   <div className="home-panorama-actions"><a href={href}>Full screen</a>{active&&<button type="button" onClick={()=>{setActive(false);requestAnimationFrame(()=>toggle.current?.focus({preventScroll:true}))}}>Done exploring</button>}</div>
   {!active&&<div className="home-panorama-activation"><button ref={toggle} type="button" onClick={()=>{setActive(true);requestAnimationFrame(()=>frame.current?.focus())}}>Explore the villa in 360°</button><span>Six connected spaces · Drag to look around</span></div>}
 </section>
}
