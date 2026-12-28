import Link from "next/link";
import type {ReactNode} from "react";
import type {Media} from "../content/config";
import "../app/portfolio/portfolio.css";

type Block={eyebrow:string;title:string;description:string;media:Media;href:string;action:string;note?:string};
export function DigitalServicePage({eyebrow,title,description,blocks,children,introContent}:{eyebrow:string;title:string;description:string;blocks:Block[];children?:ReactNode;introContent?:ReactNode}){
 return <article className="visual-portfolio digital-service-page">
  <header className="vp-heading" data-header-tone="light">
   <p className="eyebrow">{eyebrow}</p><h1>{title}</h1><p>{description}</p>
   <div className="vp-links"><Link href="/project-studio">Start a project</Link><Link href="/portfolio">Explore the visual portfolio</Link></div>
  </header>
  {introContent}
  {blocks.map((block,i)=><section className="vp-website-example vp-service-example" key={block.title}>
   <Link href={block.href} className="vp-website-visual" aria-label={block.action}><img src={block.media.kind==="video"?block.media.poster:block.media.src} alt={block.media.alt} loading={i===0?"eager":"lazy"} decoding="async"/></Link>
   <div data-header-tone="light"><p className="eyebrow">{block.eyebrow}</p><h2>{block.title}</h2><p>{block.description}</p>{block.note&&<small className="vp-disclosure">{block.note}</small>}<Link href={block.href}>{block.action}</Link></div>
  </section>)}
  {children}
  <section className="vp-end" data-header-tone="light"><p className="eyebrow">YOUR BRAND · YOUR PROJECT</p><h2>Let's create your digital experience.</h2><p>Send us your existing visuals, plans, photography, product catalogue or brand references. We'll agree the scope, accuracy requirements and deliverables before production.</p><div className="vp-links"><Link href="/project-studio">Prepare your brief</Link><Link href="/#project-inquiry">Contact YNOT Studio</Link></div></section>
 </article>
}
