import Link from "next/link";
import {site,type Site,type Media} from "../content/config";
import {FilmPlayer} from "./FilmPlayer";
import {MediaView} from "./MediaView";

/** Full-bleed in-flow title film with ordinary loop playback. */
export function CinematicOpening({hero,motion,media=hero.slides[0]}:{hero:Site["hero"];motion:Site["motion"];media?:Media}){
 return <section className={"hero cinematic-opening normal-walkthrough-hero align-"+hero.alignment} aria-label={hero.eyebrow} data-walkthrough-playback="normal">
  {media.kind==="video"?<FilmPlayer media={media} labels={site.filmLabels} motionEnabled={motion.enabled} interactive={false} priority/>:<MediaView media={media} priority/>}
  <div className="hero-shade"/>
  <div className="hero-inner"><div className="hero-copy"><p className="eyebrow">{hero.eyebrow}</p><h1>{hero.title}</h1><p>{hero.subtitle}</p><nav className="premium-hero-actions" aria-label="Explore working demonstrations"><Link className="hero-cta line-link" href={hero.cta.href}>{hero.cta.label}</Link><a href="/interactive-villas/cutaway.html">Enter Casa Luma</a><Link href="/configurator">Configure a room</Link></nav></div></div>
 </section>
}
