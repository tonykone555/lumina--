"use client";
import {useState} from "react";
import {type Group,euro} from "./room-designer-engine";
export function AurelPhotoCatalogue({groups}:{groups:Group[]}){
 const [groupId,setGroupId]=useState(groups[0]?.id??"");
 const group=groups.find(g=>g.id===groupId)??groups[0];
 return <section className="aurel-photo-catalogue" id="aurel-product-catalogue" aria-label="Product photo catalogue">
 <header><p>THE PRODUCT COLLECTION</p><h2>Find your next piece.</h2><span>{groups.reduce((n,g)=>n+g.options.length,0)} catalogue references</span></header>
 <div className="aurel-photo-tabs" role="group" aria-label="Product categories">{groups.map(g=><button type="button" key={g.id} aria-pressed={group?.id===g.id} onClick={()=>setGroupId(g.id)}>{g.label}</button>)}</div>
 <div className="aurel-photo-grid">{group?.options.map(o=>o.product&&<a key={o.id} href={"/website-demo/maison-aurel/product/"+encodeURIComponent(group.id)+"/"+encodeURIComponent(o.id)}><span><img src={o.product.image} alt={o.product.title} loading="lazy" decoding="async"/></span><strong>{o.label}</strong><small>{euro(o.product.priceCents)}</small></a>)}</div>
 </section>
}
