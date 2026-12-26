import Link from "next/link";
import {site,type Site} from "../content/config";
import {Reveal} from "./Motion";
import {MediaView} from "./MediaView";
import type {CSSProperties,ReactNode} from "react";

export type EditorialPalette=NonNullable<Site["editorialPalettes"]>[string];
export function editorialInk(hex:string){const [r,g,b]=hex.slice(1).match(/.{2}/g)!.map(x=>{const s=parseInt(x,16)/255;return s<=.04045?s/12.92:Math.pow((s+.055)/1.055,2.4)});return .2126*r+.7152*g+.0722*b>.179?"#111111":"#ffffff"}
export function EditorialTiles({entry,copy}:{entry:EditorialPalette;copy?:ReactNode}){
 const colors={"--editorial-color":entry.color,"--editorial-ink":editorialInk(entry.color)} as CSSProperties;
 return <>
  <Reveal className="material-editorial-copy material-editorial-cell reveal-from-left" kind="card" enabled={site.motion.enabled}>
   <div className="material-editorial-copy-inner" style={colors} data-header-tone={editorialInk(entry.color)==="#111111"?"light":"dark"}>
    {copy??<><p className="eyebrow">{entry.eyebrow}</p><h2>{entry.title}</h2><p>{entry.description}</p></>}
   </div>
  </Reveal>
  <Reveal className="material-editorial-photo material-editorial-cell reveal-flip" kind="card" enabled={site.motion.enabled} delay={70}>
   {entry.detail.href?<Link className="material-editorial-photo-entry" href={entry.detail.href}><MediaView media={entry.detail.media}/><div className="material-editorial-caption">{entry.detail.label}</div></Link>:<div className="material-editorial-photo-entry"><MediaView media={entry.detail.media}/><div className="material-editorial-caption">{entry.detail.label}</div></div>}
  </Reveal>
  <Reveal className="material-editorial-colors material-editorial-cell reveal-from-right" kind="card" enabled={site.motion.enabled} delay={140}>
   <Link href="/#materials" className="material-editorial-palette" aria-label="Explore material library">
    {entry.swatches.map(s=><div key={s.name} className="material-editorial-swatch" style={{backgroundColor:s.color,color:editorialInk(s.color)}}><span>{s.name}</span></div>)}
   </Link>
  </Reveal>
 </>
}
export function EditorialBand({entry,copy,kind="standard"}:{entry?:EditorialPalette;copy?:ReactNode;kind?:"standard"|"project"}){
 if(!entry)return null;
 return <section className={"material-editorial-band material-editorial-"+kind} aria-label="Design palette and inspiration"><EditorialTiles entry={entry} copy={copy}/></section>
}
