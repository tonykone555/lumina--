import {notFound} from "next/navigation";
import {site,categoryFor,categoryProjects} from "../../../content/config";
import {ProjectIndex} from "../../../components/Editorial";
export function generateStaticParams(){return site.categories.map(c=>({slug:c.slug}))}
export async function generateMetadata({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const cat=categoryFor(slug);return cat?{title:cat.title,description:cat.description}:{}}
export default async function Collection({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const cat=categoryFor(slug);if(!cat)notFound();return <ProjectIndex title={cat.title} description={cat.description} projects={categoryProjects(cat.slug)} labels={site.labels} motion={site.motion} opening={site.collectionOpenings?.[slug]} editorial={site.editorialPalettes?.[slug]}/>}

