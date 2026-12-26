"use client";
import {useEffect,useRef,useState} from "react";
type Item={id:string;title:string};
export function ChapterNavigation({chapters}:{chapters:Item[]}){
 const nav=useRef<HTMLElement>(null),rail=useRef<HTMLDivElement>(null);
 const [active,setActive]=useState(chapters[0]?.id);
 useEffect(()=>{
  let frame=0;const header=document.querySelector<HTMLElement>(".header");
  const sync=()=>{
   const height=header?.querySelector(".header-inner")?.getBoundingClientRect().height??64;
   nav.current?.style.setProperty("--chapter-header-height",height+"px");
   const line=(nav.current?.getBoundingClientRect().bottom??height+50)+Math.min(110,innerHeight*.15);
   const id=chapters.reduce((current,item)=>{const el=document.getElementById(item.id);return el&&el.getBoundingClientRect().top<=line?item.id:current},chapters[0]?.id);
   setActive(id);
  };
  const schedule=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(sync)};
  sync();window.addEventListener("scroll",schedule,{passive:true});window.addEventListener("resize",schedule);
  const observer=typeof ResizeObserver!=="undefined"?new ResizeObserver(schedule):null;if(header)observer?.observe(header);
  return()=>{cancelAnimationFrame(frame);observer?.disconnect();window.removeEventListener("scroll",schedule);window.removeEventListener("resize",schedule)};
 },[chapters]);
 useEffect(()=>{const el=rail.current,link=el?.querySelector<HTMLElement>('[aria-current="location"]');if(!link||!el)return;const a=link.getBoundingClientRect(),b=el.getBoundingClientRect();if(a.left<b.left||a.right>b.right)el.scrollTo({left:el.scrollLeft+a.left-b.left-(b.width-a.width)/2,behavior:"instant"})},[active]);
 return <nav ref={nav} className="chapter-navigation" aria-label="Homepage sections"><div ref={rail} className="chapter-nav-rail">{chapters.map(chapter=><a key={chapter.id} href={"#"+chapter.id} aria-current={active===chapter.id?"location":undefined}>{chapter.title}</a>)}</div></nav>
}
