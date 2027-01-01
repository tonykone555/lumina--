"use client";
import {useEffect,useState} from "react";
import {Palette,X,Shuffle,Check,Clapperboard} from "lucide-react";
import {MOSAIC_COLORS,MOSAIC_THEMES,mosaicColor,mosaicColourIds,mosaicToggleColour} from "@/lib/visual/mosaic-themes";
import {audienceLabel,type Audience} from "@/lib/visual/mosaic-audience";
import {FILM_FORMATS,type FilmFormat} from "@/lib/visual/mosaic-film";
export default function MosaicThemes({color,theme,audience,onApply,onFilm,instantColour=false,multipleColours=false}:{color:string;theme:string;audience:Audience;onApply:(color:string,theme:string,audience:Audience)=>void;onFilm:(color:string,theme:string,audience:Audience,format:FilmFormat)=>void;instantColour?:boolean;multipleColours?:boolean}){
 const [open,setOpen]=useState(false),[c,setC]=useState(color),[t,setT]=useState(theme),[a,setA]=useState<Audience>(audience);
 function show(){setC(color);setT(theme);setA(audience);setOpen(true)}
 function apply(nextC=c,nextT=t,nextA=a){onApply(nextC,nextT,nextA);setOpen(false)}
 useEffect(()=>{if(!open)return;const close=(e:KeyboardEvent)=>{if(e.key==="Escape")setOpen(false)};window.addEventListener("keydown",close);return()=>window.removeEventListener("keydown",close)},[open]);
 const chosen=mosaicColourIds(c),activeColours=mosaicColourIds(color);
 const selected=(id:string)=>id==="all"?chosen.length===0:chosen.includes(id);
 const indicator=activeColours.length>1?"conic-gradient("+activeColours.map(id=>mosaicColor(id).hex).join(",")+")":color==="all"?"#ffffff":mosaicColor(color).hex;
 const active=color!=="all"||theme!=="all"||audience!=="all";
 return <>
 <button className="ym-theme-trigger" type="button" aria-label="Colour & Theme" title="Colour & Theme" aria-expanded={open} data-active={active?"1":undefined} onClick={show}><Palette size={22}/>{active&&<i style={{background:indicator}}/>}</button>
 {open&&<div className="ym-capture-shade" onClick={()=>setOpen(false)}><section className="ym-capture-panel ym-theme-panel" role="dialog" aria-modal="true" aria-label="Choose colour and theme" onClick={e=>e.stopPropagation()}>
 <header><div><strong>Colour & Theme</strong><small>Explore objects by aesthetic</small></div><button type="button" aria-label="Close themes" onClick={()=>setOpen(false)}><X size={20}/></button></header>
 <p>Audience</p><div className="ym-audience" role="group" aria-label="Audience preference">{(["all","men","women"] as const).map(v=><button type="button" key={v} aria-pressed={a===v} onClick={()=>setA(v)}>{audienceLabel(v)}</button>)}</div>
 <p>{multipleColours?"Colours · select any combination":"Colour"}</p><div className="ym-theme-colors">{MOSAIC_COLORS.map(v=><button type="button" key={v.id} aria-pressed={selected(v.id)} onClick={()=>{if(multipleColours)setC(old=>mosaicToggleColour(old,v.id));else if(instantColour)apply(v.id);else setC(v.id)}}><i style={{background:v.id==="all"?"conic-gradient(#db969e,#d5bf76,#76aa8a,#819fcf,#db969e)":v.hex}}>{selected(v.id)&&<Check size={15} color={["black","brown","red","blue","green","purple"].includes(v.id)?"white":"#222"}/>}</i><span>{v.id==="all"?"All":v.label}</span></button>)}</div>
 <p><Clapperboard size={14} style={{verticalAlign:"middle",marginRight:5}}/> Cinematic mode</p><div className="ym-film-formats">{FILM_FORMATS.map(f=><button type="button" key={f.id} onClick={()=>{setOpen(false);onFilm(c,t,a,f.id)}}><strong>{f.label}</strong><small>{f.note}</small></button>)}</div>
 <button type="button" className="ym-capture-secondary" onClick={()=>{location.assign("/social-studio?theme="+encodeURIComponent(t)+"&color="+encodeURIComponent(c))}}><Clapperboard size={16}/> YNOT Social Studio · Make posts & films</button>
 <p>Theme</p><div className="ym-theme-grid">{MOSAIC_THEMES.map(v=><button type="button" key={v.id} aria-pressed={t===v.id} onClick={()=>setT(v.id)}><div className="ym-theme-palette">{v.palette.map((p,i)=><i key={i} style={{background:p}}/>)}{t===v.id&&<Check size={17}/>}</div><strong>{v.label}</strong><small>{v.note}</small></button>)}</div>
 <div className="ym-theme-actions"><button type="button" className="ym-capture-secondary" onClick={()=>{const options=MOSAIC_THEMES.filter(x=>x.id!=="all"&&x.id!==t);apply("all",options[Math.floor(Math.random()*options.length)].id)}}><Shuffle size={16}/> Surprise me</button><button type="button" className="ym-capture-secondary" onClick={()=>apply("all","all","all")}>Clear</button><button type="button" className="ym-capture-action" onClick={()=>apply()}>{multipleColours&&chosen.length?"Explore "+chosen.length+" colour"+(chosen.length===1?"":"s"):"Explore"}</button></div>
 </section></div>}
 </>;
}
