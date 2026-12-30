import {marbellaRailStock} from "../content/home-rail-visuals";
import Link from "./StudioLink";
import {site,type Media} from "../content/config";
import type {ReactNode} from "react";
import {Reveal} from "./Motion";
import {examples as x,workflow as w} from "../content/service-examples";
import {homeWorkflowGroups,additionalWorkflowPhotos} from "../content/home-workflow";
import "./ProductionProcess.css";

type ProductionStage = {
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
  title:"Understand the brief",
  summary:"Plans, references, goals and scope.",
  description:"Start with your floor plans, photographs, existing renders, sketches or brand guidelines. We decide what needs to be visualised, which rooms or products matter, and where the finished experience will live.",
  output:"Project brief · source imagery · agreed scope",
  media:[w.draft,w.plan],caption:"Tima Miroshnichenko / Pexels stock photography; Casa Luma concept floor plan · YNOT Studio demonstration",
  href:"/project-studio",action:"Prepare your brief",variant:"pair"
 },
 {
  title:"Set the visual direction",
  summary:"Materials, mood, palette and detail.",
  description:"Define a consistent visual language for the project: finishes, furniture, light, composition and atmosphere. Review the direction before producing the larger image collection.",
  output:"Moodboard · material palette · concept direction",
  media:[w.review],caption:"Grove Brands / Pexels stock photography, design consultation illustration; independent finish palette",
  href:"/configurator",action:"Explore interactive finishes",variant:"palette"
 },
 {
  title:"Create the visual assets",
  summary:"Interior and exterior render collections.",
  description:"Produce photorealistic concept images, views of the spaces and detail studies from the agreed brief. Check the images against supplied references, and refine them before approval.",
  output:"Review set · high-resolution visuals · approved edits",
  media:[w.cad,x.interior],caption:"Grove Brands / Pexels stock photography, CAD workflow; Villa Amaya · supplied UDesign concept render",
  href:"/visualisation",action:"Explore rendering services",variant:"pair"
 },
 {
  title:"Bring images into motion",
  summary:"Showreels, walkthroughs and short-form edits.",
  description:"Sequence approved still images, existing footage and detail views into a coherent cinematic presentation, adapting timing, crops and formats to the website and social channels.",
  output:"Looping web film · cinematic edit · social formats",
  media:[{src:"/films/showreels/people-in-motion.webp",kind:"image",alt:"3D modelling at a computer, opening frame of the people in motion film",credit:"cottonbro studio / Pexels, licensed stock footage still.",focus:"center"}],caption:"People in motion · licensed stock footage; full credits on /showreels#people-in-motion",
  href:"/showreels#people-in-motion",action:"Explore cinematic showreels",variant:"frame"
 },
 {
  title:"Make the experience interactive",
  summary:"360° exploration, plans and product options.",
  description:"Connect rooms, viewpoints, materials or furniture choices into an experience users can actively explore. Each interaction is developed around the available project assets and reviewed on mobile and desktop.",
  output:"Interactive prototype · 360° views · configurator",
  media:[x.floor,x.configurator],caption:"Original YNOT Studio Casa Luma cutaway and interactive configurator concepts",
  href:"/immersive-services",action:"Explore interactive experiences",variant:"pair"
 },
 {
  title:"Launch the digital experience",
  summary:"Website integration and delivery.",
  description:"Build the project pages or integrate the approved modules into your existing website under your own brand. Review device compatibility, navigation, performance and the agreed deliverables before handover.",
  output:"Responsive website or embedded modules · final assets",
  media:[w.ui,w.team],caption:"Zayed Hossain and Mizuno K / Pexels stock photography illustrating interface development and review",
  href:"/websites",action:"Explore website services",variant:"pair"
 }
];

