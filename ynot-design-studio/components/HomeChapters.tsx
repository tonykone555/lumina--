import {MaterialPalette} from "./MaterialEditorial";
import {HomeFilmInterlude} from "./HomeFilmInterlude";
import {Fragment,type ReactNode} from "react";
import {StudioDeck} from "./StudioDeck";
import {SellWithYnot} from "./SellWithYnot";
import {LiquidGlass} from "./LiquidGlass";
import Link from "./StudioLink";
import {site,type Site} from "../content/config";
import {Reveal} from "./Motion";
import {MediaView} from "./MediaView";
import {FilmPlayer} from "./FilmPlayer";
import {HomeMaterials} from "./HomeEditorial";
import {ChapterNavigation} from "./ChapterNavigation";
import {HomePanorama} from "./HomePanorama";
import {ScrollStatement} from "./ScrollStatement";
import "./ChapterFeature.css";
import {WebsiteShowcase,StudioFilm,AgencyCollaboration} from "./AgencyStudio";
import {villaOrderStills} from "../content/visual-tone";
type Chapter=NonNullable<Site["homeChapters"]>[number];
// The widest and tallest visual cells tell a short, service-led story
// when their reverse face is revealed. All other images stay understated.
const digitalStories:Record<number,{label:string;title:string;body:string;href:string;action:string}>={
 0:{label:"HOW WE WORK",title:"From references to experience.",body:"We take your plans, photography and brief, develop the visual direction, then create renders, films and interactive experiences for your website.",href:"/process",action:"Our process"},
 1:{label:"WHAT WE’VE BUILT",title:"Spaces you can explore.",body:"Our live demos include a 360° villa tour, clickable floor plans and furniture configurators that change the actual model.",href:"/immersive-services",action:"Explore our demos"},
 6:{label:"WHAT COMES NEXT",title:"Built for an evolving brand.",body:"We create modular websites, render libraries and cinematic content. Interactive features and AI-assisted tools can evolve as your portfolio grows.",href:"/digital-design",action:"Discover our services"}
};

