import Link from "next/link";
import {RenderImageRail} from "../../components/RenderImageRail";
import {portfolio} from "../../content/portfolio";
import {toneOrder} from "../../content/visual-tone";
import "./portfolio.css";
export const metadata={title:"Visual portfolio",description:"A curated collection of approved villa, interior and design visual references demonstrating the scope of YNOT Studio’s digital production services."};
export default function VisualPortfolio(){return <article className="visual-portfolio">
 <header className="vp-heading" data-header-tone="light"><p className="eyebrow">Visual production · Selected projects</p><h1>THE VISUAL PORTFOLIO.</h1><p>Interior and villa visual archives, from the whole space to the smallest detail.</p><p className="vp-disclosure">Project visuals supplied with permission. Original design and render credits remain with the respective creators.</p><div className="vp-links"><Link href="/websites">Explore website experiences</Link><Link href="/project-studio">Start a project</Link></div></header>
 <div className="vp-index-grid">{toneOrder(portfolio,p=>p.cover).map((p,i)=><Link className="vp-index-card scroll-caption-tile" href={"/portfolio/"+p.slug} key={p.slug} data-header-tone="dark"><img src={p.cover.src} alt={p.cover.alt} loading={i<2?"eager":"lazy"} decoding="async"/><span className="vp-card-copy scroll-caption-face"><small>{p.category}</small><h2>{p.title}</h2></span></Link>)}</div>
 <RenderImageRail exclude={portfolio.map(p=>p.cover.src)}/><section className="vp-end" data-header-tone="light"><p className="eyebrow">YOUR PROJECT, DIGITALLY EXPERIENCED</p><h2>One visual identity. Every digital touchpoint.</h2><p>Turn your visual archive into an interactive website.</p><Link href="/project-studio">Discuss a project</Link></section>
 </article>}
