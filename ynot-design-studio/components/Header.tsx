"use client";
import Link from "next/link";
import {usePathname} from "next/navigation";
import {useEffect,useRef,useState} from "react";
import type {Site,Media} from "../content/config";
import {CinematicLink} from "./CinematicLink";
import {MediaView} from "./MediaView";
import "./HeaderVisuals.css";
export function Header({brand,nav,skip,styleMode="transparent",previews={},defaultPreview}:{brand:Site["brand"];nav:Site["nav"];skip:string;styleMode?:Site["theme"]["headerStyle"];previews?:Record<string,Media>;defaultPreview?:Media}){
 const [open,setOpen]=useState(false),[scrolled,setScrolled]=useState(false),[scrollHidden,setScrollHidden]=useState(false),[onMedia,setOnMedia]=useState<boolean|null>(null),[lightSurface,setLightSurface]=useState(false),[headingOverlap,setHeadingOverlap]=useState(false),[dropdown,setDropdown]=useState<number|null>(null),[preview,setPreview]=useState<string>("");
 const path=usePathname(),trigger=useRef<HTMLButtonElement>(null),overlay=useRef<HTMLDivElement>(null),header=useRef<HTMLElement>(null);
 const hasHero=path==="/"||path.startsWith("/projects/")||path==="/experience"||path==="/studio"||path==="/contact"||path.startsWith("/collections/")||path==="/projects"||path.startsWith("/portfolio/")||path==="/furniture"||path==="/films"||path==="/interior-studies";
 useEffect(()=>{
  let frame=0;setOnMedia(null);setScrollHidden(false);setHeadingOverlap(false);
  let lastPanel:HTMLElement|null|undefined=undefined,lastY=0,direction=0,travel=0;
  const nav=header.current?.querySelector<HTMLElement>(".header-inner");const doc=document.documentElement;const measure=()=>{if(nav){const px=Math.ceil(nav.getBoundingClientRect().height)+"px";if(doc.style.getPropertyValue("--studio-header-height")!==px)doc.style.setProperty("--studio-header-height",px)}};measure();const ro=typeof ResizeObserver==="undefined"?null:new ResizeObserver(measure);if(nav)ro?.observe(nav);
  const update=()=>{const panel=document.querySelector<HTMLElement>("[data-deck-panel][data-active=true]");
   // Direction is measured only in the active vertical scroll container. A horizontal chapter change, a carousel gesture or a nested menu scroll must not hide the navigation.
   const nativeDeck=document.querySelector(".studio-deck[data-native-scroll=true]");const scrollPanel=nativeDeck?null:panel;
   const maxY=scrollPanel?scrollPanel.scrollHeight-scrollPanel.clientHeight:document.documentElement.scrollHeight-window.innerHeight;
   const scrollY=Math.max(0,Math.min(Math.max(0,maxY),scrollPanel?.scrollTop??window.scrollY));
   // Safari's native top scroll-edge blur is disabled by a viewport-fixed bar.
   // Keep the closed phone header document-positioned while retaining the
   // existing scroll-up reveal; the full-screen menu alone remains fixed.
   if(header.current){const anchor=innerWidth<=767?Math.max(0,window.scrollY):0;header.current.style.setProperty("--studio-header-anchor",anchor+"px");}
   setScrolled(scrollY>24);
   if(panel!==lastPanel){lastPanel=panel;lastY=scrollY;direction=0;travel=0;setScrollHidden(false)}
   else if(scrollY<=18){lastY=scrollY;direction=0;travel=0;setScrollHidden(false)}
   else {const delta=scrollY-lastY;lastY=scrollY;if(Math.abs(delta)>0.25){const sign=Math.sign(delta);if(sign!==direction){direction=sign;travel=0}travel+=Math.abs(delta);if(direction>0&&scrollY>58&&travel>=14){setScrollHidden(true);travel=0}else if(direction<0&&travel>=10){setScrollHidden(false);travel=0}}}
   measure();const y=Math.min(42,(nav?.getBoundingClientRect().height||64)/2);const scope=panel??document;
   const covered=[...scope.querySelectorAll(".ps-hero,.collection-hero,.hero,.card-media,.gallery-tile,.journal-rail article,.next-project,.film-media,.studio-intro,.index-section,.film-collection,.studio-editorial-hero,.experience-stage,.chapter-picture,.home-film-interlude,.home-panorama,.liquid-glass-interlude,.landscape-photo,.vp-hero,.vp-index-card,.vp-website-visual,.render-catalogue-card,.quiet-render-rail .gallery-tile")].some(el=>{const r=el.getBoundingClientRect();return r.width>innerWidth*.22&&r.left<=innerWidth*.5&&r.right>=innerWidth*.5&&r.top<=y&&r.bottom>y});
   const light=[...scope.querySelectorAll('[data-header-tone="light"]')].some(el=>{const r=el.getBoundingClientRect();return r.left<=innerWidth*.5&&r.right>=innerWidth*.5&&r.top<=y&&r.bottom>y});setLightSurface(!covered&&light);
   
   setOnMedia(covered);
   const navRect=nav?.getBoundingClientRect();const mark=nav?.querySelector(".wordmark")?.getBoundingClientRect();
   setHeadingOverlap(innerWidth<=900&&scrollY>24&&!covered&&!!navRect&&!!mark&&[...scope.querySelectorAll("h1,h2,h3")].some(el=>{const r=el.getBoundingClientRect();return r.width>0&&r.left<mark.right&&r.right>mark.left&&r.top<mark.bottom&&r.bottom>mark.top}));
  };
  const schedule=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(update)};
  update();window.addEventListener("scroll",schedule,{passive:true,capture:true});window.addEventListener("studio:chapterchange",schedule);window.addEventListener("resize",schedule);
  return()=>{ro?.disconnect();cancelAnimationFrame(frame);window.removeEventListener("scroll",schedule,true);window.removeEventListener("studio:chapterchange",schedule);window.removeEventListener("resize",schedule)}
 },[path]);
 useEffect(()=>{setOpen(false);setDropdown(null)},[path]);
 useEffect(()=>{if(open||dropdown!==null)setScrollHidden(false)},[open,dropdown]);
 useEffect(()=>{if(dropdown===null)return;const dismiss=(e:PointerEvent)=>{if(!header.current?.contains(e.target as Node))setDropdown(null)};const key=(e:KeyboardEvent)=>{if(e.key==="Escape")setDropdown(null)};document.addEventListener("pointerdown",dismiss);document.addEventListener("keydown",key);return()=>{document.removeEventListener("pointerdown",dismiss);document.removeEventListener("keydown",key)}},[dropdown]);
 useEffect(()=>{if(!open)return;const main=document.getElementById("main"),foot=document.querySelector("footer");overlay.current?.querySelector<HTMLAnchorElement>("a")?.focus({preventScroll:true});const old=document.body.style.overflow;document.body.style.overflow="hidden";if(main)main.inert=true;if(foot)foot.inert=true;
 const key=(e:KeyboardEvent)=>{if(e.key==="Escape"){setOpen(false);trigger.current?.focus()}if(e.key==="Tab"){const list=[trigger.current,...Array.from(overlay.current?.querySelectorAll<HTMLAnchorElement>("a")||[])].filter(Boolean) as HTMLElement[];if(!list.length)return;const i=list.indexOf(document.activeElement as HTMLElement);if((e.shiftKey&&i<=0)||(!e.shiftKey&&i===list.length-1)){e.preventDefault();list[e.shiftKey?list.length-1:0].focus()}}};window.addEventListener("keydown",key);return()=>{document.body.style.overflow=old;if(main)main.inert=false;if(foot)foot.inert=false;window.removeEventListener("keydown",key)}},[open]);
 const selected=previews[preview]??defaultPreview;
 const close=()=>{setOpen(false);setDropdown(null)};
 return <><a href="#main" className="skip">{skip}</a><header ref={header} data-heading-overlap={headingOverlap?"true":"false"} data-scroll-hidden={scrollHidden&&!open&&dropdown===null?"true":"false"} data-scroll-position={scrolled?"scrolled":"top"} className={"header "+((open||(styleMode==="transparent"?!(onMedia??hasHero):dropdown!==null||scrolled||!hasHero))?"solid":"transparent")+(lightSurface?" light-surface":"")+(open?" menu-open":dropdown!==null?" dropdown-open":"")}><nav className="header-inner" aria-label={nav.ariaLabel}>
  <CinematicLink href="/" className="wordmark studio-header-wordmark" ariaLabel={brand.name} onClick={close}>{brand.wordmark.replace(/\s*\/\s*/g," ")}</CinematicLink>
  <div className="desktop-nav">{nav.links.map((l,i)=>l.children?.length?<div key={l.href} className="nav-dropdown"><button aria-expanded={dropdown===i} aria-controls={"nav-group-"+i} onClick={()=>setDropdown(dropdown===i?null:i)}>{l.label}</button>{dropdown===i&&<div className="nav-dropdown-panel" id={"nav-group-"+i}>{l.children.map(c=><CinematicLink key={c.href} href={c.href} onClick={close}>{c.label}</CinematicLink>)}</div>}</div>:<CinematicLink key={l.href} href={l.href} className={path===l.href?"current":""} onClick={close}>{l.label}</CinematicLink>)}</div>
  <button className="menu-toggle" ref={trigger} aria-expanded={open} aria-controls="studio-menu" onClick={()=>{setOpen(!open);setDropdown(null)}}>{open?nav.closeLabel:nav.menuLabel}</button>
 </nav>{open&&<div id="studio-menu" className="menu-panel cinematic-menu" ref={overlay} role="dialog" aria-modal="true" aria-label={nav.ariaLabel}><div className="menu-inner"><div className="menu-links">{!nav.links.some(l=>l.href==="/")&&<div><CinematicLink href="/" onClick={close}>{nav.homeLabel}</CinematicLink></div>}{nav.links.map(l=><div key={l.href}><CinematicLink onMouseEnter={()=>setPreview(l.href)} onFocus={()=>setPreview(l.href)} onClick={close} href={l.href}>{l.label}</CinematicLink>{l.children&&<div className="menu-subitems">{l.children.map(c=><CinematicLink onClick={close} key={c.href} href={c.href}>{c.label}</CinematicLink>)}</div>}</div>)}</div><div className="menu-visuals">{nav.visuals?.length?<div className="menu-picture-grid" aria-label="Visual shortcuts">{nav.visuals.map(card=><CinematicLink key={card.href+card.label} href={card.href} onClick={close} className="menu-visual-card" ariaLabel={card.label}><MediaView media={card.media} playing={open} priority/><span>{card.label}</span></CinematicLink>)}</div>:nav.feature&&<CinematicLink href={nav.feature.href} onClick={close} className="menu-feature" ariaLabel={"Explore "+nav.feature.label+" catalogue"}><MediaView media={nav.feature.media} playing={open} priority/><span>{nav.feature.label}</span><small>Explore catalogue</small></CinematicLink>}{!nav.visuals?.length&&selected&&<div className="menu-preview" aria-hidden="true"><img key={selected.src} src={selected.kind==="video"?selected.poster:selected.src} alt=""/><div/></div>}</div></div><p>{brand.descriptor}</p></div>}</header></>
}
