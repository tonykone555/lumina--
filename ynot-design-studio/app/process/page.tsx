import Link from "next/link";
import {ProductionProcess} from "../../components/ProductionProcess";
import "../portfolio/portfolio.css";

export const metadata={title:"Our digital production process",description:"Discover how YNOT Studio turns your plans and visual references into renders, films, interactive experiences and brand-led websites."};
export default function ProcessPage(){
 return <article className="visual-portfolio production-page">
  <header className="vp-heading" data-header-tone="light">
   <p className="eyebrow">YNOT STUDIO · OUR PROCESS</p><h1>THE MAKING OF A DIGITAL EXPERIENCE.</h1>
   <p>One creative workflow, from your first reference to the final online presentation. We define what you need, develop the assets and bring each part together around your brand.</p>
   <div className="vp-links"><Link href="/project-studio">Start a project</Link><Link href="/digital-design">Digital design services</Link></div>
  </header>
  <ProductionProcess/>
 </article>
}
