"use client";
import {useEffect} from "react";
import {usePathname} from "next/navigation";
// Observe actual photographs instead of animating every off-screen image.
// Individual CSS scale composes with existing hover transforms and leaves
// the interactive map, thumbnails and full-screen detail gallery untouched.
const selector=".media img,.film-media>img,.walkthrough-media>img,.hero img,.preview-details img,.feature-mini-mosaic img";
export function ImageMotion({enabled}:{enabled:boolean}){
 const path=usePathname();
 useEffect(()=>{
  if(!enabled||!("IntersectionObserver" in window))return;
  const preference=matchMedia("(prefers-reduced-motion: reduce)");
  if(preference.matches)return;
  const root=document.getElementById("main");if(!root)return;
  const seen=new Set<HTMLImageElement>();
  const observer=new IntersectionObserver(entries=>{
   for(const entry of entries){
    if(!entry.isIntersecting)continue;
    const img=entry.target as HTMLImageElement;
    if(!img.complete||!img.naturalWidth)continue;
    img.dataset.photoMotion="visible";observer.unobserve(img);
   }
  },{threshold:.12});
  const consider=(img:HTMLImageElement)=>{
   if(seen.has(img)||img.closest("dialog,.experience-panorama,.thumbnail-nav"))return;
   seen.add(img);observer.observe(img);
  };
  const discover=(node:Element)=>{
   if(node instanceof HTMLImageElement&&node.matches(selector))consider(node);
   node.querySelectorAll<HTMLImageElement>(selector).forEach(consider);
  };
  discover(root);
  const added=new MutationObserver(records=>{records.forEach(record=>record.addedNodes.forEach(node=>{if(node instanceof Element)discover(node)}))});
  added.observe(root,{childList:true,subtree:true});
  // A lazy image may load after its rectangle first intersects the viewport.
  const loaded=(event:Event)=>{
   const img=event.target;
   if(!(img instanceof HTMLImageElement)||!seen.has(img)||img.dataset.photoMotion)return;
   observer.unobserve(img);observer.observe(img);
  };
  root.addEventListener("load",loaded,true);
  const stop=()=>{observer.disconnect();added.disconnect();root.removeEventListener("load",loaded,true);seen.forEach(img=>delete img.dataset.photoMotion)};
  const changed=()=>{if(preference.matches)stop()};
  preference.addEventListener("change",changed);
  return()=>{stop();preference.removeEventListener("change",changed)};
 },[enabled,path]);
 return null;
}
