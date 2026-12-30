import Link from "./StudioLink";
import type {ReactNode} from "react";
import type {Media} from "../content/config";
import {RenderImageRail} from "./RenderImageRail";
import {toneOrder} from "../content/visual-tone";
import "../app/portfolio/portfolio.css";
import "./HomeRenderCatalogue.css";
import "./VisualBalance.css";

type Block={eyebrow:string;title:string;description:string;media:Media;href:string;action:string;note?:string};
export function DigitalServicePage({eyebrow,title,description,blocks,children,introContent}:{eyebrow:string;title:string;description:string;blocks:Block[];children?:ReactNode;introContent?:ReactNode}){
 return <article className="visual-portfolio digital-service-page image-first-service">
  <header className="vp-heading" data-header-tone="light">
   <p className="eyebrow">{eyebrow}</p><h1>{title}</h1><p>{description}</p>
   <div className="vp-links"><Link href="/project-studio">Start a project</Link><Link href="/portfolio">Visual portfolio</Link></div>
  </header>
  <div className="service-visual-grid" data-count={blocks.length}>
   {(blocks.length?[blocks[0],...toneOrder(blocks.slice(1),b=>b.media)]:blocks).map((block,i)=><Link className="render-catalogue-card service-visual-card scroll-caption-tile" href={block.href} key={block.title} aria-label={block.action} data-header-tone="dark">
    <img src={block.media.kind==="video"?block.media.poster:block.media.src} alt={block.media.alt} loading={i===0?"eager":"lazy"} decoding="async" title={block.note??block.media.credit}/>
    <div className="render-catalogue-caption scroll-caption-face"><h3>{block.title}</h3><span>{block.eyebrow.toLocaleLowerCase()}</span><p>{block.description}</p></div>
   </Link>)}
  </div>
  {blocks.some(b=>b.note)&&<details className="service-visual-credits"><summary>Image and project credits</summary>{blocks.filter(b=>b.note).map(b=><p key={b.title}>{b.note}</p>)}</details>}
  <RenderImageRail title="Visual references" exclude={blocks.map(b=>b.media.kind==="video"?(b.media.poster??b.media.src):b.media.src)}/>
  {introContent}{children}
  <section className="vp-end" data-header-tone="light"><p className="eyebrow">YOUR BRAND · YOUR PROJECT</p><h2>Let's create your digital experience.</h2><p>Share your visuals and we’ll define the right experience.</p><div className="vp-links"><Link href="/project-studio">Prepare your brief</Link><Link href="/#project-inquiry">Contact</Link></div></section>
 </article>
}
