"use client";
import Link from "next/link";
import {usePathname} from "next/navigation";
import {useEffect,useRef,useState} from "react";
import type {Site} from "../content/config";
import {Icon} from "./Icon";
export function Header({brand,nav,skip}:{brand:Site["brand"];nav:Site["nav"];skip:string}){
 const [open,setOpen]=useState(false),[scrolled,setScrolled]=useState(false),[dropdown,setDropdown]=useState<number|null>(null);
 const path=usePathname(),trigger=useRef<HTMLButtonElement>(null),overlay=useRef<HTMLDivElement>(null),header=useRef<HTMLElement>(null);
 const hasHero=path==="/"||path.startsWith("/projects/");
 useEffect(()=>{const update=()=>setScrolled(window.scrollY>72);update();window.addEventListener("scroll",update,{passive:true});return()=>window.removeEventListener("scroll",update)},[]);
 useEffect(()=>{setOpen(false);setDropdown(null)},[path]);
 useEffect(()=>{if(dropdown===null)return;const dismiss=(e:PointerEvent)=>{if(!header.current?.contains(e.target as Node))setDropdown(null)};const key=(e:KeyboardEvent)=>{if(e.key==="Escape")setDropdown(null)};document.addEventListener("pointerdown",dismiss);window.addEventListener("keydown",key);return()=>{document.removeEventListener("pointerdown",dismiss);window.removeEventListener("keydown",key)}},[dropdown]);
 useEffect(()=>{if(!open)return;overlay.current?.querySelector<HTMLAnchorElement>("a")?.focus();const old=document.body.style.overflow;document.body.style.overflow="hidden";
 const key=(e:KeyboardEvent)=>{if(e.key==="Escape"){setOpen(false);trigger.current?.focus()}if(e.key==="Tab"){const list=[trigger.current,...Array.from(overlay.current?.querySelectorAll<HTMLAnchorElement>("a")||[])].filter(Boolean) as HTMLElement[];if(!list.length)return;const i=list.indexOf(document.activeElement as HTMLElement);if((e.shiftKey&&i<=0)||(!e.shiftKey&&i===list.length-1)){e.preventDefault();list[e.shiftKey?list.length-1:0].focus()}}};window.addEventListener("keydown",key);return()=>{document.body.style.overflow=old;window.removeEventListener("keydown",key)}},[open]);
 return <><a href="#main" className="skip">{skip}</a><header ref={header} className={"header "+((scrolled||open||dropdown!==null||!hasHero)?"solid":"transparent")+(open?" menu-open":"")}><nav className="header-inner" aria-label={nav.ariaLabel}>
  <Link href="/" className="wordmark" aria-label={brand.name+" "+nav.homeLabel}>{brand.wordmark}</Link>
  <div className="desktop-nav">{nav.links.map((l,i)=>l.children?.length?<div key={l.href} className="nav-dropdown"><button aria-expanded={dropdown===i} aria-controls={"nav-group-"+i} onClick={()=>setDropdown(dropdown===i?null:i)}>{l.label}<Icon name="chevron"/></button>{dropdown===i&&<div className="nav-dropdown-panel" id={"nav-group-"+i}>{l.children.map(c=><Link key={c.href} href={c.href} onClick={()=>setDropdown(null)}>{c.label}</Link>)}</div>}</div>:<Link key={l.href} href={l.href} className={path===l.href?"current":""} onClick={()=>setDropdown(null)}>{l.label}</Link>)}</div>
  <button className="menu-toggle" ref={trigger} aria-expanded={open} aria-controls="studio-menu" onClick={()=>{setOpen(!open);setDropdown(null)}}>{open?nav.closeLabel:nav.menuLabel}<Icon name={open?"close":"plus"}/></button>
 </nav>{open&&<div id="studio-menu" className="menu-panel" ref={overlay}><div className="menu-links">{nav.links.map((l,i)=><div key={l.href}><Link onClick={()=>setOpen(false)} href={l.href}><small>{String(i+1).padStart(2,"0")}</small>{l.label}<Icon name="up-right"/></Link>{l.children&&<div className="menu-subitems">{l.children.map(c=><Link onClick={()=>setOpen(false)} key={c.href} href={c.href}>{c.label}</Link>)}</div>}</div>)}</div><p>{brand.descriptor}</p></div>}</header></>
}
