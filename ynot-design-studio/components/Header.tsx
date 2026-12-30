"use client";
import Link from "next/link";
import {usePathname} from "next/navigation";
import {useEffect,useRef,useState} from "react";
import type {Site,Media} from "../content/config";
import {CinematicLink} from "./CinematicLink";
import {MediaView} from "./MediaView";
import "./HeaderVisuals.css";
import {frenchPath,englishPath,isFrench,frenchNav} from "../content/french-routes";

// Sample the underlying local image/frame where controls actually sit. The
// canvas stays tiny; if a media frame is not ready, the visible poster or
// the declared light/dark surface supplies a safe fallback.
function surfaceTone(x:number,y:number,canvas:HTMLCanvasElement,fallback:"light"|"dark"):"light"|"dark"{
 if(x<0||x>=innerWidth||y<0||y>=innerHeight)return fallback;
 const stack=document.elementsFromPoint(x,y).filter(e=>!e.closest(".header,.deck-slider"));
 const luminance=(r:number,g:number,b:number)=>{
  const channel=(v:number)=>{const a=v/255;return a<=.04045?a/12.92:((a+.055)/1.055)**2.4};
  return .2126*channel(r)+.7152*channel(g)+.0722*channel(b);
 };
 const sample=(media:HTMLImageElement|HTMLVideoElement)=>{
  const video=media instanceof HTMLVideoElement;
  const w=video?media.videoWidth:media.naturalWidth,h=video?media.videoHeight:media.naturalHeight;
  const box=media.getBoundingClientRect(),style=getComputedStyle(media);
  if(!w||!h||!box.width||!box.height||Number(style.opacity)<.5||x<box.left||x>box.right||y<box.top||y>box.bottom||(video&&media.readyState<2))return null;
  const cover=style.objectFit==="cover",contain=style.objectFit==="contain";
  const scale=cover?Math.max(box.width/w,box.height/h):contain?Math.min(box.width/w,box.height/h):1;
  const sw=cover||contain?w*scale:box.width,sh=cover||contain?h*scale:box.height;
  const pos=style.objectPosition.split(" ");const axis=(p:string|undefined)=>p?.endsWith("%")?Number.parseFloat(p)/100:p==="left"||p==="top"?0:p==="right"||p==="bottom"?1:.5;
  const px=(x-box.left-(box.width-sw)*axis(pos[0]))/sw*w,py=(y-box.top-(box.height-sh)*axis(pos[1]))/sh*h;
  if(px<0||px>w||py<0||py>h)return null;
  try{
   const ctx=canvas.getContext("2d",{willReadFrequently:true});if(!ctx)return null;
   const rw=Math.max(1,Math.min(w,w/sw*110)),rh=Math.max(1,Math.min(h,h/sh*36));
   ctx.drawImage(media,Math.max(0,Math.min(w-rw,px-rw/2)),Math.max(0,Math.min(h-rh,py-rh/2)),rw,rh,0,0,canvas.width,canvas.height);
   const p=ctx.getImageData(0,0,canvas.width,canvas.height).data;
   let sum=0;for(let i=0;i<p.length;i+=4)sum+=luminance(p[i],p[i+1],p[i+2]);
   return sum/(p.length/4);
  }catch{return null}
 };
 for(const el of stack){
  if(el instanceof HTMLImageElement||el instanceof HTMLVideoElement){
   const l=sample(el);if(l!==null)return l>.30?"light":"dark";
  }
  // An opaque caption or text cell wins over a hidden photograph behind it.
  const style=getComputedStyle(el),rgba=style.backgroundColor.match(/[\d.]+/g)?.map(Number);
  if(rgba&&rgba.length>=3&&(rgba[3]??1)>.75&&Number(style.opacity)>.5)
   return luminance(rgba[0],rgba[1],rgba[2])>.30?"light":"dark";
  if(el.hasAttribute("data-header-tone")&&!el.querySelector("img,video"))
   return el.getAttribute("data-header-tone")==="light"?"light":"dark";
 }
 return fallback;
}

