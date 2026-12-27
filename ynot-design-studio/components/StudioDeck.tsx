"use client";
import {useEffect,useRef,useState} from "react";
import type {ReactNode} from "react";
type Panel={id:string;title:string;content:ReactNode};
export function StudioDeck({panels}:{panels:Panel[]}){
 const rail=useRef<HTMLDivElement>(null),activeRef=useRef(0),frame=useRef(0),picker=useRef<HTMLElement>(null);
 const [active,setActive]=useState(0),[open,setOpen]=useState(false);
 const go=(index:number,behavior?:ScrollBehavior)=>{
  const el=rail.current;if(!el)return;
  const i=Math.max(0,Math.min(panels.length-1,index));
  el.scrollTo({left:i*el.clientWidth,behavior:behavior??(matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth")});
  setOpen(false);
 };
 useEffect(()=>{
  const el=rail.current;if(!el)return;const sections=Array.from(el.querySelectorAll<HTMLElement>(":scope > [data-deck-panel]"));
  const sync=()=>{
   frame.current=0;
   const i=Math.max(0,Math.min(sections.length-1,Math.round(el.scrollLeft/Math.max(1,el.clientWidth))));
   if(i!==activeRef.current){activeRef.current=i;setActive(i);setOpen(false);window.dispatchEvent(new CustomEvent("studio:chapterchange",{detail:panels[i].id}))}
   sections.forEach((s,j)=>{s.dataset.active=j===i?"true":"false";s.inert=j!==i});
  };
  const schedule=()=>{if(!frame.current)frame.current=requestAnimationFrame(sync)};
  const resize=()=>{el.scrollTo({left:activeRef.current*el.clientWidth,behavior:"auto"});schedule()};
  const navigateHash=(hash:string,instant=false)=>{
   let key:string;try{key=decodeURIComponent(hash.replace(/^#/,""))}catch{return false}if(!key)return false;
   let index=key==="work"?1:panels.findIndex(p=>p.id===key);
   let target=document.getElementById(key);
   if(index<0&&target){index=sections.indexOf(target.closest<HTMLElement>("[data-deck-panel]")!)}
   if(index<0||!sections[index])return false;
   const pane=sections[index];go(index,instant?"auto":undefined);if(instant){activeRef.current=index;setActive(index);sections.forEach((s,j)=>{s.dataset.active=j===index?"true":"false";s.inert=j!==index});}
   // Inner links point to the exact place within the appropriate chapter.
   const inner=target&&pane.contains(target)&&target!==pane?target:null;
   const top=inner?pane.scrollTop+inner.getBoundingClientRect().top-pane.getBoundingClientRect().top-54:0;
   pane.scrollTo({top:Math.max(0,top),behavior:instant?"auto":matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});
   return true
  };
  const hashChange=()=>navigateHash(location.hash,true);
  const links=(e:MouseEvent)=>{
   if(e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
   const a=(e.target as Element|null)?.closest<HTMLAnchorElement>("a[href]");if(!a||a.target==="_blank"||a.hasAttribute("download"))return;
   const dest=new URL(a.href,location.href);if(dest.origin!==location.origin||dest.pathname!==location.pathname||!dest.hash)return;
   if(navigateHash(dest.hash)){e.preventDefault();history.pushState(null,"",dest.hash);}
  };
  const key=(e:KeyboardEvent)=>{
   if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
   if((e.target as HTMLElement|null)?.closest("input,textarea,select,button,a,dialog,iframe,.configurator-viewport,[contenteditable=true]"))return;
   if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();go(activeRef.current+(e.key==="ArrowRight"?1:-1))}
   if(e.key==="Escape")setOpen(false);
  };
  let touch:{x:number;y:number;i:number;excluded:boolean}|null=null;
  const blocked=(target:EventTarget|null)=>{
   let node=target instanceof Element?target:null;
   if(node?.closest("iframe,dialog,.configurator-viewport,.configurator-groups,.configurator-options,.home-panorama[data-active=true],.home-material-rail,.chapter-links,.gallery-rail,.deck-control,.deck-picker"))return true;
   while(node&&node!==el){if(node instanceof HTMLElement&&node.scrollWidth>node.clientWidth+8&&["auto","scroll"].includes(getComputedStyle(node).overflowX)&&!node.hasAttribute("data-deck-panel"))return true;node=node.parentElement}
   return false;
  };
  const touchStart=(e:TouchEvent)=>{if(e.touches.length!==1){touch=null;return}const t=e.touches[0];touch={x:t.clientX,y:t.clientY,i:activeRef.current,excluded:blocked(e.target)}};
  const touchEnd=(e:TouchEvent)=>{const start=touch;touch=null;if(!start||start.excluded||!e.changedTouches.length)return;const end=e.changedTouches[0],dx=end.clientX-start.x,dy=end.clientY-start.y;if(Math.abs(dx)>64&&Math.abs(dx)>Math.abs(dy)*1.5)go(start.i+(dx<0?1:-1))};
  const touchCancel=()=>{touch=null};
  const outside=(e:PointerEvent)=>{if(!picker.current?.contains(e.target as Node))setOpen(false)};
  el.addEventListener("scroll",schedule,{passive:true});el.addEventListener("touchstart",touchStart,{passive:true});el.addEventListener("touchend",touchEnd,{passive:true});el.addEventListener("touchcancel",touchCancel,{passive:true});
  window.addEventListener("resize",resize);window.addEventListener("hashchange",hashChange);window.addEventListener("popstate",hashChange);document.addEventListener("click",links,true);document.addEventListener("keydown",key);document.addEventListener("pointerdown",outside);
  const ro=typeof ResizeObserver==="undefined"?null:new ResizeObserver(resize);ro?.observe(el);
  sync();const initial=requestAnimationFrame(()=>{if(location.hash)hashChange()});
  return()=>{cancelAnimationFrame(initial);cancelAnimationFrame(frame.current);frame.current=0;ro?.disconnect();el.removeEventListener("scroll",schedule);el.removeEventListener("touchstart",touchStart);el.removeEventListener("touchend",touchEnd);el.removeEventListener("touchcancel",touchCancel);window.removeEventListener("resize",resize);window.removeEventListener("hashchange",hashChange);window.removeEventListener("popstate",hashChange);document.removeEventListener("click",links,true);document.removeEventListener("keydown",key);document.removeEventListener("pointerdown",outside);sections.forEach(s=>s.inert=false)};
 },[panels]);
 return <div id="work" className="studio-deck curated-home" data-active-chapter={panels[active]?.id}>
 <div className="studio-deck-track" ref={rail} aria-label="Swipe sideways between Studio chapters">{panels.map((panel,i)=><section key={panel.id} id={"deck-"+panel.id} data-deck-panel={panel.id} data-active={i===active?"true":"false"} className="studio-deck-panel" aria-label={panel.title}>{panel.content}</section>)}</div>
 <nav className="deck-control" ref={picker} aria-label="Choose a Studio chapter">
 {open&&<div className="deck-picker" id="deck-picker">{panels.map((panel,i)=><button type="button" key={panel.id} onClick={()=>go(i)} aria-current={i===active?"location":undefined}>{panel.title}</button>)}</div>}
 <div className="deck-control-inner"><button type="button" disabled={active===0} onClick={()=>go(active-1)} aria-label="Previous chapter">Previous</button><button type="button" className="deck-current" aria-expanded={open} aria-controls="deck-picker" onClick={()=>setOpen(!open)}>{panels[active]?.title}</button><button type="button" disabled={active===panels.length-1} onClick={()=>go(active+1)} aria-label="Next chapter">Next</button></div>
 </nav>
 </div>
}
