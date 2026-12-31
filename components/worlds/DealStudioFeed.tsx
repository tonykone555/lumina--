"use client";

import {useCallback,useEffect,useMemo,useRef,useState} from "react";
import Link from "next/link";
import {ArrowLeft,Grid2X2,Search,Square,X} from "lucide-react";
import "./DealStudioFeed.css";

type Deal={
 id:string;title:string;brand:string;price:number;originalPrice:number;discountPercent:number;currency:string;
 image:string;images?:string[];url:string;description?:string;category?:string;rating?:number;reviewCount?:number;
 deliveryDaysMin?:number;deliveryDaysMax?:number;
};
type Category="all"|"fashion"|"beauty"|"home"|"tech"|"fitness"|"outdoor"|"jewelry"|"travel";
const categories:{key:Category;label:string}[]=[
 {key:"all",label:"All deals"},{key:"fashion",label:"Clothing & shoes"},{key:"beauty",label:"Beauty"},
 {key:"home",label:"Home"},{key:"tech",label:"Tech"},{key:"fitness",label:"Fitness"},
 {key:"outdoor",label:"Outdoor"},{key:"jewelry",label:"Jewellery"},{key:"travel",label:"Travel"}
];
const valid=(p:any):p is Deal=>Boolean(p&&typeof p.id==="string"&&p.title&&p.image&&p.url&&Number(p.price)>0&&Number(p.originalPrice)>Number(p.price)&&Number(p.discountPercent)>0);
// Initial prefetch is deliberately bounded for mobile performance. Pagination
// remains open well beyond 10,000 products as discovery finds genuine deals.
const INITIAL_DEALS_TARGET=100;
const GRID_CHUNK=72;
const money=(value:number,currency="EUR")=>{try{return new Intl.NumberFormat("en-GB",{style:"currency",currency,maximumFractionDigits:2}).format(value)}catch{return `${value} ${currency}`}};

function DealProductImage({urls,alt,className}:{urls:string[];alt:string;className?:string}){
 const [candidate,setCandidate]=useState(0);
 const unique=useMemo(()=>[...new Set(urls.filter(url=>typeof url==="string"&&(url.startsWith("https://")||url.startsWith("http://"))))],[urls.join("|")]);
 useEffect(()=>setCandidate(0),[unique.join("|")]);
 return candidate<unique.length?
   <img className={className} src={unique[candidate]} alt={alt} draggable={false} onError={()=>setCandidate(i=>i+1)}/>:
   <div className="deal-image-unavailable" role="img" aria-label={alt}>Product image unavailable</div>;
}

