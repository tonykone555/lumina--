import Link from "next/link";
import {site} from "../content/config";
import {examples,workflow} from "../content/service-examples";
import {Reveal} from "./Motion";
import "./HomeRenderCatalogue.css";
import "./HomeDigitalCapabilities.css";

const photos = {
 villa: {src:"/studio-aerials/marbella-villa.webp",alt:"Real aerial photograph of a contemporary white Marbella villa and pool",credit:"David Pickup / Pexels — licensed stock photograph, Marbella, Spain; not a YNOT project. https://www.pexels.com/photo/modern-luxury-villa-aerial-view-with-pool-28449020/"},
 context:{src:"/studio-aerials/marbella-neighbourhood.webp",alt:"Real aerial photograph of Marbella's hillside white residences and mountain landscape",credit:"Mike Art / Pexels — licensed stock photograph, Marbella, Spain; not a YNOT project. https://www.pexels.com/photo/aerial-view-of-marbella-s-picturesque-architecture-36288575/"},
 render:{src:"/portfolio/selected-visuals/arrival-and-living-spaces-a866e793778d.webp",alt:"Approved photorealistic interior render",credit:"Supplied portfolio reference; original design and visualisation authorship retained."},
 tour:{src:"/architecture/pine-interior-01.webp",alt:"Original concept interior with a woodland perspective",credit:"Original YNOT / FORMA concept visualisation."}
};
const services=[
 {title:"Photorealistic renders",detail:"Interiors, exteriors and virtual staging",href:"/visualisation",media:photos.render},
 {title:"Interactive masterplans",detail:"Explore a development digitally",href:"/interactive-villas/index.html",media:photos.context,source:"Marbella · stock photography"},
 {title:"360° room tours",detail:"Explore rooms from every angle",href:"/interactive-villas/panorama.html",media:photos.tour},
 {title:"Digital websites",detail:"New websites or integration into yours",href:"/websites",media:workflow.ui,source:"Illustrative stock photography"},
 {title:"Product configurators",detail:"Furniture, lighting and material options",href:"/configurator",media:examples.configurator},
 {title:"Clickable floor plans",detail:"Explore each level and room",href:"/interactive-villas/cutaway.html",media:workflow.plan},
 {title:"Cinematic content",detail:"Property films, walkthroughs and social content",href:"/showreels",media:examples.film}
];
function ServiceTile({entry}:{entry:typeof services[number]}){
 return <Link className="render-catalogue-card scroll-caption-tile digital-capability-tile" href={entry.href} aria-label={entry.title+" — "+entry.detail} data-header-tone="dark">
  <img src={entry.media.src} alt={entry.media.alt} title={entry.media.credit} loading="lazy" decoding="async"/>
  <div className="render-catalogue-caption scroll-caption-face"><h3>{entry.title}</h3><span>{entry.detail}</span>{entry.source&&<small>{entry.source}</small>}</div>
 </Link>;
}
export function HomeDigitalCapabilities(){
 return <section id="digital-capabilities" className="home-render-catalogue home-digital-capabilities" aria-labelledby="digital-capabilities-title">
  <h2 id="digital-capabilities-title" className="full-tile-visually-hidden">What we create for you</h2>
  <div className="render-catalogue-grid digital-capability-grid" data-count="6">
   <article className="render-catalogue-card catalogue-full-glass digital-capability-intro" data-header-tone="dark">
    <img src={photos.villa.src} alt={photos.villa.alt} title={photos.villa.credit} loading="lazy" decoding="async"/>
    <Reveal kind="media" enabled={site.motion.enabled} className="full-glass-tile">
     <div className="full-glass-copy"><p className="eyebrow">WHAT WE CREATE FOR YOU</p><h3>Digital design for your brand.</h3><p>From plans and photographs to renders, films and interactive experiences.</p><nav aria-label="Studio services"><Link href="/digital-design">Explore services</Link><Link href="/project-studio">Start a project</Link></nav><span className="digital-stock-credit">Marbella · stock photography</span></div>
    </Reveal>
   </article>
   {services.slice(0,5).map(entry=><ServiceTile key={entry.href} entry={entry}/>)}
  </div>
  <div className="render-catalogue-grid digital-capability-pair" data-count="2">
   {services.slice(5).map(entry=><ServiceTile key={entry.href} entry={entry}/>)}
  </div>
 </section>
}
