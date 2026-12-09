"use client";
import {useEffect,useState} from "react";
import {Palette,X,Shuffle,Check} from "lucide-react";
import {MOSAIC_COLORS,MOSAIC_THEMES,mosaicColor,mosaicTheme} from "@/lib/visual/mosaic-themes";
export default function MosaicThemes({color,theme,onApply}:{color:string;theme:string;onApply:(color:string,theme:string)=>void}){
 const [open,setOpen]=useState(false),[c,setC]=useState(color),[t,setT]=useState(theme);
 function show(){setC(color);setT(theme);setOpen(true)}
 function apply(nextC=c,nextT=t){onApply(nextC,nextT);setOpen(false)}
 useEffect(()=>{if(!open)return;const close=(e:KeyboardEvent)=>{if(e.key==="Escape")setOpen(false)};window.addEventListener("keydown",close);return()=>window.removeEventListener("keydown",close)},[open]);
 const active=color!=="all"||theme!=="all";
 return <>
 <button className="ym-theme-trigger" type="button" aria-label="Colour & Theme" aria-expanded={open} onClick={show}><Palette size={17}/><span>{active?[theme!=="all"?mosaicTheme(theme).label:"",color!=="all"?mosaicColor(color).label:""].filter(Boolean).join(" · "):"Colour & Theme"}</span>{active&&<i style={{background:mosaicColor(color).hex}}/>}</button>
 {open&&<div className="ym-capture-shade" onClick={()=>setOpen(false)}><section className="ym-capture-panel ym-theme-panel" role="dialog" aria-modal="true" aria-label="Choose colour and theme" onClick={e=>e.stopPropagation()}>
 <header><div><strong>Colour & Theme</strong><small>Explore objects by aesthetic</small></div><button type="button" aria-label="Close themes" onClick={()=>setOpen(false)}><X size={20}/></button></header>
 <p>Colour</p><div className="ym-theme-colors">{MOSAIC_COLORS.map(v=><button type="button" key={v.id} aria-pressed={c===v.id} onClick={()=>setC(v.id)}><i style={{background:v.id==="all"?"conic-gradient(#db969e,#d5bf76,#76aa8a,#819fcf,#db969e)":v.hex}}>{c===v.id&&<Check size={15} color={["black","brown","red","blue","green","purple"].includes(v.id)?"white":"#222"}/>}</i><span>{v.id==="all"?"All":v.label}</span></button>)}</div>
 <p>Theme</p><div className="ym-theme-grid">{MOSAIC_THEMES.map(v=><button type="button" key={v.id} aria-pressed={t===v.id} onClick={()=>setT(v.id)}><div className="ym-theme-palette">{v.palette.map((p,i)=><i key={i} style={{background:p}}/>)}{t===v.id&&<Check size={17}/>}</div><strong>{v.label}</strong><small>{v.note}</small></button>)}</div>
 <div className="ym-theme-actions"><button type="button" className="ym-capture-secondary" onClick={()=>{const options=MOSAIC_THEMES.filter(x=>x.id!=="all"&&x.id!==t);apply("all",options[Math.floor(Math.random()*options.length)].id)}}><Shuffle size={16}/> Surprise me</button><button type="button" className="ym-capture-secondary" onClick={()=>apply("all","all")}>Clear</button><button type="button" className="ym-capture-action" onClick={()=>apply()}>Explore</button></div>
 </section></div>}
 </>;
}
