"use client";
import {useEffect,useRef,useState,type PointerEvent} from "react";
import type {CSSProperties} from "react";
import {site,type Site} from "../content/config";
import {Reveal} from "./Motion";
import {MediaView} from "./MediaView";
import {FilmPlayer} from "./FilmPlayer";
type Editorial=NonNullable<Site["homeEditorial"]>;

export function HomeMaterials({content}:{content:Editorial["materials"]}){
 const categories=["All finishes",...new Set(content.items.map(item=>item.group))];
 const [category,setCategory]=useState(categories[0]),[selected,setSelected]=useState(0);
 const rail=useRef<HTMLDivElement>(null),drag=useRef<{x:number,left:number,moved:boolean,id:number}|null>(null),skipClick=useRef(false);
 const items=category===categories[0]?content.items:content.items.filter(item=>item.group===category);
 const active=items[Math.min(selected,items.length-1)];
 useEffect(()=>{setSelected(0);rail.current?.scrollTo({left:0,behavior:"instant"})},[category]);
 const move=(direction:number)=>{
  const el=rail.current;if(!el)return;
  const tile=el.querySelector<HTMLElement>(".home-material-card");
  el.scrollBy({left:direction*((tile?.offsetWidth??320)+8),behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"});
 };
 function start(e:PointerEvent<HTMLDivElement>){
  if(e.pointerType!=="mouse"||e.button!==0||!rail.current)return;
  skipClick.current=false;drag.current={x:e.clientX,left:rail.current.scrollLeft,moved:false,id:e.pointerId};
 }
 function during(e:PointerEvent<HTMLDivElement>){
  const d=drag.current,el=rail.current;if(!d||!el||e.pointerId!==d.id)return;
  const dx=e.clientX-d.x;if(!d.moved&&Math.abs(dx)<8)return;
  if(!d.moved){d.moved=true;el.setPointerCapture(e.pointerId);el.classList.add("dragging")}
  el.scrollLeft=d.left-dx;skipClick.current=true;
 }
 function end(e:PointerEvent<HTMLDivElement>){
  const d=drag.current,el=rail.current;if(!d||!el||e.pointerId!==d.id)return;
  drag.current=null;el.classList.remove("dragging");if(d.moved)window.setTimeout(()=>{skipClick.current=false},120);
 }
 function choose(index:number){
  if(skipClick.current)return;
  setSelected(index);
 }
 return <section id="materials" className="home-material-library" aria-label="Material library">
  <Reveal kind="text" enabled={site.motion.enabled} className="home-material-heading"><div><p className="eyebrow">{content.eyebrow}</p><h2>{content.title}</h2></div><p>{content.description}</p></Reveal>
  <div className="material-toolbar"><nav aria-label="Material types">{categories.map(group=><button key={group} type="button" aria-pressed={category===group} onClick={()=>setCategory(group)}>{group}</button>)}</nav><div className="material-rail-controls"><button type="button" aria-label="Previous materials" onClick={()=>move(-1)}>‹</button><button type="button" aria-label="Next materials" onClick={()=>move(1)}>›</button></div></div>
  <Reveal kind="card" enabled={site.motion.enabled} className="material-rail-reveal reveal-from-left">
  <div ref={rail} className="home-material-rail" role="region" aria-label="Swipeable material samples" tabIndex={0} onPointerDown={start} onPointerMove={during} onPointerUp={end} onPointerCancel={end} onKeyDown={e=>{if(e.target!==rail.current)return;if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();move(e.key==="ArrowLeft"?-1:1)}}}>
   {items.map((item,index)=><button type="button" key={item.name} className="home-material-card" aria-pressed={index===selected} onClick={()=>choose(index)}><span className={"home-material-sample material-texture-"+item.texture} style={{"--sample":item.color} as CSSProperties} aria-hidden="true"/><span className="home-material-label"><small>{item.group}</small><strong>{item.name}</strong></span></button>)}
  </div></Reveal>
  {active&&<div className="home-material-inspection" aria-live="polite"><div className={"material-inspect-chip material-texture-"+active.texture} style={{"--sample":active.color} as CSSProperties} aria-hidden="true"/><div><p className="eyebrow">Selected material</p><h3>{active.name}</h3></div><div><p>{active.use}</p><small>Illustrative colour and texture direction; actual samples vary.</small></div></div>}
 </section>
}
export function HomeReferences({content}:{content:NonNullable<Editorial["references"]>}){
 return <section id="interior-references" className="home-references" aria-label="Photographic interior references">
  <Reveal kind="text" className="home-material-heading" enabled={site.motion.enabled}><div><p className="eyebrow">{content.eyebrow}</p><h2>{content.title}</h2></div><p>{content.description}</p></Reveal>
  <div className={"reference-mosaic"+(content.items.length===8?"":" reference-mosaic-variable")}>
   {content.items.map((item,i)=><Reveal key={item.media.src} kind="card" delay={(i%3)*70} enabled={site.motion.enabled} className={"reference-photo reference-photo-"+i+(i%3===0?" reveal-from-left":"")}><a href={item.source} target="_blank" rel="noopener noreferrer" title={item.license} aria-label={item.title+" — "+item.photographer+", view original photograph"}><MediaView media={item.media}/><div className="reference-caption"><p>Photography · {item.photographer}</p><h3>{item.title}</h3><span>View source</span></div></a></Reveal>)}
   <Reveal kind="card" enabled={site.motion.enabled} className="reference-white reveal-from-left"><a href="#materials"><p className="eyebrow">The material library</p><h3>Feel the difference.</h3><p>From the grain of timber to the softness of natural stone.</p><span>Explore materials</span></a></Reveal>
   <Reveal kind="card" enabled={site.motion.enabled} className="reference-black"><a href="/studio"><p className="eyebrow">On design</p><h3>Space is a feeling.</h3><span>Explore the studio</span></a></Reveal>
  </div>
  <p className="reference-credit">Photographic references by credited independent photographers, not YNOT commissions. Select an image for its original source. <a href="https://unsplash.com/license" target="_blank" rel="noopener noreferrer">Reuse licence</a>.</p>
 </section>
}
export function HomeBathrooms({content}:{content:NonNullable<Editorial["bathrooms"]>}){
 return <section id="bathroom-studies" className="home-bathrooms" aria-label="Bathroom motion studies"><Reveal kind="text" enabled={site.motion.enabled} className="home-material-heading"><div><p className="eyebrow">{content.eyebrow}</p><h2>{content.title}</h2></div><p>{content.description}</p></Reveal><div className="bathroom-mosaic">{content.items.map((item,i)=><Reveal key={item.media.src} kind="card" enabled={site.motion.enabled} className={"bathroom-film-tile"+(i%2===0?" reveal-from-left":"")}><FilmPlayer media={item.media} labels={site.filmLabels} motionEnabled={site.motion.enabled} automatic/><div className="bathroom-film-copy"><p className="eyebrow">Motion study</p><h3>{item.title}</h3><p>{item.description}</p></div></Reveal>)}<Reveal enabled={site.motion.enabled} kind="card" className="bathroom-text-tile reveal-from-left"><a href="#materials"><p className="eyebrow">The quiet detail</p><h3>Water. Stone. Light.</h3><p>Explore the finishes behind the atmosphere.</p><span>Material studies</span></a></Reveal></div></section>
}