function ChapterOpening({chapter,lead}:{chapter:Chapter;lead:NonNullable<Chapter["tiles"]>[number]}){
 const opening=chapter.opening;
 if(!opening||!lead.media)return null;
 return <>
  <div className="collection-hero home-chapter-opening">
   <div className="collection-hero-media" data-kind={lead.media.kind}>{lead.media.kind==="video"?<FilmPlayer media={lead.media} labels={site.filmLabels} motionEnabled={site.motion.enabled} interactive={false}/>:<MediaView media={lead.media}/>}</div>
   <div className="collection-hero-shade" aria-hidden="true"/>
   <div className="collection-hero-editorial">
    <Reveal kind="text" enabled={site.motion.enabled} className="collection-title-block"><p className="eyebrow">{opening.eyebrow}</p><h2 id={chapter.id+"-title"}>{chapter.title}</h2></Reveal>
    <Reveal kind="text" enabled={site.motion.enabled} className="collection-intro-block"><p>{chapter.description}</p>{chapter.links?.length?<nav className="collection-hero-links" aria-label={chapter.title+" collections"}>{chapter.links.map(link=><Link key={link.href} href={link.href}>{link.label}</Link>)}</nav>:null}</Reveal>
   </div>
  </div>

 </>
}
export function HomeChapters({chapters,opening,closing}:{chapters:Chapter[];opening?:ReactNode;closing?:ReactNode}){
 const panorama=chapters.flatMap(chapter=>chapter.links??[]).find(link=>link.href==="/interactive-villas/panorama.html");
 const panoramaAfter=site.homeFilmInterludes?.find(entry=>entry.title.trim().toLowerCase()==="places in motion");
 const chapterNodes=chapters.map(chapter=>{if(chapter.id==="digital-design")return <section key={chapter.id} id={chapter.id} className="agency-page home-chapter" aria-label="Websites and digital design"><WebsiteShowcase id="chapter-website-showcase"/><StudioFilm slug="people-in-motion" label="Digital production" title="From concept to delivery." description="Visual direction, websites and interactive experiences developed together." href="/websites" action="Explore website services"/><AgencyCollaboration id="chapter-agency-contact"/></section>;const palette=chapter.palette?site.editorialPalettes?.[chapter.palette]:undefined;const lead=chapter.opening&&chapter.tiles?.[0]?.media?chapter.tiles[0]:undefined;const remaining=lead?chapter.tiles?.slice(1):chapter.tiles;const tiles=remaining?villaOrderStills(remaining,t=>t.media):remaining;const fullGlass=lead&&chapter.opening&&chapter.id!=="digital-design"?tiles?.find(t=>t.media?.kind==="image"):undefined;const storyAt=(i:number)=>chapter.id==="digital-design"?digitalStories[i]:undefined;return <Fragment key={chapter.id}><section id={chapter.id} aria-labelledby={chapter.id+"-title"} className={"home-chapter chapter-tone-"+chapter.tone}>
  {lead?<ChapterOpening chapter={chapter} lead={lead}/>:<div className="chapter-heading" data-header-tone={chapter.tone==="light"?"light":"dark"}>
   <Reveal kind="text" enabled={site.motion.enabled} className="chapter-heading-copy"><h2 id={chapter.id+"-title"}>{chapter.title}</h2></Reveal>
   <div className="chapter-heading-detail"><Reveal kind="text" enabled={site.motion.enabled} className="chapter-description"><p>{chapter.description}</p></Reveal>
   {chapter.links?.length?<nav tabIndex={0} className="chapter-links" aria-label={chapter.title+" collections"}>{chapter.links.map(l=><Link key={l.href} href={l.href}>{l.label}</Link>)}</nav>:null}</div>
  </div>}
  {chapter.featureMedia&&<div className="chapter-feature-media" data-kind={chapter.featureMedia.kind} data-header-tone="dark">{chapter.featureHref?<Link href={chapter.featureHref} aria-label={"Explore "+chapter.title}>{chapter.featureMedia.kind==="video"?<FilmPlayer media={chapter.featureMedia} labels={site.filmLabels} automatic motionEnabled={site.motion.enabled} interactive={false}/>:<img src={chapter.featureMedia.src} alt={chapter.featureMedia.alt} loading="lazy" decoding="async"/>}</Link>:<img src={chapter.featureMedia.src} alt={chapter.featureMedia.alt} loading="lazy" decoding="async"/>}</div>}
  {chapter.id==="immersive-experiences"&&site.configurator&&<><div className="immersive-configurator-entry" data-header-tone="light"><div><p className="eyebrow">LIVE INTERACTIVE DEMO</p><h3>Make the room your own.</h3><p>Change furniture shapes, lighting and materials inside a concept interior.</p><Link href="/#home-configurator">Try on the homepage</Link><Link href="/configurator">Open full screen</Link></div><Link href="/configurator" aria-label="Open room configurator"><img src={site.configurator.media.src} alt={site.configurator.media.alt} loading="lazy" decoding="async" title={site.configurator.media.credit}/></Link></div>{site.nav.links.some(l=>l.href==="/room-designer")&&<section className="rd-home-promo" data-header-tone="dark"><div><p className="eyebrow">YOUR OWN SPACE</p><h2>YOUR ROOM. REIMAGINED.</h2><p>Upload an interior and explore different furniture shapes, directly from the catalogue.</p><Link href="/room-designer">Open Room Designer</Link></div><img src={site.configurator.media.src} alt="Concept living room with curated furniture" loading="lazy"/></section>}</>}
  {chapter.layout==="materials"&&site.homeEditorial?<HomeMaterials content={site.homeEditorial.materials} embedded/>:
  <div data-tile-count={(tiles?.length??0)+(palette?1:0)} className={"chapter-tiles chapter-layout-"+chapter.layout+(palette?" chapter-with-palette":"")+(lead?" chapter-after-opening":"")+(chapter.layout==="film"&&tiles?.some(t=>!t.media)?" chapter-film-with-note":"")}>
   {tiles?.map((tile,i)=>{const story=storyAt(i);return <Reveal key={tile.title} kind="card" enabled={site.motion.enabled} delay={(i%3)*70} className={"chapter-tile "+(tile.media?"chapter-picture":"chapter-text-tile chapter-tile-"+(tile.tone??"light"))+" "+(["reveal-from-left","reveal-from-right","reveal-flip","reveal-from-left","reveal-from-right"][i%5])}>
    {tile.media?<Link className={"chapter-picture-link"+(tile===fullGlass?" chapter-full-glass":tile.media.kind==="image"?" scroll-caption-tile":"")} href={story?.href??tile.href} aria-label={story?.title??tile.title} data-story-face={story?"true":undefined}>
      {tile.media.kind==="video"?<FilmPlayer media={tile.media} labels={site.filmLabels} motionEnabled={site.motion.enabled} interactive={false}/>:<MediaView media={tile.media}/>}
      {tile===fullGlass&&chapter.opening?<Reveal kind="media" enabled={site.motion.enabled} className="full-glass-tile"><div className="full-glass-copy"><p className="eyebrow">{chapter.opening.eyebrow}</p><h3>{chapter.opening.readingTitle}</h3><p>{chapter.opening.readingBody}</p><span className="full-glass-action">{tile.title}</span></div></Reveal>:<div className={"chapter-picture-caption"+(tile.media.kind==="image"?" scroll-caption-face":"")+(story?" digital-story-caption":"")}>{story?<><p className="digital-story-label">{story.label}</p><h3>{story.title}</h3><div className="digital-story-body">{story.body}</div><span className="digital-story-action">{story.action}</span></>:<><p>{tile.label}</p><h3>{tile.title}</h3></>}</div>}
     </Link>:<Link className="chapter-text-link" data-header-tone={(tile.tone??"light")==="light"?"light":"dark"} href={tile.href}><p>{tile.label}</p><h3>{tile.title}</h3>{tile.description&&<p>{tile.description}</p>}</Link>}
   </Reveal>})}
   {palette&&<Reveal className="chapter-tile chapter-palette-tile reveal-flip" kind="card" enabled={site.motion.enabled}><MaterialPalette entry={palette}/></Reveal>}
  </div>}
  
 </section> {site.homeFilmInterludes?.filter(entry=>entry.afterChapter===chapter.id).map(entry=><Fragment key={entry.title}><HomeFilmInterlude entry={entry}/>{panorama&&entry===panoramaAfter&&<HomePanorama href={panorama.href} label={panorama.label}/>}</Fragment>)}{site.homeGlassInterludes?.filter(entry=>entry.afterChapter===chapter.id).map(entry=><LiquidGlass key={entry.title} entry={entry}/>)}{site.homeStatements?.filter(entry=>entry.afterChapter===chapter.id).map(entry=><ScrollStatement key={entry.eyebrow} eyebrow={entry.eyebrow} text={entry.text} tone={entry.tone} tags={entry.tags} motionEnabled={site.motion.enabled}/>)}</Fragment>});
 if(site.homeNavigation==="horizontal"&&opening)return <StudioDeck panels={[{id:"opening",title:"Home",content:opening},{id:"sell-with-ynot",title:"Sell with YNOT",content:<SellWithYnot/>},...chapters.map((chapter,i)=>({id:chapter.id,title:chapter.title,content:<>{i===0&&panorama&&!panoramaAfter&&<HomePanorama href={panorama.href} label={panorama.label}/>} {chapterNodes[i]}</>})),...(closing?[{id:"what-we-do",title:"What we do",content:closing}]:[])]}/>;
 return <div id="work" className="curated-home"><ChapterNavigation chapters={chapters.map(({id,title})=>({id,title}))}/>{panorama&&!panoramaAfter&&<HomePanorama href={panorama.href} label={panorama.label}/>} {chapterNodes}</div>;
}

