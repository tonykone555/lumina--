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
import {SelectedProjectGrid} from "./SelectedProjectGrid";
import "./EditorialStudio.css";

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
const cabinet=swatches.interiors.detail.media,stone=swatches.residences.detail.media,craft=swatches.furniture.detail.media;
const materials:Mat[]=[
 {area:"a",...cabinet,label:"Crafted timber joinery",href:"/interior-studies/nova-cabinet-detail"},
 {area:"c",...extra.marble,label:"Stone and textiles",href:"/visualisation"},
 {area:"d",...stone,label:"Natural stone detail",href:"/interior-studies/torres-stone-detail"},
 {area:"e",...craft,label:"Furniture craft study",href:"/studio"},
];
const plans=[
 {src:"/interactive-villas/cutaway/ground.webp",title:"Ground floor",detail:"Living, dining and kitchen"},
 {src:"/interactive-villas/cutaway/upper.webp",title:"Upper floor",detail:"Private suites and terrace"},
 {src:"/studio-workflow/casa-luma-plan.webp",title:"Architectural plan",detail:"Explore the indicative layout"}
];
export function CuratedStudioJourney(){
 const feature=showreels.find(x=>x.slug==="casa-luma");
 const contact=site.clientProjectStudio;
 return <div className="curated-studio-journey studio-editorial-arrangement" data-home-journey="true">
  <section id="digital-capabilities" className="journey-intro journey-ivory" aria-labelledby="journey-intro-title" data-header-tone="light">
   <div><p className="journey-kicker">Who we are</p></div>
   <div className="journey-intro-detail"><h2 id="journey-intro-title" className="journey-title">We bring architecture and interiors to life through visual storytelling and digital experiences.</h2><p>From your drawings, existing CGI or photography, we create a coordinated visual representation of your project for clients, presentations and the web.</p><div className="journey-actions"><Link className="journey-link" href="/studio">About the studio</Link><Link className="journey-link" href="/process">Our process</Link><a className="journey-link" href="#live-experiences">Try the experiences</a></div></div>
  </section>
  <section className="studio-selected-work" id="selected-work" aria-labelledby="selected-work-title" data-header-tone="light">
   <header className="studio-index-heading"><h2 id="selected-work-title">Selected projects</h2><Link href="/portfolio">View all projects <span aria-hidden="true">↗</span></Link></header>
   <SelectedProjectGrid featured/>
   <p className="studio-index-credit">Casa Luma is a YNOT concept. Other project imagery is supplied with permission; original design and visualisation credits remain with their creators.</p>
  </section>
  <JourneyImmersive/>
  {site.configurator&&<section className="journey-config journey-split" aria-labelledby="journey-config-title">
   <div className="journey-panel journey-stone" data-header-tone="light"><p className="journey-kicker">THE INTERIOR CONFIGURATOR</p><h2 className="journey-title" id="journey-config-title">A room,<br/>in your hands.</h2><p>Change the furniture, lighting and finishes of a concept interior. Compare the design in context before making a decision.</p><div className="journey-actions"><Link className="journey-link" href="/configurator">Explore every option</Link><Link className="journey-link" href="/room-designer">Design your own room</Link></div><small>Interactive concept demonstration · illustrative catalogue references.</small></div>
   <div className="journey-config-view" data-header-tone="light"><HomeConfigurator data={site.configurator} editorial/></div>
  </section>}
  <section id="production-process" className="studio-service-editorial" aria-labelledby="journey-services-title" data-header-tone="light">
   <header className="studio-service-intro"><p className="journey-kicker">Our services</p><div><h2 id="journey-services-title">Visual representation, made to communicate your design.</h2><p>We work alongside architects, interior designers and CGI teams at every stage, from developing early concepts and refining materials to preparing the final visual presentation. The result is a consistent picture of the design, ready for client reviews, launches and market presentation.</p></div></header>
   <div className="studio-service-grid">
    <article><Link href="/visualisation" className="studio-service-image"><img src="/portfolio/villa-amaya/arrival-and-living-spaces-8cebd1410a67.webp" alt="Approved Villa Amaya visual reference" title="UDesign · Concept Villa Amaya; original project imagery supplied for portfolio display." loading="lazy" decoding="async"/></Link><h3>Architectural visualisation</h3><p>Communicate the atmosphere, scale, light and materials of your design with photorealistic imagery, plan visualisations, interior detail studies and cinematic presentations.</p><Link className="studio-text-link" href="/visualisation">Explore visualisations ↗</Link><Link className="studio-text-link" href="/showreels">Explore architectural films ↗</Link></article>
    <article><Link href="/immersive-services" className="studio-service-image"><img src="/experience-previews/plans.webp" alt="Interactive building levels and architectural plan concept" loading="lazy" decoding="async"/></Link><h3>Interactive experiences</h3><p>Let clients explore rooms, select villas, understand layouts and compare furniture and finishes. Add panoramic tours and configurators to an existing website.</p><a className="studio-text-link" href="#live-experiences">Try the live demos ↗</a><Link className="studio-text-link" href="/configurator">Furniture and materials ↗</Link></article>
    <article><Link href="/websites" className="studio-service-image"><img src="/experience-previews/websites.webp" alt="Illustrative bespoke property website design" loading="lazy" decoding="async"/></Link><h3>Digital presentations & websites</h3><p>Bring your portfolio, project narrative and sales presentation together in an editorial website or an interactive presentation designed around your existing brand.</p><Link className="studio-text-link" href="/websites">Explore website experiences ↗</Link><Link className="studio-text-link" href="/digital-design">Digital production ↗</Link></article>
   </div>
   <div className="studio-secondary-services" aria-label="Additional production services">
    <article><h3>Design development</h3><p>We can support concept studies, visual direction, spatial narratives, interior schemes and material decisions, or develop the missing visual assets for an existing scheme. Integrating visualization into the design process helps teams communicate and review choices earlier.</p><Link className="studio-text-link" href="/process">How we work ↗</Link></article>
    <article><h3>Media & property marketing</h3><p>Give every touchpoint a consistent identity: digital brochures, editorial books, signage concepts, presentation decks, advertising artwork, website assets and social content. We develop the visual material you need to present a property clearly and compellingly.</p><Link className="studio-text-link" href="/project-studio">Discuss your media needs ↗</Link></article>
    <article><h3>Photography & film</h3><p>Using approved site photography, aerial footage and design references, we can build a cinematic narrative around light, landscape and atmosphere. We create films, motion studies and walkthroughs, and can plan new site photography or drone coverage with suitable local production partners where required.</p><Link className="studio-text-link" href="/showreels">Explore architectural films ↗</Link></article>
   </div>
   <div className="studio-context-strip">
    <figure><img src="/editorial-references/stone-garden.webp" alt="Stone villa surrounded by a landscaped garden" loading="lazy" decoding="async" title="Jonathan Borba / Pexels · independent reference photograph"/><figcaption>Architecture and landscape · <a href="https://www.pexels.com/photo/modern-stone-villa-with-lush-tropical-garden-28586235/" target="_blank" rel="noreferrer">Jonathan Borba / Pexels</a></figcaption></figure>
    <figure><img src="/editorial-references/olive-courtyard.webp" alt="Modern villa with an olive tree courtyard" loading="lazy" decoding="async" title="alleksana / Pexels · independent reference photograph"/><figcaption>Light and material · <a href="https://www.pexels.com/photo/photo-of-a-home-exterior-10610733/" target="_blank" rel="noreferrer">alleksana / Pexels</a></figcaption></figure>
   </div>
  </section>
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
   <FeaturedRenderSlideshow media={lumaRooms.filter((_,i)=>[0,1,3,7,9,11].includes(i))} title="Inside Casa Luma" href="/interactive-villas/cutaway-tour.html?room=ground-living" motionEnabled={site.motion.enabled} intervalMs={6500} eyebrow="CONNECTED INTERIORS" credit="Original YNOT Studio concept · Views derived from the same 360° interiors" actionLabel="Enter the panoramic tour"/>
  </section>
  <section id="home-contact" className="journey-contact journey-split journey-ivory" aria-labelledby="journey-contact-title">
   <div className="journey-panel journey-ivory" data-header-tone="light"><p className="journey-kicker">LET’S WORK TOGETHER</p><h2 id="journey-contact-title" className="journey-title">Your vision<br/>starts here.</h2><p>Share your plans, photography or ideas. We can develop a tailored, immersive digital presentation around your project's visual language.</p><div className="journey-actions"><Link className="journey-link" href="/contact">Start a conversation</Link><Link className="journey-link" href="/project-studio">Prepare a project brief</Link></div></div>
   {contact&&<figure data-header-tone="dark" className="journey-contact-picture"><img src="/studio/studio-welcome-portrait.webp" alt={contact.cover.alt} title={contact.cover.credit} loading="lazy" decoding="async"/></figure>}
  </section>
 </div>
}
