import Link from "next/link";
import {site,type Media,type Site} from "../content/config";
import {Reveal} from "./Motion";
import {FilmPlayer} from "./FilmPlayer";
export function ProjectFilm({media,title}:{media:Media;title:string}){
 return <section className="section project-film" id="film"><Reveal kind="text" enabled={site.motion.enabled} className="film-section-copy"><p className="eyebrow">{site.filmLabels.heading}</p><h2>{title}</h2><p>{site.filmLabels.projectNote}</p></Reveal><Reveal kind="media" enabled={site.motion.enabled}><FilmPlayer media={media} labels={site.filmLabels} automatic motionEnabled={site.motion.enabled}/></Reveal></section>
}
type Collection=NonNullable<Site["furniture"]>;
export function FilmCollection({collection,mode,preview=false,embedded=false}:{collection:Collection;mode:"archive"|"furniture";preview?:boolean;embedded?:boolean}){
 const items=preview?collection.items.slice(0,4):collection.items;
 const isFurniture=mode==="furniture";
 return <section id={isFurniture?"furniture":"films"} className={"section film-collection "+(isFurniture?"furniture-collection":"archive-collection")+(!preview&&isFurniture?" furniture-full":"")+(embedded?" film-collection-embedded":"")}>
  {!embedded&&<Reveal kind="text" enabled={site.motion.enabled} className="film-collection-heading"><p className="eyebrow">{collection.eyebrow}</p>{!preview&&isFurniture?<h1>{collection.title}</h1>:<h2>{collection.title}</h2>}<p>{collection.description}</p>{preview&&collection.linkHref&&collection.linkLabel&&<Link className="line-link" href={collection.linkHref}>{collection.linkLabel}</Link>}</Reveal>}
  <div className="film-collection-grid">{items.map((item,i)=><Reveal key={item.media.src} kind="media" className={"film-card"+(preview?" "+(["reveal-from-left","reveal-from-right","reveal-flip","reveal-from-left"][i%4]):"")} delay={(i%3)*site.motion.staggerMs} enabled={site.motion.enabled}><article><FilmPlayer media={item.media} labels={site.filmLabels} portrait={isFurniture} automatic motionEnabled={site.motion.enabled}/><Reveal kind="text" enabled={site.motion.enabled} className="film-card-caption"><h3>{item.title}</h3><p>{item.description}</p></Reveal></article></Reveal>)}</div>
  <p className="film-collection-notice">{collection.notice}</p>{preview&&collection.linkHref&&collection.linkLabel&&<Link className="line-link film-collection-more" href={collection.linkHref}>{collection.linkLabel}</Link>}
 </section>
}

export function ArchiveFeature({item,collection}:{item:NonNullable<Site["archiveFilms"]>["items"][number];collection:NonNullable<Site["archiveFilms"]>}){
 return <section className="archive-feature" aria-label={item.title}><Reveal enabled={site.motion.enabled} kind="media"><div className="archive-feature-media"><FilmPlayer media={item.media} labels={site.filmLabels} motionEnabled={site.motion.enabled}/><Reveal kind="text" enabled={site.motion.enabled} className="archive-feature-title"><p className="eyebrow">{collection.eyebrow}</p><h2>{item.title}</h2><p>{item.description}</p></Reveal></div></Reveal>{collection.notice&&<p className="archive-feature-note">{collection.notice}</p>}</section>
}
