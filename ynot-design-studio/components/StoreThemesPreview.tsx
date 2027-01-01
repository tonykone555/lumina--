"use client";
import {useState} from "react";
type Theme="Catalogue"|"Mosaic"|"Glass";
type Photo={title:string;category:string;src:string};
export default function StoreThemesPreview({locale,products,rooms,id="store-themes-preview"}:{locale:"en"|"fr";products:Photo[];rooms:Photo[];id?:string}){
 const [theme,setTheme]=useState<Theme>("Catalogue");const fr=locale==="fr";const store="https://ynotworld.app/storefront/ynot-editions";
 const tile=(p:Photo,i:number,link:boolean)=>link?<a key={p.src} href={store+"?theme=Catalogue&product=catalogue-"+(i+1)} className="theme-visual-tile"><img src={p.src} alt={p.title} loading="lazy" decoding="async"/><span><b>{p.title}</b><small>{p.category}</small></span></a>:<div key={p.src} className="theme-visual-tile"><img src={p.src} alt={p.title} loading="lazy" decoding="async"/><span><b>{p.title}</b></span></div>;
 return <section className="studio-theme-preview" id={id} aria-label={fr?"Thèmes de boutique":"Store themes"}>
  <div className="studio-theme-tabs" role="group" aria-label={fr?"Choisir un thème":"Choose a theme"}>{(["Catalogue","Mosaic","Glass"] as const).map(t=><button type="button" key={t} aria-pressed={theme===t} onClick={()=>setTheme(t)}>{fr?t==="Mosaic"?"Mosaïque":t==="Glass"?"Verre":t:t}</button>)}</div>
  {theme==="Catalogue"?<div className="theme-catalogue-grid">{products.slice(0,4).map((p,i)=>tile(p,i,true))}</div>:theme==="Mosaic"?<div className="theme-mosaic-grid">{rooms.slice(0,5).map((p,i)=>tile(p,i,false))}</div>:<div className="theme-glass-demo"><img src={rooms[0]?.src} alt={rooms[0]?.title||"Interior concept"} loading="lazy" decoding="async"/><div><small>YNOT EDITIONS</small><h3>{fr?"Une collection, une identité.":"A collection, a point of view."}</h3><span>{fr?"Découvrir la collection":"Discover the collection"}</span></div></div>}
  <div className="studio-theme-action"><a href={store+"?theme="+theme}>{fr?"Ouvrir la boutique interactive":"Open interactive store"}</a><span>{fr?"Concept de boutique · panier de démonstration":"Store concept · demo bag"}</span></div>
 </section>
}
