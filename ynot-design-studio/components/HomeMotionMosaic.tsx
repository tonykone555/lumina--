import Link from "./StudioLink";
import {site,type Media} from "../content/config";
import {portfolio} from "../content/portfolio";
import {toneOrder} from "../content/visual-tone";
import {editorialTitle} from "../content/render-copy";
import {homeWorkflowGroups,additionalWorkflowPhotos as extra} from "../content/home-workflow";
import {photos,services} from "./HomeDigitalCapabilities";
import {villaImages} from "./HomeRenderCatalogue";
import {productionStages} from "./ProductionProcess";
import {Reveal} from "./Motion";
import {FilmPlayer} from "./FilmPlayer";
import {HomeEditorialRail} from "./HomeEditorialRail";
import {FeaturedRenderSlideshow} from "./FeaturedRenderSlideshow";
import {marbellaRailStock} from "../content/home-rail-visuals";
import showreels from "../content/showreels.json";
import "./HomeRenderCatalogue.css";
import "./HomeMotionMosaic.css";

type Tile={
 id?:string; src:string; alt:string; credit?:string; focus?:string;
 title:string; subtitle?:string; href:string;
 eyebrow?:string; summary?:string; links?:{href:string;label:string}[]; glass?:boolean; note?:string;
};
type Reel={title:string;media:Media;href?:string};

function Still({tile}:{tile:Tile}){
 const picture=<img src={tile.src} alt={tile.alt} title={tile.credit} loading="lazy" decoding="async" style={{objectPosition:tile.focus}}/>;
 if(tile.glass)return <article id={tile.id} className="render-catalogue-card catalogue-full-glass home-rhythm-still" data-header-tone="dark">{picture}
  <Reveal kind="media" enabled={site.motion.enabled} className="full-glass-tile">
   <div className="full-glass-copy">{tile.eyebrow&&<p className="eyebrow">{tile.eyebrow}</p>}<h3>{tile.title}</h3>{tile.summary&&<p>{tile.summary}</p>}
    <nav aria-label={tile.title}>{(tile.links??[{href:tile.href,label:"Explore"}]).map(link=><Link key={link.href} href={link.href}>{link.label}</Link>)}</nav>{tile.note&&<span className="home-rhythm-credit">{tile.note}</span>}
   </div>
  </Reveal>
 </article>;
 return <Link id={tile.id} className="render-catalogue-card scroll-caption-tile home-rhythm-still" href={tile.href} aria-label={tile.title+(tile.subtitle?" — "+tile.subtitle:"")} data-header-tone="dark">{picture}
  <div className="render-catalogue-caption scroll-caption-face"><h3>{tile.title}</h3>{tile.subtitle&&<span>{tile.subtitle}</span>}</div>
 </Link>;
}

function workflowTiles(index:number,limit:number):Tile[]{
 const group=homeWorkflowGroups[index];
 // Use varied creative-work imagery instead of repeating several near-identical portraits from one shoot.
 const entries=index===0?[extra.mood,homeWorkflowGroups[3].tiles[0],group.tiles[1]]:index===5?[group.tiles[0],group.tiles[2]]:group.tiles.slice(0,limit);
 return entries.map((entry,i)=>i===0?{
  ...entry,id:"workflow-"+group.id,title:group.title,eyebrow:group.eyebrow,summary:group.description,href:group.href,
  links:[{href:group.href,label:group.action}],glass:true,note:"Illustrative stock photography"
 }:{...entry,subtitle:"Workflow reference · stock photography"});
}

function homeStills():Tile[]{
 const capability:Tile[]=[
  {...photos.render,title:"Digital design for your brand.",id:"digital-capabilities",href:"/digital-design",glass:true,eyebrow:"WHAT WE CREATE FOR YOU",summary:"Renders, films and interactive experiences.",links:[{href:"/digital-design",label:"Explore services"},{href:"/project-studio",label:"Start a project"}]},
  {...services[2].media,title:services[2].title,subtitle:services[2].detail,href:services[2].href},
  {...site.editorialPalettes!.horizonte.detail!.media,title:"Digital design, from the model.",subtitle:"Bespoke architectural websites",href:"/websites"},
  {...site.editorialPalettes!.furniture.detail!.media,title:"Material and craftsmanship",subtitle:"Design studies · illustrative imagery",href:"/interior-studies"}
 ];
 const featured=new Set(["villa-amaya","villa-albinoni-sierra-blanca","oasis-villa-riyadh"]);
 const villas=toneOrder(portfolio.filter(project=>featured.has(project.slug)),p=>p.cover);
 const workflow=[{index:0,limit:3},{index:5,limit:2},{index:1,limit:3}];
 const seenTitles=new Map<string,number>();
 const catalogue=villas.flatMap((project,index)=>{
  const group:Tile[]=villaImages(project).map(({photo,label},i)=>{
   const n=seenTitles.get(label)??0;seenTitles.set(label,n+1);
   const title=editorialTitle(label,n),href="/portfolio/"+project.slug;
   return index===0&&i===0?{...photo,id:"render-catalogue",title:"Render catalogue.",eyebrow:"SELECTED VISUALS",href,glass:true,links:[{href,label:title},{href:"/portfolio",label:"Portfolio"},{href:"/visualisation",label:"Rendering services"}]}:{...photo,title,subtitle:project.title,href};
  });
  const w=workflow[index];return [...group,...(w?workflowTiles(w.index,w.limit):[])];
 });
 const process:Tile[]=productionStages.map((stage,index)=>{
  const m=stage.media[0];
  const photo=index===3?site.editorialPalettes!.films.detail!.media:{src:m.kind==="video"?(m.poster??m.src):m.src,alt:m.alt,credit:m.credit,focus:m.focus};
  return {...photo,id:index===0?"production-process":undefined,title:stage.title,eyebrow:index===0?"HOW WE WORK":undefined,summary:stage.summary,href:stage.href,glass:true,links:[{href:stage.href,label:stage.action},...(index===0?[{href:"/process",label:"Full process"}]:[])]};
 });
 return [...capability,...catalogue,...workflowTiles(2,2),...process];
}

