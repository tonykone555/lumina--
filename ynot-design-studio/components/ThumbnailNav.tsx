"use client";
import {useEffect,useRef} from "react";
import type {Media} from "../content/config";
export function ThumbnailNav({media,active,onSelect,label,followActive=false}:{media:Media[];active:number;onSelect:(index:number)=>void;label:string;followActive?:boolean}){
 const list=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  if(!followActive)return;const el=list.current,button=el?.children[active] as HTMLElement|undefined;if(!el||!button)return;
  const r=el.getBoundingClientRect(),b=button.getBoundingClientRect();
  if(b.left<r.left+3||b.right>r.right-3)el.scrollLeft+=b.left-r.left-(r.width-b.width)/2;
 },[active,followActive]);
 return <div ref={list} className="image-thumbnail-list" role="group" aria-label={label}>{media.map((m,i)=><button key={m.src+i} type="button" className="image-thumbnail" aria-label={m.alt} aria-pressed={i===active} onClick={()=>onSelect(i)}><img src={m.kind==="video"?m.poster:m.src} alt="" loading="lazy" decoding="async" style={{objectPosition:m.focus}}/></button>)}</div>
}
