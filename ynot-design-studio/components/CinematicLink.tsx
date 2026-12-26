"use client";
import Link from "next/link";
import {usePathname,useRouter} from "next/navigation";
import {useEffect,useRef} from "react";
import type {ReactNode,MouseEventHandler,FocusEventHandler} from "react";
type Transition={finished:Promise<void>};
type TransitionDocument=Document&{startViewTransition?:(fn:()=>Promise<void>)=>Transition};
let transitioning=false;
export function RouteSignal(){const pathname=usePathname();useEffect(()=>{window.dispatchEvent(new CustomEvent("studio-route",{detail:pathname}))},[pathname]);return null}
export function CinematicLink({href,children,className,ariaLabel,shared=false,onClick,onMouseEnter,onFocus}:{href:string;children:ReactNode;className?:string;ariaLabel?:string;shared?:boolean;onClick?:MouseEventHandler<HTMLAnchorElement>;onMouseEnter?:MouseEventHandler<HTMLAnchorElement>;onFocus?:FocusEventHandler<HTMLAnchorElement>}){
 const router=useRouter(),pathname=usePathname(),ref=useRef<HTMLAnchorElement>(null);
 // A self-contained interactive visualisation is a full-document destination.
 if(/\.html(?:[?#]|$)/i.test(href))return <a ref={ref} href={href} className={className} aria-label={ariaLabel} onClick={onClick} onMouseEnter={onMouseEnter} onFocus={onFocus}>{children}</a>;
 return <Link ref={ref} href={href} className={className} aria-label={ariaLabel} onClick={onClick} onMouseEnter={onMouseEnter} onFocus={onFocus} onNavigate={e=>{
  const doc=document as TransitionDocument;
  if(transitioning||!href.startsWith("/")||href.includes("#")||href===pathname||!doc.startViewTransition||matchMedia("(prefers-reduced-motion: reduce)").matches||document.body.dataset.motion==="off")return;
  e.preventDefault();transitioning=true;
  const root=document.documentElement;
  const source=shared?ref.current?.querySelector(".card-media,.next-film,.media"):null;
  if(source)source.setAttribute("data-transition-source","true");
  root.dataset.studioTransition=source?"project":"page";root.dataset.transitionStage="source";
  const clean=()=>{source?.removeAttribute("data-transition-source");delete root.dataset.studioTransition;delete root.dataset.transitionStage;transitioning=false};
  try{
   const transition=doc.startViewTransition(async()=>{
    root.dataset.transitionStage="target";
    await new Promise<void>(resolve=>{
     const done=()=>{clearTimeout(timer);window.removeEventListener("studio-route",listen);resolve()};
     const listen=(event:Event)=>{if((event as CustomEvent).detail===href)done()};
     const timer=setTimeout(done,1500);window.addEventListener("studio-route",listen);router.push(href);
    });
   });
   transition.finished.then(clean,clean);
  }catch{clean();router.push(href)}
 }}>{children}</Link>
}
