"use client";
import {useEffect,useLayoutEffect,useMemo,useRef,useState,type CSSProperties} from "react";
import {Pause,Play,ChevronLeft,ChevronRight,X} from "lucide-react";
type Product={id:string;title:string;brand:string;price:number;image:string};
function thumb(src:string,w:number){try{const u=new URL(src);if(u.hostname==="cdn.shopify.com")u.searchParams.set("width",String(w));return u.href}catch{return src}}
export default function VisionWall({products,selected,query,loading,hasMore,error,onSelect,onClose,onStep,onDetails,onMore,onVisible}:{products:Product[];selected:number|null;query:string;loading:boolean;hasMore:boolean;error:boolean;onSelect:(i:number)=>void;onClose:()=>void;onStep:(d:number)=>void;onDetails:()=>void;onMore:()=>void;onVisible?:(indices:number[])=>void}){
 const wall=useRef<HTMLDivElement>(null),rows=useRef<Array<HTMLDivElement|null>>([]),pausedUntil=useRef(0),heldPointers=useRef(new Set<number>()),lastRequested=useRef(-1),previousCycles=useRef<number[]>([]);
 const [paused,setPaused]=useState(false),[reduce,setReduce]=useState(false),[size,setSize]=useState({w:390,h:570});
 const count=products.length,focused=selected===null?null:products[selected],focusOpen=!!focused;
 // Preserve large square thumbnails instead of squeezing ten rows into a phone.
 const laneCount=Math.max(1,Math.min(5,Math.floor(size.h/(size.w<700?145:175))));
 const cell=Math.max(24,Math.floor((size.h-(laneCount-1)*3)/laneCount)),pitch=cell+3;
 const lanes=useMemo(()=>Array.from({length:laneCount},(_,r)=>products.map((_,i)=>i).filter(i=>i%laneCount===r)),[products,laneCount]);
 const repeats=Math.ceil(size.w/pitch)+2;
 const callbacks=useRef({onMore,onVisible});callbacks.current={onMore,onVisible};
 useEffect(()=>{const el=wall.current;if(!el)return;const measure=()=>{const r=el.getBoundingClientRect();if(r.width&&r.height)setSize(v=>v.w===Math.round(r.width)&&v.h===Math.round(r.height)?v:{w:Math.round(r.width),h:Math.round(r.height)})};measure();const ro=new ResizeObserver(measure);ro.observe(el);return()=>ro.disconnect()},[]);
 useEffect(()=>{const media=matchMedia("(prefers-reduced-motion: reduce)");const change=()=>setReduce(media.matches);change();media.addEventListener("change",change);return()=>media.removeEventListener("change",change)},[]);
 useLayoutEffect(()=>{rows.current.forEach((el,r)=>{if(el)el.scrollLeft=Math.min(el.scrollWidth-el.clientWidth,r*pitch*.35)});lastRequested.current=-1;pausedUntil.current=0;previousCycles.current=[]},[query,laneCount]);
 useLayoutEffect(()=>{rows.current.forEach((el,r)=>{if(!el)return;const old=previousCycles.current[r]||0;const next=lanes[r]?.length*pitch||0;if(old&&next&&old!==next&&el.scrollLeft>=old)el.scrollLeft=el.scrollLeft%old;previousCycles.current[r]=next})},[lanes,pitch]);
 const publishVisible=()=>{const out:number[]=[];rows.current.forEach((el,r)=>{const lane=lanes[r];if(!el||!lane?.length)return;const start=Math.floor(el.scrollLeft/pitch),end=start+Math.ceil(el.clientWidth/pitch)+1;for(let i=start;i<end;i++){const id=lane[i%lane.length];if(!out.includes(id))out.push(id)}});callbacks.current.onVisible?.(out)};
 useEffect(()=>{if(!count)return;let raf=0,last=0,reported=0;const remainder=Array(laneCount).fill(0);
  const tick=(now:number)=>{raf=requestAnimationFrame(tick);const elapsed=last?Math.min(now-last,50):0;last=now;
   if(now-reported>600){reported=now;publishVisible()}
   if(paused||reduce||document.hidden||heldPointers.current.size>0||now<pausedUntil.current||wall.current?.contains(document.activeElement)&&document.activeElement?.matches(":focus-visible"))return;
   let nearEnd=false;
   for(let r=0;r<laneCount;r++){const el=rows.current[r],cycle=lanes[r].length*pitch;if(!el||!cycle)continue;
    // 115–175 px/s with a traveling phase offset. Never restart at a blank wall.
    const speed=.145+.03*Math.sin(now/750-r*.95);remainder[r]+=elapsed*speed;const step=Math.floor(remainder[r]);if(!step)continue;remainder[r]-=step;
    const pos=el.scrollLeft+step;if(pos+el.clientWidth*2>=cycle)nearEnd=true;
    el.scrollLeft=pos>=cycle?pos%cycle:pos;
   }
   if(hasMore&&!error&&(nearEnd||count<100)&&lastRequested.current!==count){lastRequested.current=count;callbacks.current.onMore()}
  };raf=requestAnimationFrame(tick);return()=>cancelAnimationFrame(raf)
 },[paused,reduce,count,hasMore,error,laneCount,lanes,pitch]);
 useEffect(()=>{if(!focusOpen||selected===null)return;for(const p of products.slice(selected+1,selected+4)){const im=new Image();im.src=thumb(p.image,1200)}},[selected,focusOpen,products]);
 const release=(e:PointerEvent)=>{heldPointers.current.delete(e.pointerId);if(!heldPointers.current.size)pausedUntil.current=0};
 useEffect(()=>{const clear=()=>{heldPointers.current.clear();pausedUntil.current=0};window.addEventListener("pointerup",release,true);window.addEventListener("pointercancel",release,true);window.addEventListener("blur",clear);return()=>{window.removeEventListener("pointerup",release,true);window.removeEventListener("pointercancel",release,true);window.removeEventListener("blur",clear);clear()}},[]);
 const hold=()=>{pausedUntil.current=performance.now()+350};
 const advance=()=>{hold();rows.current.forEach(el=>{if(el)el.scrollBy({left:el.clientWidth*.85,behavior:reduce?"instant":"smooth"})});if(hasMore&&!error&&lastRequested.current!==count){lastRequested.current=count;callbacks.current.onMore()}};
 return <section className="yv-wall" aria-label="YNOT Vision moving product wall">
 <div className="yv-wave" ref={wall} style={{"--yv-lanes":laneCount,"--yv-cell":cell+"px"} as CSSProperties} onPointerDown={e=>{heldPointers.current.add(e.pointerId);pausedUntil.current=0}} onPointerUp={e=>release(e.nativeEvent)} onPointerCancel={e=>release(e.nativeEvent)} onLostPointerCapture={e=>release(e.nativeEvent)} onWheel={hold}>
 {count?lanes.map((lane,r)=><div className="yv-lane" key={r} ref={el=>{rows.current[r]=el}} aria-label={"Product row "+(r+1)}><div className="yv-track">
 {Array.from({length:lane.length?lane.length+repeats:0},(_,i)=>{const index=lane[i%lane.length],p=products[index],duplicate=i>=lane.length;return <button type="button" className="yv-tile" key={p.id+":"+i} aria-label={p.title} tabIndex={duplicate?-1:undefined} aria-hidden={duplicate||undefined} aria-pressed={selected===index} onClick={()=>{pausedUntil.current=0;onSelect(index)}}><img src={thumb(p.image,Math.max(360,cell*2))} alt={p.title} loading={i<repeats?"eager":"lazy"} decoding="async" draggable={false}/></button>})}
 </div></div>):<div className="yv-empty">{error?"Catalogue temporarily unavailable":loading||hasMore?"Finding products…":"No matching products"}</div>}
 </div>
 <div className="yv-toolbar"><button type="button" aria-label={paused?"Resume wave":"Pause wave"} onClick={()=>setPaused(v=>!v)}>{paused?<Play size={18}/>:<Pause size={18}/>}</button><span>{count?count+" products"+(hasMore?"+":""):"Discovering…"}{loading&&count?" · Loading more":""}</span><button type="button" aria-label="Move to more products" onClick={advance}><ChevronRight size={20}/></button></div>
 <section className="yv-selection" aria-label="Selected product">
 <div className="yv-selection-heading"><span>IN SELECTION</span>{focused&&<button type="button" aria-label="Clear selected product" onClick={onClose}><X size={15}/></button>}</div>
 {focused?<div className="yv-selection-body" key={focused.id}><button className="yv-selection-image" type="button" aria-label={"Open "+focused.title} onClick={onDetails}><img src={thumb(focused.image,640)} alt={focused.title}/></button><button className="yv-selection-info" type="button" onClick={onDetails}><h2>{focused.title}</h2><strong>{new Intl.NumberFormat("en-IE",{style:"currency",currency:"EUR"}).format(focused.price)}</strong></button><div className="yv-selection-nav"><button type="button" aria-label="Previous product" disabled={selected===0} onClick={()=>onStep(-1)}><ChevronLeft size={18}/></button><button type="button" aria-label="Next product" disabled={selected===count-1} onClick={()=>onStep(1)}><ChevronRight size={18}/></button></div></div>:<div className="yv-selection-empty"><small>Tap a product or ask YNOT to select one.</small></div>}
 </section>
 </section>
}
