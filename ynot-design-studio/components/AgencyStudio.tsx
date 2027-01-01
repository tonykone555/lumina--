import Link from "./StudioLink";
import {site,type Media} from "../content/config";
import {FilmPlayer} from "./FilmPlayer";
import showreels from "../content/showreels.json";
import "./AgencyStudio.css";
import {WebsiteWindow} from "./WebsiteWindow";
import {DigitalServiceMosaic} from "./DigitalServiceMosaic";
import {RoomIntegrationShowcase} from "./RoomIntegrationShowcase";

export function StudioFilm({slug,label,title,description,href="/showreels",action="Explore films",locale="en"}:{locale?:"en"|"fr";slug:string;label:string;title:string;description:string;href?:string;action?:string}){
 const film=showreels.find(f=>f.slug===slug);
 if(!film)return null;
 return <section className="agency-film" data-header-tone="dark" aria-label={title}>
  <FilmPlayer media={film.media as Media} labels={site.filmLabels} automatic motionEnabled={site.motion.enabled} interactive={false}/>
  <div className="agency-film-shade" aria-hidden="true"/>
  <div className="agency-film-copy"><p className="agency-kicker">{label}</p><h2>{title}</h2><p>{description}</p>{slug==="people-in-motion"&&<span className="agency-footage-credit">{locale==="fr"?"Séquences illustratives sous licence":"Illustrative licensed footage"}</span>}<Link className="agency-link" href={href}>{action}</Link></div>
 </section>
}

export function WebsiteShowcase({heading="Websites that bring your work to life.",id="website-showcase",compact=false}:{heading?:string;id?:string;compact?:boolean}){
 return <section id={id} className="agency-web-showcase" data-header-tone="light" aria-labelledby={id+"-title"}>
  <div className="agency-editorial">{!compact&&<p className="agency-kicker">01 / Websites & digital design</p>}<div><h2 id={id+"-title"}>{heading}</h2><p>{compact?"Bespoke websites and interactive features, in your own identity.":"We build cinematic, responsive websites for agencies, architects and developers. Or we add interactive features to the website you already have, in your own visual identity."}</p><div className="agency-actions">{!compact&&<a className="agency-link" href="/website-demo/casa-luma.html" target="_blank" rel="noopener noreferrer">Open the live website demo</a>}<Link className="agency-link" href="/work-with-us?service=website">Discuss your website</Link></div></div></div>
  <WebsiteWindow/>
  <div className="agency-demo-footer"><span>{compact?"YNOT website concept":"Live YNOT Studio website concept · not a commissioned client site"}</span><a href="/website-demo/casa-luma.html" target="_blank" rel="noopener noreferrer">Open Casa Luma directly</a></div>
  {!compact&&<><RoomIntegrationShowcase id="website-room-visualiser"/><DigitalServiceMosaic/></>}
 </section>
}
export function AgencyCollaboration({id="home-contact",compact=false}:{id?:string;compact?:boolean}){
 return <section id={id} className="agency-partner" data-header-tone="light">
  <header className="agency-editorial">{!compact&&<p className="agency-kicker">For agencies & design studios</p>}<div><h2>{compact?"Your vision starts here.":"Your visual partner."}</h2><p>{compact?"One property or an entire portfolio. We create the digital experience under your brand.":"One project or an entire portfolio. Work with us directly or as a production partner behind your brand. We can make a new website, improve an existing one, or create the digital content that goes into it."}</p><div className="agency-actions"><Link className="agency-primary" href="/work-with-us">Work with us</Link><Link className="agency-link" href="/project-studio">Send a project brief</Link></div></div></header>
  {!compact&&<div className="agency-partner-steps"><div><p className="agency-kicker">01 / Share</p><h3>Tell us what you need.</h3><p>Send your existing website, plans or visual references.</p></div><div><p className="agency-kicker">02 / Create</p><h3>Start with one project.</h3><p>Agree the direction, deliverables and scope before production.</p></div><div><p className="agency-kicker">03 / Integrate</p><h3>Make it yours.</h3><p>Receive the agreed assets or website integration under your brand.</p></div></div>}
 </section>
}
