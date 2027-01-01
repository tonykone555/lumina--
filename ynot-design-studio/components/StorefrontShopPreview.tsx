"use client";
import {useState} from "react";

type Item={id:string;category:string;name:string;title:string;image:string};
type Group={id:string;label:string};
export function StorefrontShopPreview({items,groups,locale}:{items:Item[];groups:Group[];locale:"en"|"fr"}){
 const [category,setCategory]=useState("all");
 const fr=locale==="fr";
 const featured=groups.flatMap(group=>items.filter(item=>item.category===group.id).slice(0,1));
 const alternate=items.find(item=>item.category==="sofa"&&!featured.some(f=>f.id===item.id));
 const visible=category==="all"?[...featured,...(alternate?[alternate]:[])]:items.filter(item=>item.category===category);
 return <div className="storefront-preview" data-header-tone="light">
  <div className="storefront-mockhero"><img src="/films/mora-sofa.webp" alt={fr?"Visualisation conceptuelle d’un canapé contemporain":"Concept visualisation of a contemporary sofa"} loading="lazy" decoding="async"/><div><span>{fr?"APERÇU DE BOUTIQUE":"STORE PREVIEW"}</span><strong>{fr?"Une collection,\nune identité.":"A collection,\na point of view."}</strong></div></div>
  <div className="storefront-filters" role="group" aria-label={fr?"Catégories du catalogue de démonstration":"Sample catalogue categories"}><button type="button" aria-pressed={category==="all"} onClick={()=>setCategory("all")}>{fr?"Sélection":"Featured"}</button>{groups.map(group=><button type="button" key={group.id} aria-pressed={category===group.id} onClick={()=>setCategory(group.id)}>{group.label}</button>)}</div>
  <span aria-live="polite" style={{position:"absolute",width:1,height:1,overflow:"hidden",clipPath:"inset(50%)"}}>{fr?visible.length+" produits affichés":visible.length+" products shown"}</span>
  <div className="storefront-products">{visible.map(item=><a key={item.id} className="storefront-product" href={item.id} title={item.title} target="_blank" rel="noopener noreferrer" aria-label={(fr?"Voir la référence YNOT : ":"See YNOT reference: ")+item.title}><div><img src={item.image} alt={item.title} loading="lazy" decoding="async"/></div><span><b>{item.name}</b></span></a>)}</div>
 </div>;
}