export function Header({brand,nav:originalNav,skip,styleMode="transparent",previews={},defaultPreview}:{brand:Site["brand"];nav:Site["nav"];skip:string;styleMode?:Site["theme"]["headerStyle"];previews?:Record<string,Media>;defaultPreview?:Media}){
 const [open,setOpen]=useState(false),[scrolled,setScrolled]=useState(false),[scrollHidden,setScrollHidden]=useState(false),[onMedia,setOnMedia]=useState<boolean|null>(null),[lightSurface,setLightSurface]=useState(false),[headingOverlap,setHeadingOverlap]=useState(false),[dropdown,setDropdown]=useState<number|null>(null),[preview,setPreview]=useState<string>("");
 const path=usePathname(),trigger=useRef<HTMLButtonElement>(null),overlay=useRef<HTMLDivElement>(null),header=useRef<HTMLElement>(null);
 const fr=isFrench(path),nav=fr?frenchNav(originalNav):originalNav;
 useEffect(()=>{document.documentElement.lang=fr?"fr":"en"},[fr]);
 const hasHero=path==="/fr"||path==="/"||path.startsWith("/projects/")||path==="/experience"||path==="/studio"||path==="/contact"||path.startsWith("/collections/")||path==="/projects"||path.startsWith("/portfolio/")||path==="/furniture"||path==="/films"||path==="/interior-studies";
 useEffect(()=>{
  let frame=0,lastToneAt=0;const toneCanvas=document.createElement("canvas");toneCanvas.width=12;toneCanvas.height=6;setOnMedia(null);setScrollHidden(false);setHeadingOverlap(false);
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
   const covered=[...scope.querySelectorAll(".ps-hero,.collection-hero,.hero,.card-media,.gallery-tile,.journal-rail article,.next-project,.film-media,.studio-intro,.index-section,.film-collection,.studio-editorial-hero,.experience-stage,.chapter-picture,.home-film-interlude,.home-panorama,.liquid-glass-interlude,.landscape-photo,.vp-hero,.vp-index-card,.vp-website-visual,.render-catalogue-card,.quiet-render-rail .gallery-tile,.journey-immersive-stage,.journey-contact-picture,.journey-config .configurator-viewport,.agency-film,.agency-website-window")].some(el=>{const r=el.getBoundingClientRect();return r.width>innerWidth*.22&&r.left<=innerWidth*.5&&r.right>=innerWidth*.5&&r.top<=y&&r.bottom>y});
   const light=[...scope.querySelectorAll('[data-header-tone="light"]')].some(el=>{const r=el.getBoundingClientRect();return r.left<=innerWidth*.5&&r.right>=innerWidth*.5&&r.top<=y&&r.bottom>y});setLightSurface(!covered&&light);
   
   setOnMedia(covered);
   const time=performance.now();
   if(header.current&&time-lastToneAt>=240){lastToneAt=time;
    const tone=(node:Element|null)=>{const r=node?.getBoundingClientRect();return r&&r.width>0?surfaceTone(r.left+r.width/2,r.top+r.height/2,toneCanvas,light?"light":"dark"):light?"light":"dark"};
    header.current.dataset.wordmarkTone=tone(nav?.querySelector(".wordmark")??null);
    header.current.dataset.menuTone=tone(nav?.querySelector(".menu-toggle")??null);
    const dock=document.querySelector(".deck-dock-tab[aria-current=location]");if(dock)doc.dataset.studioDockTone=tone(dock);
   }
   const navRect=nav?.getBoundingClientRect();const mark=nav?.querySelector(".wordmark")?.getBoundingClientRect();
   setHeadingOverlap(innerWidth<=900&&scrollY>24&&!covered&&!!navRect&&!!mark&&[...scope.querySelectorAll("h1,h2,h3")].some(el=>{const r=el.getBoundingClientRect();return r.width>0&&r.left<mark.right&&r.right>mark.left&&r.top<mark.bottom&&r.bottom>mark.top}));
  };
  const schedule=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(update)};
  update();const toneTimer=window.setInterval(()=>{if(!document.hidden&&!header.current?.classList.contains("menu-open"))schedule()},1300);window.addEventListener("scroll",schedule,{passive:true,capture:true});window.addEventListener("studio:chapterchange",schedule);window.addEventListener("resize",schedule);
  return()=>{clearInterval(toneTimer);delete doc.dataset.studioDockTone;ro?.disconnect();cancelAnimationFrame(frame);window.removeEventListener("scroll",schedule,true);window.removeEventListener("studio:chapterchange",schedule);window.removeEventListener("resize",schedule)}
 },[path]);
 useEffect(()=>{setOpen(false);setDropdown(null)},[path]);
 useEffect(()=>{if(open||dropdown!==null)setScrollHidden(false)},[open,dropdown]);
 useEffect(()=>{if(dropdown===null)return;const dismiss=(e:PointerEvent)=>{if(!header.current?.contains(e.target as Node))setDropdown(null)};const key=(e:KeyboardEvent)=>{if(e.key==="Escape")setDropdown(null)};document.addEventListener("pointerdown",dismiss);document.addEventListener("keydown",key);return()=>{document.removeEventListener("pointerdown",dismiss);document.removeEventListener("keydown",key)}},[dropdown]);
 useEffect(()=>{if(!open)return;const main=document.getElementById("main"),foot=document.querySelector("footer");overlay.current?.querySelector<HTMLAnchorElement>("a")?.focus({preventScroll:true});const old=document.body.style.overflow;document.body.style.overflow="hidden";if(main)main.inert=true;if(foot)foot.inert=true;
 const key=(e:KeyboardEvent)=>{if(e.key==="Escape"){setOpen(false);trigger.current?.focus()}if(e.key==="Tab"){const list=[trigger.current,...Array.from(overlay.current?.querySelectorAll<HTMLAnchorElement>("a")||[])].filter(Boolean) as HTMLElement[];if(!list.length)return;const i=list.indexOf(document.activeElement as HTMLElement);if((e.shiftKey&&i<=0)||(!e.shiftKey&&i===list.length-1)){e.preventDefault();list[e.shiftKey?list.length-1:0].focus()}}};window.addEventListener("keydown",key);return()=>{document.body.style.overflow=old;if(main)main.inert=false;if(foot)foot.inert=false;window.removeEventListener("keydown",key)}},[open]);
 const selected=previews[fr?englishPath(preview):preview]??defaultPreview;
 const close=()=>{setOpen(false);setDropdown(null)};
 return <><a href="#main" className="skip">{fr?"Aller au contenu":skip}</a><header ref={header} data-heading-overlap={headingOverlap?"true":"false"} data-scroll-hidden={scrollHidden&&!open&&dropdown===null?"true":"false"} data-scroll-position={scrolled?"scrolled":"top"} className={"header "+((open||(styleMode==="transparent"?!(onMedia??hasHero):dropdown!==null||scrolled||!hasHero))?"solid":"transparent")+(lightSurface?" light-surface":"")+(open?" menu-open":dropdown!==null?" dropdown-open":"")}><nav className="header-inner" aria-label={nav.ariaLabel}>
  <CinematicLink href={fr?"/fr":"/"} className="wordmark studio-header-wordmark" ariaLabel={brand.name} onClick={close}>{brand.wordmark.replace(/\s*\/\s*/g," ")}</CinematicLink>
  <div className="desktop-nav">{nav.links.map((l,i)=>l.children?.length?<div key={l.href} className="nav-dropdown"><button aria-expanded={dropdown===i} aria-controls={"nav-group-"+i} onClick={()=>setDropdown(dropdown===i?null:i)}>{l.label}</button>{dropdown===i&&<div className="nav-dropdown-panel" id={"nav-group-"+i}>{l.children.map(c=><CinematicLink key={c.href} href={c.href} onClick={close}>{c.label}</CinematicLink>)}</div>}</div>:<CinematicLink key={l.href} href={l.href} className={path===l.href?"current":""} onClick={close}>{l.label}</CinematicLink>)}</div>
  <Link className="studio-language-toggle" href={fr?englishPath(path):frenchPath(path)} lang={fr?"en":"fr"} hrefLang={fr?"en":"fr"} aria-label={fr?"Read in English":"Lire en français"} onClick={close}>{fr?"EN":"FR"}</Link>
  <button className="menu-toggle" ref={trigger} aria-expanded={open} aria-controls="studio-menu" onClick={()=>{setOpen(!open);setDropdown(null)}}>{open?nav.closeLabel:nav.menuLabel}</button>
 </nav>{open&&<div id="studio-menu" className="menu-panel cinematic-menu" ref={overlay} role="dialog" aria-modal="true" aria-label={nav.ariaLabel}><div className="menu-inner"><div className="menu-links">{!nav.links.some(l=>l.href===(fr?"/fr":"/"))&&<div><CinematicLink href={fr?"/fr":"/"} onClick={close}>{nav.homeLabel}</CinematicLink></div>}{nav.links.map(l=><div key={l.href}><CinematicLink onMouseEnter={()=>setPreview(l.href)} onFocus={()=>setPreview(l.href)} onClick={close} href={l.href}>{l.label}</CinematicLink>{l.children&&<div className="menu-subitems">{l.children.map(c=><CinematicLink onClick={close} key={c.href} href={c.href}>{c.label}</CinematicLink>)}</div>}</div>)}</div><div className="menu-visuals">{nav.visuals?.length?<div className="menu-picture-grid" aria-label={fr?"Accès visuels":"Visual shortcuts"}>{nav.visuals.map(card=><CinematicLink key={card.href+card.label} href={card.href} onClick={close} className="menu-visual-card" ariaLabel={card.label}><MediaView media={card.media} playing={open} priority/><span>{card.label}</span></CinematicLink>)}</div>:nav.feature&&<CinematicLink href={nav.feature.href} onClick={close} className="menu-feature" ariaLabel={"Explore "+nav.feature.label+" catalogue"}><MediaView media={nav.feature.media} playing={open} priority/><span>{nav.feature.label}</span><small>Explore catalogue</small></CinematicLink>}{!nav.visuals?.length&&selected&&<div className="menu-preview" aria-hidden="true"><img key={selected.src} src={selected.kind==="video"?selected.poster:selected.src} alt=""/><div/></div>}</div></div><p>{fr?"Studio de création d’expériences digitales":brand.descriptor}</p></div>}</header></>
}
