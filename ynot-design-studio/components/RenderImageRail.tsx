import {Gallery} from "./Gallery";
import {site,type Media} from "../content/config";
import {portfolio} from "../content/portfolio";
import "./VisualBalance.css";

export function RenderImageRail({title="Details in focus",exclude=[],focus="all"}:{title?:string;exclude?:string[];focus?:"all"|"interior"|"exterior"}){
 const used=new Set(exclude);
 const media:Media[]=[];
 for(const p of portfolio){
  const groups=p.groups.filter(g=>focus==="all"||(focus==="exterior"?g.title==="Exterior & terraces":g.title!=="Exterior & terraces"));
  // Pick a different reference from each archive, never repeat a displayed tile.
  const g=groups.find(g=>g.media.length>2)??groups[0];
  const photo=g?.media.find((m,i)=>i>=2&&!used.has(m.src))??g?.media.find(m=>!used.has(m.src));
  if(photo){used.add(photo.src);media.push({...photo,caption:p.title+" · "+(g?.title??p.category)})}
 }
 if(media.length<2)return null;
 return <section className="quiet-render-rail" aria-label={title} data-header-tone="light">
  <header><h2>{title}</h2><span>Swipe to explore</span></header>
  <Gallery media={media.slice(0,7)} layout="slide" labels={site.labels} motion={site.motion}/>
 </section>
}
