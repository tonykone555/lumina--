"use client";
import {useEffect,useRef,useState} from "react";
import type {PointerEvent} from "react";
import type {Site} from "../content/config";
import {FilmPlayer} from "./FilmPlayer";
import {CinematicLink} from "./CinematicLink";
type Data=NonNullable<Site["experience"]>;
type Item=NonNullable<Site["furniture"]>["items"][number];
export function Experience({data,furniture,labels,motionEnabled}:{data:Data;furniture:Item[];labels:Site["filmLabels"];motionEnabled:boolean}){
 const [scene,setScene]=useState(0),[hot,setHot]=useState<number|null>(null),[position,setPosition]=useState(50),[chosen,setChosen]=useState(0);
 const rail=useRef<HTMLDivElement>(null),drag=useRef<{x:number;scroll:number;moving:boolean}|null>(null);
 useEffect(()=>{const index=data.scenes.findIndex(s=>s.projectSlug===location.hash.slice(1));if(index>=0)setScene(index)},[data.scenes]);
 const current=data.scenes[scene],point=hot===null?null:current.hotspots[hot];
 useEffect(()=>{const el=rail.current;if(el){el.scrollLeft=(el.scrollWidth-el.clientWidth)/2;setPosition(50)}setHot(null)},[scene]);
 const setPan=(value:number)=>{const el=rail.current;if(el)el.scrollLeft=(el.scrollWidth-el.clientWidth)*value/100;setPosition(value)};
 const track=()=>{const el=rail.current;if(el&&el.scrollWidth>el.clientWidth)setPosition(Math.round(el.scrollLeft/(el.scrollWidth-el.clientWidth)*100))};
 const dragStart=(e:PointerEvent<HTMLDivElement>)=>{if(e.pointerType==="mouse"&&e.button===0&&!(e.target as HTMLElement).closest("button"))drag.current={x:e.clientX,scroll:e.currentTarget.scrollLeft,moving:false}};
 const dragMove=(e:PointerEvent<HTMLDivElement>)=>{const state=drag.current;if(!state||e.buttons!==1)return;const d=e.clientX-state.x;if(!state.moving&&Math.abs(d)<6)return;if(!state.moving){state.moving=true;e.currentTarget.setPointerCapture(e.pointerId)}e.currentTarget.scrollLeft=state.scroll-d};
 const dragEnd=(e:PointerEvent<HTMLDivElement>)=>{if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId);drag.current=null};
 return <><section className="experience-stage"><div ref={rail} className="experience-rail" onScroll={track} onPointerDown={dragStart} onPointerMove={dragMove} onPointerUp={dragEnd} onPointerCancel={dragEnd} tabIndex={0} aria-label={data.gesture} onKeyDown={e=>{if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();setPan(Math.max(0,Math.min(100,position+(e.key==="ArrowLeft"?-10:10))))}}}>
 <div className="experience-panorama"><img src={current.media.src} alt={current.media.alt} draggable={false}/>{current.hotspots.map((h,i)=><button className="experience-hotspot" key={h.title} style={{left:h.x+"%",top:h.y+"%"}} aria-label={h.title} aria-pressed={hot===i} onClick={()=>setHot(hot===i?null:i)}><span/></button>)}</div></div>
 <div className="experience-detail"><p className="eyebrow">{point?data.materialsLabel:data.gesture}</p><h1>{point?point.title:current.title}</h1><p>{point?point.description:data.description}</p><CinematicLink href={"/projects/"+current.projectSlug} className="line-link">View the project</CinematicLink>{point&&<button className="experience-dismiss" onClick={()=>setHot(null)}>Close detail</button>}</div>
 <div className="experience-controls"><div className="experience-scene-list">{data.scenes.map((s,i)=><button key={s.projectSlug} aria-pressed={scene===i} onClick={()=>setScene(i)}>{s.title}</button>)}</div><input type="range" min="0" max="100" value={position} onChange={e=>setPan(Number(e.target.value))} aria-label="Pan across room"/></div></section>
 <section className="experience-materials"><p className="eyebrow">{data.materialsLabel}</p><div>{current.hotspots.map((h,i)=><button key={h.title} onClick={()=>{setHot(i);setPan(h.x);window.scrollTo({top:0,behavior:"smooth"})}}><span style={{background:h.color}}/>{h.title}</button>)}</div></section>
 {furniture.length>0&&<section className="experience-furniture"><div className="experience-furniture-display"><FilmPlayer key={furniture[chosen].media.src} media={furniture[chosen].media} labels={labels} portrait motionEnabled={motionEnabled}/><div><p className="eyebrow">{data.furnitureLabel}</p><h2>{furniture[chosen].title}</h2><p>{data.furnitureNote}</p><CinematicLink href="/furniture" className="line-link">Full furniture collection</CinematicLink></div></div><div className="experience-furniture-options">{furniture.map((f,i)=><button key={f.title} aria-pressed={i===chosen} onClick={()=>setChosen(i)}><img src={f.media.poster} alt="" loading="lazy"/><span>{f.title}</span></button>)}</div></section>}
 </>}
