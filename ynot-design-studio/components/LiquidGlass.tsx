import Link from "next/link";
import {site,type Site} from "../content/config";
import {MediaView} from "./MediaView";
import {Reveal} from "./Motion";

type Interlude=NonNullable<Site["homeGlassInterludes"]>[number];
export function LiquidGlass({entry}:{entry:Interlude}){
 return <aside className="liquid-glass-interlude" aria-label={entry.title}>
  <div className="liquid-glass-scene" aria-hidden="true"><MediaView media={entry.background}/></div>
  <div className="liquid-glass-panel">
   <div className="liquid-glass-rim" aria-hidden="true"/>
   <Reveal kind="text" enabled={site.motion.enabled} className="liquid-glass-title">
    <p className="eyebrow">{entry.eyebrow}</p><h2>{entry.title}</h2>
   </Reveal>
   <div className="liquid-glass-detail">
    <Reveal kind="text" enabled={site.motion.enabled} className="liquid-glass-description"><p>{entry.description}</p></Reveal>
    <nav tabIndex={0} className="liquid-glass-links" aria-label={entry.eyebrow}>{entry.links.map(link=><Link className="liquid-glass-link" key={link.href} href={link.href}>{link.label}</Link>)}</nav>
   </div>
  </div>
 </aside>
}
