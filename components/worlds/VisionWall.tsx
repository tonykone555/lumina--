"use client";
import {useEffect,useRef,useState} from "react";
import {Pause,Play,ChevronLeft,ChevronRight,X} from "lucide-react";
type Product={id:string;title:string;brand:string;price:number;image:string};
function thumb(src:string,w:number){try{const u=new URL(src);if(u.hostname==="cdn.shopify.com")u.searchParams.set("width",String(w));return u.href}catch{return src}}
export default function VisionWall({products,selected,query,loading,hasMore,error,onSelect,onClose,onStep,onDetails,onMore}:{products:Product[];selected:number|null;query:string;loading:boolean;hasMore:boolean;error:boolean;onSelect:(i:number)=>void;onClose:()=>void;onStep:(d:number)=>void;onDetails:()=>void;onMore:()=>void}){
 const scroller=useRef<HTMLDivElement>(null),pausedUntil=useRef(0),[paused,setPaused]=useState(false),[page,setPage]=useState(0),[reduce,setReduce]=useState(false);
 const count=products.length,groups=Math.ceil(count/100),focused=selected===null?null:products[selected],focusOpen=!!focused;
 useEffect(()=>{const media=matchMedia("(prefers-reduced-motion: reduce)");const change=()=>setReduce(media.matches);change();media.addEventListener("change",change);return()=>media.removeEventListener("change",change)},[]);
 useEffect(()=>{if(scroller.current)scroller.current.scrollLeft=0;setPage(0)},[query]);
 useEffect(()=>{if(paused||focusOpen||reduce||count===0)return;let raf=0,last=0,remainder=0;
  const tick=(now:number)=>{raf=requestAnimationFrame(tick);const elapsed=last?Math.min(now-last,80):0;last=now;const el=scroller.current;if(!el||document.hidden||now<pausedUntil.current||el.contains(document.activeElement)&&document.activeElement?.matches(":focus-visible")){remainder=0;return}
   const max=el.scrollWidth-el.clientWidth;if(max<=1)return;remainder+=elapsed*.035;const step=Math.floor(remainder);if(!step)return;remainder-=step;
   if(el.scrollLeft>=max-1){if(!hasMore)el.scrollLeft=0;else pausedUntil.current=now+1200}else el.scrollLeft=Math.min(max,el.scrollLeft+step)
  };raf=requestAnimationFrame(tick);return()=>cancelAnimationFrame(raf)
 },[paused,focusOpen,reduce,count,hasMore]);
 useEffect(()=>{if(selected===null)return;const tile=scroller.current?.querySelector<HTMLElement>('[data-vision-index="'+selected+'"]');if(tile&&scroller.current){const el=scroller.current;const delta=tile.getBoundingClientRect().left-el.getBoundingClientRect().left;el.scrollTo({left:el.scrollLeft+delta-el.clientWidth/2+tile.offsetWidth/2,behavior:reduce?"instant":"smooth"})}},[selected,reduce]);
 useEffect(()=>{if(!focusOpen||selected===null)return;for(const p of products.slice(selected+1,selected+4)){const im=new Image();im.src=thumb(p.image,1000)}},[selected,focusOpen,products]);
 const hold=()=>{pausedUntil.current=performance.now()+4500};
 return <section className="yv-wall" aria-label="YNOT Vision moving product wall">
 <div className="yv-strip" ref={scroller} onPointerDown={hold} onPointerUp={hold} onTouchStart={hold} onWheel={hold} onScroll={()=>{const el=scroller.current;if(!el)return;setPage(Math.min(Math.max(0,groups-1),Math.floor(el.scrollLeft/Math.max(1,el.clientWidth))));if(hasMore&&el.scrollWidth-el.clientWidth-el.scrollLeft<el.clientWidth*.9)onMore()}}>
 {Array.from({length:groups},(_,g)=><div className="yv-grid" key={g} aria-label={"Products "+(g*100+1)+" to "+Math.min(count,(g+1)*100)}>{products.slice(g*100,g*100+100).map((p,i)=><button type="button" className="yv-tile" key={p.id} data-vision-index={g*100+i} aria-label={p.title} onClick={()=>onSelect(g*100+i)}><img src={thumb(p.image,240)} alt={p.title} loading={g===0?"eager":"lazy"} decoding="async" draggable={false}/></button>)}</div>)}
 {!count&&<div className="yv-empty">{error?"Catalogue temporarily unavailable":loading||hasMore?"Finding products…":"No matching products"}</div>}
 </div>
 <div className="yv-toolbar"><button type="button" aria-label={paused?"Resume slideshow":"Pause slideshow"} onClick={()=>setPaused(v=>!v)}>{paused?<Play size={18}/>:<Pause size={18}/>}</button><span>{count?count+" products"+(hasMore?"+":"")+" · Wall "+(page+1):"Discovering…"}{loading&&count?" · Loading more":""}</span><button type="button" aria-label="Move to next product wall" onClick={()=>{hold();const el=scroller.current;if(el)el.scrollBy({left:el.clientWidth,behavior:reduce?"instant":"smooth"})}}><ChevronRight size={20}/></button></div>
 {focused&&<div className="yv-focus" role="dialog" aria-modal="false" aria-label={focused.title}><button className="yv-close" type="button" aria-label="Return to moving wall" onClick={onClose}><X size={22}/></button><div className="yv-focus-image" key={focused.id}><img src={thumb(focused.image,1200)} alt={focused.title}/></div><div className="yv-focus-info"><small>{focused.brand}</small><h2>{focused.title}</h2><strong>{new Intl.NumberFormat("en-IE",{style:"currency",currency:"EUR"}).format(focused.price)}</strong><button type="button" onClick={onDetails}>Product details</button></div><div className="yv-focus-nav"><button type="button" aria-label="Previous product" disabled={selected===0} onClick={()=>onStep(-1)}><ChevronLeft size={23}/></button><span>{(selected??0)+1} / {count}{hasMore?"+":""}</span><button type="button" aria-label="Next product" disabled={selected===count-1} onClick={()=>onStep(1)}><ChevronRight size={23}/></button></div></div>}
 </section>
}
