import Link from "next/link";
import {site,type Site} from "../content/config";
import {FilmPlayer} from "./FilmPlayer";
import "./HomeLandscape.css";

export function HomeLandscape({content}:{content:NonNullable<Site["homeLandscape"]>}){
 return <section className="home-landscape" id="marbella" aria-labelledby="marbella-title">
  <header className="landscape-heading" data-header-tone="light">
   <div><p className="eyebrow">{content.eyebrow}</p><h2 id="marbella-title">{content.title}</h2></div>
   <div><p>{content.description}</p>{content.film&&content.filmHref&&<Link className="landscape-reel-link" href={content.filmHref}>Explore the showreels</Link>}</div>
  </header>
  {content.film?<div className="landscape-film" data-header-tone="dark"><FilmPlayer media={content.film} labels={site.filmLabels} automatic motionEnabled={site.motion.enabled} interactive={false}/></div>:
  <div className="landscape-grid" data-count={content.images.length}>
   {content.images.map((image,index)=><figure className="landscape-photo" key={image.media.src} data-header-tone="dark">
     <img src={image.media.src} alt={image.media.alt} loading={index===0?"eager":"lazy"} decoding="async" style={{objectPosition:image.media.focus}}/>
     <figcaption><span>{image.title}</span><small><a href={image.source} target="_blank" rel="noopener noreferrer">{image.author}</a> · <a href={image.licenseUrl} target="_blank" rel="noopener noreferrer">{image.license}</a></small></figcaption>
   </figure>)}
  </div>}
 </section>
}
