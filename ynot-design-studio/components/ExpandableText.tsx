"use client";
import {useId,useState} from "react";
export function ExpandableText({body,extra,more,less}:{body:string;extra?:string;more:string;less:string}){
 const [expanded,setExpanded]=useState(false);const id=useId();
 return <div className="expandable-copy"><p>{body}</p>{extra&&<><p id={id} hidden={!expanded}>{extra}</p><button className="line-link" aria-expanded={expanded} aria-controls={id} onClick={()=>setExpanded(!expanded)}>{expanded?less:more}<span aria-hidden="true">{expanded?"−":"+"}</span></button></>}</div>
}
