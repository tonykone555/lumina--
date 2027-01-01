"use client";
import {useState,useRef} from "react";
import "./DemoActivation.css";
export function WebsiteWindow({locale="en"}:{locale?:"en"|"fr"}={}){
 const fr=locale==="fr",url=fr?"/website-demo/casa-luma-fr.html":"/website-demo/casa-luma.html";
 const [active,setActive]=useState(false),[loaded,setLoaded]=useState(false);const frame=useRef<HTMLIFrameElement>(null);
 return <div className="agency-website-window" data-interactive={active}>
  <div className="agency-website-top"><span>{fr?"CASA LUMA / SITE IMMOBILIER DE DÉMONSTRATION":"CASA LUMA / SAMPLE PROPERTY WEBSITE"}</span><div className="agency-window-controls"><button type="button" aria-pressed={active} onClick={()=>setActive(!active)}>{active?(fr?"Quitter la démo":"Finish demo"):(fr?"Essayer la démo":"Try demo")}</button><a href={url} target="_blank" rel="noopener noreferrer">{fr?"Plein écran":"Full view"}</a></div></div>
  <div className="agency-website-screen">
   <iframe ref={frame} src={url} title={fr?"Site immobilier Casa Luma interactif":"Working responsive Casa Luma sample property website"} loading="lazy" tabIndex={active?0:-1} inert={!active} allow="fullscreen" allowFullScreen onLoad={()=>setLoaded(true)}/>
   {!active&&<button type="button" className="demo-image-activate website-image-activate" onClick={()=>setActive(true)} aria-label={fr?"Activer le site interactif Casa Luma":"Activate the interactive Casa Luma website"}><span>{fr?"Toucher pour explorer":"Tap to explore Casa Luma"}</span></button>}
   {active&&!loaded&&<div className="demo-image-status" role="status">{fr?"Chargement du site…":"Opening the website…"}</div>}
  </div>
  {active&&<div className="agency-website-hint"><span>{fr?"Faites défiler le site et explorez les pièces.":"Scroll inside the demo and explore the rooms."}</span><button type="button" onClick={()=>setActive(false)}>{fr?"Quitter la démo":"Finish demo"}</button></div>}
 </div>
}
