"use client";
import Link from "next/link";
import {useRef} from "react";
import type {Site} from "../content/config";
import {MediaView} from "./MediaView";
import {Reveal} from "./Motion";
import {useAutoRail} from "./useAutoRail";
export function Journal({journal,labels,motion}:{journal:Site["journal"];labels:Site["labels"];motion:Site["motion"]}){
 const rail=useRef<HTMLDivElement>(null);const motionEnabled=motion.enabled;const autoplay=useAutoRail(rail,motion.enabled&&motion.autoSlides&&journal.enabled&&journal.items.length>1,motion.slideIntervalMs,motion.slideDurationMs,false,motion.slideMode==="continuous");if(!journal.enabled||!journal.items.length)return null;
 return <section className="section journal" id="journal"><div className="journal-head"><Reveal enabled={motionEnabled} kind="text"><p className="eyebrow">{journal.eyebrow}</p><h2>{journal.title}</h2></Reveal></div><Reveal enabled={motionEnabled} kind="media"><div ref={rail} className="journal-rail" data-autoplay-enabled={autoplay.enabled?"true":undefined} tabIndex={0} aria-label={journal.title}>{journal.items.map((item,i)=><article key={item.title+i}><MediaView media={item.media}/><Reveal kind="text" enabled={motionEnabled} className="journal-copy"><h3>{item.title}</h3><p>{item.description}</p>{item.href&&<Link className="line-link" href={item.href}>{labels.viewProject}</Link>}</Reveal></article>)}</div></Reveal>{autoplay.enabled&&<div className={"slide-controls journal-slide-controls"+(motion.slideMode==="continuous"?" stealth-controls":"")}><button className={"autoplay-toggle"+(motion.slideMode==="continuous"?" stealth-toggle":"")} onClick={autoplay.toggle}>{autoplay.paused?labels.resumeSlides:labels.pauseSlides}</button></div>}</section>
}

