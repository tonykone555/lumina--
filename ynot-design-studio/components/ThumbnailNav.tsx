"use client";
import type {Media} from "../content/config";
export function ThumbnailNav({media,active,onSelect,label}:{media:Media[];active:number;onSelect:(index:number)=>void;label:string}){
 return <div className="image-thumbnail-list" role="group" aria-label={label}>{media.map((m,i)=><button key={m.src+i} type="button" className="image-thumbnail" aria-label={m.alt} aria-pressed={i===active} onClick={()=>onSelect(i)}><img src={m.kind==="video"?m.poster:m.src} alt="" loading="lazy" decoding="async" style={{objectPosition:m.focus}}/></button>)}</div>
}
