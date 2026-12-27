import {notFound} from "next/navigation";
import Link from "next/link";
import {site} from "../../content/config";
import {MediaView} from "../../components/MediaView";
import {Reveal} from "../../components/Motion";
export const metadata={title:site.catalogueShowcase?.title??"Catalogue",description:site.catalogueShowcase?.description};
export default function SmartMirrorCatalogue(){
 const catalogue=site.catalogueShowcase;if(!catalogue)notFound();
 return <section className="mirror-catalogue-page" data-header-tone="light" aria-labelledby="mirror-catalogue-title">
 <div className="mirror-catalogue-heading">
  <Reveal kind="text" enabled={site.motion.enabled}><p>YNOT / Studio catalogue</p><h1 id="mirror-catalogue-title">{catalogue.title}</h1></Reveal>
  <Reveal kind="text" enabled={site.motion.enabled}><p>{catalogue.description}</p></Reveal>
 </div>
 <div className={"mirror-catalogue-grid mirror-catalogue-count-"+catalogue.items.length}>{catalogue.items.map((item,i)=><Reveal key={item.href} kind="card" enabled={site.motion.enabled} delay={(i%3)*70} className="mirror-catalogue-card">
 <Link href={item.href} aria-label={"View "+item.title+" in the YNOT catalogue"}>{item.gallery?.length?<div className="mirror-catalogue-photos"><MediaView media={item.media}/>{item.gallery.map(media=><MediaView key={media.src} media={media}/>)}</div>:<MediaView media={item.media}/>}<div className="mirror-catalogue-detail"><h2>{item.title}</h2><p>{item.description}</p><small>View product on YNOT</small></div></Link>{item.sourceLink&&<Link className="mirror-catalogue-original" href={item.sourceLink.href}>{item.sourceLink.label}</Link>}
 </Reveal>)}</div>
 <div className="mirror-catalogue-back"><Link href="/#smart-mirrors">Return to Design Studio</Link><Link href="https://ynotworld.app/worlds">Explore YNOT</Link></div>
 </section>
}
