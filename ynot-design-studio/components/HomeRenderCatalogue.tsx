import Link from "next/link";
import {Fragment} from "react";
import {RenderImageRail} from "./RenderImageRail";
import {ImageStatement} from "./ImageStatement";
import {portfolio} from "../content/portfolio";
import selection from "../content/home-render-catalogue.json";
import {toneOrder} from "../content/visual-tone";
import "./HomeRenderCatalogue.css";

export function HomeRenderCatalogue(){
 const choices=selection.flatMap(entry=>{
  const project=portfolio.find(p=>p.slug===entry.project);
  const photo=project?.groups.flatMap(g=>g.media).find(m=>m.src===entry.src);
  return project&&photo?[{project,photo,label:entry.label,statement:entry.statement}]:[];
 });
 // The same layout remains usable for a different client portfolio.
 const fallback=portfolio.map(project=>({project,photo:project.cover,label:project.category,statement:undefined}));
 const source=choices.length?choices:fallback;
 const captions=source.map(t=>t.statement).filter(Boolean);
 const tiles=toneOrder(source,t=>t.photo).map((t,i)=>({...t,statement:i%6===0?captions[Math.floor(i/6)]:undefined}));
 return <section id="render-catalogue" className="home-render-catalogue" aria-labelledby="render-catalogue-title" data-header-tone="light">
  <header className="render-catalogue-heading">
   <div><p className="eyebrow">SELECTED VISUALS</p><h2 id="render-catalogue-title">Render catalogue.</h2><p>Interiors, residences and the details in between.</p></div>
   <nav aria-label="Render catalogue"><Link href="/portfolio">Full portfolio</Link><Link href="/visualisation">Rendering services</Link></nav>
  </header>
  {Array.from({length:Math.ceil(tiles.length/6)},(_,index)=>{
   const group=tiles.slice(index*6,index*6+6);
   return <Fragment key={index}><div className={"render-catalogue-grid"+(index%2?" render-catalogue-mirror":"")} data-count={group.length}>
    {group.map(({project,photo,label,statement})=><Link className="render-catalogue-card" key={photo.src} href={"/portfolio/"+project.slug} aria-label={project.title+" — "+label} data-header-tone="dark">
     <img src={photo.src} alt={photo.alt} title={photo.credit} loading="lazy" decoding="async" style={{objectPosition:photo.focus}}/>
     <div className="render-catalogue-caption"><h3>{project.title}</h3><span>{label}</span></div><ImageStatement text={statement}/>
    </Link>)}
   </div>{index===1&&<RenderImageRail title="Details in focus" exclude={tiles.map(tile=>tile.photo.src)} focus="interior"/>}</Fragment>
  })}
  <p className="render-catalogue-credit">Selected visual references. Original project and image credits are included in each gallery.</p>
 </section>
}