function reel(slug:string):Reel{
 const item=showreels.find(entry=>entry.slug===slug)!;
 return {title:item.title,media:item.media as Media,href:"/showreels#"+slug};
}
function archived(src:string):Reel{
 const entry=site.archiveFilms!.items.find(item=>item.media.src===src)!;
 return {title:entry.title,media:entry.media,href:"/showreels"};
}
function projectFilm(slug:string):Reel{
 const project=site.projects.find(p=>p.slug===slug)!;
 return {title:project.title,media:project.film!};
}
const reels:Reel[]=[
 reel("interior-visions"),
 projectFilm("casa-marea"),
 reel("people-in-motion"),
 archived("/films/real-villa-walkthrough.mp4"),
 archived("/films/suite-walkthrough.mp4"),
 reel("details-and-living"),
 reel("casa-luma"),
 projectFilm("atelier-luz")
];
function MotionPanel({entry}:{entry:Reel}){
 const film=<FilmPlayer media={entry.media} labels={site.filmLabels} automatic motionEnabled={site.motion.enabled} interactive={false}/>;
 return <section className="home-rhythm-video" data-home-film={entry.media.src} aria-label={entry.title} data-header-tone="dark" title={entry.media.credit}>{entry.href?<Link href={entry.href} aria-label={"Explore "+entry.title}>{film}</Link>:film}</section>;
}
const editorialRails:Record<number,{eyebrow:string;title:string;detail:string;href:string;action:string;tone:"light"|"dark"}>={
 2:{eyebrow:"DESIGN WORKFLOW",title:"Ideas, developed together.",detail:"A shared vision, brought to life digitally.",href:"/process",action:"Our process",tone:"light"},
 5:{eyebrow:"COLOUR & MATERIAL",title:"Every detail changes the feeling.",detail:"Explore textures, finishes and furniture before deciding.",href:"/configurator",action:"Explore finishes",tone:"dark"},
 7:{eyebrow:"DIGITAL PRODUCTION",title:"From the design to the experience.",detail:"Visuals, films and interactive content for your website.",href:"/digital-design",action:"Discover our services",tone:"light"}
};
// Distinct approved Marbella-area render views and licensed local photography.
// Each added image is reserved to one Home rail, not copied into another.
function exteriorRailTile(slug:string,src:string,title:string):Tile{
 const project=portfolio.find(p=>p.slug===slug)!;
 const photo=project.groups.flatMap(group=>group.media).find(m=>m.src===src)!;
 return {...photo,title,subtitle:project.title+" · render",href:"/portfolio/"+slug};
}
const railVisuals:Record<number,Tile[]>={
 2:[marbellaRailStock[0],exteriorRailTile("zagaleta-a-14","/portfolio/zagaleta-a-14/exterior-and-terraces-cfbcc48677cb.webp","Dining in the open air")],
 5:[exteriorRailTile("villa-albinoni-sierra-blanca","/portfolio/villa-albinoni-sierra-blanca/exterior-and-terraces-8d20fc7c313a.webp","A terrace for slow mornings"),exteriorRailTile("zagaleta-a-14","/portfolio/zagaleta-a-14/exterior-and-terraces-ea5938eb9532.webp","Living with the garden")],
 7:[marbellaRailStock[1],exteriorRailTile("villa-albinoni-sierra-blanca","/portfolio/villa-albinoni-sierra-blanca/exterior-and-terraces-1c948b81eac7.webp","Designed for evenings outdoors")]
};
// Static editorial moments, distinct from the moving rails and flip captions.
const fixedEditorial:Record<number,{eyebrow:string;title:string;summary:string;href:string;action:string}>={
 0:{eyebrow:"DIGITAL DESIGN",title:"Your vision, made tangible.",summary:"Renders, films and interactive experiences for your brand.",href:"/digital-design",action:"Explore our services"},
 4:{eyebrow:"VISUAL PRODUCTION",title:"See the space before it is built.",summary:"From plans and references to photorealistic imagery.",href:"/visualisation",action:"Explore renders"},
 6:{eyebrow:"HOW WE WORK",title:"From idea to experience.",summary:"A clear process, from visual direction to the finished website.",href:"/process",action:"Our process"}
};
function FixedEditorialRow({row,index}:{row:Tile[];index:number}){
 const tile=row[0],fallback=fixedEditorial[index];
 // When moving a glass introduction into a permanent panel, retain its copy and links.
 const copy=tile.glass?{eyebrow:tile.eyebrow??fallback.eyebrow,title:tile.title,summary:tile.summary??fallback.summary,links:tile.links??[{href:tile.href,label:"Explore"}]}:{...fallback,links:[{href:fallback.href,label:fallback.action}]};
 return <div className={"home-fixed-editorial"+(index===4?" home-fixed-editorial-right":"")} data-fixed-editorial={index}>
  <div className="home-fixed-pair">
   <article className="home-fixed-copy" data-header-tone="light">
    <p className="home-fixed-eyebrow">{copy.eyebrow}</p>
    <h3>{copy.title}</h3>
    <p className="home-fixed-summary">{copy.summary}</p>
    <nav aria-label={copy.title}>{copy.links.map(link=><Link key={link.href} href={link.href}>{link.label}</Link>)}</nav>
   </article>
   <Link id={tile.id} href={tile.href} className="home-fixed-photo" title={tile.credit} aria-label={tile.title} data-header-tone="dark">
    <img src={tile.src} alt={tile.alt} loading="lazy" decoding="async" style={{objectPosition:tile.focus}}/>
   </Link>
  </div>
  <div className="render-catalogue-grid home-rhythm-grid" data-count="2">{row.slice(1).map(tile=><Still key={tile.src} tile={tile}/>)}</div>
 </div>;
}
const featuredProject=portfolio.find(project=>project.slug==="villa-albinoni-sierra-blanca")!;
const featuredRenderPaths=["/portfolio/villa-albinoni-sierra-blanca/entertainment-and-wellness-7904a9934dfe.webp","/portfolio/villa-albinoni-sierra-blanca/entertainment-and-wellness-724ead9f9307.webp","/portfolio/villa-albinoni-sierra-blanca/entertainment-and-wellness-e33e787c513f.webp","/portfolio/villa-albinoni-sierra-blanca/entertainment-and-wellness-1a0560d0e8a9.webp","/portfolio/villa-albinoni-sierra-blanca/entertainment-and-wellness-e814e9e7bad5.webp","/portfolio/villa-albinoni-sierra-blanca/entertainment-and-wellness-d89e2164a22c.webp","/portfolio/villa-albinoni-sierra-blanca/entertainment-and-wellness-9d7b430e6ea4.webp","/portfolio/villa-albinoni-sierra-blanca/entertainment-and-wellness-a7d5b3b41438.webp"];
const featuredRenderCaptions=["The atmosphere of a room","A sense of arrival","A place to slow down","Wellness, seen differently","The detail in every space","A private lounge","An experience worth exploring","Space and nature"];
const featuredRenders=featuredRenderPaths.flatMap((src,index)=>{const entry=featuredProject.groups.flatMap(group=>group.media).find(m=>m.src===src);return entry?[{...entry,caption:featuredRenderCaptions[index]}]:[];});
export function HomeMotionMosaic(){
 const seen=new Set<string>();
 const tiles=homeStills().filter(tile=>{if(seen.has(tile.src))return false;seen.add(tile.src);return true});
 const rows=Array.from({length:Math.ceil(tiles.length/3)},(_,i)=>tiles.slice(i*3,i*3+3));
 // Keep all original image rows and film cadence. Insert additional visual
 // tiles only inside the horizontal rails, using a single shared reservation set.
 const reserved=new Set([...seen,...(site.homeChapters??[]).flatMap(ch=>[...((ch.tiles??[]).flatMap(t=>t.media?[t.media.src]:[])),...(ch.featureMedia?[ch.featureMedia.src]:[])])]);
 const enriched=rows.map((row,index)=>{
  const candidates=(railVisuals[index]??[]).filter(tile=>{if(reserved.has(tile.src))return false;reserved.add(tile.src);return true});
  return candidates.length?[row[0],candidates[0],...row.slice(1,2),...candidates.slice(1),...row.slice(2)]:row;
 });
 return <section className="home-render-catalogue home-motion-mosaic" aria-label="Digital design, selected renders and films">
  {rows.map((row,index)=><div className="home-rhythm-row" key={row[0].src}>
   {editorialRails[index]?<HomeEditorialRail images={enriched[index]} copy={editorialRails[index]} motionEnabled={site.motion.enabled}/>:fixedEditorial[index]&&row.length===3?<FixedEditorialRow row={row} index={index}/>:<div className={"render-catalogue-grid home-rhythm-grid"+(index%2?" render-catalogue-mirror":"")} data-count={row.length}>{row.map(tile=><Still key={tile.src} tile={tile}/>)}</div>}
   {row.length===3&&reels[index]&&<MotionPanel entry={reels[index]}/>}
   {index===1&&<FeaturedRenderSlideshow media={featuredRenders} title={featuredProject.title} href="/portfolio/villa-albinoni-sierra-blanca#entertainment-and-wellness" motionEnabled={site.motion.enabled}/>}
  </div>)}
 </section>;
}
