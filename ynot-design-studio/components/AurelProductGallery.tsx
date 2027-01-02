"use client";
import {useEffect,useRef,useState} from "react";
import {composeRoom,loadImage,type Group} from "./room-designer-engine";
import {productRooms,productRoomRegions} from "./room-samples";
type View={id:string;label:string;src:string;kind:"product"|"detail"|"room";credit?:string;source?:string};
export function AurelProductGallery({groups,group,choice,image,title}:{groups:Group[];group:string;choice:string;image:string;title:string}){
 const [active,setActive]=useState("product"),[previews,setPreviews]=useState<View[]>([]),[loading,setLoading]=useState(true);
 const stage=useRef<HTMLDivElement>(null);
 const gesture=useRef<{x:number;y:number}|null>(null);
 useEffect(()=>{
  let cancelled=false;
  setPreviews([]);setActive("product");setLoading(true);
  const preset={group,choice},rooms=productRooms(preset).slice(0,3);
  Promise.all(rooms.map(async room=>{
   try{
    const img=await loadImage(room.src),scale=Math.min(1,1100/Math.max(img.naturalWidth,img.naturalHeight));
    const canvas=await composeRoom(room.src,Math.round(img.naturalWidth*scale),Math.round(img.naturalHeight*scale),productRoomRegions(room,groups,preset),groups);
    const src=canvas.toDataURL("image/webp",.88);
    await loadImage(src);
    return {id:room.id,label:room.name,src,kind:"room" as const,credit:room.author,source:room.source};
   }catch{return null}
  })).then(results=>{if(!cancelled){setPreviews(results.filter((v):v is NonNullable<typeof v>=>v!==null));setLoading(false)}});
  return()=>{cancelled=true};
 },[groups,group,choice]);
 const views:View[]=[{id:"product",label:"Product",src:image,kind:"product"},{id:"detail",label:"Detail crop",src:image,kind:"detail"},...previews];
 const current=views.find(v=>v.id===active)??views[0],idx=views.findIndex(v=>v.id===current.id);
 const selectView=(id:string)=>{setActive(id);if(window.matchMedia("(max-width:700px)").matches)requestAnimationFrame(()=>stage.current?.scrollIntoView({block:"start",behavior:"instant"}))};
 const step=(direction:number)=>setActive(views[(idx+direction+views.length)%views.length].id);
 return <section className="aurel-product-gallery" aria-label="Product image gallery">
  <div ref={stage} className="aurel-product-hero" data-view={current.kind} tabIndex={0} aria-label="Product gallery, swipe or use left and right arrow keys to browse" onKeyDown={e=>{if(e.key==="ArrowRight"||e.key==="ArrowLeft"){e.preventDefault();step(e.key==="ArrowRight"?1:-1)}}} onTouchStart={e=>{const t=e.touches[0];gesture.current={x:t.clientX,y:t.clientY}}} onTouchEnd={e=>{const start=gesture.current,t=e.changedTouches[0];gesture.current=null;if(start){const dx=t.clientX-start.x,dy=t.clientY-start.y;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5)step(dx<0?1:-1)}}}>
   <img src={current.src} alt={current.kind==="room"?title+" placement preview in "+current.label:title+(current.kind==="detail"?" detail crop":"")} fetchPriority="high"/>
  </div>
  <div className="aurel-gallery-controls">
   <div className="aurel-gallery-thumbs" role="group" aria-label="Choose a product view">
    {views.map(v=><button type="button" key={v.id} aria-pressed={current.id===v.id} aria-label={v.kind==="room"?"Preview in "+v.label:v.label} data-view={v.kind} onClick={()=>selectView(v.id)}><span className="aurel-thumb-image"><img src={v.src} alt="" decoding="async"/></span><span>{v.label}</span></button>)}
   </div>
   <div className="aurel-gallery-caption" aria-live="polite">
   <span>{current.kind==="room"?"Room placement preview · ":current.kind==="detail"?"Crop from product image · ":""}{idx+1} / {views.length}</span>
   {current.kind==="room"&&current.source&&<a href={current.source} target="_blank" rel="noreferrer">Room photo: {current.credit}</a>}
   {loading&&<span>Preparing room previews…</span>}
   </div>
  </div>
 </section>
}
