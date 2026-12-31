"use client";

import {useCallback,useEffect,useMemo,useRef,useState} from "react";
import Link from "next/link";
import {ArrowLeft,ArrowUpRight,Bookmark,Check,Grid2X2,Search,Square,X} from "lucide-react";
import "./StudioFeed.css";
import "./DealStudioFeed.css";

type Deal={
 id:string;title:string;brand:string;price:number;originalPrice:number;discountPercent:number;currency:string;
 image:string;images?:string[];url:string;description?:string;category?:string;source?:string;rating?:number;reviewCount?:number;
 shipFromCountry?:string;deliveryDaysMin?:number;deliveryDaysMax?:number;
};
type Category="all"|"fashion"|"beauty"|"home"|"tech"|"fitness"|"outdoor"|"jewelry"|"travel";
const categories:{key:Category;label:string}[]=[{key:"all",label:"All deals"},{key:"fashion",label:"Fashion"},{key:"beauty",label:"Beauty"},{key:"home",label:"Home"},{key:"tech",label:"Tech"},{key:"fitness",label:"Fitness"},{key:"outdoor",label:"Outdoor"},{key:"jewelry",label:"Jewelry"},{key:"travel",label:"Travel"}];
const valid=(p:any):p is Deal=>Boolean(p&&typeof p.id==="string"&&p.title&&p.image&&p.url&&Number(p.price)>0&&Number(p.originalPrice)>Number(p.price)&&Number(p.discountPercent)>0);
const money=(value:number,currency="EUR")=>{try{return new Intl.NumberFormat("en-GB",{style:"currency",currency,maximumFractionDigits:2}).format(value)}catch{return `${value} ${currency}`}};
const categoryOf=(p:Deal):Category=>{const s=`${p.title} ${p.description||""}`.toLowerCase();if(/dress|skirt|shirt|shoe|sneaker|bag|fashion|clothing|hoodie|jeans|apparel/.test(s))return"fashion";if(/skin|beauty|serum|cream|makeup|hair|shampoo|perfume|fragrance/.test(s))return"beauty";if(/tech|phone|audio|headphone|charger|gaming|laptop|camera|electronic|tablet|computer/.test(s))return"tech";if(/fitness|gym|running|sport|yoga|dumbbell|training/.test(s))return"fitness";if(/outdoor|garden|patio|terrace|balcony|weatherproof|sun lounger|bistro/.test(s))return"outdoor";if(/jewel|necklace|earring|bracelet|watch/.test(s))return"jewelry";if(/travel|luggage|suitcase|backpack/.test(s))return"travel";if(categories.some(c=>c.key===p.category&&c.key!=="all"))return p.category as Category;return"home"};

