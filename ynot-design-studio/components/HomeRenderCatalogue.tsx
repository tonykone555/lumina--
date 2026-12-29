import Link from "next/link";
import {Fragment} from "react";
import {homeWorkflowGroups} from "../content/home-workflow";
import {portfolio, type PortfolioProject} from "../content/portfolio";
import selection from "../content/home-render-catalogue.json";
import {toneOrder} from "../content/visual-tone";
import {editorialTitle} from "../content/render-copy";
import "./HomeRenderCatalogue.css";
import {site} from "../content/config";
import {examples} from "../content/service-examples";
import {Reveal} from "./Motion";

const chapterMedia=new Set<string>([
 ...(site.homeChapters??[]).flatMap(ch=>[...((ch.tiles??[]).flatMap(t=>t.media?[t.media.src]:[])),...(ch.featureMedia?[ch.featureMedia.src]:[])]),
 ...(site.homeGlassInterludes??[]).map(glass=>glass.background.src),
 ...(site.nav.visuals??[]).map(v=>v.media.src),
 examples.interior.src,
]);
export function villaImages(project:PortfolioProject){
 const allPhotos=project.groups.flatMap(group=>group.media.map(photo=>({photo,label:group.title})));
 const distinct=allPhotos.filter(t=>!chapterMedia.has(t.photo.src));
 const all=distinct.length>=Math.min(2,allPhotos.length)?distinct:allPhotos;
 const selected=selection.filter(entry=>entry.project===project.slug).flatMap(entry=>{const match=all.find(t=>t.photo.src===entry.src);return match?[match]:[]});
 const seen=new Set(selected.map(t=>t.photo.src));
 const available=new Set(all.map(t=>t.photo.src));
 const diverse=project.groups.flatMap(group=>{const photo=group.media.find(m=>available.has(m.src)&&!seen.has(m.src));if(!photo)return [];seen.add(photo.src);return [{photo,label:group.title}]});
 const candidates=[...selected,...diverse,...all.filter(t=>!seen.has(t.photo.src))];
 const labels=new Set<string>(),chosen=new Set<string>();
 const varied=candidates.filter(t=>{if(labels.has(t.label)||chosen.has(t.photo.src))return false;labels.add(t.label);chosen.add(t.photo.src);return true});
 const images=[...varied,...candidates.filter(t=>!chosen.has(t.photo.src))].slice(0,2);
 return toneOrder(images,t=>t.photo);
}
function WorkflowMosaic({group,index,limit=group.tiles.length}:{group:typeof homeWorkflowGroups[number];index:number;limit?:number}){
 const tiles=group.tiles.slice(0,limit);
 return <div id={"workflow-"+group.id} aria-label={group.title} data-workflow={group.id} className={"render-catalogue-grid workflow-mosaic"+(index%2?" render-catalogue-mirror":"")} data-count={tiles.length}>
  {tiles.map((entry,i)=>i===0?<article key={entry.src} className="render-catalogue-card catalogue-full-glass workflow-intro" data-header-tone="dark">
   <img src={entry.src} alt={entry.alt} title={entry.credit} loading="lazy" decoding="async"/>
   <Reveal kind="media" enabled={site.motion.enabled} className="full-glass-tile">
    <div className="full-glass-copy"><p className="eyebrow">{group.eyebrow}</p><h3>{group.title}</h3><p>{group.description}</p><nav aria-label={group.title}><Link href={group.href}>{group.action}</Link></nav><span className="workflow-credit">Illustrative stock photography</span></div>
   </Reveal>
  </article>:<Link key={entry.src} href={entry.href} aria-label={entry.title} className="render-catalogue-card scroll-caption-tile workflow-photo" data-header-tone="dark">
   <img src={entry.src} alt={entry.alt} title={entry.credit} loading="lazy" decoding="async"/>
   <div className="render-catalogue-caption scroll-caption-face"><h3>{entry.title}</h3><span>Workflow reference · stock photography</span></div>
  </Link>)}
 </div>
}
export function HomeRenderCatalogue(){
 // The homepage is a short editorial preview; the full eight galleries remain in /portfolio.
 const featured=new Set(["villa-amaya","villa-albinoni-sierra-blanca","oasis-villa-riyadh"]);
 const villas=toneOrder(portfolio.filter(project=>featured.has(project.slug)),p=>p.cover);
 const workflows=[{index:0,limit:3},{index:4,limit:2},{index:1,limit:3}];
 const seenTitles=new Map<string,number>();
 const titleFor=(label:string)=>{const i=seenTitles.get(label)??0;seenTitles.set(label,i+1);return editorialTitle(label,i)};
 return <section id="render-catalogue" className="home-render-catalogue" aria-labelledby="render-catalogue-title" data-header-tone="light">
  <h2 id="render-catalogue-title" className="full-tile-visually-hidden">Render catalogue.</h2>
  {villas.map((project,index)=>{const group=villaImages(project);const workflow=workflows[index];return <Fragment key={project.slug}><div aria-label={project.title} data-villa={project.slug} className={"render-catalogue-grid"+(index%2?" render-catalogue-mirror":"")+(index===0?" opening-render-group":"")} data-count={group.length}>
    {group.map(({photo,label},i)=>{const editorial=titleFor(label);const intro=index===0&&i===0;const image=<img src={photo.src} alt={photo.alt} title={photo.credit} loading="lazy" decoding="async" style={{objectPosition:photo.focus}}/>;return intro?<article className="render-catalogue-card catalogue-full-glass" key={photo.src} data-header-tone="dark">
     {image}<Reveal kind="media" enabled={site.motion.enabled} className="full-glass-tile">
      <div className="full-glass-copy"><p className="eyebrow">SELECTED VISUALS</p><h3>Render catalogue.</h3>
       <nav aria-label="Render catalogue"><Link href={"/portfolio/"+project.slug} aria-label={project.title+" — "+editorial}>{editorial}</Link><Link href="/portfolio">Portfolio</Link><Link href="/visualisation">Rendering services</Link></nav></div>
     </Reveal>
    </article>:<Link className="render-catalogue-card scroll-caption-tile" key={photo.src} href={"/portfolio/"+project.slug} aria-label={project.title+" — "+label} data-header-tone="dark">
      {image}<div className="render-catalogue-caption scroll-caption-face"><h3>{editorial}</h3><span>{project.title}</span></div>
    </Link>})}
   </div>{workflow&&<WorkflowMosaic group={homeWorkflowGroups[workflow.index]} index={index} limit={workflow.limit}/>}</Fragment>})}
  <WorkflowMosaic group={homeWorkflowGroups[6]} index={3} limit={2}/>
 </section>
}
