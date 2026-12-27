import Link from "next/link";
import {site,type Site} from "../content/config";
import {MediaView} from "./MediaView";
import {FilmPlayer} from "./FilmPlayer";
import {Reveal} from "./Motion";

export type CollectionOpening=NonNullable<Site["collectionOpenings"]>[string];
export function CollectionHero({opening}:{opening:CollectionOpening}){
 return <><section className="collection-hero" aria-labelledby="collection-title">
  <div className="collection-hero-media">{opening.media.kind==="video"?<FilmPlayer media={opening.media} labels={site.filmLabels} priority motionEnabled={site.motion.enabled} interactive={false}/>:<MediaView media={opening.media} priority/>}</div>
  <div className="collection-hero-shade" aria-hidden="true"/>
  <div className="collection-hero-editorial">
   <Reveal kind="text" enabled={site.motion.enabled} className="collection-title-block"><p className="eyebrow">{opening.eyebrow}</p><h1 id="collection-title">{opening.title}</h1></Reveal>
   <Reveal kind="text" enabled={site.motion.enabled} className="collection-intro-block"><p>{opening.description}</p>{opening.imageCredit&&<small className="collection-image-credit">{opening.imageCredit}</small>}{opening.links?.length?<nav className="collection-hero-links" aria-label="Explore the collection" tabIndex={0}>{opening.links.map(l=><Link key={l.href} href={l.href}>{l.label}</Link>)}</nav>:null}</Reveal>
  </div>
 </section>{opening.editorial&&<section className="collection-editorial-reading" data-header-tone="light" aria-label={opening.editorial.title}><Reveal kind="text" enabled={site.motion.enabled} className="collection-reading-inner"><p className="eyebrow">{opening.eyebrow}</p><h2>{opening.editorial.title}</h2><p>{opening.editorial.body}</p></Reveal></section>}</>
}
