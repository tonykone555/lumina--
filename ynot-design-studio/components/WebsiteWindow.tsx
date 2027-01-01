"use client";
import {useState} from "react";
import "./DemoActivation.css";
export function WebsiteWindow({locale="en"}:{locale?:"en"|"fr"}={}){
 const fr=locale==="fr";
 const themes=[
 {name:"Casa Luma",style:fr?"Architecture immersive":"Immersive architecture",image:"/interactive-villas/cutaway/roof.webp",url:fr?"/website-demo/casa-luma-fr.html":"/website-demo/casa-luma.html"},
 {name:"Casa Pinar",style:fr?"Verre intégral":"Full glass",image:"/architecture/pine-interior-01.webp",url:"/website-demo/casa-pinar.html?theme=glass"+(fr?"&lang=fr":"")},
 {name:"Casa Pinar",style:fr?"Mosaïque éditoriale":"Editorial mosaic",image:"/architecture/pine-01-06.webp",url:"/website-demo/casa-pinar.html?theme=mosaic"+(fr?"&lang=fr":"")},
 {name:"Maison Aurel",style:fr?"Boutique interactive (EN)":"Interactive furniture store",image:"/films/alba-boucle.webp",url:"/website-demo/maison-aurel"}
 ];
 const [index,setIndex]=useState(0),[active,setActive]=useState(false),[loaded,setLoaded]=useState(false);
 const theme=themes[index],url=theme.url;
 function select(i:number){if(i===index)return;setIndex(i);setActive(false);setLoaded(false);}
 return <div className="agency-website-window" data-interactive={active}>
  <div className="website-theme-strip" role="group" aria-label={fr?"Choisir un véritable site de démonstration":"Choose a working website theme"}>{themes.map((item,i)=><button type="button" className="website-theme-choice" key={item.url} aria-pressed={i===index} onClick={()=>select(i)}><div className="website-theme-art" data-cover={i===0?"aerial":i===1?"glass":"mosaic"}><img src={item.image} alt="" loading="lazy" decoding="async"/>{i===1&&<div className="website-theme-glass-cover" aria-hidden="true"><em>CASA PINAR</em></div>}{i===2&&<><img src="/architecture/pine-01-02.webp" alt="" loading="lazy" decoding="async"/><img src="/architecture/pine-01-05.webp" alt="" loading="lazy" decoding="async"/></>}{i===3&&<><img src="/films/orange-suede.webp" alt="" loading="lazy" decoding="async"/><img src="/films/wesley-ceramic.webp" alt="" loading="lazy" decoding="async"/></>}</div><span><b>{item.style}</b><small>{item.name}</small></span></button>)}</div>
  <div className="agency-website-top"><span>{theme.name.toUpperCase()} / {theme.style.toUpperCase()}</span><div className="agency-window-controls"><button type="button" aria-pressed={active} onClick={()=>setActive(!active)}>{active?(fr?"Quitter la démo":"Finish demo"):(fr?"Essayer la démo":"Try demo")}</button><a href={url} target="_blank" rel="noopener noreferrer">{fr?"Plein écran":"Full view"}</a></div></div>
  <div className="agency-website-screen">
   <iframe key={url} src={url} title={theme.name+" · "+theme.style} loading="lazy" tabIndex={active?0:-1} inert={!active} allow="fullscreen" allowFullScreen onLoad={()=>setLoaded(true)}/>
   {!active&&<button type="button" className="demo-image-activate website-image-activate" onClick={()=>setActive(true)} aria-label={(fr?"Activer le site interactif ":"Activate the interactive ")+theme.name+" "+theme.style}><span>{(fr?"Toucher pour explorer ":"Tap to explore ")+theme.name}</span></button>}
   {active&&!loaded&&<div className="demo-image-status" role="status">{fr?"Chargement du site…":"Opening the website…"}</div>}
  </div>
  {active&&<div className="agency-website-hint"><span>{fr?"Faites défiler le site et explorez la démonstration.":"Scroll inside the demo and explore the experience."}</span><button type="button" onClick={()=>setActive(false)}>{fr?"Quitter la démo":"Finish demo"}</button></div>}
 </div>
}