function StageVisual({stage,index,pane}:{stage:ProductionStage;index:number;pane?:ReactNode}) {
 return <figure className={"production-stage-visual "+(stage.variant?"production-stage-"+stage.variant:"")} title={stage.caption}>
  <div className="production-stage-picture">
   {stage.media.map((media,i)=>{const picture=<img key={i} src={media.kind==="video"?media.poster:media.src} alt={media.alt} loading={index===0?"eager":"lazy"} decoding="async"/>;return pane?<div className="process-photo-tile" key={i}>{picture}{i===0?pane:null}</div>:picture})}
   {stage.variant==="palette"&&<div className="production-palette" aria-label="Illustrative finish palette"><i style={{background:"#d9c4a8"}}/><i style={{background:"#a98b69"}}/><i style={{background:"#8f8271"}}/><i style={{background:"#504a41"}}/><i style={{background:"#e9e2d6"}}/></div>}
   
  </div>
 </figure>
}

export function ProductionProcess({compact=false,shortPreview=false,heading="From concept to experience."}:{compact?:boolean;shortPreview?:boolean;heading?:string}) {
 const stages=shortPreview&&compact?productionStages.map((stage,index)=>({...stage,variant:"frame" as const,media:index===3?[{...stage.media[0],src:additionalWorkflowPhotos.edit.src,alt:additionalWorkflowPhotos.edit.alt,credit:additionalWorkflowPhotos.edit.credit}]:stage.media.slice(0,1),caption:index===3?additionalWorkflowPhotos.edit.credit:stage.caption})):productionStages;
 return <section id="production-process" className={"production-process"+(compact?" production-process-compact":"")+(shortPreview&&compact?" production-process-short":"")} data-header-tone="light" aria-labelledby="process-title">
  {compact?<h2 id="process-title" className="full-tile-visually-hidden">{heading}</h2>:<header className="production-heading">
   <div><p className="eyebrow">HOW WE WORK</p><h2 id="process-title">{heading}</h2></div>
   <div><p>Our visual workflow turns your reference material into a cohesive, brand-led digital presentation. You can commission an individual service or the complete experience.</p></div>
  </header>}
  <ul className="production-grid">
   {stages.map((stage,index)=><li className="production-card" key={stage.title}>
    <StageVisual stage={stage} index={index} pane={compact?<Reveal kind="media" enabled={site.motion.enabled} className="full-glass-tile process-full-glass" delay={index%2*100}>
     <div className="full-glass-copy">{index===0&&<p className="eyebrow">HOW WE WORK</p>}<h3>{stage.title}</h3><p>{stage.summary}</p><nav aria-label={stage.title}><Link href={stage.href}>{stage.action}</Link>{index===0&&<Link href="/process">Full process</Link>}</nav></div>
    </Reveal>:undefined}/>
    {!compact&&<div className="production-card-copy">
     <h3>{stage.title}</h3>
     <p>{stage.description}</p>
     <p className="production-output"><strong>DELIVERABLES</strong>{stage.output}</p><Link className="production-link" href={stage.href}>{stage.action}</Link>
    </div>}
   </li>)}
  </ul>

  {!compact&&<div className="production-cta"><div><p className="eyebrow">YOUR PROJECT · YOUR BRAND</p><h2>Let's build your digital presentation.</h2><p>Tell us what you already have and what you want to achieve. We will define the right production workflow for your project.</p></div><Link className="production-cta-link" href="/project-studio">Start a project</Link></div>}
  {!compact&&<details className="production-credit-details"><summary>Image and project credits</summary><p>Examples of different deliverables, not consecutive stages of one commission. Supplied imagery is shown with permission; original authorship is retained. The people and studio workplaces in stock photographs are illustrative, not YNOT team or client portraits.</p><ul>{productionStages.map(stage=><li key={stage.title}>{stage.title}: {stage.caption}</li>)}</ul><p>Home workflow photographs:</p><ul>{[...new Map([...homeWorkflowGroups.flatMap(group=>group.tiles),...Object.values(additionalWorkflowPhotos)].map(photo=>[photo.src,photo])).values()].map(photo=><li key={photo.src}><a href={photo.url} target="_blank" rel="noopener noreferrer">{photo.title} · {photo.author} / Pexels</a></li>)}</ul><p>Marbella editorial slider photography:</p><ul>{marbellaRailStock.map(photo=><li key={photo.src}><a href={photo.url} target="_blank" rel="noopener noreferrer">{photo.title} · {photo.author} / Pexels</a></li>)}</ul></details>}
 </section>
}
