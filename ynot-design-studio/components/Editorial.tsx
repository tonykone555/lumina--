import Link from "next/link";
import {Icon} from "./Icon";
import type {Category,Project,Site,Chapter} from "../content/config";
import {MediaView} from "./MediaView";
import {Reveal} from "./Motion";
import {Gallery} from "./Gallery";
import {ExpandableText} from "./ExpandableText";

export function LineLink({href,label}:{href:string;label:string}){return <Link className="line-link" href={href}>{label}<Icon name="up-right"/></Link>}
export function StudioIntro({intro,motion}:{intro:Site["intro"];motion:Site["motion"]}){
 return <section id="studio" className="section studio-intro"><Reveal enabled={motion.enabled}><p className="eyebrow">{intro.eyebrow}</p><h2>{intro.title}</h2></Reveal><Reveal className="intro-detail" enabled={motion.enabled}><p>{intro.text}</p><div className="intro-links">{intro.links.map(l=><LineLink key={l.href+l.label} {...l}/>)}</div></Reveal></section>
}
export function ProjectCard({project,labels,large=false}:{project:Project;labels:Site["labels"];large?:boolean}){
 return <article className={"project-card "+(large?"large":"")}><Link href={"/projects/"+project.slug} aria-label={labels.viewProject+": "+project.title}><div className="card-media"><MediaView media={project.cover}/><div className="card-open" aria-hidden="true"><Icon name="up-right"/></div></div><div className="card-caption"><div><h3>{project.title}</h3><p>{project.location}</p></div><span className="card-category">{project.year||""}</span></div></Link></article>
}
export function CategorySection({category,projects,labels,motion,index}:{category:Category;projects:Project[];labels:Site["labels"];motion:Site["motion"];index:number}){
 const featured=projects.find(p=>p.slug===category.leadProject)||projects[0], remaining=projects.filter(p=>p.slug!==featured?.slug);
 return <section className={"section category category-"+category.layout+" "+(index%2?"alternate":"")} id={category.slug}>
 <div className="category-lead"><Reveal enabled={motion.enabled} className="category-copy"><p className="eyebrow">{category.eyebrow}</p><h2>{category.title}</h2><p>{category.description}</p><LineLink href={"/collections/"+category.slug} label={labels.viewCollection}/></Reveal>{featured&&<Reveal enabled={motion.enabled}><ProjectCard project={featured} labels={labels} large/></Reveal>}</div>
 <div className="category-grid">{remaining.map(p=><Reveal key={p.slug} enabled={motion.enabled}><ProjectCard project={p} labels={labels}/></Reveal>)}</div></section>
}
export function ProjectIndex({title,description,projects,labels,motion}:{title:string;description:string;projects:Project[];labels:Site["labels"];motion:Site["motion"]}){
 return <section className="section index-section"><p className="eyebrow">{labels.allProjects}</p><h1>{title}</h1><p className="index-description">{description}</p><div className="index-grid">{projects.map(p=><Reveal key={p.slug} enabled={motion.enabled}><ProjectCard project={p} labels={labels} large/></Reveal>)}</div></section>
}
export function ProjectChapter({chapter,labels,motion}:{chapter:Chapter;labels:Site["labels"];motion:Site["motion"]}){
 return <section className={"section project-chapter text-"+chapter.align}><Reveal enabled={motion.enabled}><p className="eyebrow">{chapter.eyebrow}</p><div className="chapter-text"><h2>{chapter.title}</h2><ExpandableText body={chapter.body} extra={chapter.expandedBody} more={labels.readMore} less={labels.readLess}/></div></Reveal><Reveal enabled={motion.enabled}><Gallery media={chapter.media} layout={chapter.layout} labels={labels}/></Reveal></section>
}
export function NextProject({project,labels}:{project:Project;labels:Site["labels"]}){
 return <Link className="next-project" href={"/projects/"+project.slug}><MediaView media={project.cover}/><div className="hero-shade"/><div><p className="eyebrow">{labels.nextProject}</p><h2>{project.title}</h2><span>{project.location} <Icon name="up-right"/></span></div></Link>
}
