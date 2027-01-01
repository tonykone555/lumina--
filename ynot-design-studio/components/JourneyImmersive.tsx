"use client";
import {useEffect,useRef,useState} from "react";
import "./DemoActivation.css";
const demos=[
 {id:"residence",label:"Interactive residence",description:"Casa Luma · concept residence. Select a building level and enter a room.",link:"/interactive-villas/cutaway.html",src:"/interactive-villas/cutaway.html?embed=1",preview:"/experience-previews/cinematic.webp",alt:"Aerial exterior of the original Casa Luma concept"},
 {id:"panorama",label:"Panoramic interiors",description:"Casa Luma · select 180° or 360°, look around and explore the rooms.",link:"/interactive-villas/cutaway-tour.html?room=ground-living",src:"/interactive-villas/cutaway-tour.html?room=ground-living&embed=1",preview:"/experience-previews/panorama.webp",alt:"Perspective view from the Casa Luma living room panorama"},
 {id:"masterplan",label:"Aerial masterplans",description:"Coastal Terraces · a separate concept masterplan with selectable villas.",link:"/interactive-villas/index.html",src:"/interactive-villas/index.html",preview:"/experience-previews/masterplan.webp",alt:"Illustrative aerial masterplan of the Coastal Terraces concept"}
] as const;
type Mode=typeof demos[number]["id"];
export function JourneyImmersive({locale="en",compact=false}:{locale?:"en"|"fr";compact?:boolean}={}){
 const fr=locale==="fr";
 const french=[{label:"Résidence interactive",description:"Casa Luma · résidence conceptuelle. Sélectionnez un étage et entrez dans une pièce."},{label:"Intérieurs panoramiques",description:"Casa Luma · choisissez 180° ou 360°, regardez autour de vous et explorez les pièces."},{label:"Plans-masses aériens",description:"Coastal Terraces · concept distinct de résidence avec villas sélectionnables."}];
 const label=(d:typeof demos[number])=>fr?french[demos.indexOf(d)].label:d.label;
 const description=(d:typeof demos[number])=>fr?french[demos.indexOf(d)].description:d.description;
 const [mode,setMode]=useState<Mode>("residence"),[launched,setLaunched]=useState(false),[ready,setReady]=useState(false),[failed,setFailed]=useState(false);
 const current=demos.find(d=>d.id===mode)!;
 const stage=useRef<HTMLDivElement>(null),frame=useRef<HTMLIFrameElement>(null),button=useRef<HTMLButtonElement>(null);
 const choose=(id:Mode)=>{
  if(id===mode&&launched)return;
  setReady(false);setFailed(false);setMode(id);setLaunched(true);
  if(matchMedia("(max-width:767px)").matches)requestAnimationFrame(()=>stage.current?.scrollIntoView({block:"start",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"}));
 };
 const close=()=>{setLaunched(false);setReady(false);setFailed(false);requestAnimationFrame(()=>button.current?.focus({preventScroll:true}))};
 useEffect(()=>{
  const receive=(e:MessageEvent)=>{if(e.origin===location.origin&&e.source===frame.current?.contentWindow&&e.data?.type==="ynot-panorama-exit")close()};
  window.addEventListener("message",receive);return()=>window.removeEventListener("message",receive);
 },[]);
 const loaded=async(target:HTMLIFrameElement)=>{
  // Hold the authorized preview through the iframe's initial decode.
  try{
   const doc=target.contentDocument;
   if(doc&&doc.location.pathname!==new URL(target.src,location.href).pathname)return;
   const end=performance.now()+15000;
   // The existing property demo initialises asynchronously after fetching its
   // room manifest. An iframe load event alone doesn't mean its buttons work.
   const interactive=()=>{
    if(!doc)return false;
    const ground=doc.querySelector<HTMLButtonElement>("button[data-level=ground]");
    if(ground)return typeof ground.onclick==="function";
    if(doc.getElementById("pano"))return !!doc.getElementById("tour")?.classList.contains("room-loaded");
    if(doc.getElementById("hotspots"))return !!doc.querySelector("#hotspots button");
    return doc.readyState==="complete";
   };
   const image=doc?.querySelector<HTMLImageElement>("img#render,img#aerial");
   if(image&&typeof image.decode==="function")await Promise.race([image.decode().catch(()=>{}),new Promise(r=>setTimeout(r,2200))]);
   while(frame.current===target&&performance.now()<end&&!interactive())await new Promise(r=>setTimeout(r,100));
   if(frame.current===target){if(interactive())requestAnimationFrame(()=>requestAnimationFrame(()=>{if(frame.current===target)setReady(true)}));else setFailed(true)};
  }catch{if(frame.current===target)setFailed(true)}
 };
 return <section id="live-experiences" className="journey-immersive journey-split" aria-labelledby="journey-immersive-title">
  <div ref={stage} className="journey-immersive-stage" data-live={launched?"true":"false"} data-ready={ready?"true":"false"} data-header-tone="dark">
   {demos.map((d,i)=><img key={d.id} src={d.preview} alt={d.id===mode?d.alt:""} aria-hidden={d.id!==mode} data-preview-selected={d.id===mode} data-preview-base={i===0} width={900} height={540} loading={i===0?"eager":"lazy"} fetchPriority="low" decoding="async"/>)}
   {launched&&<><iframe key={mode} ref={frame} src={current.src} title={label(current)+(fr?" · démonstration interactive en anglais":" working demonstration")} allow="fullscreen" allowFullScreen onLoad={e=>void loaded(e.currentTarget)} tabIndex={ready?0:-1}/>{!ready&&!failed&&<span className="journey-live-loading" role="status">{fr?"Chargement de l’expérience…":"Opening the experience…"}</span>}{failed&&<div className="journey-demo-fallback" role="status"><p>{fr?"La démo intégrée n’a pas pu se charger.":"The embedded demo could not load."}</p><a href={current.link}>{fr?"Ouvrir en plein écran":"Open full screen"}</a><button type="button" onClick={()=>{setFailed(false);setReady(false);if(frame.current)frame.current.src=current.src}}>{fr?"Réessayer":"Try again"}</button></div>}<button type="button" className="journey-live-exit" onClick={close}>{fr?"Retour à l’image":"Return to image"}</button></>}
   {!launched&&<button type="button" className="demo-image-activate journey-image-activate" onClick={()=>choose(mode)} aria-label={fr?"Activer la démonstration immersive":"Activate the immersive demonstration"}><span>{fr?"Explorer":"Start exploring"}</span></button>}
   {!launched&&<span className="journey-stage-caption">{mode==="masterplan"?"COASTAL TERRACES · CONCEPT MASTERPLAN":mode==="panorama"?"CASA LUMA · PANORAMIC CONCEPT":"CASA LUMA · YNOT CONCEPT"}</span>}
  </div>
  <div className="journey-panel journey-dark" data-header-tone="dark">
   <p className="journey-kicker">{fr?"ARCHITECTURE IMMERSIVE":"IMMERSIVE ARCHITECTURE"}</p>
   <h2 id="journey-immersive-title" className="journey-title">{fr?<>L’espace,<br/>à explorer.</>:<>Space,<br/>made explorable.</>}</h2>
   <p>{compact?(fr?"Explorez les étages, les pièces et les résidences.":"Explore levels, rooms and entire developments."):(fr?"Invitez vos visiteurs à aller au-delà de l’image. Des étages aux pièces, jusqu’aux programmes immobiliers entiers : une expérience intégrée à votre site.":"Let your audience move beyond the image. Explore levels, rooms and entire developments within an experience designed for your website.")}</p>
   <nav className="journey-demo-options" aria-label={fr?"Choisir une démonstration interactive":"Choose a live architectural demonstration"}>
    {demos.map(d=><button type="button" key={d.id} aria-pressed={mode===d.id} onClick={()=>choose(d.id)}><img src={d.preview} alt="" width={900} height={540} loading="lazy" decoding="async"/><span>{label(d)}</span></button>)}
   </nav>
   <p className="journey-demo-description" aria-live="polite">{description(current)}</p>
   <div className="journey-actions"><button ref={button} type="button" className="journey-link" onClick={()=>launched?close():choose(mode)}>{launched?(fr?"Retour à l’image":"Return to image"):(fr?"Explorer":"Start exploring")}</button><a className="journey-link" href={current.link}>{fr?"Plein écran (EN)":"Full screen"}</a></div>
  </div>
 </section>
}
