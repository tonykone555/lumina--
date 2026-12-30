"use client";
import {useEffect,useRef,useState} from "react";
import dynamic from "next/dynamic";
import type {Site} from "../../../content/config";

const Configurator=dynamic(()=>import("../../../components/VillaConfigurator").then(m=>m.VillaConfigurator),{
 loading:()=> <div className="up-config-preview" role="status"><img src="/configurator/villa-base.webp" alt="Fictional villa configurator preview"/><p>Preparing the furniture and material selector…</p></div>,ssr:false
});
const modules=[
 {id:"property",label:"Property & plan",heading:"Explore the residence",detail:"Choose the building level, reveal its floor plan and enter a room.",link:"/interactive-villas/cutaway.html",src:"/interactive-villas/cutaway.html?embed=1"},
 {id:"panorama",label:"360° interiors",heading:"Step inside a room",detail:"Drag to look around. Explore connected spaces and inspect the atmosphere of the concept residence.",link:"/interactive-villas/cutaway-tour.html?room=ground-living",src:"/interactive-villas/cutaway-tour.html?room=ground-living&embed=1"},
 {id:"materials",label:"Furniture & materials",heading:"Make the concept your own",detail:"Select real visual alternatives for the furniture and surfaces. Product references and finishes are illustrative, not construction specifications.",link:"/configurator",src:""},
 {id:"film",label:"Cinematic film",heading:"See the architecture in motion",detail:"An exterior-to-interior animated concept presentation, made from the matching Casa Luma cutaway and room imagery. It is not filmed footage of a finished property.",link:"/showreels#casa-luma",src:"/films/showreels/casa-luma-cinematic.mp4"}
] as const;
type ModuleId=typeof modules[number]["id"];

export function PresentationExperience({configurator}:{configurator:Site["configurator"]}){
 const [active,setActive]=useState<ModuleId>("property");
 const frameRef=useRef<HTMLIFrameElement>(null);
 const [panoActive,setPanoActive]=useState(false);
 const module=modules.find(m=>m.id===active)!;
 const choose=(id:ModuleId)=>{setPanoActive(false);setActive(id)};
 useEffect(()=>{
  const receive=(e:MessageEvent)=>{
   if(e.origin===location.origin&&e.source===frameRef.current?.contentWindow&&e.data?.type==="ynot-panorama-exit")setPanoActive(false);
  };
  window.addEventListener("message",receive);
  return()=>window.removeEventListener("message",receive);
 },[]);
 return <section id="udesign-live" className="up-experience" data-header-tone="light" aria-labelledby="up-live-title">
  <div className="up-experience-head">
   <p className="up-eyebrow">Live modules · Casa Luma</p>
   <h2 id="up-live-title">Try the experience.</h2>
   <p>Select any of the four experiences below. These are working demonstrations, not screenshots.</p>
  </div>
  <div className="up-site-frame">
   <div className="up-mock-heading"><span>CASA LUMA <small>Concept residence</small></span><span className="up-mock-status">Project page preview</span></div>
   <div className="up-module-controls" role="group" aria-label="Choose an interactive demonstration">
    {modules.map(m=><button key={m.id} type="button" aria-pressed={active===m.id} onClick={()=>choose(m.id)}>{m.label}</button>)}
   </div>
   <div className="up-module-copy" aria-live="polite">
    <div><h3>{module.heading}</h3><p>{module.detail}</p></div>
    <a className="up-link" href={module.link} target="_blank" rel="noopener noreferrer">Open full experience <span aria-hidden="true">↗</span></a>
   </div>
   {(active==="property"||active==="panorama")&&<div className={"up-module-frame"+(active==="panorama"?" up-pano-frame":"")}>
    <iframe key={active} ref={frameRef} src={module.src} title={module.heading+" interactive demo"} loading="lazy" allow="fullscreen" allowFullScreen tabIndex={active==="panorama"&&!panoActive?-1:0}/>
    {active==="panorama"&&!panoActive&&<div className="up-pano-activation"><button onClick={()=>{setPanoActive(true);requestAnimationFrame(()=>frameRef.current?.focus())}}>Start panoramic exploration <span aria-hidden="true">↗</span></button><span>Drag, pinch, or use the keyboard to explore.</span></div>}
    {active==="panorama"&&panoActive&&<button className="up-pano-done" onClick={()=>setPanoActive(false)}>Done exploring</button>}
   </div>}
   {active==="materials"&&(configurator?<div className="up-configurator"><Configurator data={configurator} embedded/></div>:<a href="/configurator">Open the live configurator</a>)}
   {active==="film"&&<video className="up-film" controls muted playsInline loop preload="metadata" poster="/films/showreels/casa-luma-cinematic.webp" src={module.src} aria-label="Silent cinematic presentation of the Casa Luma concept"/>}
   <p className="up-demo-credit">{active==="materials"?"Separate YNOT fictional interior concept. Catalogue references and finishes are indicative.":"Original Casa Luma AI-enhanced concept visualisation by YNOT Studio. Layout and details are illustrative, not construction drawings."}</p>
  </div>
  <div className="up-embed-copy">
   <p className="up-eyebrow">Made to fit your website</p>
   <h3>A digital layer within<br/>your existing project page.</h3>
   <div><p>The neutral project-page frame above demonstrates how a working tour, plan, customisation panel or film could sit alongside an architect’s existing case study rather than replacing their website. For an actual collaboration we would agree the visual design, hosting, integration method and permitted project materials with your team.</p><details className="up-embed-details"><summary>Illustrative embed pattern</summary><p>A hosted panorama can be placed in a project page using an iframe, if the destination allows embeds. Any production integration would need approved hosting and security configuration.</p><pre><code>{'<iframe src="https://ynot-design-studio.vercel.app/interactive-villas/cutaway-tour.html?room=ground-living&embed=1" title="360° property tour" loading="lazy" allowfullscreen></iframe>'}</code></pre></details></div>
  </div>
 </section>
}
