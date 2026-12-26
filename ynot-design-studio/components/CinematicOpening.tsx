import Link from "next/link";
import {site,type Site} from "../content/config";
import {FilmPlayer} from "./FilmPlayer";
import {MediaView} from "./MediaView";

/** Full-bleed title film before the scroll-controlled architectural sequence. */
export function CinematicOpening({hero,motion}:{hero:Site["hero"];motion:Site["motion"]}){
 const media=hero.slides[0];
 return <section className={"hero cinematic-opening align-"+hero.alignment} aria-label={hero.eyebrow}>
  {media.kind==="video"?<FilmPlayer media={media} labels={site.filmLabels} motionEnabled={motion.enabled} interactive={false} priority/>:<MediaView media={media} priority/>}
  <div className="hero-shade"/>
  <div className="hero-inner"><div className="hero-copy"><p className="eyebrow">{hero.eyebrow}</p><h1>{hero.title}</h1><p>{hero.subtitle}</p><Link className="hero-cta line-link" href={hero.cta.href}>{hero.cta.label}</Link></div></div>
 </section>
}
