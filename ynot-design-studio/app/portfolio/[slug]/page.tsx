import Link from "next/link";
import {notFound} from "next/navigation";
import {portfolio,portfolioProject} from "../../../content/portfolio";
import {toneOrder} from "../../../content/visual-tone";
import {editorialTitle} from "../../../content/render-copy";
import {site} from "../../../content/config";
import {Gallery} from "../../../components/Gallery";
import "../portfolio.css";
import "../../../components/VisualBalance.css";
export function generateStaticParams(){return portfolio.map(p=>({slug:p.slug}))}
export async function generateMetadata({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const p=portfolioProject(slug);return p?{title:p.title+" · Visual portfolio",description:p.description}:{}}
export default async function PortfolioProjectPage({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const p=portfolioProject(slug);if(!p)notFound();const ordered=toneOrder(portfolio,p=>p.cover);const next=ordered[(ordered.indexOf(p)+1)%ordered.length];return <article className="visual-portfolio">
 <section className="vp-hero" data-header-tone="dark"><img src={p.cover.src} alt={p.cover.alt} fetchPriority="high"/><div><p className="eyebrow">{p.category}</p><h1>{p.title}</h1><p>Selected visual archive</p></div></section>
 <header className="vp-heading vp-project-heading" data-header-tone="light"><Link href="/portfolio">Visual portfolio</Link><p className="eyebrow">PROJECT VISUALS</p><h2>{p.title}</h2><p>{p.description}</p><p className="vp-disclosure">{p.credit} · Supplied for portfolio display. YNOT Studio showcases digital presentation capabilities, not architectural authorship of this project.</p></header>
 {p.groups.map((g,index)=><section className="vp-gallery-group" id={g.title.toLowerCase().replace(/&/g,"and").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")} aria-label={g.title} key={g.title}><div className="vp-group-heading" data-header-tone="light"><h2>{g.title}</h2></div><div className={index%2===1&&g.media.length>2?"quiet-render-rail project-image-rail":"project-render-mosaic"}><Gallery media={g.media.map((m,i)=>({...m,caption:editorialTitle(g.title,i)}))} layout={index%2===1&&g.media.length>2?"slide":"mosaic"} labels={site.labels} motion={site.motion}/></div></section>)}
 <section className="vp-end" data-header-tone="light"><p className="eyebrow">FROM VISUALS TO EXPERIENCES</p><h2>Bring your project online.</h2><p>Renders, films and interactive tours from your approved visuals.</p><div className="vp-links"><Link href="/websites">Explore websites</Link><Link href="/project-studio">Start your project</Link></div></section>
 {next&&next.slug!==p.slug?<Link className="vp-next vp-index-card scroll-caption-tile" href={"/portfolio/"+next.slug} data-header-tone="dark"><img src={next.cover.src} alt={next.cover.alt} loading="lazy"/><span className="vp-card-copy scroll-caption-face"><small>NEXT PROJECT</small><h2>{next.title}</h2></span></Link>:null}
 </article>}
