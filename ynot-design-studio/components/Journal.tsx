"use client";
import Link from "next/link";
import {useRef} from "react";
import type {Site} from "../content/config";
import {MediaView} from "./MediaView";
export function Journal({journal,labels}:{journal:Site["journal"];labels:Site["labels"]}){
 const rail=useRef<HTMLDivElement>(null);if(!journal.enabled||!journal.items.length)return null;
 return <section className="section journal" id="journal"><div className="journal-head"><div><p className="eyebrow">{journal.eyebrow}</p><h2>{journal.title}</h2></div></div><div ref={rail} className="journal-rail" tabIndex={0} aria-label={journal.title}>{journal.items.map((item,i)=><article key={item.title+i}><MediaView media={item.media}/><div className="journal-copy"><h3>{item.title}</h3><p>{item.description}</p>{item.href&&<Link className="line-link" href={item.href}>{labels.viewProject}</Link>}</div></article>)}</div></section>
}
