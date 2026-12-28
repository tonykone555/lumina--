import Link from "next/link";
import {site,type Site} from "../content/config";
import {Reveal} from "./Motion";
import {ScrollStatement} from "./ScrollStatement";
import {ServiceHighlightList} from "./ServiceHighlightList";

export function HomeServices({content}:{content:NonNullable<Site["homeServices"]>}){
 return <section id="what-we-do" className={"home-services-offer"+(content.statement?" home-services-statement":"")} aria-labelledby="home-services-title" data-header-tone="dark">
  {content.statement?<ScrollStatement eyebrow={content.title} text={content.statement} detail={content.description} headingId="home-services-title" tone="dark" motionEnabled={site.motion.enabled}/>:<Reveal kind="text" enabled={site.motion.enabled} className="home-services-heading">
   <p className="eyebrow">{content.eyebrow}</p>
   <h2 id="home-services-title">{content.title}</h2><p>{content.description}</p>
  </Reveal>}
  {content.highlightRows?<ServiceHighlightList services={content.services} motionEnabled={site.motion.enabled}/>:<ul className="home-services-list">
   {content.services.map((service,i)=><li key={service.title}><Reveal kind="text" enabled={site.motion.enabled} delay={(i%3)*55} className="home-service-row"><h3>{service.title}</h3><p>{service.description}</p></Reveal></li>)}
  </ul>}
  <div className="home-services-process"><Reveal kind="text" enabled={site.motion.enabled}><h2>{content.processTitle}</h2></Reveal><ol>{content.steps.map(step=><li key={step.title}><Reveal kind="text" enabled={site.motion.enabled}><h3>{step.title}</h3><p>{step.description}</p></Reveal></li>)}</ol></div>
  {site.clientProjectStudio&&<div className="home-project-studio-feature"><figure className="home-project-studio-photo"><img src={site.clientProjectStudio.cover.src} width={1100} height={1650} alt={site.clientProjectStudio.cover.alt} loading="eager" decoding="async"/><figcaption>Illustrative stock portrait · Jonathan Borba / Pexels</figcaption></figure><div><p className="eyebrow">CLIENT PROJECT STUDIO</p><h2>YOUR VISION STARTS HERE.</h2><p>Bring together your photography, floor plans and renders. Select services and prepare a tailored project proposal.</p><Link href="/project-studio">Open project contact form</Link></div></div>}
  <Reveal kind="text" enabled={site.motion.enabled} className="home-services-closing"><p>{content.closing}</p><nav aria-label="Work with YNOT Studio"><Link href={content.cta.href} className="home-services-primary">{content.cta.label}</Link>{content.secondary&&<Link href={content.secondary.href}>{content.secondary.label}</Link>}</nav></Reveal>
 </section>
}
