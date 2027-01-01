import Link from "./StudioLink";
import {site} from "../content/config";
import {StorefrontFeature} from "./StorefrontFeature";
import {HomeConfigurator} from "./HomeConfigurator";
import {JourneyImmersive} from "./JourneyImmersive";
import {SelectedProjectGrid} from "./SelectedProjectGrid";
import {WebsiteShowcase,StudioFilm,AgencyCollaboration} from "./AgencyStudio";
import "./HomeRenderCatalogue.css";
import "./CuratedStudioJourney.css";
import "./EditorialStudio.css";
export function CuratedStudioJourney(){
 return <div className="curated-studio-journey studio-editorial-arrangement agency-home" data-home-journey="true">
  <section id="digital-capabilities" className="agency-editorial agency-intro" data-header-tone="light"><p className="agency-kicker">YNOT Studio</p><div><h2>We create digital experiences for places worth discovering.</h2><p>Websites, architectural visualisation and immersive property experiences for real estate agencies, architects and interior designers.</p><div className="agency-actions"><a className="agency-link" href="#website-showcase">See what we build</a><Link className="agency-primary" href="/work-with-us">Work with us</Link></div></div></section>
  <WebsiteShowcase/>
  <StorefrontFeature/>
  <StudioFilm slug="interior-visions" label="02 / Visualisation & film" title="See the possibilities." description="Architectural renders, interiors and cinematic presentations. From your plans or existing imagery to a visual story ready to share." href="/visualisation" action="Explore visualisation"/>
  <JourneyImmersive/>
  {site.configurator&&<section className="journey-config journey-split" aria-labelledby="journey-config-title">
   <div className="journey-panel journey-stone" data-header-tone="light"><p className="journey-kicker">Furniture & materials</p><h2 className="journey-title" id="journey-config-title">Make the space your own.</h2><p>Give clients the freedom to compare furniture, lighting and finishes directly on your website.</p><div className="journey-actions"><Link className="journey-link" href="/configurator">Full configurator</Link><Link className="journey-link" href="/room-designer">Design your own room</Link></div><small>Interactive concept demonstration.</small></div>
   <div className="journey-config-view" data-header-tone="light"><HomeConfigurator data={site.configurator} editorial/></div>
  </section>}
  <section id="render-catalogue" className="agency-concept" aria-label="Featured concept residence"><div id="featured-render-slideshow"><StudioFilm slug="casa-luma" label="03 / Immersive property experiences" title="From the outside in." description="Casa Luma, an original concept: architectural levels, connected rooms and cinematic movement in one digital experience." href="/interactive-villas/cutaway.html" action="Explore Casa Luma"/></div></section>
  <section id="selected-work" className="studio-selected-work agency-selected" data-header-tone="light" aria-labelledby="selected-work-title"><header className="studio-index-heading"><h2 id="selected-work-title">Selected visual references</h2><Link href="/portfolio">View all projects</Link></header><SelectedProjectGrid featured limit={3}/><p className="studio-index-credit">Casa Luma is a YNOT concept. Other project imagery is supplied for portfolio display; original design and visualisation credits remain with their creators.</p></section>
  <section id="production-process" className="agency-services" data-header-tone="light"><div className="agency-editorial"><p className="agency-kicker">What we create</p><div><h2>Everything your project needs to be seen.</h2><p>We complement your existing design and CGI team, from early visual development to launch.</p></div></div><div className="agency-service-list">
   <Link href="/websites"><h3>Websites & digital integration</h3><p>Bespoke sites, property pages and interactive features for your own website.</p><span>Explore</span></Link>
   <Link href="/visualisation"><h3>Visual representation</h3><p>Interior and exterior renders, architectural plans, material detail, brochures and presentation assets.</p><span>Explore</span></Link>
   <Link href="/immersive-services"><h3>Immersive experiences</h3><p>360° tours, floor plans, masterplans and furniture configurators.</p><span>Explore</span></Link>
   <Link href="/showreels"><h3>Media & film</h3><p>Architectural films, motion studies and marketing visuals using approved photography and renders.</p><span>Explore</span></Link>
  </div><div className="agency-service-more"><Link className="agency-link" href="/process">Our production process</Link><Link className="agency-link" href="/interior-studies">Materials & craftsmanship</Link></div></section>
  <StudioFilm slug="people-in-motion" label="From concept to delivery" title="A collaboration, not just a deliverable." description="Bring us your existing material or a new idea. We turn it into a coordinated digital presentation." href="/work-with-us" action="Start a collaboration"/>
  <AgencyCollaboration/>
 </div>
}
