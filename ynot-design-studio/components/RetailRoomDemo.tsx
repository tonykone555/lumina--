"use client";
import {useEffect,useRef,useState} from "react";
import type {Group} from "./room-designer-engine";
import {euro} from "./room-designer-engine";
import {useAurelBag} from "./aurel-bag";
type Focus="furniture"|"lighting";
type Sample={group:string;choice:string;scene:string;caption:string};
const original="/configurator/villa-base.webp";
const samples:Record<Focus,Sample[]>={
 furniture:[
 {group:"sofa",choice:"ivory",scene:original,caption:"Sculptural ivory"},
 {group:"sofa",choice:"joe-chaise",scene:"/configurator/scene-sofa-joe.webp",caption:"Modular grey chaise"},
 {group:"sofa",choice:"olive",scene:"/configurator/villa-sofa.webp",caption:"Sculptural olive · finish study"},
 {group:"table",choice:"walnut",scene:"/configurator/villa-table.webp",caption:"Warm walnut · finish study"},
 {group:"table",choice:"kessler-round",scene:"/configurator/scene-table-kessler.webp",caption:"Round natural oak"}],
 lighting:[
 {group:"light",choice:"opal",scene:original,caption:"Soft opal pendant"},
 {group:"light",choice:"smoke",scene:"/configurator/villa-light.webp",caption:"Smoked bronze pendant"},
 {group:"light",choice:"lenox-globe",scene:"/configurator/scene-light-lenox.webp",caption:"Brass and opal globe"},
 {group:"floor-lamp",choice:"walnut-arc",scene:"/configurator/scene-floor-walnut.webp",caption:"Curved timber floor lamp"},
 {group:"floor-lamp",choice:"washi-tripod",scene:"/configurator/scene-floor-washi.webp",caption:"Washi paper lantern"}]
};
type BagItem={group:string;choice:string;quantity:number};
export function RetailRoomDemo({groups}:{groups:Group[]}){
 const [focus,setFocus]=useState<Focus>("furniture"),[selected,setSelected]=useState(0),[shown,setShown]=useState(original),[compare,setCompare]=useState(false),[divider,setDivider]=useState(50),[loading,setLoading]=useState(false),[message,setMessage]=useState(""),[bagOpen,setBagOpen]=useState(false),[detail,setDetail]=useState(false);
 const {bag,setBag}=useAurelBag();
 const serial=useRef(0);const stage=useRef<HTMLDivElement>(null);
 const current=samples[focus][selected],product=groups.find(g=>g.id===current.group)?.options.find(o=>o.id===current.choice)?.product;
 const find=(item:BagItem)=>groups.find(g=>g.id===item.group)?.options.find(o=>o.id===item.choice)?.product;
 const total=bag.reduce((sum,item)=>sum+(find(item)?.priceCents??0)*item.quantity,0),qty=bag.reduce((sum,i)=>sum+i.quantity,0);
 useEffect(()=>{const requested=new URLSearchParams(location.search).get("focus");if(requested==="lighting"){setFocus("lighting");setSelected(0)}},[]);
 useEffect(()=>{const version=++serial.current;setLoading(true);setMessage("");const i=new Image();i.onload=()=>{if(serial.current===version){setShown(current.scene);setLoading(false)}};i.onerror=()=>{if(serial.current===version){setLoading(false);setMessage("That room view did not load. Choose another finish.")}};i.src=current.scene;return()=>{i.onload=null;i.onerror=null}},[current.scene]);
 useEffect(()=>{const timer=window.setTimeout(()=>samples[focus].forEach(s=>{const i=new Image();i.src=s.scene}),400);return()=>window.clearTimeout(timer)},[focus]);
 function changeFocus(next:Focus){setFocus(next);setSelected(0);setCompare(false);setDetail(false);setMessage("")}
 function choose(index:number){setSelected(index);setCompare(false);setDetail(false)}
 function addSelection(group:string,choice:string){if(!groups.find(g=>g.id===group)?.options.find(o=>o.id===choice)?.product)return;setBag(items=>{const i=items.findIndex(b=>b.group===group&&b.choice===choice);return i<0?[...items,{group,choice,quantity:1}]:items.map((b,j)=>j===i?{...b,quantity:b.quantity+1}:b)});setBagOpen(true)}
 useEffect(()=>{const handle=(event:Event)=>{const item=(event as CustomEvent<BagItem>).detail;if(item)addSelection(item.group,item.choice)};window.addEventListener("aurel:add-product",handle);return()=>window.removeEventListener("aurel:add-product",handle)},[groups]);
 function add(){addSelection(current.group,current.choice)}
 function tryPhoto(){window.dispatchEvent(new CustomEvent("aurel:try-product",{detail:{group:current.group,choice:current.choice}}));document.getElementById("design-your-room")?.scrollIntoView({block:"start",behavior:"auto"})}
 return <section id="room-showroom" className="retail-room" aria-label="Furniture and lighting showroom">
 <header className="retail-room-head"><div><p>THE INTERACTIVE SHOWROOM</p><h2>See the difference.</h2></div><div className="retail-room-tabs" role="group" aria-label="Showroom category"><button aria-pressed={focus==="furniture"} onClick={()=>changeFocus("furniture")}>Furniture</button><button aria-pressed={focus==="lighting"} onClick={()=>changeFocus("lighting")}>Lighting</button></div></header>
 <div className="retail-room-workspace">
 <div className="retail-room-visual"><div className="retail-room-stage" ref={stage}><img src={shown} alt={current.caption+" in a Mediterranean concept living room"} decoding="async"/>{compare&&<><img className="retail-room-original" src={original} alt="Original concept room" style={{clipPath:"inset(0 "+(100-divider)+"% 0 0)"}}/><span className="retail-room-divider" style={{left:divider+"%"}}/><span className="retail-room-tag before">Original</span><span className="retail-room-tag after">Your selection</span></>}{loading&&<span className="retail-room-loading" role="status">Loading view…</span>}</div>
 <div className="retail-room-caption"><span>{current.caption}</span><button aria-pressed={compare} onClick={()=>setCompare(v=>!v)}>{compare?"Close comparison":"Compare before and after"}</button></div>{compare&&<label className="retail-compare-control">Original<input type="range" min="0" max="100" value={divider} onChange={e=>setDivider(Number(e.target.value))} aria-label="Before and after slider"/>Selected</label>}{message&&<p role="alert">{message}</p>}
 </div>
 <div className="retail-room-side"><div className="retail-room-side-head"><p>{focus==="furniture"?"FURNITURE COLLECTION":"LIGHTING COLLECTION"}</p><button className="retail-bag-toggle" onClick={()=>setBagOpen(v=>!v)} aria-expanded={bagOpen}>Demo bag ({qty})</button></div>
 <div className="retail-room-cards">{samples[focus].map((s,i)=>{const p=groups.find(g=>g.id===s.group)?.options.find(o=>o.id===s.choice)?.product;return <button key={s.scene} type="button" aria-pressed={selected===i} onClick={()=>choose(i)}><img src={p?.image??s.scene} alt="" loading="lazy"/><span>{s.caption}</span></button>})}</div>
 <div className="retail-room-actions"><button className="retail-primary" onClick={tryPhoto}>Try in your own room</button><button onClick={()=>setDetail(v=>!v)} aria-expanded={detail}>Product details</button><a className="retail-open-product" href={"/website-demo/maison-aurel/product/"+encodeURIComponent(current.group)+"/"+encodeURIComponent(current.choice)}>Open product page</a></div>
 {detail&&product&&<div className="retail-product-details"><img src={product.image} alt={product.title}/><div><h3>{product.title}</h3><span>{euro(product.priceCents)} reference</span><p>Concept visualisation inspired by the catalogue. Exact measurements, colours and availability need verification.</p><button className="retail-primary" onClick={add}>Add to demo bag</button></div></div>}
 {bagOpen&&<div className="retail-bag" aria-label="Demo bag"><div><h3>Your demo bag</h3><button onClick={()=>setBagOpen(false)}>Close</button></div>{bag.length?bag.map(item=><div className="retail-bag-row" key={item.group+item.choice}><span>{find(item)?.title} × {item.quantity}</span><button onClick={()=>setBag(items=>items.flatMap(b=>b.group===item.group&&b.choice===item.choice?(b.quantity>1?[{...b,quantity:b.quantity-1}]:[]):[b]))}>Remove one</button></div>):<p>Your bag is empty.</p>}{bag.length>0&&<p>Reference subtotal: {euro(total)}</p>}<small>Shopping demo only. No orders or payments.</small></div>}
 <button type="button" className="retail-sample-link" onClick={()=>{window.dispatchEvent(new Event("aurel:open-samples"));document.getElementById("room-samples")?.scrollIntoView({block:"start",behavior:"auto"})}}>Try a different sample room</button><p className="retail-note">Pre-rendered design studies. Choose a product to preview the style instantly, or upload your own photo for editable placement.</p>
 </div></div>
 </section>
}

