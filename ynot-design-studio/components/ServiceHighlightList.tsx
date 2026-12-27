"use client";
import {useEffect,useRef} from "react";
type Service={title:string;description:string};
export function ServiceHighlightList({services,motionEnabled=true}:{services:Service[];motionEnabled?:boolean}){
 const ref=useRef<HTMLUListElement>(null);
 useEffect(()=>{
  const list=ref.current;if(!list||!motionEnabled)return;
  const rows=Array.from(list.querySelectorAll<HTMLLIElement>("li"));
  const preference=matchMedia("(prefers-reduced-motion: reduce)");
  let frame=0,last:HTMLLIElement|undefined;
  const sync=()=>{
   const r=list.getBoundingClientRect(),center=innerHeight*.53;
   let selected:HTMLLIElement|undefined;
   if(!preference.matches&&r.left<innerWidth*.5&&r.right>innerWidth*.5&&r.top<=center&&r.bottom>=center){
    selected=rows.find(row=>{let b=row.getBoundingClientRect();return b.top<=center&&b.bottom>=center});
   }
   if(selected===last)return;
   if(last)last.removeAttribute("data-highlighted");
   if(selected)selected.dataset.highlighted="true";
   last=selected;
  };
  const schedule=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(sync)};
  sync();window.addEventListener("scroll",schedule,{passive:true,capture:true});window.addEventListener("resize",schedule);preference.addEventListener("change",schedule);
  return()=>{cancelAnimationFrame(frame);window.removeEventListener("scroll",schedule,true);window.removeEventListener("resize",schedule);preference.removeEventListener("change",schedule);last?.removeAttribute("data-highlighted")};
 },[services,motionEnabled]);
 return <ul ref={ref} className="home-services-list home-services-highlight-list">{services.map(service=><li key={service.title}><div className="home-service-row"><h3>{service.title}</h3><p>{service.description}</p></div></li>)}</ul>
}
