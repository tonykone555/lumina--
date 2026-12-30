import Link from "./StudioLink";
import {portfolio} from "../content/portfolio";
import "./EditorialStudio.css";

const ordered=["villa-albinoni-sierra-blanca","curved-villa","villa-amaya","zagaleta-a-14","oasis-villa-riyadh","riyadh-villa","villa-safia","selected-visuals"];
const coverSelections:Record<string,string>={"villa-albinoni-sierra-blanca":"/portfolio/villa-albinoni-sierra-blanca/exterior-and-terraces-8d20fc7c313a.webp","curved-villa":"/portfolio/curved-villa/exterior-and-terraces-e03990507450.webp","villa-amaya":"/portfolio/villa-amaya/arrival-and-living-spaces-806b8ee59a31.webp","zagaleta-a-14":"/portfolio/zagaleta-a-14/exterior-and-terraces-ea5938eb9532.webp","oasis-villa-riyadh":"/portfolio/oasis-villa-riyadh/exterior-and-terraces-e92447298068.webp","riyadh-villa":"/portfolio/riyadh-villa/exterior-and-terraces-787736a8f35c.webp"};
const references=ordered.flatMap(slug=>{const p=portfolio.find(x=>x.slug===slug);return p?[{title:p.title,subtitle:p.category,href:"/portfolio/"+p.slug,media:p.groups.flatMap(g=>g.media).find(m=>m.src===coverSelections[slug])??p.cover}]:[]});
const luma={title:"Casa Luma",subtitle:"Interactive architectural concept · YNOT Studio",href:"/interactive-villas/cutaway.html",media:{src:"/experience-previews/cinematic.webp",alt:"Aerial view of the original Casa Luma concept residence",credit:"Original YNOT Studio concept visualisation; not a completed building."}};
export function SelectedProjectGrid({featured=false,limit,locale="en"}:{featured?:boolean;limit?:number;locale?:"en"|"fr"}){
 const all=featured?[luma,...references.slice(0,5)]:[luma,...references]; const cards=limit?all.slice(0,limit):all;
 return <div className={"studio-project-index "+(featured?"studio-project-featured":"studio-project-full")+(limit?" agency-project-shortlist":"")}>
  {cards.map((p,i)=><Link key={p.href} href={p.href} className="studio-project-entry" aria-label={(locale==="fr"?"Explorer ":"Explore ")+p.title}>
   <figure className="studio-project-image"><img src={p.media.src} alt={p.media.alt} title={p.media.credit} loading={i<2&&!featured?"eager":"lazy"} decoding="async"/></figure>
   <div className="studio-project-caption"><h3>{p.title}</h3><p>{locale==="fr"?(p===luma?"Concept architectural interactif · YNOT Studio":"Référence de visualisation architecturale"):p.subtitle}</p></div>
  </Link>)}
 </div>
}
