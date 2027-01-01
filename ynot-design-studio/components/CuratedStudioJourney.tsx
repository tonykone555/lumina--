import Link from "./StudioLink";
import {site} from "../content/config";
import {StorefrontFeature} from "./StorefrontFeature";
import {HomeConfigurator} from "./HomeConfigurator";
import {JourneyImmersive} from "./JourneyImmersive";
import {SelectedProjectGrid} from "./SelectedProjectGrid";
import {WebsiteShowcase,StudioFilm,AgencyCollaboration} from "./AgencyStudio";
import {RoomIntegrationShowcase} from "./RoomIntegrationShowcase";
import "./HomeRenderCatalogue.css";
import "./CuratedStudioJourney.css";
import "./EditorialStudio.css";
export function CuratedStudioJourney(){
 return <div className="curated-studio-journey studio-editorial-arrangement agency-home" data-home-journey="true">
  <section id="digital-capabilities" className="agency-editorial agency-intro" data-header-tone="light"><div><h2>Spaces. Stories. Digital experiences.</h2><p>Websites, visualisations and immersive experiences for architecture, interiors and retail.</p></div></section>
  <div className="home-visual-chapter" aria-label="Digital design and commerce"><WebsiteShowcase compact heading="Websites, made immersive."/><StorefrontFeature compact/></div>
  <div className="home-visual-chapter" aria-label="Immersive property experiences"><JourneyImmersive compact/>
  {site.configurator&&<section className="journey-config journey-split" aria-labelledby="journey-config-title">
   <div className="journey-panel journey-stone" data-header-tone="light"><p className="journey-kicker">Furniture & materials</p><h2 className="journey-title" id="journey-config-title">Make the space your own.</h2><p>Change furniture, lighting and finishes.</p><div className="journey-actions"><Link className="journey-link" href="/configurator">Full configurator</Link><Link className="journey-link" href="/room-designer">Design your own room</Link></div><small>Interactive concept demonstration.</small></div>
   <div className="journey-config-view" data-header-tone="light"><HomeConfigurator data={site.configurator} editorial/></div>
  </section>}
  <RoomIntegrationShowcase/>
  <section id="render-catalogue" className="agency-concept" aria-label="Featured concept residence"><div id="featured-render-slideshow"><StudioFilm slug="casa-luma" label="Casa Luma · Concept residence" title="From the outside in." description="Explore every level and room." href="/interactive-villas/cutaway.html" action="Explore Casa Luma"/></div></section></div>
  <div className="home-visual-chapter" aria-label="Visualisations and projects">
  <section id="selected-work" className="studio-selected-work agency-selected" data-header-tone="light" aria-labelledby="selected-work-title"><header className="studio-index-heading"><h2 id="selected-work-title">Selected visual references</h2><Link href="/portfolio">View all projects</Link></header><SelectedProjectGrid featured limit={3}/><p className="studio-index-credit">Casa Luma is a YNOT concept. Other project imagery is supplied for portfolio display; original design and visualisation credits remain with their creators.</p></section><StudioFilm slug="interior-visions" label="Visualisation & film" title="Architecture in motion." description="From plans to cinematic visuals." href="/visualisation" action="Explore visualisation"/></div>
  <section id="production-process" className="agency-services" data-header-tone="light"><div className="agency-editorial"><div><h2>What we create.</h2></div></div><div className="agency-service-list">
   <Link href="/websites"><h3>Websites & digital integration</h3><p>Property sites & storefronts</p></Link>
   <Link href="/visualisation"><h3>Visual representation</h3><p>Renders, plans & presentations</p></Link>
   <Link href="/immersive-services"><h3>Immersive experiences</h3><p>360° tours, plans & configurators</p></Link>
   <Link href="/showreels"><h3>Media & film</h3><p>Films & marketing content</p></Link>
  </div><div className="agency-service-more"><Link className="agency-link" href="/process">Our production process</Link><Link className="agency-link" href="/interior-studies">Materials & craftsmanship</Link></div></section>
  <StudioFilm slug="people-in-motion" label="From concept to delivery" title="Made together." description="From your brief to launch." href="/work-with-us" action="Start a collaboration"/>
  <AgencyCollaboration compact/>
 </div>
}
