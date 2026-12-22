"use client";
import {useEffect,useLayoutEffect,useMemo,useRef,useState,type CSSProperties} from "react";
import {visionWindow} from "@/lib/visual/catalogue-discovery";
import {mosaicSectionGroups} from "@/lib/visual/mosaic-section-layout";
import CatalogueImage,{catalogueThumbnail as thumb,cataloguePhotoSignature} from "./CatalogueImage";
import {Pause,Play,ChevronLeft,ChevronRight,X} from "lucide-react";
type Product={id:string;title:string;brand:string;price:number;image:string;images?:string[]};
export default function VisionWall({products,photoFailures,onPhotoFailure,selected,query,loading,hasMore,error,onSelect,onClose,onStep,onDetails,onMore,onVisible}:{products:Product[];photoFailures:Map<string,string>;onPhotoFailure:(id:string,signature:string)=>void;selected:number|null;query:string;loading:boolean;hasMore:boolean;error:boolean;onSelect:(i:number)=>void;onClose:()=>void;onStep:(d:number)=>void;onDetails:()=>void;onMore:()=>void;onVisible?:(indices:number[])=>void}){
 const wall=useRef<HTMLDivElement>(null),rows=useRef<Array<HTMLDivElement|null>>([]),pausedUntil=useRef(0),heldPointers=useRef(new Set<number>()),tapStarts=useRef(new Map<number,{id:string;x:number;y:number;lane:HTMLDivElement|null;scroll:number;dragged:boolean}>()),lastTap=useRef<{id:string;time:number}|null>(null),dragUntil=useRef(0),lastPointer=useRef(0),lastRequested=useRef(-1),previousCycles=useRef<number[]>([]),previousLanes=useRef<number[][]>([]),previousPitch=useRef(0);
 const [paused,setPaused]=useState(false),[reduce,setReduce]=useState(false),[size,setSize]=useState({w:390,h:570});
 const count=products.length,focused=selected===null?null:products[selected],focusOpen=!!focused;
 // Preserve large square thumbnails instead of squeezing ten rows into a phone.
 const laneCount=3;
 const cell=Math.max(24,Math.ceil((size.h-(laneCount-1)*3)/laneCount)),pitch=cell+3;
 const lanes=useMemo(()=>{
  const next=Array.from({length:laneCount},()=>[] as number[]);
  // Preserve product kind runs as the wave advances, even across provider pages.
  for(const g of mosaicSectionGroups(products))g.entries.filter(({product})=>photoFailures.get(product.id)!==cataloguePhotoSignature(product)).forEach(({index},j)=>next[j%laneCount].push(index));
  return next;
 },[products,laneCount,photoFailures]);
 const repeats=Math.ceil(size.w/pitch)+2;
 // Keep the full logical wall scrollable, but only mount near-screen tiles.
 // The number of image elements now depends on viewport size, not catalogue size.
 const [offsets,setOffsets]=useState<number[]>([0,0,0]),offsetRef=useRef(offsets);
 const recordScroll=(r:number,el:HTMLDivElement)=>{const slot=Math.max(0,Math.floor(el.scrollLeft/pitch));if(offsetRef.current[r]===slot)return;const next=Array.from({length:laneCount},(_,i)=>i===r?slot:offsetRef.current[i]||0);offsetRef.current=next;setOffsets(next)};
 const windows=lanes.map((lane,r)=>visionWindow((offsets[r]||0)*pitch,size.w+pitch,pitch,lane.length?lane.length+repeats:0));
 const callbacks=useRef({onMore,onVisible,onSelect,products});callbacks.current={onMore,onVisible,onSelect,products};
 useEffect(()=>{const el=wall.current;if(!el)return;const measure=()=>{const r=el.getBoundingClientRect();if(r.width&&r.height)setSize(v=>v.w===Math.round(r.width)&&v.h===Math.round(r.height)?v:{w:Math.round(r.width),h:Math.round(r.height)})};measure();const ro=new ResizeObserver(measure);ro.observe(el);return()=>ro.disconnect()},[]);
 useEffect(()=>{const media=matchMedia("(prefers-reduced-motion: reduce)");const change=()=>setReduce(media.matches);change();media.addEventListener("change",change);return()=>media.removeEventListener("change",change)},[]);
 useLayoutEffect(()=>{rows.current.forEach((el,r)=>{if(el)el.scrollLeft=Math.min(el.scrollWidth-el.clientWidth,r*pitch*.35)});lastRequested.current=-1;pausedUntil.current=0;previousCycles.current=[];previousLanes.current=[];previousPitch.current=0;offsetRef.current=Array.from({length:laneCount},(_,r)=>Math.floor((rows.current[r]?.scrollLeft||0)/pitch));setOffsets(offsetRef.current)},[query,laneCount]);
 useLayoutEffect(()=>{rows.current.forEach((el,r)=>{if(!el)return;const old=previousCycles.current[r]||0,next=lanes[r]?.length*pitch||0,prev=previousLanes.current[r],prevPitch=previousPitch.current;
  if(prev?.length&&prevPitch&&next){const pos=el.scrollLeft/prevPitch,anchor=prev[Math.floor(pos)%prev.length],index=lanes[r].indexOf(anchor);if(index>=0)el.scrollLeft=(index+(pos%1))*pitch}
  else if(old&&next&&old!==next&&el.scrollLeft>=old)el.scrollLeft=el.scrollLeft%old;
  previousCycles.current[r]=next;recordScroll(r,el)});previousLanes.current=lanes;previousPitch.current=pitch},[lanes,pitch]);
 const publishVisible=()=>{const out:number[]=[];rows.current.forEach((el,r)=>{const lane=lanes[r];if(!el||!lane?.length)return;const start=Math.floor(el.scrollLeft/pitch),end=start+Math.ceil(el.clientWidth/pitch)+1;for(let i=start;i<end;i++){const id=lane[i%lane.length];if(!out.includes(id))out.push(id)}});callbacks.current.onVisible?.(out)};
 useEffect(()=>{if(!count)return;let raf=0,last=0,reported=0;const remainder=Array(laneCount).fill(0);
  const tick=(now:number)=>{raf=requestAnimationFrame(tick);const elapsed=last?Math.min(now-last,50):0;last=now;
   if(now-reported>600){reported=now;publishVisible()}
   if(paused||reduce||document.hidden||heldPointers.current.size>0||now<pausedUntil.current||now-lastPointer.current>700&&wall.current?.contains(document.activeElement)&&document.activeElement?.matches(":focus-visible"))return;
   let nearEnd=false;
   for(let r=0;r<laneCount;r++){const el=rows.current[r],cycle=lanes[r].length*pitch;if(!el||!cycle)continue;
    // Scale speed with tile size so the larger full-screen wave stays quick.
    const speed=(.145+.03*Math.sin(now/750-r*.95))*Math.max(1,cell/175);remainder[r]+=elapsed*speed;const step=Math.floor(remainder[r]);if(!step)continue;remainder[r]-=step;
    const pos=el.scrollLeft+step;if(pos+el.clientWidth*2>=cycle)nearEnd=true;
    el.scrollLeft=pos>=cycle?pos%cycle:pos;
   }
   if(hasMore&&!error&&(nearEnd||count<100)&&lastRequested.current!==count){lastRequested.current=count;callbacks.current.onMore()}
  };raf=requestAnimationFrame(tick);return()=>cancelAnimationFrame(raf)
 },[paused,reduce,count,hasMore,error,laneCount,lanes,pitch]);
 useEffect(()=>{if(!focusOpen||selected===null)return;for(const p of products.slice(selected+1,selected+4)){const im=new Image();im.src=thumb(p.image,1200)}},[selected,focusOpen,products]);
 const selectId=(id:string)=>{const index=callbacks.current.products.findIndex(p=>p.id===id);if(index>=0){lastTap.current={id,time:performance.now()};callbacks.current.onSelect(index)}};
 const release=(e:PointerEvent)=>{const start=tapStarts.current.get(e.pointerId);tapStarts.current.delete(e.pointerId);heldPointers.current.delete(e.pointerId);lastPointer.current=performance.now();if(start?.dragged||e.type==="pointercancel")dragUntil.current=performance.now()+500;if(start&&e.type==="pointerup"&&!start.dragged&&Math.hypot(e.clientX-start.x,e.clientY-start.y)<=24)selectId(start.id);if(!heldPointers.current.size)pausedUntil.current=0};
 useEffect(()=>{const clear=()=>{heldPointers.current.clear();tapStarts.current.clear();pausedUntil.current=0};window.addEventListener("pointerup",release,true);window.addEventListener("pointercancel",release,true);window.addEventListener("blur",clear);return()=>{window.removeEventListener("pointerup",release,true);window.removeEventListener("pointercancel",release,true);window.removeEventListener("blur",clear);clear()}},[]);
 const hold=()=>{pausedUntil.current=performance.now()+350};
 
 return <section className="yv-wall" aria-label="YNOT Vision moving product wall">
 <div className="yv-wave" ref={wall} style={{"--yv-lanes":laneCount,"--yv-cell":cell+"px"} as CSSProperties} onPointerDown={e=>{if(e.pointerType==="mouse"&&e.button!==0)return;lastPointer.current=performance.now();dragUntil.current=0;heldPointers.current.add(e.pointerId);pausedUntil.current=0;const tile=(e.target as HTMLElement).closest<HTMLElement>("[data-yv-product]");const lane=tile?.closest<HTMLDivElement>(".yv-lane")||null;if(tile?.dataset.yvProduct){tapStarts.current.set(e.pointerId,{id:tile.dataset.yvProduct,x:e.clientX,y:e.clientY,lane,scroll:lane?.scrollLeft||0,dragged:false});try{lane?.setPointerCapture(e.pointerId)}catch{}}}} onPointerMove={e=>{const start=tapStarts.current.get(e.pointerId);if(!start)return;const dx=e.clientX-start.x,dy=e.clientY-start.y;if(Math.hypot(dx,dy)>24)start.dragged=true;if(start.dragged&&start.lane)start.lane.scrollLeft=start.scroll-dx}} onPointerUp={e=>release(e.nativeEvent)} onPointerCancel={e=>release(e.nativeEvent)} onLostPointerCapture={e=>{if(heldPointers.current.has(e.pointerId))release(e.nativeEvent)}} onWheel={hold}>
 {count?lanes.map((lane,r)=><div className="yv-lane" key={r} ref={el=>{rows.current[r]=el}} onScroll={e=>recordScroll(r,e.currentTarget)} aria-label={"Product row "+(r+1)}><div className="yv-track" style={{position:"relative",width:lane.length?(lane.length+repeats)*pitch-3:0}}>
 {Array.from({length:Math.max(0,windows[r].end-windows[r].start)},(_,slot)=>{const i=windows[r].start+slot;const index=lane[i%lane.length],p=products[index],duplicate=i>=lane.length;return <button type="button" className="yv-tile" style={{position:"absolute",left:i*pitch,top:0}} key={p.id+":"+i} aria-label={p.title} tabIndex={duplicate?-1:undefined} aria-hidden={duplicate||undefined} aria-pressed={selected===index} data-yv-product={p.id} onClick={e=>{if(e.detail!==0&&performance.now()<dragUntil.current)return;const last=lastTap.current;if(e.detail===0||!last||last.id!==p.id||performance.now()-last.time>600){if(e.detail===0||!heldPointers.current.size)selectId(p.id)}}}><CatalogueImage p={p} width={Math.min(720,Math.max(300,Math.round(cell*1.6)))} loading="eager" onUnavailable={()=>onPhotoFailure(p.id,cataloguePhotoSignature(p))}/></button>})}
 </div></div>):<div className="yv-empty">{error?"Catalogue temporarily unavailable":loading||hasMore?"Finding products…":"No matching products"}</div>}
 </div>
 <div className="yv-overlay-count" aria-live="polite">{count?count+" products"+(hasMore?"+":""):"Discovering…"}{loading&&count?" · Discovering more":""}</div>
 <button className="yv-overlay-pause" type="button" aria-label={paused?"Resume wave":"Pause wave"} onClick={()=>setPaused(v=>!v)}>{paused?<Play size={18}/>:<Pause size={18}/>}</button>
 {focused&&<section className="yv-selection yv-selection-premium" aria-label="Selected product">
 <div className="yv-selection-body" key={focused.id}>
 <button className="yv-selection-image" type="button" aria-label={"Open "+focused.title} onClick={onDetails}><CatalogueImage p={focused} width={640} loading="eager"/></button>
 <div className="yv-selection-copy">
 <span className="yv-selection-kicker">In selection</span>
 <button className="yv-selection-info" type="button" onClick={onDetails}><span className="yv-selection-title">{focused.title}</span><strong>{new Intl.NumberFormat("en-IE",{style:"currency",currency:"EUR"}).format(focused.price)}</strong></button>
 <div className="yv-selection-footer"><button className="yv-selection-view" type="button" onClick={onDetails}>View product <ChevronRight size={13}/></button><div className="yv-selection-nav"><button type="button" aria-label="Previous product" disabled={selected===0} onClick={()=>onStep(-1)}><ChevronLeft size={17}/></button><button type="button" aria-label="Next product" disabled={selected===count-1} onClick={()=>onStep(1)}><ChevronRight size={17}/></button></div></div>
 </div>
 </div><button className="yv-selection-dismiss" type="button" aria-label="Clear selected product" onClick={onClose}><X size={15}/></button>
 </section>}
 </section>
}

