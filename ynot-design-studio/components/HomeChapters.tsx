import {editorialInk} from "./MaterialEditorial";
import {HomeFilmInterlude} from "./HomeFilmInterlude";
import {Fragment} from "react";
import {LiquidGlass} from "./LiquidGlass";
import Link from "next/link";
import {site,type Site} from "../content/config";
import {Reveal} from "./Motion";
import {MediaView} from "./MediaView";
import {FilmPlayer} from "./FilmPlayer";
import {HomeMaterials} from "./HomeEditorial";
import {ChapterNavigation} from "./ChapterNavigation";
type Chapter=NonNullable<Site["homeChapters"]>[number];
const chapterPaletteKey:Record<string,string>={architecture:"residences",interiors:"interiors",furniture:"furniture",materials:"projects","immersive-experiences":"experience"};
export function HomeChapters({chapters}:{chapters:Chapter[]}){
 return <div id="work" className="curated-home">
 <ChapterNavigation chapters={chapters.map(({id,title})=>({id,title}))}/>
 {chapters.map(chapter=><Fragment key={chapter.id}><section id={chapter.id} aria-labelledby={chapter.id+"-title"} className={"home-chapter chapter-tone-"+chapter.tone}>
  <div className="chapter-heading" data-header-tone={chapter.tone==="light"?"light":"dark"}>
   <Reveal kind="text" enabled={site.motion.enabled} className="chapter-heading-copy"><h2 id={chapter.id+"-title"}>{chapter.title}</h2></Reveal>
   <div className="chapter-heading-detail"><Reveal kind="text" enabled={site.motion.enabled} className="chapter-description"><p>{chapter.description}</p></Reveal>
   {chapter.links?.length?<nav tabIndex={0} className="chapter-links" aria-label={chapter.title+" collections"}>{chapter.links.map(l=><Link key={l.href} href={l.href}>{l.label}</Link>)}</nav>:null}</div>
  </div>
  {chapter.layout==="materials"&&site.homeEditorial?<HomeMaterials content={site.homeEditorial.materials} embedded/>:
  <div className={"chapter-tiles chapter-layout-"+chapter.layout}>
   {chapter.tiles?.map((tile,i)=><Reveal key={tile.title} kind="card" enabled={site.motion.enabled} delay={(i%3)*70} className={"chapter-tile "+(tile.media?"chapter-picture":"chapter-text-tile chapter-tile-"+(tile.tone??"light"))+" "+(["reveal-from-left","reveal-from-right","reveal-flip","reveal-from-left","reveal-from-right"][i%5])}>
    {tile.media?<Link className="chapter-picture-link" href={tile.href} aria-label={tile.title}>
      {tile.media.kind==="video"?<FilmPlayer media={tile.media} labels={site.filmLabels} motionEnabled={site.motion.enabled} interactive={false}/>:<MediaView media={tile.media}/>}
      <div className="chapter-picture-caption"><p>{tile.label}</p><h3>{tile.title}</h3></div>
     </Link>:<Link className="chapter-text-link" href={tile.href} style={site.editorialPalettes?.[chapterPaletteKey[chapter.id]]?{backgroundColor:site.editorialPalettes[chapterPaletteKey[chapter.id]].color,color:editorialInk(site.editorialPalettes[chapterPaletteKey[chapter.id]].color)}:undefined}><p>{tile.label}</p><h3>{tile.title}</h3>{tile.description&&<p>{tile.description}</p>}</Link>}
   </Reveal>)}
  </div>}
 </section>{site.homeFilmInterludes?.filter(entry=>entry.afterChapter===chapter.id).map(entry=><HomeFilmInterlude key={entry.title} entry={entry}/>)}{site.homeGlassInterludes?.filter(entry=>entry.afterChapter===chapter.id).map(entry=><LiquidGlass key={entry.title} entry={entry}/>)}</Fragment>)}
 </div>
}
