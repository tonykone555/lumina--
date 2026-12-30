import Link from "./StudioLink";
import {site,type Media} from "../content/config";
import {HomeConfigurator} from "./HomeConfigurator";
import {JourneyImmersive} from "./JourneyImmersive";
import {FeaturedRenderSlideshow} from "./FeaturedRenderSlideshow";
import {FilmPlayer} from "./FilmPlayer";
import {additionalWorkflowPhotos as extra} from "../content/home-workflow";
import showreels from "../content/showreels.json";
import "./HomeRenderCatalogue.css";
import "./CuratedStudioJourney.css";

const conceptualCredit="Original Casa Luma concept visualisation by YNOT Studio. Illustrative design, not a completed building or construction drawing.";
const roomViews=[
 ["ground-entry","Entrance · the arrival sequence"],
 ["ground-living","Living room · landscape and light"],
 ["ground-dining","Dining room · inside and out"],
 ["ground-kitchen","Kitchen · warm timber and stone"],
 ["ground-guest","Guest suite · a quieter retreat"],
 ["ground-bath","Guest bathroom · natural finishes"],
 ["upper-landing","Upper landing · the architectural stair"],
 ["upper-primary","Primary suite · a view of the terrace"],
 ["upper-lounge","Private lounge · evening light"],
 ["upper-terrace","Upper terrace · open-air living"],
 ["upper-bedroom","Bedroom · calm natural textures"],
 ["upper-en-suite","En suite · a sculptural bath"]
];
const lumaRooms:Media[]=roomViews.map(([id,caption])=>({src:"/journey-casa-luma/"+id+".webp",kind:"image",alt:caption+" in the original Casa Luma concept",caption,credit:conceptualCredit+" Perspective view derived directly from the existing 360° room panorama.",focus:"center"}));
type Mat={area:string;src:string;alt:string;credit:string;href:string;label:string};
const swatches=site.editorialPalettes!;
const cabinet=swatches.interiors.detail.media,stone=swatches.residences.detail.media,craft=swatches.furniture.detail.media,library=swatches.projects.detail.media;
const materials:Mat[]=[
 {area:"a",...cabinet,label:"Crafted timber joinery",href:"/interior-studies/nova-cabinet-detail"},
 {area:"c",...extra.marble,label:"Stone and textiles",href:"/visualisation"},
 {area:"d",...stone,label:"Natural stone detail",href:"/interior-studies/torres-stone-detail"},
 {area:"e",...craft,label:"Furniture craft study",href:"/studio"},
 {area:"f",...extra.wood,label:"Wood and fabrics",href:"/configurator"},
 {area:"h",...library,label:"A palette of materials",href:"/process"},
 {area:"i",src:"/studio/studio-materials.webp",alt:"Illustrative material study with hands arranging stone, timber and woven fabrics",credit:"Original fictional design-process imagery generated for YNOT Design Studio; not photographs of staff, clients or commissioned work.",label:"Building the material palette",href:"/process"},
 {area:"j",src:"/studio-workflow/plan-work.webp",alt:"Hands developing an architectural plan using drawings, materials and a tablet",credit:"Tima Miroshnichenko / Pexels — licensed illustrative workflow photograph; not YNOT staff, clients or commission. https://www.pexels.com/photo/an-architect-making-designs-and-layouts-6614757/",label:"From the drawing board",href:"/process"}
];
const plans=[
 {src:"/interactive-villas/cutaway/ground.webp",title:"Ground floor",detail:"Living, dining and kitchen"},
 {src:"/interactive-villas/cutaway/upper.webp",title:"Upper floor",detail:"Private suites and terrace"},
 {src:"/studio-workflow/casa-luma-plan.webp",title:"Architectural plan",detail:"Explore the indicative layout"}
];
const offers=[
 {name:"Architectural visualisation",desc:"Interiors, exteriors and photorealistic studies.",href:"/visualisation"},
 {name:"Cinematic films",desc:"Walkthroughs, atmospheric showreels and motion.",href:"/showreels"},
 {name:"Interactive property experiences",desc:"360° tours, floor plans and aerial masterplans.",href:"/immersive-services"},
 {name:"Furniture & material configurators",desc:"Real visual choices, directly in the room.",href:"/configurator"},
 {name:"Bespoke websites",desc:"Editorial web experiences and integration.",href:"/websites"},
 {name:"Digital production",desc:"A cohesive visual language for every project.",href:"/digital-design"}
];
export function CuratedStudioJourney(){
 const feature=showreels.find(x=>x.slug==="casa-luma");
 const contact=site.clientProjectStudio;
 return <div className="curated-studio-journey" data-home-journey="true">
  <section id="digital-capabilities" className="journey-intro journey-ivory" aria-labelledby="journey-intro-title" data-header-tone="light">
   <div><p className="journey-kicker">YNOT STUDIO / DIGITAL EXPERIENCES</p><h2 id="journey-intro-title" className="journey-title">Architecture,<br/>experienced.</h2></div>
   <div className="journey-intro-detail"><p>We create digital experiences for architecture, interiors and property. From your plans and imagery to cinematic visualisations, interactive spaces and bespoke websites that feel like your brand.</p><div className="journey-actions"><Link className="journey-link" href="/studio">Discover the studio</Link><Link className="journey-link" href="/process">Our process</Link></div></div>
  </section>
  <JourneyImmersive/>
  {site.configurator&&<section className="journey-config journey-split" aria-labelledby="journey-config-title">
   <div className="journey-panel journey-stone" data-header-tone="light"><p className="journey-kicker">THE INTERIOR CONFIGURATOR</p><h2 className="journey-title" id="journey-config-title">A room,<br/>in your hands.</h2><p>Change the furniture, lighting and finishes of a concept interior. Compare the design in context before making a decision.</p><div className="journey-actions"><Link className="journey-link" href="/configurator">Explore every option</Link><Link className="journey-link" href="/room-designer">Design your own room</Link></div><small>Interactive concept demonstration · illustrative catalogue references.</small></div>
   <div className="journey-config-view" data-header-tone="light"><HomeConfigurator data={site.configurator} editorial/></div>
  </section>}
  <section className="journey-materials journey-ivory" aria-labelledby="journey-materials-title" data-header-tone="light">
   <header className="journey-section-heading"><p className="journey-kicker">MATERIALS & CRAFTSMANSHIP</p><h2 className="journey-title" id="journey-materials-title">Material. Light. Detail.</h2></header>
   <div className="render-catalogue-grid journey-material-grid" aria-label="Curated material and craftsmanship studies">
    {materials.map(m=><Link className={"render-catalogue-card journey-material-photo journey-area-"+m.area} key={m.area} href={m.href} aria-label={m.label} data-header-tone="dark"><img src={m.src} alt={m.alt} title={m.credit} loading="lazy" decoding="async"/><span className="journey-material-caption">{m.label}</span></Link>)}
    <article className="journey-material-copy journey-area-b journey-ivory" data-header-tone="light"><p className="journey-kicker">TACTILITY</p><h3>Considered<br/>surfaces.</h3><p>Stone, timber and fabric shape the feeling of a space.</p></article>
    <article className="journey-material-copy journey-area-g journey-dark" data-header-tone="dark"><p className="journey-kicker">FROM THE DETAIL OUT</p><h3>Every finish tells a story.</h3><Link className="journey-link" href="/interior-studies">Explore material studies</Link></article>
   </div>
   <p className="journey-credit"><Link href="/process">Image and project credits</Link> · Independent photographic references and illustrative design studies.</p>
  </section>
  <section id="render-catalogue" className="journey-feature journey-dark" aria-labelledby="journey-feature-title" data-header-tone="dark">
   <header className="journey-feature-heading"><div><p className="journey-kicker">FEATURED CONCEPT / CASA LUMA</p><h2 className="journey-title" id="journey-feature-title">From the outside in.</h2></div><div><p>A Mediterranean residence, presented as a complete digital experience: cinematic movement, architectural levels and connected interior views.</p><a className="journey-link" href="/interactive-villas/cutaway.html">Explore the residence</a></div></header>
   {feature&&<div className="journey-feature-film" data-header-tone="dark"><FilmPlayer media={feature.media as Media} labels={site.filmLabels} automatic motionEnabled={site.motion.enabled} interactive={false}/><a href="/showreels#casa-luma" className="journey-film-label">Casa Luma · in motion</a></div>}
   <div className="render-catalogue-grid journey-plan-grid" aria-label="Casa Luma architectural levels and floor plan">
    {plans.map((p,i)=><a key={p.src} href="/interactive-villas/cutaway.html" className={"render-catalogue-card journey-plan-tile journey-plan-"+i} data-header-tone={i===2?"light":"dark"} aria-label={p.title+" – explore the interactive residence"}><img src={p.src} alt={p.title+" of the Casa Luma concept residence"} title={conceptualCredit} loading="lazy" decoding="async"/><div><strong>{p.title}</strong><span>{p.detail}</span></div></a>)}
   </div>
   <FeaturedRenderSlideshow media={lumaRooms} title="Inside Casa Luma" href="/interactive-villas/cutaway-tour.html?room=ground-living" motionEnabled={site.motion.enabled} intervalMs={6500} eyebrow="CONNECTED INTERIORS" credit="Original YNOT Studio concept · Views derived from the same 360° interiors" actionLabel="Enter the panoramic tour"/>
  </section>
  <section id="production-process" className="journey-services journey-dark" aria-labelledby="journey-services-title" data-header-tone="dark">
   <div className="journey-services-intro"><p className="journey-kicker">OUR SERVICES</p><h2 className="journey-title" id="journey-services-title">What we create.</h2><p>Digital production that complements the work of architects, interior designers and CGI teams.</p></div>
   <div className="journey-offers">{offers.map(o=><Link key={o.href} href={o.href} className="journey-offer"><span><strong>{o.name}</strong><small>{o.desc}</small></span></Link>)}</div>
  </section>
  <section id="home-contact" className="journey-contact journey-split journey-ivory" aria-labelledby="journey-contact-title">
   <div className="journey-panel journey-ivory" data-header-tone="light"><p className="journey-kicker">LET’S WORK TOGETHER</p><h2 id="journey-contact-title" className="journey-title">Your vision<br/>starts here.</h2><p>Share your plans, photography or ideas. We can develop a tailored, immersive digital presentation around your project's visual language.</p><div className="journey-actions"><Link className="journey-link" href="/contact">Start a conversation</Link><Link className="journey-link" href="/project-studio">Prepare a project brief</Link></div></div>
   {contact&&<figure data-header-tone="dark" className="journey-contact-picture"><img src="/studio/studio-welcome-portrait.webp" alt={contact.cover.alt} title={contact.cover.credit} loading="lazy" decoding="async"/></figure>}
  </section>
 </div>
}
