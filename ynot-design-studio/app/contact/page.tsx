import {notFound} from "next/navigation";
import {site} from "../../content/config";
import {InquiryForm} from "../../components/InquiryForm";
import {FilmPlayer} from "../../components/FilmPlayer";
export const metadata={title:"Contact",description:site.studioPages?.contactDescription};
export default function Contact(){const s=site.studioPages;if(!s)notFound();return <section className="contact-stage"><FilmPlayer media={s.contactBackground} labels={site.filmLabels} priority interactive={false} motionEnabled={site.motion.enabled}/><div className="contact-panel"><p className="eyebrow">{site.brand.name}</p><h1>{s.contactTitle}</h1><p>{s.contactDescription}</p><InquiryForm studio={s}/></div></section>}
