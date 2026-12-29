import Link from "next/link";
import {portfolio, type PortfolioProject} from "../content/portfolio";
import selection from "../content/home-render-catalogue.json";
import {toneOrder} from "../content/visual-tone";
import {editorialTitle} from "../content/render-copy";
import "./HomeRenderCatalogue.css";
import {site} from "../content/config";
import {Reveal} from "./Motion";

function villaImages(project:PortfolioProject){
 const all=project.groups.flatMap(group=>group.media.map(photo=>({photo,label:group.title})));
 const selected=selection.filter(entry=>entry.project===project.slug).flatMap(entry=>{const match=all.find(t=>t.photo.src===entry.src);return match?[match]:[]});
 const seen=new Set(selected.map(t=>t.photo.src));
 const diverse=project.groups.flatMap(group=>{const photo=group.media.find(m=>!seen.has(m.src));if(!photo)return [];seen.add(photo.src);return [{photo,label:group.title}]});
 const images=[...selected,...diverse,...all.filter(t=>!seen.has(t.photo.src))].slice(0,6);
 return toneOrder(images,t=>t.photo);
}
export function HomeRenderCatalogue(){
 const villas=toneOrder(portfolio.filter(project=>project.slug!=="selected-visuals"),p=>p.cover);
 const seenTitles=new Map<string,number>();
 const titleFor=(label:string)=>{const i=seenTitles.get(label)??0;seenTitles.set(label,i+1);return editorialTitle(label,i)};
 return <section id="render-catalogue" className="home-render-catalogue" aria-labelledby="render-catalogue-title" data-header-tone="light">
  <header className="render-catalogue-heading render-catalogue-bubble">
   <Reveal className="glass-message-group" kind="media" enabled={site.motion.enabled}><div className="glass-message-card message-from-left"><p className="eyebrow">SELECTED VISUALS</p><h2 id="render-catalogue-title">Render catalogue.</h2></div>
   <nav className="glass-message-card glass-message-action message-from-right" aria-label="Render catalogue"><Link href="/portfolio">Portfolio</Link><Link href="/visualisation">Rendering services</Link></nav></Reveal>
  </header>
  {villas.map((project,index)=>{const group=villaImages(project);return <div key={project.slug} aria-label={project.title} data-villa={project.slug} className={"render-catalogue-grid"+(index%2?" render-catalogue-mirror":"")} data-count={group.length}>
    {group.map(({photo,label})=><Link className="render-catalogue-card scroll-caption-tile" key={photo.src} href={"/portfolio/"+project.slug} aria-label={project.title+" — "+label} data-header-tone="dark">
     <img src={photo.src} alt={photo.alt} title={photo.credit} loading="lazy" decoding="async" style={{objectPosition:photo.focus}}/>
     <div className="render-catalogue-caption scroll-caption-face"><h3>{titleFor(label)}</h3><span>{project.title}</span></div>
    </Link>)}
   </div>})}
 </section>
}
