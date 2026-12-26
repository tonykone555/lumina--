import Link from "next/link";
import {notFound} from "next/navigation";
import {site,projectFor,categoryFor} from "../../../content/config";
import {ProjectHero} from "../../../components/Hero";
import {ProjectChapter,ProjectOverview,NextProject} from "../../../components/Editorial";
import {Reveal} from "../../../components/Motion";
export function generateStaticParams(){return site.projects.map(p=>({slug:p.slug}))}
export async function generateMetadata({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const p=projectFor(slug);return p?{title:p.title,description:p.summary}:{}}
export default async function ProjectPage({params}:{params:Promise<{slug:string}>}){const {slug}=await params,p=projectFor(slug);if(!p)notFound();const cat=categoryFor(p.category)!;const next=p.next?projectFor(p.next):undefined;return <><ProjectHero project={p} categoryTitle={cat.title} exploreLabel={site.labels.exploreProject} filmLabels={site.filmLabels} motion={site.motion}/><div className="breadcrumb section" id="project-intro"><Link href="/projects">{site.labels.allProjects}</Link><span> / </span><Link href={"/collections/"+cat.slug}>{cat.title}</Link><span> / {p.title}</span></div><section className="section project-summary"><Reveal kind="text" enabled={site.motion.enabled}><p className="eyebrow">{p.title} · {p.location}</p><h2>{p.summary}</h2><p>{site.brand.conceptNotice}</p>{site.experience?.scenes.some(scene=>scene.projectSlug===p.slug)&&<Link className="line-link" href={"/experience#"+p.slug}>Explore the space</Link>}</Reveal></section>{p.chapters.map((chapter,i)=><ProjectChapter chapter={chapter} labels={site.labels} motion={site.motion} key={i}/>) }{site.theme.projectOverview==="mosaic"&&<ProjectOverview project={p} labels={site.labels} motion={site.motion}/>} {next&&<NextProject project={next} labels={site.labels}/>}</>}

