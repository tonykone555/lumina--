"use client";
import {useEffect,useRef,useState} from "react";
type Item={id:string;title:string};
export function ChapterNavigation({chapters}:{chapters:Item[]}){
 const nav=useRef<HTMLElement>(null),trigger=useRef<HTMLButtonElement>(null);
 const [active,setActive]=useState(chapters[0]?.id),[open,setOpen]=useState(false);
 const current=chapters.find(c=>c.id===active)??chapters[0];
 useEffect(()=>{
  let frame=0;const header=document.querySelector<HTMLElement>(".header");
  const sync=()=>{
   const height=header?.querySelector(".header-inner")?.getBoundingClientRect().height??64;
   const node=nav.current;if(!node)return;
   node.style.setProperty("--chapter-header-height",height+"px");
   const bounds=node.getBoundingClientRect(),line=bounds.bottom+Math.min(110,innerHeight*.15),y=bounds.top+bounds.height/2;
   const id=chapters.reduce((value,item)=>{const el=document.getElementById(item.id);return el&&el.getBoundingClientRect().top<=line?item.id:value},chapters[0]?.id);
   setActive(id);
   const light=[...document.querySelectorAll<HTMLElement>('[data-header-tone="light"]')].some(el=>{const r=el.getBoundingClientRect();return r.top<=y&&r.bottom>y});
   node.dataset.tone=light?"light":"dark";
   // Chapter titles are useful over the gallery but compete with the same
   // title in a heading and with the captions of standalone film/tour tiles.
   const quiet=[...document.querySelectorAll<HTMLElement>(".chapter-heading,.home-chapter-opening,.home-chapter-reading,.home-film-interlude,.home-panorama,.liquid-glass-interlude,.scroll-statement")].some(el=>{const r=el.getBoundingClientRect();return r.top<=y+18&&r.bottom>y-18});
   node.dataset.quiet=quiet?"true":"false";
  };
  const schedule=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(sync)};
  sync();window.addEventListener("scroll",schedule,{passive:true});window.addEventListener("resize",schedule);
  const observer=typeof ResizeObserver!=="undefined"?new ResizeObserver(schedule):null;if(header)observer?.observe(header);
  return()=>{cancelAnimationFrame(frame);observer?.disconnect();window.removeEventListener("scroll",schedule);window.removeEventListener("resize",schedule)};
 },[chapters]);
 useEffect(()=>{
  if(!open)return;
  const outside=(e:PointerEvent)=>{if(!nav.current?.contains(e.target as Node))setOpen(false)};
  const key=(e:KeyboardEvent)=>{if(e.key==="Escape"){e.preventDefault();setOpen(false);trigger.current?.focus({preventScroll:true})}};
  document.addEventListener("pointerdown",outside);document.addEventListener("keydown",key);
  return()=>{document.removeEventListener("pointerdown",outside);document.removeEventListener("keydown",key)};
 },[open]);
 if(!current)return null;
 return <nav ref={nav} className="chapter-navigation chapter-navigation-quiet" aria-label="Homepage sections">
  <button ref={trigger} type="button" className="chapter-indicator" aria-expanded={open} aria-controls="chapter-picker" aria-label={"Current section: "+current.title+". Choose a section"} onClick={()=>setOpen(!open)}><span key={current.id}>{current.title}</span></button>
  <div id="chapter-picker" className="chapter-picker" hidden={!open}>{chapters.map(chapter=><a key={chapter.id} href={"#"+chapter.id} aria-current={active===chapter.id?"location":undefined} onClick={()=>{setActive(chapter.id);setOpen(false);requestAnimationFrame(()=>trigger.current?.focus({preventScroll:true}))}}>{chapter.title}</a>)}</div>
 </nav>
}
