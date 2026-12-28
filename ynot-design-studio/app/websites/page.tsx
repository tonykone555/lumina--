import Link from "next/link";
import {examples as x} from "../../content/service-examples";
import "../portfolio/portfolio.css";
export const metadata={title:"Website design & immersive experiences",description:"Premium websites for real estate, interior design and furniture brands, with visual portfolios, property tours, configurators and client project workspaces."};
const demonstrations=[
 {title:"Editorial property websites",description:"Premium, full-bleed portfolios and cinematic project pages that work beautifully on mobile and desktop.",image:x.site.src,href:"/",label:"Explore our live website"},
 {title:"Product & material configurators",description:"Let visitors choose furniture, lighting and finishes and see a visual change directly in the room.",image:x.configurator.src,href:"/configurator",label:"Try the configurator"},
 {title:"Interactive 360° room tours",description:"Explore rooms intuitively with drag-to-look panoramic presentations, directly embedded into a website.",image:x.tour.src,href:"/interactive-villas/panorama.html",label:"Enter the virtual tour"},
 {title:"Client design workspaces",description:"Upload room imagery and explore replacement furniture or prepare a project brief, with your own references and catalogue.",image:x.room.src,href:"/room-designer",label:"Explore the room designer"}
];
export default function Websites(){return <article className="visual-portfolio">
 <header className="vp-heading" data-header-tone="light"><p className="eyebrow">DIGITAL EXPERIENCES BUILT FOR YOUR BRAND</p><h1>WEBSITES THAT PEOPLE CAN EXPLORE.</h1><p>We design and build websites for real estate, interior designers, hospitality and furniture brands. From custom visuals to interactive product experiences, one coherent visual identity across every screen.</p><div className="vp-links"><Link href="/project-studio">Start a project</Link><Link href="/portfolio">View the visual portfolio</Link></div></header>
 {demonstrations.map(item=><section key={item.title} className="vp-website-example"><Link className="vp-website-visual" href={item.href}><img src={item.image} alt={item.title+" — editorial visual preview; open the live demonstration"} loading="lazy" decoding="async"/></Link><div data-header-tone="light"><p className="eyebrow">EXPLORE THE LIVE DEMONSTRATION</p><h2>{item.title}</h2><p>{item.description}</p><Link href={item.href}>{item.label}</Link></div></section>)}
 <section className="vp-end"><p className="eyebrow">For your own website</p><h2>Keep your brand. Add the experience.</h2><p>We can build a new site or add custom digital experiences to your existing website. Share your plans, photography, renders or product catalogue and we can define a focused pilot.</p><Link href="/project-studio">Prepare your brief</Link></section>
 </article>}
