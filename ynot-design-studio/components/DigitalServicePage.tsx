import Link from "./StudioLink";
import type {ReactNode} from "react";
import type {Media} from "../content/config";
import {StudioFilm,AgencyCollaboration} from "./AgencyStudio";
import "./AgencyStudio.css";
type Block={eyebrow:string;title:string;description:string;media:Media;href:string;action:string;note?:string};
export function DigitalServicePage({eyebrow,title,description,blocks,children,introContent}:{eyebrow:string;title:string;description:string;blocks:Block[];children?:ReactNode;introContent?:ReactNode}){
 const immersive=eyebrow.includes("IMMERSIVE");
 return <article className="agency-page">
  <header className="agency-editorial agency-page-heading" data-header-tone="light"><p className="agency-kicker">{eyebrow}</p><div><h1>{title}</h1><p>{description}</p><div className="agency-actions"><Link className="agency-primary" href={"/work-with-us?service="+(immersive?"immersive":"visualisation")}>Work with us</Link><Link className="agency-link" href="/portfolio">Visual references</Link></div></div></header>
  <StudioFilm slug={immersive?"casa-luma":"interior-visions"} label={immersive?"Interactive property concept":"Visual representation"} title={immersive?"A property worth exploring.":"Architecture in motion."} description={immersive?"Explore levels, interiors and architectural plans from your website.":"Photorealistic imagery, cinematic presentations and a consistent visual direction."} href={immersive?"/interactive-villas/cutaway.html":"/showreels"} action={immersive?"Try the live residence":"Explore architectural films"}/>
  <div className="agency-service-visuals" data-header-tone="light">
   {blocks.map(block=><article key={block.title}><Link href={block.href}><img src={block.media.kind==="video"?block.media.poster:block.media.src} alt={block.media.alt} loading="lazy" decoding="async" title={block.note??block.media.credit}/></Link><p className="agency-kicker">{block.eyebrow}</p><h2>{block.title}</h2><p>{block.description}</p><Link className="agency-link" href={block.href}>{block.action}</Link></article>)}
  </div>
  {blocks.some(b=>b.note)&&<details className="agency-service-credits"><summary>Image and project credits</summary>{blocks.filter(b=>b.note).map(b=><p key={b.title}>{b.note}</p>)}</details>}
  {introContent}{children}<AgencyCollaboration/>
 </article>
}
