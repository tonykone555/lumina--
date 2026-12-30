import type {Metadata} from "next";
import Link from "next/link";
import {site} from "../../../content/config";
import {portfolioProject} from "../../../content/portfolio";
import {PresentationExperience} from "./PresentationExperience";
import "./presentation.css";

export const metadata:Metadata={
 title:"Proposal for UDesign",
 description:"A prepared demonstration of interactive architecture, panoramic interiors, material choices and architectural films. Proposed digital collaboration only.",
 robots:{index:false,follow:false,noarchive:true,nosnippet:true,googleBot:{index:false,follow:false,noimageindex:true}}
};

export default function UDesignPresentation(){
 const amaya=portfolioProject("villa-amaya");
 return <article className="udesign-presentation">
  <header className="up-hero" data-header-tone="dark">
   <img className="up-hero-image" src="/interactive-villas/cutaway/roof.webp" alt="Casa Luma, a conceptual Mediterranean residence seen from above" fetchPriority="high"/>
   <div className="up-hero-shade" aria-hidden="true"/>
   <div className="up-top"><Link href="/" className="up-brand" aria-label="Return to YNOT Studio">YNOT STUDIO</Link><span>Presentation for UDesign</span></div>
   <div className="up-hero-copy">
    <p className="up-eyebrow">A proposed digital collaboration</p>
    <h1>YOUR DESIGNS.<br/>EXPERIENCED DIFFERENTLY.</h1>
    <p>Digital experiences that bring architectural vision to life, from the first aerial view to the smallest interior detail.</p>
    <a className="up-link" href="#udesign-live">Explore the live experience <span aria-hidden="true">↓</span></a>
    <p className="up-hero-note">Casa Luma · Original YNOT AI-enhanced architectural concept, not a completed property.</p>
   </div>
  </header>
  <section className="up-intro" data-header-tone="light">
   <p className="up-eyebrow">Beyond the still image</p>
   <h2>Complementing<br/>the architecture.</h2>
   <p>UDesign’s visual work could become an experience a client can explore. YNOT would develop the digital layer around approved plans, photography and renders, preserving the original architectural and visual authorship.</p>
  </section>
  <PresentationExperience configurator={site.configurator}/>
  {amaya&&<section className="up-reference" data-header-tone="light">
   <figure><img src={amaya.cover.src} alt={amaya.cover.alt} title={amaya.cover.credit} loading="lazy" decoding="async"/><figcaption>{amaya.title} · Supplied UDesign concept reference. Original design and visualisation authorship retained.</figcaption></figure>
   <div>
    <p className="up-eyebrow">Working with your visual language</p>
    <h2>Keep the design.<br/>Extend the experience.</h2>
    <p>Start from a selected project and its approved visual assets. Develop a photorealistic motion sequence, an interactive floor plan and room exploration, then integrate them into a project page under the agreed brand and creative direction.</p>
    <a className="up-link" href="/portfolio/villa-amaya" target="_blank" rel="noopener noreferrer">Explore the supplied Villa Amaya visual reference <span aria-hidden="true">↗</span></a>
   </div>
  </section>}
  <section className="up-approach" data-header-tone="dark">
   <div><p className="up-eyebrow">Suggested first project</p><h2>One residence.<br/>A complete experience.</h2></div>
   <ol>
    <li><span>01</span><div><h3>Align</h3><p>Agree the design language, approved project materials, and the intended client journey.</p></div></li>
    <li><span>02</span><div><h3>Produce</h3><p>Build a clickable floor plan, one panoramic room and a cinematic property presentation. Add finish or furniture choices where the source material supports them.</p></div></li>
    <li><span>03</span><div><h3>Integrate</h3><p>Test the experience on desktop and phone, then establish the hosting and embedding approach for the existing website.</p></div></li>
   </ol>
   <div className="up-closing"><Link className="up-link" href="/project-studio">Start a project discussion <span aria-hidden="true">↗</span></Link><Link href="/">Return to YNOT Studio</Link></div>
   <p className="up-disclaimer">Prepared for presentation to UDesign. This is a proposed collaboration, not an official partnership, commission or integration with UDesign’s website. The demonstration contains original conceptual work and authorised reference imagery. This page is unlisted and not password-protected: anyone with its link can view it.</p>
  </section>
 </article>
}
