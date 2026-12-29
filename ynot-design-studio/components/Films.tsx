import Link from "next/link";
import {Fragment} from "react";
import {EditorialBand,type EditorialPalette} from "./MaterialEditorial";
import {site,type Media,type Site} from "../content/config";
import {Reveal} from "./Motion";
import {FilmPlayer} from "./FilmPlayer";
import {toneOrder} from "../content/visual-tone";
export function ProjectFilm({media,title}:{media:Media;title:string}){
 return <section className="section project-film" id="film"><Reveal kind="text" enabled={site.motion.enabled} className="film-section-copy"><p className="eyebrow">{site.filmLabels.heading}</p><h2>{title}</h2><p>{site.filmLabels.projectNote}</p></Reveal><Reveal kind="media" enabled={site.motion.enabled}><FilmPlayer media={media} labels={site.filmLabels} automatic motionEnabled={site.motion.enabled}/></Reveal></section>
}
type Collection=NonNullable<Site["furniture"]>;
export function FilmCollection({collection,mode,preview=false,embedded=false,editorial}:{collection:Collection;mode:"archive"|"furniture";preview?:boolean;embedded?:boolean;editorial?:EditorialPalette}){
 const source=preview?collection.items.slice(0,4):collection.items;const items=toneOrder(source,item=>item.media);
 const isFurniture=mode==="furniture";
 const fullProduct=isFurniture&&!preview&&embedded;
 return <section id={isFurniture?"furniture":"films"} className={"section film-collection "+(isFurniture?"furniture-collection":"archive-collection")+(!preview&&isFurniture?" furniture-full":"")+(embedded?" film-collection-embedded":"")+(fullProduct?" furniture-editorial-products":"")}>
  {!embedded&&<Reveal kind="text" enabled={site.motion.enabled} className="film-collection-heading"><p className="eyebrow">{collection.eyebrow}</p>{!preview&&isFurniture?<h1>{collection.title}</h1>:<h2>{collection.title}</h2>}<p>{collection.description}</p>{preview&&collection.linkHref&&collection.linkLabel&&<Link className="line-link" href={collection.linkHref}>{collection.linkLabel}</Link>}</Reveal>}
  <div className={"film-collection-grid"+(editorial?" film-editorial-grid":"")}>{items.map((item,i)=><Fragment key={item.media.src}><Reveal kind="media" className={"film-card"+(preview?" "+(["reveal-from-left","reveal-from-right","reveal-flip","reveal-from-left"][i%4]):"")} delay={(i%3)*site.motion.staggerMs} enabled={site.motion.enabled}><article data-header-tone={fullProduct?"light":undefined}><FilmPlayer media={item.media} labels={site.filmLabels} portrait={isFurniture} automatic motionEnabled={site.motion.enabled}/><Reveal kind="text" enabled={site.motion.enabled} className="film-card-caption"><h3>{item.title}</h3><p>{item.description}</p>{fullProduct&&item.detail&&<p className="furniture-product-detail">{item.detail}</p>}</Reveal></article></Reveal>{editorial&&i===Math.min(isFurniture?3:0,items.length-1)&&<EditorialBand entry={editorial}/>}</Fragment>)}</div>
  <p className="film-collection-notice">{collection.notice}</p>{preview&&collection.linkHref&&collection.linkLabel&&<Link className="line-link film-collection-more" href={collection.linkHref}>{collection.linkLabel}</Link>}
 </section>
}

export function ArchiveFeature({item,collection}:{item:NonNullable<Site["archiveFilms"]>["items"][number];collection:NonNullable<Site["archiveFilms"]>}){
 return <section className="archive-feature" aria-label={item.title}><Reveal enabled={site.motion.enabled} kind="media"><div className="archive-feature-media"><FilmPlayer media={item.media} labels={site.filmLabels} motionEnabled={site.motion.enabled}/><Reveal kind="text" enabled={site.motion.enabled} className="archive-feature-title"><p className="eyebrow">{collection.eyebrow}</p><h2>{item.title}</h2><p>{item.description}</p></Reveal></div></Reveal>{collection.notice&&<p className="archive-feature-note">{collection.notice}</p>}</section>
}
