import {EditorialBand} from "../../components/MaterialEditorial";
import {notFound} from "next/navigation";
import {site} from "../../content/config";
import {FilmPlayer} from "../../components/FilmPlayer";
import {MediaView} from "../../components/MediaView";
import {Reveal} from "../../components/Motion";
import {Journal} from "../../components/Journal";
import {CinematicLink} from "../../components/CinematicLink";
export const metadata={title:"Studio & services",description:site.studioPages?.description};
export default function Studio(){const s=site.studioPages;if(!s)notFound();return <>
 <section className="studio-editorial-hero"><FilmPlayer media={s.hero} labels={site.filmLabels} priority motionEnabled={site.motion.enabled}/><Reveal kind="text" enabled={site.motion.enabled} className="studio-copy-panel"><p className="eyebrow">{s.eyebrow}</p><h1>{s.title}</h1><p>{s.description}</p><CinematicLink className="line-link" href="/contact">Start a project</CinematicLink></Reveal></section>
 {site.editorialPalettes?.studio?<EditorialBand entry={site.editorialPalettes.studio} kind="project" copy={<><p className="eyebrow">Our philosophy</p><h2>{s.philosophyTitle}</h2><p>{s.philosophy}</p></>}/>:<section className="studio-philosophy" style={{backgroundImage:"url("+(s.philosophyMedia?.kind==="video"?s.philosophyMedia.poster:s.philosophyMedia?.src??s.services[1]?.media.src??s.services[0].media.src)+")"}}><Reveal kind="text" enabled={site.motion.enabled} className="studio-copy-panel"><p className="eyebrow">Our philosophy</p><h2>{s.philosophyTitle}</h2><p>{s.philosophy}</p></Reveal></section>}
 <section className="services" id="services"><Reveal kind="text" enabled={site.motion.enabled} className="services-heading"><h2>{s.servicesTitle}</h2></Reveal><div className="services-grid">{s.services.map(service=><Reveal kind="media" enabled={site.motion.enabled} key={service.title}><article><MediaView media={service.media}/><Reveal kind="text" enabled={site.motion.enabled} className="studio-copy-panel"><h3>{service.title}</h3><p>{service.description}</p></Reveal></article></Reveal>)}</div></section>
 <Journal journal={site.journal} labels={site.labels} motion={site.motion}/>
 </>}
