import {notFound} from "next/navigation";
import {aurelGroups,aurelProductHref} from "../../../../../../components/aurel-catalogue";
import {AurelProductGallery} from "../../../../../../components/AurelProductGallery";
import {AurelProductActions} from "../../../../../../components/AurelProductActions";
import {RoomDesigner} from "../../../../../../components/RoomDesigner";
import {euro} from "../../../../../../components/room-designer-engine";
import "../../../../../../components/MaisonAurel.css";
type Params={group:string;choice:string};
const selection=(p:Params)=>{const groups=aurelGroups(),group=groups.find(g=>g.id===p.group),option=group?.options.find(o=>o.id===p.choice);return {groups,group,option}};
export function generateStaticParams(){return aurelGroups().flatMap(g=>g.options.map(o=>({group:g.id,choice:o.id})))}
export async function generateMetadata({params}:{params:Promise<Params>}){const {option}=selection(await params);return {title:option?option.label+" | Maison Aurel":"Maison Aurel",description:"Furniture and lighting product page with an interactive room visualiser.",robots:{index:false,follow:true}}}
export default async function Product({params}:{params:Promise<Params>}){
 const p=await params,{groups,group,option}=selection(p);if(!group||!option?.product)notFound();
 const product=option.product,related=group.options.filter(o=>o.id!==option.id).slice(0,5),isLight=group.id==="light"||group.id==="floor-lamp";
 return <div className="aurel-site aurel-product-page" data-header-tone="light">
 <header className="aurel-header"><a className="aurel-brand" href="/website-demo/maison-aurel">MAISON AUREL</a><nav aria-label="Maison Aurel navigation"><a href="/website-demo/maison-aurel#aurel-product-catalogue">Collection</a><a href="#design-your-room">Try in room</a></nav></header>
 <AurelProductGallery groups={groups} group={group.id} choice={option.id} image={product.image} title={product.title}/>
 <section className="aurel-product-editorial"><div><p>{group.label.toUpperCase()} COLLECTION</p><h1>{option.label}</h1><p className="aurel-product-description">{option.description}</p><small>Product reference · example storefront</small></div><div className="aurel-product-purchase"><strong>{euro(product.priceCents)}</strong><small>Reference price · availability not confirmed</small><AurelProductActions groups={groups} group={group.id} choice={option.id}/></div></section>
 <section className="aurel-product-integrated" id="design-your-room"><div className="aurel-product-integrated-title"><p>THE ROOM EXPERIENCE</p><h2>{isLight?"Find the right light.":"Find the right place."}</h2><p>{isLight?"Visualise the fixture at home. Try different rooms, adjust placement and compare the result.":"Visualise the piece in a real home. Adjust position, scale and compare the result."}</p></div><RoomDesigner groups={groups} sample="/configurator/empty-stone.webp" embedded preset={{group:group.id,choice:option.id}}/></section>
 <section className="aurel-product-related"><header><p>EXPLORE THE COLLECTION</p><h2>Other pieces.</h2></header><div>{related.map(o=><a href={aurelProductHref(group.id,o.id)} key={o.id}><img src={o.product!.image} alt={o.label} loading="lazy"/><span>{o.label}</span></a>)}</div></section>
 <footer className="aurel-footer"><strong>MAISON AUREL</strong><small>Original YNOT Studio demo store. Product references and visualisation are illustrative; confirm exact dimensions, colour and safety specifications before purchase or installation. No orders or payments.</small><a href="/website-demo/maison-aurel">Explore the collection</a><a href="/work-with-us?service=integration">Integrate this on your website</a></footer>
 </div>
}
