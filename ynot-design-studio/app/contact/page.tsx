import Link from "next/link";
import {notFound} from "next/navigation";
import {site} from "../../content/config";
import {InquiryForm} from "../../components/InquiryForm";
import {FilmPlayer} from "../../components/FilmPlayer";
import {Reveal} from "../../components/Motion";
export const metadata={title:"Contact",description:site.studioPages?.contactDescription};
export default function Contact(){const s=site.studioPages;if(!s)notFound();return <section className="contact-stage"><FilmPlayer media={s.contactBackground} labels={site.filmLabels} priority interactive={false} motionEnabled={site.motion.enabled}/><div className="contact-panel"><Reveal kind="text" enabled={site.motion.enabled} className="contact-heading"><p className="eyebrow">{site.brand.name}</p><h1>{s.contactTitle}</h1><p>{s.contactDescription}</p>{site.clientProjectStudio&&<p><Link href="/project-studio" style={{textDecoration:"underline"}}>Open the complete project contact form</Link></p>}</Reveal><InquiryForm studio={{...s,contactEmail:s.contactEmail??site.clientProjectStudio?.contactEmail}} projectStudio={site.clientProjectStudio}/></div></section>}
