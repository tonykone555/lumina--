import Link from "next/link";
import {notFound} from "next/navigation";
import {site} from "../../../content/config";
import {referenceSlug} from "../../../content/reference";
import {MediaView} from "../../../components/MediaView";
import {Reveal} from "../../../components/Motion";
const items=site.homeEditorial?.references?.items??[];
export function generateStaticParams(){return items.map(item=>({slug:referenceSlug(item.media.src)}))}
export async function generateMetadata({params}:{params:Promise<{slug:string}>}){const {slug}=await params;return {title:items.find(item=>referenceSlug(item.media.src)===slug)?.title??"Interior photography"}}
export default async function Photo({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;const item=items.find(i=>referenceSlug(i.media.src)===slug);if(!item)notFound();
 return <section className="reference-detail"><div className="reference-detail-heading"><Link href="/interior-studies">Interior studies</Link><h1>{item.title}</h1><p>Photograph by {item.photographer}. Independent photographic reference, not a YNOT commission.</p></div><div className="reference-detail-photo"><MediaView media={item.media} priority/></div><div className="reference-detail-related"><h2>More interior photography</h2><div>{items.filter(i=>i!==item).map(i=><Reveal key={i.media.src} kind="card" enabled={site.motion.enabled}><Link href={"/interior-studies/"+referenceSlug(i.media.src)}><MediaView media={i.media}/><p>{i.title}</p></Link></Reveal>)}</div></div></section>
}
