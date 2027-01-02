"use client";
import {useEffect,useState} from "react";
import {type Group,euro} from "./room-designer-engine";
import {useAurelBag} from "./aurel-bag";
export function AurelProductActions({groups,group,choice}:{groups:Group[];group:string;choice:string}){
 const {bag,setBag,add}=useAurelBag();const [open,setOpen]=useState(false);
 const find=(g:string,c:string)=>groups.find(x=>x.id===g)?.options.find(o=>o.id===c)?.product;
 const qty=bag.reduce((sum,i)=>sum+i.quantity,0),total=bag.reduce((sum,i)=>sum+(find(i.group,i.choice)?.priceCents??0)*i.quantity,0);
 const addItem=(g:string,c:string)=>{if(!find(g,c))return;add(g,c);setOpen(true)};
 useEffect(()=>{const handle=(event:Event)=>{const item=(event as CustomEvent<{group:string;choice:string}>).detail;if(item)addItem(item.group,item.choice)};window.addEventListener("aurel:add-product",handle);return()=>window.removeEventListener("aurel:add-product",handle)},[groups]);
 return <div id="room-showroom" className="aurel-product-actions">
 <div className="aurel-product-main-actions"><a className="aurel-product-primary" href="#design-your-room">See it in your room</a><button type="button" onClick={()=>addItem(group,choice)}>Add to demo bag</button></div>
 <button className="aurel-product-bag-toggle" type="button" onClick={()=>setOpen(v=>!v)} aria-expanded={open}>Demo bag ({qty})</button>
 {open&&<section aria-label="Demo bag" className="aurel-product-bag"><header><strong>Your demo bag</strong><button onClick={()=>setOpen(false)}>Close</button></header>{bag.length?bag.map(item=>{const p=find(item.group,item.choice);if(!p)return null;return <div className="aurel-product-bag-row" key={item.group+item.choice}><img src={p.image} alt=""/><span>{p.title}<br/>{euro(p.priceCents)} reference × {item.quantity}</span><button aria-label={"Remove one "+p.title} onClick={()=>setBag(items=>items.flatMap(b=>b.group===item.group&&b.choice===item.choice?(b.quantity>1?[{...b,quantity:b.quantity-1}]:[]):[b]))}>Remove</button></div>}):<p>Your bag is empty.</p>}{bag.length>0&&<p>Reference subtotal: {euro(total)}</p>}<small>Shopping demo only. No orders or payments.</small></section>}
 </div>
}
