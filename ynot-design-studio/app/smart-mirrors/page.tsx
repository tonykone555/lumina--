import {notFound} from "next/navigation";
import Link from "next/link";
import {site} from "../../content/config";
import {MediaView} from "../../components/MediaView";
import {Reveal} from "../../components/Motion";
export const metadata={title:site.catalogueShowcase?.title??"Catalogue",description:site.catalogueShowcase?.description};
export default function SmartMirrorCatalogue(){
 const catalogue=site.catalogueShowcase;if(!catalogue)notFound();
 return <section className="mirror-catalogue-page mirror-editorial-page" data-header-tone="light" aria-labelledby="mirror-catalogue-title">
 <div className="mirror-catalogue-heading">
  <Reveal kind="text" enabled={site.motion.enabled}><p>YNOT / Studio catalogue</p><h1 id="mirror-catalogue-title">{catalogue.title}</h1></Reveal>
  <Reveal kind="text" enabled={site.motion.enabled}><p>{catalogue.description}</p></Reveal>
 </div>
 <div className="mirror-editorial-products">{catalogue.items.map((item,i)=><article key={item.href} className="mirror-editorial-product" data-header-tone="light" aria-labelledby={"mirror-product-"+i}>
  <Reveal kind="media" enabled={site.motion.enabled} className="mirror-editorial-media"><Link href={item.href} aria-label={"View "+item.title+" in the YNOT catalogue"}><MediaView media={item.media}/></Link></Reveal>
  <Reveal kind="text" enabled={site.motion.enabled} className="mirror-editorial-copy">
    <p className="eyebrow">Integrated mirror television</p><h2 id={"mirror-product-"+i}>{item.title}</h2><p>{item.description}</p>
    {item.features?.length?<ul className="mirror-editorial-features" aria-label="Product features">{item.features.map(feature=><li key={feature}>{feature}</li>)}</ul>:null}
    <div className="mirror-editorial-links"><Link href={item.href}>View product on YNOT</Link>{item.sourceLink&&<Link href={item.sourceLink.href}>{item.sourceLink.label}</Link>}</div>
  </Reveal>
  {item.gallery?.length?<div className="mirror-editorial-gallery">{item.gallery.map(media=><Reveal kind="media" enabled={site.motion.enabled} key={media.src}><MediaView media={media}/></Reveal>)}</div>:null}
 </article>)}</div>
 <div className="mirror-catalogue-back"><Link href="/#smart-mirrors">Return to Design Studio</Link><Link href="https://ynotworld.app/worlds">Explore YNOT</Link></div>
 </section>
}