export default function DealStudioFeed(){
 const [products,setProducts]=useState<Deal[]>([]),[category,setCategory]=useState<Category>("all"),[index,setIndex]=useState(0),[flipped,setFlipped]=useState(false),[gridView,setGridView]=useState(false),[searchOpen,setSearchOpen]=useState(false),[draft,setDraft]=useState(""),[query,setQuery]=useState(""),[saved,setSaved]=useState<string[]>([]),[loading,setLoading]=useState(false),[error,setError]=useState(""),[hasMore,setHasMore]=useState(true),[country,setCountry]=useState("FR");
 const cursorRef=useRef(""),loadingRef=useRef(false),queryRef=useRef(query),countryRef=useRef(country),pointer=useRef<{x:number;y:number}|null>(null),inputRef=useRef<HTMLInputElement>(null);
 useEffect(()=>{queryRef.current=query;countryRef.current=country},[query,country]);
 useEffect(()=>{try{const stored=JSON.parse(localStorage.getItem("ynot-deal-saves")||"[]");if(Array.isArray(stored))setSaved(stored.filter((x:unknown):x is string=>typeof x==="string"))}catch{}},[]);
 useEffect(()=>{if(searchOpen)inputRef.current?.focus()},[searchOpen]);
 const loadMore=useCallback(async(reset=false)=>{
  if(loadingRef.current||(!reset&&!hasMore))return;loadingRef.current=true;setLoading(true);setError("");
  if(reset){cursorRef.current="";setProducts([]);setIndex(0);setFlipped(false);setHasMore(true)}
  try{
   const params=new URLSearchParams({country:countryRef.current});if(queryRef.current)params.set("q",queryRef.current);if(cursorRef.current)params.set("cursor",cursorRef.current);
   const response=await fetch(`/api/deals?${params}`,{cache:"no-store"});const data=await response.json();
   if(!response.ok||data.error)throw Error(data.error||"Deals unavailable");
   const incoming=(Array.isArray(data.products)?data.products:[]).filter(valid);
   setProducts(previous=>{const map=new Map(previous.map(p=>[p.id,p]));for(const p of incoming)map.set(p.id,p);return [...map.values()]});
   cursorRef.current=typeof data.nextCursor==="string"?data.nextCursor:"";setHasMore(Boolean(data.hasMore&&cursorRef.current));
  }catch(error){setError(error instanceof Error?error.message:"Deals catalogue unavailable")}
  finally{loadingRef.current=false;setLoading(false)}
 },[hasMore]);
 useEffect(()=>{void loadMore(true)},[query,country]);
 const filtered=useMemo(()=>products.filter(p=>category==="all"||categoryOf(p)===category).sort((a,b)=>b.discountPercent-a.discountPercent),[products,category]);
 const current=filtered[Math.min(index,Math.max(0,filtered.length-1))];
 // Keep several pages ahead of the swipe position. The first provider page
 // often contains only a handful of real price drops after quality filtering.
 useEffect(()=>{
  if(!hasMore||loading)return;
  const nearEnd=Boolean(filtered.length&&index>=Math.max(0,filtered.length-4)),initialBatch=products.length<16,sparseCategory=category!=="all"&&filtered.length<8;
  if(!nearEnd&&!initialBatch&&!sparseCategory)return;
  void loadMore(false);
 },[index,filtered.length,products.length,category,hasMore,loading,loadMore]);
 useEffect(()=>{if(index>=filtered.length&&filtered.length)setIndex(filtered.length-1)},[filtered.length,index]);
 const move=(delta:number)=>{if(!filtered.length)return;setFlipped(false);setIndex(value=>Math.max(0,Math.min(filtered.length-1,value+delta)))};
 const toggleSave=(p:Deal)=>{setSaved(previous=>{const next=previous.includes(p.id)?previous.filter(id=>id!==p.id):[p.id,...previous];try{localStorage.setItem("ynot-deal-saves",JSON.stringify(next))}catch{};return next})};
 const submitSearch=(event:React.FormEvent)=>{event.preventDefault();setQuery(draft.trim());setSearchOpen(false)};
 const onPointerDown=(event:React.PointerEvent<HTMLElement>)=>{if((event.target as HTMLElement).closest("button,a,input"))return;pointer.current={x:event.clientX,y:event.clientY}};
 const onPointerUp=(event:React.PointerEvent<HTMLElement>)=>{const start=pointer.current;pointer.current=null;if(!start||!current)return;const dx=event.clientX-start.x,dy=event.clientY-start.y;if(Math.abs(dy)>52&&Math.abs(dy)>Math.abs(dx)){move(dy<0?1:-1);return}if(Math.hypot(dx,dy)<12)setFlipped(value=>!value)};
 const resetSearch=()=>{setDraft("");setQuery("");setSearchOpen(false)};
 if(!current)return <main className="studio-stage studio-glass-stage deal-studio-stage"><header className="studio-glass-header"><Link href="/worlds" aria-label="Back to YNOT Worlds"><ArrowLeft size={22}/></Link><span>YNOT DEALS</span><button type="button" aria-label="Search deals" onClick={()=>setSearchOpen(true)}><Search size={20}/></button></header><div className="deal-empty"><h1>{error?"Deals are temporarily unavailable":loading?"Finding quality deals":products.length&&category!=="all"?`No ${categories.find(item=>item.key===category)?.label.toLowerCase()} deals yet`:"No verified deals yet"}</h1><p>{error||"YNOT is checking trusted retailers for genuine price reductions across the catalogue."}</p>{!loading&&<button type="button" onClick={()=>category!=="all"?(setCategory("all"),setIndex(0)):void loadMore(true)}>{category!=="all"?"Show all deals":"Retry"}</button>}</div></main>;
 return <main className="studio-stage studio-glass-stage deal-studio-stage" tabIndex={0} aria-label="YNOT Deals catalogue" onPointerDown={onPointerDown} onPointerUp={onPointerUp} onPointerCancel={()=>{pointer.current=null}} onKeyDown={event=>{if((event.target as HTMLElement).closest("button,a,input"))return;if(event.key==="ArrowDown")move(1);if(event.key==="ArrowUp")move(-1);if(event.key==="Escape")setFlipped(false)}}>
  <header className="studio-glass-header"><Link href="/worlds" aria-label="Back to YNOT Worlds"><ArrowLeft size={22}/></Link><span>YNOT DEALS</span><button type="button" aria-label="Search deals" onClick={()=>setSearchOpen(value=>!value)}><Search size={20}/></button></header>
  {searchOpen&&<form className="deal-search" onSubmit={submitSearch}><Search size={17}/><input ref={inputRef} value={draft} onChange={event=>setDraft(event.target.value)} placeholder="Search discounted products…" aria-label="Search discounted products"/><button type="button" aria-label="Close search" onClick={resetSearch}><X size={16}/></button></form>}
  <nav className="deal-category-nav" aria-label="Deal categories">{categories.map(item=><button type="button" key={item.key} aria-pressed={category===item.key} onClick={()=>{setCategory(item.key);setIndex(0);setFlipped(false)}}>{item.label}</button>)}</nav>
  {!gridView?<div className="studio-glass-viewport deal-viewport"><div className="studio-glass-card deal-card" data-flipped={flipped}><div className="studio-glass-inner">
   <div className="studio-glass-face studio-glass-front deal-face" aria-hidden={flipped}><div className="studio-glass-media deal-media"><img src={current.image} alt={current.title} draggable={false}/><span className="deal-discount">-{current.discountPercent}%</span><span className="deal-retailer">{current.brand}</span></div><button type="button" className="studio-glass-title-bubble deal-title" tabIndex={flipped?-1:0} onClick={()=>setFlipped(true)}><span>{current.title}</span><ArrowUpRight size={19}/></button></div>
   <div className="studio-glass-face studio-glass-reverse deal-reverse" aria-hidden={!flipped}><button type="button" className="studio-glass-return" onClick={()=>setFlipped(false)} aria-label="Return to deal"><ArrowLeft size={21}/></button><div className="deal-details"><small className="deal-kicker">VERIFIED SHOPIFY DEAL · {current.brand}</small><h1>{current.title}</h1><div className="deal-prices"><strong>{money(current.price,current.currency)}</strong><del>{money(current.originalPrice,current.currency)}</del><b>-{current.discountPercent}%</b></div><p>{current.description||"Discounted product found through the YNOT catalogue. Check the retailer for final shipping and availability."}</p><div className="deal-trust"><span>Price reduction detected</span><span>{current.deliveryDaysMin&&current.deliveryDaysMax?`${current.deliveryDaysMin}–${current.deliveryDaysMax} day estimate`:"Delivery checked at retailer"}</span>{current.rating&&<span>{current.rating.toFixed(1)} rating{current.reviewCount?` · ${current.reviewCount.toLocaleString()} reviews`:""}</span>}</div><div className="deal-actions"><a href={current.url} target="_blank" rel="noopener noreferrer">View at retailer <ArrowUpRight size={16}/></a><button type="button" aria-label={saved.includes(current.id)?"Remove saved deal":"Save deal"} onClick={()=>toggleSave(current)}>{saved.includes(current.id)?<Check size={19}/>:<Bookmark size={19}/>}</button></div></div></div>
  </div></div></div>:<div className="deal-grid-scroll"><div className="deal-grid">{filtered.map((product,itemIndex)=><button type="button" className="deal-grid-card" key={product.id} onClick={()=>{setIndex(itemIndex);setGridView(false);setFlipped(false)}}><div><img src={product.image} alt="" loading={itemIndex<6?"eager":"lazy"}/><b>-{product.discountPercent}%</b></div><span>{product.title}</span><strong>{money(product.price,product.currency)} <del>{money(product.originalPrice,product.currency)}</del></strong></button>)}</div></div>}
  <div className="deal-bottom-controls"><span>{Math.min(index+1,filtered.length)} / {filtered.length}{hasMore?"+":""}</span><input type="range" min="0" max={Math.max(0,filtered.length-1)} value={Math.min(index,Math.max(0,filtered.length-1))} onChange={event=>{setFlipped(false);setIndex(Number(event.target.value))}} aria-label="Browse deals"/><button type="button" aria-label={gridView?"Switch to swipe view":"Switch to grid view"} onClick={()=>{setFlipped(false);setGridView(value=>!value)}}>{gridView?<Square size={18}/>:<Grid2X2 size={18}/>}</button></div>
  {loading&&<span className="deal-status" role="status">Finding more verified deals…</span>}{error&&<button type="button" className="deal-retry" onClick={()=>void loadMore(false)}>Retry</button>}
 </main>;
}
