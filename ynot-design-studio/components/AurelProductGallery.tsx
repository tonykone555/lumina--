"use client";
import {useEffect,useRef,useState} from "react";
import {composeRoom,loadImage,canvasOf,type Group} from "./room-designer-engine";
import {productRooms,productRoomRegions} from "./room-samples";
type View={id:string;label:string;src:string;kind:"product"|"detail"|"room"|"isolated";credit?:string;source?:string};
export function AurelProductGallery({groups,group,choice,image,title}:{groups:Group[];group:string;choice:string;image:string;title:string}){
 const [active,setActive]=useState("product"),[previews,setPreviews]=useState<View[]>([]),[isolated,setIsolated]=useState<View|null>(null),[loading,setLoading]=useState(true);
 const stage=useRef<HTMLDivElement>(null),gesture=useRef<{x:number;y:number}|null>(null);
 useEffect(()=>{
  let cancelled=false;
  setPreviews([]);setIsolated(null);setActive("product");setLoading(true);
  const preset={group,choice},rooms=productRooms(preset).slice(0,3);
  const model=groups.find(g=>g.id===group)?.options.find(o=>o.id===choice);
  if(model?.sprite){const s=model.sprite;
   loadImage(s.src).then(img=>{const [sx,sy,sw,sh]=s.box;const c=canvasOf(800,800),ctx=c.getContext("2d");if(!ctx)return;ctx.fillStyle="#f7f6f2";ctx.fillRect(0,0,800,800);const scale=Math.min(700/sw,700/sh);ctx.imageSmoothingQuality="high";ctx.drawImage(img,sx,sy,sw,sh,(800-sw*scale)/2,(800-sh*scale)/2,sw*scale,sh*scale);const src=c.toDataURL("image/webp",.9);return loadImage(src).then(()=>{if(!cancelled)setIsolated({id:"isolated",label:"Product cutout",src,kind:"isolated"})})}).catch(()=>{});
  }
  Promise.all(rooms.map(async room=>{
   try{
    const img=await loadImage(room.src),scale=Math.min(1,1100/Math.max(img.naturalWidth,img.naturalHeight));
    const canvas=await composeRoom(room.src,Math.round(img.naturalWidth*scale),Math.round(img.naturalHeight*scale),productRoomRegions(room,groups,preset),groups);
    const src=canvas.toDataURL("image/webp",.88);await loadImage(src);
    return {id:room.id,label:room.name,src,kind:"room" as const,credit:room.author,source:room.source};
   }catch{return null}
  })).then(results=>{if(!cancelled){setPreviews(results.filter((v):v is NonNullable<typeof v>=>v!==null));setLoading(false)}});
  return()=>{cancelled=true};
 },[groups,group,choice]);
 const photos:View[]=[{id:"product",label:"Product photo",src:image,kind:"product"},{id:"detail",label:"Detail crop",src:image,kind:"detail"},...(isolated?[isolated]:[])];
 const views=[...photos,...previews],current=views.find(v=>v.id===active)??views[0],idx=views.findIndex(v=>v.id===current.id);
 const selectView=(id:string)=>{setActive(id);if(window.matchMedia("(max-width:700px)").matches)requestAnimationFrame(()=>stage.current?.scrollIntoView({block:"start",behavior:"instant"}))};
 const step=(direction:number)=>setActive(views[(idx+direction+views.length)%views.length].id);
 const thumbs=(items:View[],label:string)=><div className="aurel-gallery-thumbs" role="group" aria-label={label}>{items.map(v=><button type="button" key={v.id} aria-pressed={current.id===v.id} aria-label={v.kind==="room"?"Preview in "+v.label:v.label} data-view={v.kind} onClick={()=>selectView(v.id)}><span className="aurel-thumb-image"><img src={v.src} alt="" decoding="async"/></span><span>{v.label}</span></button>)}</div>;
 return <section className="aurel-product-gallery" aria-label="Product image gallery">
  <div ref={stage} className="aurel-product-hero" data-view={current.kind} tabIndex={0} aria-label="Product gallery, swipe or use left and right arrow keys to browse" onKeyDown={e=>{if(e.key==="ArrowRight"||e.key==="ArrowLeft"){e.preventDefault();step(e.key==="ArrowRight"?1:-1)}}} onTouchStart={e=>{const t=e.touches[0];gesture.current={x:t.clientX,y:t.clientY}}} onTouchEnd={e=>{const start=gesture.current,t=e.changedTouches[0];gesture.current=null;if(start){const dx=t.clientX-start.x,dy=t.clientY-start.y;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5)step(dx<0?1:-1)}}}>
   <img src={current.src} alt={current.kind==="room"?title+" placement preview in "+current.label:title+(current.kind==="detail"?" detail crop":current.kind==="isolated"?" cutout preview":"")} fetchPriority="high"/>
  </div>
  <div className="aurel-gallery-controls">
   <div className="aurel-gallery-groups"><div className="aurel-gallery-group"><p>Product images</p>{thumbs(photos,"Choose a product view")}</div><div className="aurel-gallery-group"><p>In-room previews</p>{thumbs(previews,"Choose a room preview")}{loading&&<small>Preparing room previews…</small>}</div></div>
   <div className="aurel-gallery-caption" aria-live="polite">
   <span>{current.kind==="room"?"Room placement preview · ":current.kind==="detail"?"Crop from product image · ":current.kind==="isolated"?"Prepared product cutout preview · ":"Original catalogue reference · "}{idx+1} / {views.length}</span>
   {current.kind==="room"&&current.source&&<a href={current.source} target="_blank" rel="noreferrer">Room photo: {current.credit}</a>}
   {current.kind==="room"&&<button type="button" className="aurel-adjust-room" onClick={()=>{window.dispatchEvent(new CustomEvent("aurel:select-room",{detail:{id:current.id}}));document.getElementById("design-your-room")?.scrollIntoView({block:"start",behavior:"auto"})}}>Adjust this room</button>}
   </div>
  </div>
 </section>
}