export default function DealStudioFeed(){
 const [products,setProducts]=useState<Deal[]>([]);
 const [category,setCategory]=useState<Category>("all");
 const [index,setIndex]=useState(0);
 const [flipped,setFlipped]=useState(false);
 const [imageIndex,setImageIndex]=useState(0);
 const [gridView,setGridView]=useState(false);
 const [openedFromGrid,setOpenedFromGrid]=useState(false);
 const [gridLimit,setGridLimit]=useState(GRID_CHUNK);
 const [searchOpen,setSearchOpen]=useState(false);
 const [categoriesOpen,setCategoriesOpen]=useState(false);
 const [draft,setDraft]=useState("");
 const [query,setQuery]=useState("");
 const [loading,setLoading]=useState(false);
 const [error,setError]=useState("");
 const [hasMore,setHasMore]=useState(true);
 const [retryAfterMs,setRetryAfterMs]=useState(250);
 const [country]=useState("FR");
 const cursorRef=useRef("");
 const loadingRef=useRef(false);
 const requestVersion=useRef(0);
 const pointer=useRef<{x:number;y:number}|null>(null);
 const inputRef=useRef<HTMLInputElement>(null);
 const gridScrollRef=useRef<HTMLDivElement>(null);
 const gridScrollPosition=useRef(0);
 useEffect(()=>{if(searchOpen)inputRef.current?.focus()},[searchOpen]);
 const loadMore=useCallback(async(reset=false)=>{
  if(loadingRef.current&&!reset)return;
  if(!reset&&!hasMore)return;
  if(reset){requestVersion.current++;cursorRef.current="";setProducts([]);setIndex(0);setGridLimit(GRID_CHUNK);setOpenedFromGrid(false);gridScrollPosition.current=0;setFlipped(false);setImageIndex(0);setHasMore(true);setRetryAfterMs(250)}
  const version=requestVersion.current;
  loadingRef.current=true;setLoading(true);setError("");
  try{
   const params=new URLSearchParams({country,category});
   if(query)params.set("q",query);
   if(cursorRef.current)params.set("cursor",cursorRef.current);
   const response=await fetch(`/api/deals?${params}`,{cache:"no-store"});
   const data=await response.json();
   if(version!==requestVersion.current)return;
   if(!response.ok||data.error)throw Error(data.error||"Deals search unavailable");
   const incoming=(Array.isArray(data.products)?data.products:[]).filter(valid);
   setProducts(previous=>{
    const map=new Map(previous.map(p=>[p.url.split("?")[0],p]));
    for(const p of incoming)map.set(p.url.split("?")[0],p);
    return [...map.values()];
   });
   const next=typeof data.nextCursor==="string"?data.nextCursor:"";
   cursorRef.current=next;
   setHasMore(Boolean(data.hasMore&&next));
   setRetryAfterMs(Math.max(250,Math.min(60000,Number(data.retryAfterMs)||250)));
  }catch(e){if(version===requestVersion.current)setError(e instanceof Error?e.message:"Deals search unavailable")}
  finally{if(version===requestVersion.current){loadingRef.current=false;setLoading(false)}}
 },[category,country,query,hasMore]);
 useEffect(()=>{void loadMore(true)},[category,country,query]);
 // Actively grow even sparsely populated categories, without changing searches
 // merely because the user swipes into a different product.
 useEffect(()=>{
  if(loading||!hasMore||error)return;
  // Fill the first 100 actual discounted listings proactively, even if the
  // visitor never swipes. Once filled, continue discovery near the end.
  if(products.length>=INITIAL_DEALS_TARGET&&index<Math.max(0,products.length-15))return;
  const timer=window.setTimeout(()=>void loadMore(),retryAfterMs);
  return()=>window.clearTimeout(timer);
 },[products.length,index,loading,hasMore,error,loadMore,retryAfterMs]);
 const current=products[Math.min(index,Math.max(0,products.length-1))];
 const gallery=useMemo(()=>current?[...new Set([current.image,...(current.images||[])].filter((url):url is string=>typeof url==="string"&&/^https?:\/\//i.test(url)))].slice(0,24):[],[current]);
 const openFromGrid=(selected:number)=>{
  gridScrollPosition.current=gridScrollRef.current?.scrollTop||0;
  setIndex(selected);setImageIndex(0);setFlipped(false);
  setOpenedFromGrid(true);setGridView(false);
 };
 const returnToGrid=()=>{
  setFlipped(false);setImageIndex(0);setOpenedFromGrid(false);setGridView(true);
 };
 useEffect(()=>{
  if(!gridView)return;
  const frame=requestAnimationFrame(()=>{if(gridScrollRef.current)gridScrollRef.current.scrollTop=gridScrollPosition.current});
  return()=>cancelAnimationFrame(frame);
 },[gridView]);
 const move=(delta:number)=>{setFlipped(false);setImageIndex(0);setIndex(v=>Math.max(0,Math.min(products.length-1,v+delta)))};
 const submitSearch=(e:React.FormEvent)=>{e.preventDefault();setQuery(draft.trim());setSearchOpen(false)};
 const onPointerDown=(e:React.PointerEvent<HTMLElement>)=>{if((e.target as HTMLElement).closest("button,a,input"))return;pointer.current={x:e.clientX,y:e.clientY}};
 const onPointerUp=(e:React.PointerEvent<HTMLElement>)=>{
  const start=pointer.current;pointer.current=null;
  if(!start||!current)return;
  const dx=e.clientX-start.x,dy=e.clientY-start.y;
  if(Math.abs(dy)>45&&Math.abs(dy)>Math.abs(dx)){move(dy<0?1:-1);return}
  if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)){move(dx<0?1:-1);return}
  // The card itself owns click-to-open. Tapping the page background does not flip it.
 };
 return <main className="deal-stage" aria-label="YNOT Deals" onPointerDown={onPointerDown} onPointerUp={onPointerUp} onPointerCancel={()=>{pointer.current=null}}
  onKeyDown={e=>{if((e.target as HTMLElement).closest("button,a,input"))return;if(e.key==="ArrowRight"||e.key==="ArrowDown")move(1);if(e.key==="ArrowLeft"||e.key==="ArrowUp")move(-1);if(e.key==="Escape")setFlipped(false)}} tabIndex={0}>
  <header className="deal-header">
   {openedFromGrid&&!gridView?<button type="button" className="deal-round" onClick={returnToGrid} aria-label="Back to deal grid"><ArrowLeft size={23}/></button>:<Link href="/worlds" aria-label="Back to Worlds" className="deal-round"><ArrowLeft size={23}/></Link>}
   <button type="button" className="deal-wordmark" aria-expanded={categoriesOpen} onClick={()=>setCategoriesOpen(v=>!v)}>{category==="all"?"YNOT DEALS":categories.find(item=>item.key===category)?.label||"YNOT DEALS"}</button>
   <button type="button" className="deal-round" onClick={()=>setSearchOpen(v=>!v)} aria-label="Search"><Search size={22}/></button>
  </header>
  {searchOpen&&<form className="deal-search" onSubmit={submitSearch}><Search size={18}/><input ref={inputRef} value={draft} onChange={e=>setDraft(e.target.value)} placeholder="Search products on sale" aria-label="Search discounted products"/><button type="button" onClick={()=>setSearchOpen(false)} aria-label="Close search"><X size={18}/></button></form>}
  {categoriesOpen&&<nav className="deal-tabs" aria-label="Deal categories">{categories.map(item=><button type="button" key={item.key} aria-pressed={category===item.key}
   onClick={()=>{setCategory(item.key);setIndex(0);setFlipped(false);setOpenedFromGrid(false);setImageIndex(0);setCategoriesOpen(false)}}>{item.label}</button>)}</nav>}
  <div className="deal-content">
   {current?(
   !gridView?<div className="deal-single">
    <div className="deal-square" data-flipped={flipped}>
     <div className="deal-square-inner">
      <div className="deal-front" aria-hidden={flipped}>
       <DealProductImage urls={[current.image,...(current.images||[])]} alt={current.title}/>
       <span className="deal-off">−{current.discountPercent}%</span>
       <span className="deal-seller">{current.brand}</span>
       <button type="button" className="deal-card-open" tabIndex={flipped?-1:0} onClick={()=>{setImageIndex(0);setFlipped(true)}} aria-label={`Open details and photos for ${current.title}`}/>
      </div>
      <section className="deal-back" aria-hidden={!flipped}>
       <div className="deal-reverse-heading">
        <button type="button" onClick={()=>setFlipped(false)} tabIndex={flipped?0:-1} aria-label="Return to product front"><ArrowLeft size={20}/></button>
        <span>YNOT DEALS · {current.brand}</span>
       </div>
       <div className="deal-reverse-body">
        <h2>{current.title}</h2>
        <div className="deal-reverse-prices"><strong>{money(current.price,current.currency)}</strong><del>{money(current.originalPrice,current.currency)}</del><span>−{current.discountPercent}%</span></div>
        <p>{current.description||"Listed price reduction. Check the retailer for product specifications, current availability and shipping."}</p>
        {current.deliveryDaysMin&&current.deliveryDaysMax&&<p>Estimated delivery: {current.deliveryDaysMin}–{current.deliveryDaysMax} days</p>}
       </div>
       <div className="deal-gallery" aria-label="Product images">
        <div className="deal-gallery-main">
         {gallery.length>0&&<DealProductImage urls={[gallery[Math.min(imageIndex,gallery.length-1)],...gallery]} alt={`${current.title}, photo ${imageIndex+1} of ${gallery.length}`}/>}
         {gallery.length>1&&<div className="deal-gallery-count">{imageIndex+1} / {gallery.length}</div>}
        </div>
        {gallery.length>1&&<div className="deal-gallery-thumbnails">{gallery.map((image,i)=><button type="button" key={image} tabIndex={flipped?0:-1} aria-label={`View product photo ${i+1}`} aria-pressed={i===imageIndex} onClick={()=>setImageIndex(i)}><DealProductImage urls={[image]} alt={`Photo ${i+1}`}/></button>)}</div>}
       </div>
       
      </section>
     </div>
    </div>
    <div className="deal-product-meta">
     <div><small>{current.brand}</small><h1>{current.title}</h1></div>
     <div className="deal-price"><strong>{money(current.price,current.currency)}</strong><del>{money(current.originalPrice,current.currency)}</del></div>
    </div>
   </div>:<div className="deal-grid" ref={gridScrollRef} onScroll={e=>{gridScrollPosition.current=e.currentTarget.scrollTop;const el=e.currentTarget;if(el.scrollHeight-el.scrollTop-el.clientHeight<600){setGridLimit(n=>Math.min(products.length+GRID_CHUNK,n+GRID_CHUNK));if(hasMore&&!loading&&gridLimit>=products.length-24)void loadMore()}}}>{products.slice(0,gridLimit).map((p,i)=><button type="button" key={p.id} onClick={()=>openFromGrid(i)} aria-label={`Open ${p.title} product card`}>
    <div className="deal-grid-image"><DealProductImage urls={[p.image,...(p.images||[])]} alt={p.title}/><b>−{p.discountPercent}%</b></div>
    <span>{p.title}</span><strong>{money(p.price,p.currency)}</strong>
   </button>)}{products.length>gridLimit&&<button type="button" className="deal-grid-more" onClick={()=>setGridLimit(n=>n+GRID_CHUNK)}>Show more products</button>}{hasMore&&<button type="button" className="deal-grid-more" onClick={()=>void loadMore()} disabled={loading}>{loading?"Finding deals…":"Discover more deals"}</button>}</div>
   ):<div className="deal-empty"><h2>{loading?"Finding more deals…":error?"Search temporarily unavailable":"No matching deals found"}</h2>
    <p>{error||"YNOT is checking discounted products across Shopify merchants. Only products with a listed price reduction are shown."}</p>
    {!loading&&<button type="button" onClick={()=>void loadMore(true)}>Search again</button>}
   </div>}
  </div>
  <footer className="deal-footer">
   <div className="deal-modes"><button type="button" aria-pressed={!gridView} onClick={()=>{setGridView(false);setOpenedFromGrid(false)}}>Browse</button><button type="button" onClick={()=>setCategoriesOpen(v=>!v)}>Categories</button><button type="button" onClick={()=>setSearchOpen(true)}>Find deals</button></div>
   <div className="deal-scrub">
   <span>{products.length?index+1:0} / {products.length}{hasMore?"+":""}</span>
   <input type="range" min={0} max={Math.max(0,products.length-1)} value={Math.min(index,Math.max(0,products.length-1))}
    onChange={e=>{setIndex(Number(e.target.value));setFlipped(false)}} aria-label="Browse deals" disabled={!products.length}/>
   <button type="button" onClick={()=>{if(gridView){setOpenedFromGrid(false);setGridView(false)}else{setOpenedFromGrid(false);setGridView(true)}setFlipped(false)}} aria-label={gridView?"Single product view":"Grid view"}>{gridView?<Square size={20}/>:<Grid2X2 size={20}/>}</button></div>
  </footer>
  {loading&&<span className="deal-loading" role="status">{products.length.toLocaleString("en-GB")} verified deals found · discovering more</span>}
 </main>;
}
