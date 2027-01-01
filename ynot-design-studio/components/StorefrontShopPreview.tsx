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
  <div className="storefront-preview-label"><span>{fr?"APERÇU INTERACTIF · CONCEPT":"INTERACTIVE PREVIEW · CONCEPT"}</span><span>{fr?items.length+" références de démonstration":items.length+" sample references"}</span></div>
  <div className="storefront-mockhero"><img src="/films/mora-sofa.webp" alt={fr?"Visualisation conceptuelle d’un canapé contemporain":"Concept visualisation of a contemporary sofa"} loading="lazy" decoding="async"/><div><span>STUDIO / EDITIONS</span><strong>{fr?"Une collection,\nune identité.":"A collection,\na point of view."}</strong><small>{fr?"Exemple de marque fictive":"Illustrative brand concept"}</small></div></div>
  <div className="storefront-filters" role="group" aria-label={fr?"Catégories du catalogue de démonstration":"Sample catalogue categories"}><button type="button" aria-pressed={category==="all"} onClick={()=>setCategory("all")}>{fr?"Sélection":"Featured"}</button>{groups.map(group=><button type="button" key={group.id} aria-pressed={category===group.id} onClick={()=>setCategory(group.id)}>{group.label}</button>)}</div>
  <p className="storefront-results" aria-live="polite">{fr?visible.length+" références affichées":visible.length+" references shown"}</p>
  <div className="storefront-products">{visible.map((item,index)=><a key={item.id} className="storefront-product" href={item.id} title={item.title} target="_blank" rel="noopener noreferrer" aria-label={(fr?"Voir la référence YNOT : ":"See YNOT reference: ")+item.title}><div><img src={item.image} alt={item.title} loading="lazy" decoding="async"/></div><span><b>{item.name}</b><small>{groups.find(group=>group.id===item.category)?.label}</small></span><i aria-hidden="true">↗</i></a>)}</div>
  <p className="storefront-credit">{fr?"Visuels conceptuels YNOT inspirés de références catalogue relevées le 27 décembre 2026. Vérifiez le produit original et les conditions du fournisseur.":"YNOT concept visuals based on catalogue references recorded 27 Dec 2026. Check original specifications and supplier terms."}</p>
 </div>;
}
