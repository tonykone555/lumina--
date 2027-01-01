"use client";
import {useEffect,useRef,useState} from "react";
import styles from "./editorial-store.module.css";

export type EditorialProduct={id:string;title:string;image:string;price?:number;currency?:string;description?:string;images?:string[]};
export type StoreTemplate="Editorial"|"Gallery"|"Boutique";
export const storeTemplates:readonly {id:StoreTemplate;label:string;description:string}[]=[
 {id:"Editorial",label:"Editorial",description:"Full-bleed imagery and an expressive mosaic."},
 {id:"Gallery",label:"Gallery",description:"A split feature with an orderly product gallery."},
 {id:"Boutique",label:"Boutique",description:"A compact, product-first shop."}
];
export function normalizeStoreTemplate(value:unknown):StoreTemplate{return value==="Gallery"||value==="Boutique"||value==="Editorial"?value:"Editorial"}
export type EditorialDraft={name:string;theme:"Silver"|"Sand"|"Noir";template?:StoreTemplate;accent:string;about:string;contact?:string;products:EditorialProduct[]};
function price(p:EditorialProduct){if(p.price==null)return "Price to confirm";try{return new Intl.NumberFormat("en-IE",{style:"currency",currency:p.currency||"EUR"}).format(p.price)}catch{return `${p.price.toFixed(2)} ${p.currency||"EUR"}`}}
function urlOk(url:string){return /^https:\/\//.test(url)}
function Picture({url,alt,eager=false}:{url:string;alt:string;eager?:boolean}){
 const [failed,setFailed]=useState(false);useEffect(()=>setFailed(false),[url]);
 return !failed&&urlOk(url)?<img src={url} alt={alt} loading={eager?"eager":"lazy"} decoding="async" referrerPolicy="no-referrer" onError={()=>setFailed(true)}/>:<div className={styles.imageFallback} role="img" aria-label={`${alt}: image unavailable`}>{alt}</div>;
}
export default function EditorialStore({draft,illustrative=false}:{draft:EditorialDraft;illustrative?:boolean}){
 const [active,setActive]=useState<EditorialProduct|null>(null),[photo,setPhoto]=useState(0),[filter,setFilter]=useState("");
 const dialog=useRef<HTMLDialogElement>(null),collection=useRef<HTMLElement>(null);
 const template=normalizeStoreTemplate(draft.template),list=draft.products,items=list.filter(p=>p.title.toLowerCase().includes(filter.trim().toLowerCase())),hero=list[0];
 const galleries=active?Array.from(new Set([active.image,...(active.images||[])])):[];
 useEffect(()=>{if(active&&dialog.current&&!dialog.current.open)dialog.current.showModal();else if(!active&&dialog.current?.open)dialog.current.close()},[active]);
 useEffect(()=>{if(active&&!list.some(p=>p.id===active.id))setActive(null)},[list,active]);
 function open(p:EditorialProduct){setPhoto(0);setActive(p)}
 return <div className={styles.store} data-theme={draft.theme.toLowerCase()} data-template={template.toLowerCase()} style={{"--store-accent":draft.accent} as React.CSSProperties} aria-label={`${template} storefront preview`}>
  <div className={styles.storeNav}><strong>{draft.name.trim()||"YOUR BRAND"}</strong><button onClick={()=>collection.current?.scrollIntoView({behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"start"})}>Collection</button><span>PREVIEW</span></div>
  <section className={styles.hero} data-has-image={!!hero}>
   {hero&&template!=="Boutique"&&<div className={styles.heroImage}><Picture url={hero.image} alt={hero.title} eager/></div>}
   <div className={styles.heroText}><span>{template==="Gallery"?"THE GALLERY":template==="Boutique"?"THE SHOP":"THE COLLECTION"}</span><h2>{draft.name.trim()||(template==="Gallery"?"Designed to be discovered.":template==="Boutique"?"Find your next favourite.":"Objects, considered.")}</h2><p>{draft.about.trim()||"A considered collection for the way you live."}</p><button onClick={()=>collection.current?.scrollIntoView({behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"start"})}>{template==="Boutique"?"Browse the shop":template==="Gallery"?"View the gallery":"Explore the edit"}</button></div>
  </section>
  <section ref={collection} className={styles.collection}><div className={styles.collectionIntro}><div><small>{illustrative?"ILLUSTRATIVE SHOWCASE":"YOUR SELECTED COLLECTION"}</small><h3>{template==="Boutique"?"Shop the collection.":template==="Gallery"?"The collection.":"Discover the details."}</h3></div><label className={styles.filter}>Search collection<input value={filter} onChange={e=>setFilter(e.target.value)} placeholder="Search objects"/></label></div>
   <div className={styles.mosaic}>{items.map((p,i)=><button type="button" className={styles.tile} data-feature={template==="Editorial"&&i%5===0} key={p.id} onClick={()=>open(p)} aria-label={`View ${p.title}`}><div className={styles.tileImage}><Picture url={p.image} alt={p.title}/></div><div className={styles.tileCaption}><span>{p.title}</span><small>{illustrative?"Design example":price(p)}</small></div></button>)}</div>
   {!items.length&&<p className={styles.empty}>{list.length?"No objects match this search.":"Select products to create your collection."}</p>}
  </section>
  <footer className={styles.storeFooter}><small>{draft.name.trim()||"YOUR BRAND"}</small><p>{draft.contact||"Designed with YNOT Business"}</p><span>{illustrative?"Illustrative design. Products are not offered for sale.":"Private store draft · Purchase and fulfilment not enabled."}</span></footer>
  <dialog ref={dialog} className={styles.dialog} onClose={()=>setActive(null)} onClick={e=>{if(e.target===e.currentTarget)setActive(null)}} aria-label={active?.title||"Product details"}>{active&&<div className={styles.dialogInner}><button className={styles.close} onClick={()=>setActive(null)} aria-label="Close product details">×</button><div className={styles.detailImage}><Picture url={galleries[photo]||active.image} alt={active.title} eager/></div>{galleries.length>1&&<div className={styles.thumbs}>{galleries.map((u,i)=><button key={u} onClick={()=>setPhoto(i)} aria-pressed={i===photo}><Picture url={u} alt={`${active.title} view ${i+1}`}/></button>)}</div>}<div className={styles.detailCopy}><small>OBJECT DETAILS</small><h3>{active.title}</h3><p>{illustrative?"Example storefront photography":price(active)}</p>{active.description&&<p>{active.description}</p>}<p className={styles.note}>{illustrative?"Illustrative example. Sign in to select real catalogue products.":"Discovery candidate. Check price, stock, supply and resale rights before offering it for sale."}</p></div></div>}</dialog>
 </div>
}
