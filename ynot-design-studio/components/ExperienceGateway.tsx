import {site} from "../content/config";
import {HomeConfigurator} from "./HomeConfigurator";

const demonstrations=[
 {name:"Furniture & materials",detail:"Change furniture, lighting and finishes",href:"#home-configurator",src:"/configurator/villa-base.webp",alt:"YNOT concept villa lounge used in the working furniture configurator",credit:"YNOT Studio fictional concept; illustrative furnishings."},
 {name:"Panoramic interiors",detail:"Explore a room in 180° or 360°",href:"/interactive-villas/cutaway-tour.html?room=ground-living",src:"/interactive-villas/cutaway/panos/ground-living.webp",alt:"Casa Luma concept living room panorama",credit:"Original YNOT Studio concept panorama."},
 {name:"Interactive floor plans",detail:"Select a level and enter a room",href:"/interactive-villas/cutaway.html",src:"/interactive-villas/cutaway/upper.webp",alt:"Casa Luma upper-level cutaway concept",credit:"Conceptual layout, not a construction drawing."},
 {name:"Aerial masterplans",detail:"Explore and select individual villas",href:"/interactive-villas/index.html",src:"/interactive-villas/assets/signature-masterplan.webp",alt:"Illustrative aerial masterplan of the Coastal Terraces concept",credit:"Original user-authorized FORMA concept visualisation."},
 {name:"Cinematic walkthroughs",detail:"Watch architectural spaces in motion",href:"/showreels#casa-luma",src:"/films/showreels/casa-luma-cinematic.webp",alt:"Frame from the Casa Luma architectural concept film",credit:"YNOT Studio Casa Luma concept film."},
 {name:"Bespoke websites",detail:"Explore integrated digital design",href:"/websites",src:"/portfolio/villa-amaya/dining-and-kitchens-32656074bb48.webp",alt:"Villa Amaya, UDesign concept dining and kitchen visualisation",credit:"UDesign · Concept Villa Amaya, supplied for portfolio display; original design authorship retained."}
];

export function ExperienceGateway(){
 return <section id="live-experiences" className="premium-experience-gateway" aria-labelledby="live-experiences-title" data-header-tone="light">
  <header className="experience-gateway-heading">
   <div><p className="eyebrow">EXPERIENCE THE WORK</p><h2 id="live-experiences-title">See it. Change it. Explore it.</h2></div>
   <p>Working concept demonstrations for architects, interior designers and developers. Made to complement your existing imagery and website.</p>
  </header>
  <div className="experience-gateway-grid" aria-label="Live demonstrations">
   {demonstrations.map(d=><a href={d.href} key={d.name} className="experience-gateway-card" data-header-tone="dark" aria-label={d.name+" — "+d.detail}><img src={d.src} alt={d.alt} title={d.credit} loading="lazy" decoding="async"/><span className="experience-gateway-label"><strong>{d.name}</strong><small>{d.detail}</small></span></a>)}
  </div>
  {site.configurator&&<div className="experience-gateway-configurator"><HomeConfigurator data={site.configurator}/></div>}
 </section>
}
