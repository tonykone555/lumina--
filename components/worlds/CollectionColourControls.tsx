"use client";
import {useState} from "react";
import {ArrowUpRight,Check} from "lucide-react";
import {colourCollections,collectionColourBackground,MAX_PALETTE_COLOURS,paletteSlug} from "@/lib/visual/collections";
import {colourMosaicPhotos} from "@/lib/visual/colour-mosaic-photos";
import "./CollectionColourControls.css";

function thumbnail(url:string){try{const u=new URL(url);if(u.hostname==="cdn.shopify.com"){u.searchParams.set("width","320");return u.toString()}}catch{}return url}
export function ColourMosaic({id}:{id:string}){
 const photos=colourMosaicPhotos[id]||[];
 return <span className="yn-colour-photo-grid" aria-hidden="true">{photos.map(p=><img key={p.id} src={thumbnail(p.image)} alt="" loading="lazy" decoding="async" fetchPriority="low" onError={e=>{const img=e.currentTarget;if(img.getAttribute("src")!==p.image){img.src=p.image}else img.style.visibility="hidden"}}/>)}</span>
}
export function PaletteBuilder({initialIds=[],onExplore}:{initialIds?:string[];onExplore:(slug:string)=>void}){
 const [selected,setSelected]=useState<string[]>(initialIds);
 return <section className="yn-palette-builder" aria-label="Create your colour palette">
  <div className="yn-palette-heading"><strong>Create your palette</strong><button type="button" disabled={!selected.length} onClick={()=>setSelected([])}>Clear</button></div>
  <div className="yn-palette-swatches">{colourCollections.map(c=>{const chosen=selected.includes(c.id);return <button type="button" key={c.id} aria-pressed={chosen} aria-label={c.title} title={c.title} disabled={!chosen&&selected.length>=MAX_PALETTE_COLOURS} onClick={()=>setSelected(old=>chosen?old.filter(id=>id!==c.id):old.length<MAX_PALETTE_COLOURS?[...old,c.id]:old)}><span className="yn-palette-dot" style={{background:collectionColourBackground(c.id,c.tone)}}>{chosen&&<Check size={15} strokeWidth={3}/>}</span><span className="yn-palette-name">{c.title.split(" & ")[0]}</span></button>})}</div>
  <p>{selected.length?selected.map(id=>colourCollections.find(c=>c.id===id)?.title).join(" + "):"Choose up to 5 colours to mix your own collection."}</p>
  <button type="button" className="yn-palette-explore" disabled={!selected.length} onClick={()=>onExplore(paletteSlug(selected))}>{selected.length>1?"Explore your palette":selected.length===1?"Explore colour":"Choose your colours"} <ArrowUpRight size={15}/></button>
 </section>
}
