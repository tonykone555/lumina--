import {notFound} from "next/navigation";
import {site} from "../../../content/config";
import {aurelProductHref} from "../../../components/aurel-catalogue";
import {AurelPhotoCatalogue} from "../../../components/AurelPhotoCatalogue";
import {RetailRoomDemo} from "../../../components/RetailRoomDemo";
import {RoomDesigner} from "../../../components/RoomDesigner";
import "../../../components/MaisonAurel.css";
export const metadata={title:"Maison Aurel — concept furniture store",description:"A working example of a furniture catalogue with an integrated room photo visualiser.",robots:{index:false,follow:true}};
export default function MaisonAurel(){
 const config=site.configurator;if(!config?.compositor)notFound();
 const ids=["sofa","table","light","floor-lamp","accent-table"];
 const groups=ids.flatMap(id=>{const g=config.groups.find(g=>g.id===id);if(!g)return[];const options=g.options.filter(o=>!!o.sprite&&!!o.product);return options.length?[{id:g.id,label:g.label,options}]:[]});
 if(!groups.length)notFound();
 const collection=site.furniture?.items.slice(0,8)||[];
 const lights=groups.find(g=>g.id==="light")?.options.filter(o=>["opal","smoke","lenox-globe","rattan","lava","liorvane"].includes(o.id))??[];
 return <div className="aurel-site" data-header-tone="light">
 <header className="aurel-header"><a className="aurel-brand" href="#aurel-home">MAISON AUREL</a><nav aria-label="Maison Aurel navigation"><a href="#aurel-product-catalogue">Collection</a><a href="#room-showroom">Visualise in your room</a></nav></header>
 <section className="aurel-hero" id="aurel-home"><img src="/architecture/pine-interior-01.webp" alt="Sunlit Mediterranean interior concept"/><div><p>OBJECTS FOR LIVING</p><h1>Considered.<br/>Collected.</h1><a href="#aurel-collection">Discover the collection</a><a className="aurel-hero-secondary" href="#room-showroom">See it in your room</a></div></section>
 <RetailRoomDemo groups={groups}/>
 <div className="aurel-opening-note"><span>MAISON AUREL</span><p>A collection inspired by natural materials, soft forms and the spaces we call home.</p></div>
 <section id="aurel-collection" className="aurel-collection"><header><p>THE COLLECTION</p><h2>Objects of everyday life.</h2><a href="#design-your-room">Try the room visualiser</a></header><div className="aurel-mosaic">{collection.map((item,i)=><article key={item.title} data-large={i===4||i===5}><img src={item.media.poster||item.media.src} alt={item.title} loading="lazy"/><div><small>{item.description}</small><h3>{item.title}</h3></div></article>)}<a className="aurel-editorial-tile" href="#design-your-room"><small>THE ROOM VISUALISER</small><h3>See it in<br/>your room.</h3><span>Upload a photo and try different pieces.</span></a></div></section>
 <section className="aurel-product-related aurel-light-collection" id="aurel-lighting"><header><p>THE LIGHTING COLLECTION</p><h2>Light above you.</h2><p>Choose a pendant to explore its product page and try it in a real room.</p></header><div>{lights.map(o=><a href={aurelProductHref("light",o.id)} key={o.id}><img src={o.product!.image} alt={o.label} loading="lazy"/><span>{o.label}</span></a>)}</div></section>
 <AurelPhotoCatalogue groups={groups}/>
 <section className="aurel-integration-banner"><img src="/configurator/villa-base.webp" alt="Example interior with furniture and material options" loading="lazy"/><div><p>MAKE IT YOURS</p><h2>Imagine it at home.</h2><p>Start with a picture of your room and explore different pieces from the visualiser catalogue.</p><a href="#design-your-room">See it in your room</a></div></section>
 <section id="design-your-room" className="aurel-designer" aria-label="Integrated room visualiser"><RoomDesigner groups={groups} sample={config.compositor.stoneScene} embedded/></section>
 <footer className="aurel-footer"><strong>MAISON AUREL</strong><small>Original YNOT Studio concept storefront. Furniture visuals and layout previews are illustrative; this is not a live retail business.</small><a href="/websites">Explore YNOT website design</a><a href="/work-with-us?service=integration">Integrate this on your website</a></footer>
 </div>
}

