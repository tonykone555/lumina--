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
  <h2 id="render-catalogue-title" className="full-tile-visually-hidden">Render catalogue.</h2>
  {villas.map((project,index)=>{const group=villaImages(project);return <div key={project.slug} aria-label={project.title} data-villa={project.slug} className={"render-catalogue-grid"+(index%2?" render-catalogue-mirror":"")} data-count={group.length}>
    {group.map(({photo,label},i)=>{const editorial=titleFor(label);const intro=index===0&&i===0;const image=<img src={photo.src} alt={photo.alt} title={photo.credit} loading="lazy" decoding="async" style={{objectPosition:photo.focus}}/>;return intro?<article className="render-catalogue-card catalogue-full-glass" key={photo.src} data-header-tone="dark">
     {image}<Reveal kind="media" enabled={site.motion.enabled} className="full-glass-tile">
      <div className="full-glass-copy"><p className="eyebrow">SELECTED VISUALS</p><h3>Render catalogue.</h3>
       <nav aria-label="Render catalogue"><Link href={"/portfolio/"+project.slug} aria-label={project.title+" — "+editorial}>{editorial}</Link><Link href="/portfolio">Portfolio</Link><Link href="/visualisation">Rendering services</Link></nav></div>
     </Reveal>
    </article>:<Link className="render-catalogue-card scroll-caption-tile" key={photo.src} href={"/portfolio/"+project.slug} aria-label={project.title+" — "+label} data-header-tone="dark">
      {image}<div className="render-catalogue-caption scroll-caption-face"><h3>{editorial}</h3><span>{project.title}</span></div>
    </Link>})}
   </div>})}
 </section>
}
