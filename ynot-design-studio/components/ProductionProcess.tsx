import Link from "next/link";
import type {Media} from "../content/config";
import {examples as x} from "../content/service-examples";
import "./ProductionProcess.css";

type ProductionStage = {
 number:string;
 title:string;
 summary:string;
 description:string;
 output:string;
 media:Media[];
 caption:string;
 href:string;
 action:string;
 variant?:"palette"|"pair"|"frame";
};

// These are separate examples of deliverables, not a reconstruction of one client's project.
export const productionStages:ProductionStage[]=[
 {
  number:"01",title:"Understand the brief",
  summary:"Plans, references, goals and scope.",
  description:"Start with your floor plans, photographs, existing renders, sketches or brand guidelines. We decide what needs to be visualised, which rooms or products matter, and where the finished experience will live.",
  output:"Project brief · source imagery · agreed scope",
  media:[x.floor],caption:"Casa Luma concept cutaway · YNOT Studio demonstration",
  href:"/project-studio",action:"Prepare your brief",variant:"frame"
 },
 {
  number:"02",title:"Set the visual direction",
  summary:"Materials, mood, palette and detail.",
  description:"Define a consistent visual language for the project: finishes, furniture, light, composition and atmosphere. Review the direction before producing the larger image collection.",
  output:"Moodboard · material palette · concept direction",
  media:[x.bath],caption:"Villa Albinoni · supplied project imagery; palette shown as an independent example",
  href:"/#materials",action:"Explore material studies",variant:"palette"
 },
 {
  number:"03",title:"Create the visual assets",
  summary:"Interior and exterior render collections.",
  description:"Produce photorealistic concept images, views of the spaces and detail studies from the agreed brief. Check the images against supplied references, and refine them before approval.",
  output:"Review set · high-resolution visuals · approved edits",
  media:[x.interior,x.villa],caption:"Villa Amaya · UDesign concept; Curved Villa · supplied project imagery",
  href:"/visualisation",action:"Explore rendering services",variant:"pair"
 },
 {
  number:"04",title:"Bring images into motion",
  summary:"Showreels, walkthroughs and short-form edits.",
  description:"Sequence approved still images, existing footage and detail views into a coherent cinematic presentation, adapting timing, crops and formats to the website and social channels.",
  output:"Looping web film · cinematic edit · social formats",
  media:[x.film],caption:"Licensed stock villa footage · Rene Strgar / Pexels",
  href:"/showreels",action:"Explore cinematic showreels",variant:"frame"
 },
 {
  number:"05",title:"Make the experience interactive",
  summary:"360° exploration, plans and product options.",
  description:"Connect rooms, viewpoints, materials or furniture choices into an experience users can actively explore. Each interaction is developed around the available project assets and reviewed on mobile and desktop.",
  output:"Interactive prototype · 360° views · configurator",
  media:[x.tour,x.configurator],caption:"YNOT Studio live tour and furniture configurator · own demonstrations",
  href:"/immersive-services",action:"Explore interactive experiences",variant:"pair"
 },
 {
  number:"06",title:"Launch the digital experience",
  summary:"Website integration and delivery.",
  description:"Build the project pages or integrate the approved modules into your existing website under your own brand. Review device compatibility, navigation, performance and the agreed deliverables before handover.",
  output:"Responsive website or embedded modules · final assets",
  media:[x.site],caption:"YNOT Studio website · own demonstration",
  href:"/websites",action:"Explore website services",variant:"frame"
 }
];

function StageVisual({stage,index}:{stage:ProductionStage;index:number}) {
 return <figure className={"production-stage-visual "+(stage.variant?"production-stage-"+stage.variant:"")}>
  <div className="production-stage-picture">
   {stage.media.map((media,i)=><img key={i} src={media.kind==="video"?media.poster:media.src} alt={media.alt} loading={index===0?"eager":"lazy"} decoding="async"/>)}
   {stage.variant==="palette"&&<div className="production-palette" aria-label="Illustrative finish palette"><i style={{background:"#d9c4a8"}}/><i style={{background:"#a98b69"}}/><i style={{background:"#8f8271"}}/><i style={{background:"#504a41"}}/><i style={{background:"#e9e2d6"}}/></div>}
   {stage.number==="04"&&<div className="production-motion-mark" aria-hidden="true"><i/> <span>VISUALS IN MOTION</span></div>}
  </div>
  <figcaption>{stage.caption}</figcaption>
 </figure>
}

export function ProductionProcess({compact=false,heading="From concept to experience."}:{compact?:boolean;heading?:string}) {
 return <section id="production-process" className={"production-process"+(compact?" production-process-compact":"")} data-header-tone="light" aria-labelledby="process-title">
  <header className="production-heading">
   <div><p className="eyebrow">HOW WE WORK</p><h2 id="process-title">{heading}</h2></div>
   <div><p>Six stages turn your reference material into a cohesive, brand-led digital presentation. You can commission an individual service or the complete experience.</p>{compact&&<Link className="production-link" href="/process">Explore the full process <span aria-hidden="true">→</span></Link>}</div>
  </header>
  <ol className="production-grid">
   {productionStages.map((stage,index)=><li className="production-card" key={stage.number}>
    <StageVisual stage={stage} index={index}/>
    <div className="production-card-copy">
     <p className="production-index">STAGE {stage.number}<span aria-hidden="true"/></p>
     <h3>{stage.title}</h3>
     <p>{compact?stage.summary:stage.description}</p>
     {!compact&&<><p className="production-output"><strong>DELIVERABLES</strong>{stage.output}</p><Link className="production-link" href={stage.href}>{stage.action} <span aria-hidden="true">→</span></Link></>}
    </div>
   </li>)}
  </ol>
  <p className="production-credit">The visuals above illustrate different types of deliverables, not consecutive stages of a single commission. Supplied project imagery is shown with permission and its original creative authorship retained.</p>
  {!compact&&<div className="production-cta"><div><p className="eyebrow">YOUR PROJECT · YOUR BRAND</p><h2>Let's build your digital presentation.</h2><p>Tell us what you already have and what you want to achieve. We will define the right production workflow for your project.</p></div><Link className="production-cta-link" href="/project-studio">Start a project <span aria-hidden="true">→</span></Link></div>}
 </section>
}
