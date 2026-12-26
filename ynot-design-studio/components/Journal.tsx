"use client";
import Link from "next/link";
import {Icon} from "./Icon";
import {useRef} from "react";
import type {Site} from "../content/config";
import {MediaView} from "./MediaView";
export function Journal({journal,labels}:{journal:Site["journal"];labels:Site["labels"]}){
 const rail=useRef<HTMLDivElement>(null);if(!journal.enabled||!journal.items.length)return null;
 const move=(d:number)=>{const el=rail.current;if(el)el.scrollBy({left:d*Math.max(300,el.clientWidth*.68),behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"})};
 return <section className="section journal" id="journal"><div className="journal-head"><div><p className="eyebrow">{journal.eyebrow}</p><h2>{journal.title}</h2></div><div className="rail-controls"><button onClick={()=>move(-1)} aria-label={labels.previous}><Icon name="left"/></button><button onClick={()=>move(1)} aria-label={labels.next}><Icon name="right"/></button></div></div><div ref={rail} className="journal-rail" tabIndex={0} aria-label={journal.title}>{journal.items.map((item,i)=><article key={item.title+i}><MediaView media={item.media}/><div className="journal-copy"><h3>{item.title}</h3><p>{item.description}</p>{item.href&&<Link className="line-link" href={item.href}>{labels.viewProject}<Icon name="up-right"/></Link>}</div></article>)}</div></section>
}
