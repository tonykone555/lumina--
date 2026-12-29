import Link from "next/link";
import {CollectionHero,type CollectionOpening} from "./CollectionHero";
import {Fragment,type CSSProperties} from "react";
import {EditorialTiles,EditorialBand,EditorialNote,type EditorialPalette} from "./MaterialEditorial";
import {CinematicLink} from "./CinematicLink";
import {site,type Category,type Project,type Site,type Chapter,type Media} from "../content/config";
import {FilmPlayer} from "./FilmPlayer";
import {MediaView} from "./MediaView";
import {Reveal} from "./Motion";
import {Gallery} from "./Gallery";
import {ExpandableText} from "./ExpandableText";
import {toneOrder} from "../content/visual-tone";

export function LineLink({href,label}:{href:string;label:string}){return <Link className="line-link" href={href}>{label}</Link>}
export function StudioIntro({intro,motion}:{intro:Site["intro"];motion:Site["motion"]}){
 return <section id="studio" className="section studio-intro" style={intro.media?{"--editorial-image":"url("+(intro.media.kind==="video"?intro.media.poster:intro.media.src)+")"} as CSSProperties:undefined}><div className="intro-glass-grid"><Reveal enabled={motion.enabled} kind="text"><p className="eyebrow">{intro.eyebrow}</p><h2>{intro.title}</h2></Reveal><Reveal className="intro-detail" enabled={motion.enabled} kind="text" delay={motion.staggerMs}><p>{intro.text}</p><div className="intro-links">{intro.links.map(l=><LineLink key={l.href+l.label} {...l}/>)}</div></Reveal></div></section>
}
function previewMedia(project:Project):Media[]{
 const seen=new Set([project.cover.src]);const photos:Media[]=[];
 for(const media of project.previewMedia??project.chapters.flatMap(chapter=>chapter.media)){
  if(seen.has(media.src)||photos.length>=2)continue;
  if(media.kind==="video"&&!media.poster)continue;
  seen.add(media.src);photos.push(media);
 }
 return photos;
}
export function ProjectCard({project,labels,large=false,featured=false,single=false,moving=false,coverOverride}:{project:Project;labels:Site["labels"];large?:boolean;featured?:boolean;single?:boolean;moving?:boolean;coverOverride?:Media}){
 const previews=!single&&site.theme.projectPreview==="mosaic"?previewMedia(project):[];
 const isMosaic=previews.length>0&&!featured;const still=!(moving&&project.film)&&(coverOverride??project.cover).kind==="image";
 return <article className={"project-card "+(still?"scroll-caption-tile ":"")+(large?"large ":"")+(isMosaic?"project-mosaic mosaic-"+previews.length:featured&&previews.length?"project-featured":"")}><CinematicLink href={"/projects/"+project.slug} ariaLabel={labels.viewProject+": "+project.title} shared><div className="card-media">
  <div className="preview-main">{moving&&project.film?<FilmPlayer media={project.film} labels={site.filmLabels} motionEnabled={site.motion.enabled} interactive={false} className="card-film"/>:<MediaView media={coverOverride??project.cover}/>}</div>
  {isMosaic&&<div className="preview-details" aria-hidden="true">{previews.map(m=><img key={m.src} src={m.kind==="video"?m.poster:m.src} alt="" loading="lazy" decoding="async" style={{objectPosition:m.focus}}/>)}</div>}
  {featured&&previews.length>0&&<div className="feature-mini-mosaic" aria-hidden="true">{previews.map(m=><img key={m.src} src={m.kind==="video"?m.poster:m.src} alt="" loading="lazy" decoding="async" style={{objectPosition:m.focus}}/>)}</div>}
  </div><Reveal kind="text" enabled={site.motion.enabled} className={"card-caption"+(still?" scroll-caption-face":"")}><div><h3>{project.title}</h3><p>{project.location}</p></div><span className="card-category">{project.year||""}</span></Reveal></CinematicLink></article>
}
export function CategorySection({category,projects,labels,motion,index}:{category:Category;projects:Project[];labels:Site["labels"];motion:Site["motion"];index:number}){
 const featured=projects.find(p=>p.slug===category.leadProject)||projects[0], remaining=toneOrder(projects.filter(p=>p.slug!==featured?.slug),p=>p.homeCover??p.cover);
 if(category.layout==="puzzle"){
  const ordered=featured?[featured,...remaining]:remaining;
  const editorialImage=featured && (previewMedia(featured).find(m=>m.kind==="image")??featured.cover);
  return <section className="section category category-puzzle" id={category.slug}>
   <div className="category-lead" style={site.theme.textLayout==="editorial-split"&&editorialImage?{"--editorial-image":"url("+(editorialImage.kind==="video"?editorialImage.poster:editorialImage.src)+")"} as CSSProperties:undefined}><Reveal enabled={motion.enabled} kind="text" className="category-copy"><p className="eyebrow">{category.eyebrow}</p><h2>{category.title}</h2><p>{category.description}</p>{site.theme.showCollectionLink&&<LineLink href={"/collections/"+category.slug} label={labels.viewCollection}/>}</Reveal></div>
   {Array.from({length:Math.ceil(ordered.length/5)},(_,group)=>{
    const batch=ordered.slice(group*5,group*5+5);
    const note=batch.length===5&&group===0?category.puzzleNote:undefined;
    const accent=note?category.puzzleAccent:undefined;
    return <div key={group} className={"project-puzzle puzzle-count-"+batch.length+(index%2?" mirrored":"")+(batch.length===5?" puzzle-"+(category.puzzleStyle??(["square","wide","portrait"] as const)[(index+group)%3]):"")+(note?" puzzle-note-enabled":"")+(batch.length===5?" balanced-puzzle":"")+(accent?" puzzle-accent-enabled":"")}>{batch.map((p,i)=><Reveal key={p.slug} enabled={motion.enabled} kind="card" className={"puzzle-tile "+(["reveal-from-left","reveal-from-right","reveal-from-left","reveal-from-right","reveal-flip"][i%5])} delay={i*motion.staggerMs}><ProjectCard project={p} labels={labels} featured={i===0} single moving={i===0} coverOverride={p.homeCover}/></Reveal>)}{note&&<Reveal enabled={motion.enabled} kind={note.tone==="white"?"card":"text"} className={"puzzle-note puzzle-note-"+note.tone+(note.tone==="white"?" reveal-from-left":"")}>{note.href?<a href={note.href} className="puzzle-note-link"><span className="eyebrow">{note.eyebrow}</span><span className="puzzle-note-title">{note.title}</span>{note.action&&<span className="puzzle-note-action">{note.action}</span>}</a>:<><p className="eyebrow">{note.eyebrow}</p><p className="puzzle-note-title">{note.title}</p></>}</Reveal>}{accent&&<Reveal enabled={motion.enabled} kind="card" className="puzzle-accent reveal-flip"><CinematicLink className="puzzle-accent-link" href={accent.href} ariaLabel={accent.title}><MediaView media={accent.media}/><div className="puzzle-accent-copy"><p className="eyebrow">{accent.eyebrow}</p><h3>{accent.title}</h3></div></CinematicLink></Reveal>}</div>
   })}
  </section>
 }
 return <section className={"section category category-"+category.layout+" "+(index%2?"alternate":"")} id={category.slug}>
 <div className="category-lead"><Reveal enabled={motion.enabled} kind="text" className="category-copy"><p className="eyebrow">{category.eyebrow}</p><h2>{category.title}</h2><p>{category.description}</p>{site.theme.showCollectionLink&&<LineLink href={"/collections/"+category.slug} label={labels.viewCollection}/>}</Reveal>{featured&&<Reveal enabled={motion.enabled} kind="media"><ProjectCard project={featured} labels={labels} large featured moving/></Reveal>}</div>
 <div className="category-grid">{remaining.map((p,i)=><Reveal key={p.slug} enabled={motion.enabled} kind="card" delay={(i%2)*motion.staggerMs}><ProjectCard project={p} labels={labels}/></Reveal>)}</div></section>
}
export function ProjectIndex({title,description,projects,labels,motion,opening,editorial}:{title:string;description:string;projects:Project[];labels:Site["labels"];motion:Site["motion"];opening?:CollectionOpening;editorial?:EditorialPalette}){
 const lead=projects[0];projects=lead?[lead,...toneOrder(projects.slice(1),p=>p.homeCover??p.cover)]:projects;const intro=opening??(lead?{title,description,eyebrow:labels.allProjects,media:lead.cover}:undefined);
 return <div className="collection-page">{intro&&<CollectionHero opening={intro}/>}<section id="collection-work" className="collection-projects" aria-label={labels.allProjects}><div className={"collection-project-grid"+(editorial?" collection-editorial-grid":"")}>{projects.map((p,i)=><Fragment key={p.slug}><Reveal enabled={motion.enabled} kind="card" className={"collection-project-tile collection-project-slot-"+(i%5+1)+(editorial?.note&&i===Math.min(4,projects.length-1)?" collection-project-paired":"")+" "+(["reveal-from-left","reveal-from-right","reveal-flip","reveal-from-left","reveal-from-right"][i%5])} delay={(i%3)*motion.staggerMs}><ProjectCard project={p} labels={labels} single moving={i%5===0||i%5===3} coverOverride={p.homeCover}/></Reveal>{editorial&&i===Math.min(1,projects.length-1)&&<EditorialTiles entry={editorial}/>} {editorial?.note&&i===Math.min(4,projects.length-1)&&<EditorialNote entry={editorial}/>}</Fragment>)}</div></section></div>
}
export function EditorialInterlude({entry,motion}:{entry:Site["interludes"][number];motion:Site["motion"]}){
 return <section className={"editorial-interlude editorial-interlude-"+entry.tone} aria-label={entry.title}><Reveal enabled={motion.enabled} kind="text" className="interlude-split"><p className="eyebrow">{entry.eyebrow}</p><h2>{entry.title}</h2><p>{entry.body}</p></Reveal></section>
}
export function ProjectChapter({chapter,labels,motion,editorial}:{chapter:Chapter;labels:Site["labels"];motion:Site["motion"];editorial?:EditorialPalette}){
 const media=chapter.media[0],background=media.kind==="video"?media.poster:media.src,glass=site.theme.textSurface==="overlay-glass",black=chapter.surface==="black";
 const copy=<Reveal enabled={motion.enabled} kind="text" className={glass?"chapter-glass":""}><p className="eyebrow">{chapter.eyebrow}</p><div className="chapter-text"><h2>{chapter.title}</h2><ExpandableText body={chapter.body} extra={chapter.expandedBody} more={labels.readMore} less={labels.readLess}/></div></Reveal>;
 return <section className={"section project-chapter text-"+chapter.align+(glass?" narrative-chapter":"")}>{editorial?<EditorialBand entry={editorial} kind="project" copy={<><p className="eyebrow">{chapter.eyebrow}</p><h2>{chapter.title}</h2><ExpandableText body={chapter.body} extra={chapter.expandedBody} more={labels.readMore} less={labels.readLess}/></>}/>:glass?<div className={"chapter-narrative"+(black?" narrative-black":"")} style={black?undefined:{backgroundImage:"url("+background+")"}}>{copy}</div>:copy}<Gallery media={chapter.media} layout={chapter.layout} labels={labels} navigation={site.theme.galleryNavigation} motion={motion}/></section>
}
export function ProjectOverview({project,labels,motion}:{project:Project;labels:Site["labels"];motion:Site["motion"]}){
 const seen=new Set<string>();const media=[project.cover,...project.chapters.flatMap(c=>c.media)].filter(m=>{if(seen.has(m.src))return false;seen.add(m.src);return true});
 if(media.length<2)return null;
 return <section className="section project-chapter project-overview"><Reveal enabled={motion.enabled} kind="text" className="overview-copy"><p className="eyebrow">{labels.imagePreviews}</p><h2>{project.title}</h2></Reveal><Gallery media={media} layout="mosaic" labels={labels} motion={motion}/></section>
}
export function NextProject({project,labels}:{project:Project;labels:Site["labels"]}){
 return <Reveal enabled={site.motion.enabled} kind="media"><CinematicLink className="next-project" href={"/projects/"+project.slug} shared>{project.film?<FilmPlayer media={project.film} labels={site.filmLabels} motionEnabled={site.motion.enabled} interactive={false} className="next-film"/>:<MediaView media={project.cover}/>}<div className="hero-shade"/><div><p className="eyebrow">{labels.nextProject}</p><h2>{project.title}</h2><span>{project.location}</span></div></CinematicLink></Reveal>
}

