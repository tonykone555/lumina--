"use client";
import {memo,useEffect,useLayoutEffect,useMemo,useRef,useState} from "react";
import {isTechnicalStudioImage} from "@/lib/visual/studio-cover";
type Product={id:string;title:string;image:string;images?:string[];mosaicMatchedColor?:string};
export function cataloguePhotoSignature(p:Product){return [p.image,...(p.images||[])].join("|")}
export function catalogueThumbnail(src:string,width:number){try{const u=new URL(src);if(u.hostname==="cdn.shopify.com")u.searchParams.set("width",String(width));return u.href}catch{return src}}
function candidates(p:Product,width:number){
 const photos=[...new Set([p.image,...(p.images||[])].filter(im=>typeof im==="string"&&im.startsWith("https://")&&!isTechnicalStudioImage(im)))];
 return [...new Set(photos.flatMap(im=>[catalogueThumbnail(im,width),im]))];
}
const recentSuccess=new Map<string,string>();
const recoveredPhotos=new Map<string,{promise:Promise<string[]>;expires:number}>();
let activeRepairs=0;
const repairQueue:(()=>void)[]=[];
function repairPhotos(p:Product):Promise<string[]>{
 // A filtered variant must never quietly switch to a different colour.
 if(p.mosaicMatchedColor&&p.mosaicMatchedColor!=="all")return Promise.resolve([]);
 const repairKey=p.id+":"+cataloguePhotoSignature(p);const known=recoveredPhotos.get(repairKey);if(known&&known.expires>Date.now())return known.promise;
 const work=new Promise<string[]>(resolve=>{
  const run=()=>{activeRepairs++;void fetch("/api/commerce/product/"+encodeURIComponent(p.id),{signal:AbortSignal.timeout(12000)}).then(async r=>{
   if(!r.ok)return [];const {product}=await r.json();return [product?.image,...(Array.isArray(product?.images)?product.images:[])].filter((u):u is string=>typeof u==="string"&&u.startsWith("https://")&&!isTechnicalStudioImage(u)).slice(0,16);
  }).catch(()=>[]).then(resolve).finally(()=>{activeRepairs--;repairQueue.shift()?.()})};
  if(activeRepairs<3)run();else repairQueue.push(run);
 });
 const entry={promise:work,expires:Date.now()+60000};recoveredPhotos.set(repairKey,entry);void work.then(images=>{entry.expires=Date.now()+(images.length?600000:60000)});if(recoveredPhotos.size>1000){const oldest=recoveredPhotos.keys().next().value;if(oldest)recoveredPhotos.delete(oldest)}
 return work;
}
function Photo({p,sources,width,loading,onUnavailable,photoOnly}:{p:Product;sources:string[];width:number;loading:"eager"|"lazy";onUnavailable?:()=>void;photoOnly?:boolean}){
 const key=p.id+":"+width+":"+cataloguePhotoSignature(p);const imageRef=useRef<HTMLImageElement>(null);
 const [ordered]=useState(()=>{const previous=recentSuccess.get(key);return previous?[previous,...sources.filter(s=>s!==previous)]:sources});
 const [attempt,setAttempt]=useState(0),[loaded,setLoaded]=useState(false),[recovered,setRecovered]=useState<string[]>([]),[checked,setChecked]=useState(false);
 const allSources=useMemo(()=>[...new Set([...ordered,...recovered.flatMap(im=>[catalogueThumbnail(im,width),im])])],[ordered,recovered,width]);
 const src=allSources[attempt];
 useEffect(()=>{if(src||checked)return;let active=true;void repairPhotos(p).then(images=>{if(active){setRecovered(images);setChecked(true)}});return()=>{active=false}},[src,checked,p.id,p.mosaicMatchedColor]);
 useEffect(()=>{if(!src&&checked)onUnavailable?.()},[src,checked,onUnavailable]);
 const retry=()=>{setLoaded(false);setAttempt(n=>n===attempt?n+1:n)};
 const markLoaded=(img:HTMLImageElement)=>{if(!img.naturalWidth||!src)return;setLoaded(true);recentSuccess.delete(key);recentSuccess.set(key,src);if(recentSuccess.size>2500){const oldest=recentSuccess.keys().next().value;if(oldest)recentSuccess.delete(oldest)}};
 // Safari may finish a cached resource before React attaches its load
 // listener. Read the actual element state, not just the load event.
 useLayoutEffect(()=>{const img=imageRef.current;if(img?.complete&&img.naturalWidth>0)markLoaded(img)},[src]);
 useEffect(()=>{if(!src||loaded||loading==="lazy")return;const timer=window.setTimeout(()=>{const img=imageRef.current;if(img?.complete&&img.naturalWidth>0)markLoaded(img);else retry()},9000);return()=>window.clearTimeout(timer)},[src,loaded,loading]);
 if(!src&&(onUnavailable||photoOnly))return <span aria-hidden="true" className="yn-catalogue-image-pending"/>;
 if(!src)return <span className="yn-catalogue-image-missing" style={{display:"grid",placeItems:"center",height:"100%",padding:8,textAlign:"center",fontSize:12}}>{p.title}</span>;
 return <img ref={imageRef} key={src} src={src} alt={p.title} draggable={false} loading={loading} fetchPriority={loading==="eager"?"high":"low"} decoding="async" style={{opacity:loaded?1:0}} onLoad={e=>{if(!e.currentTarget.naturalWidth){retry();return}markLoaded(e.currentTarget)}} onError={retry}/>;
}
export default memo(function CatalogueImage({p,width,loading="eager",onUnavailable,photoOnly=false}:{p:Product;width:number;loading?:"eager"|"lazy";onUnavailable?:()=>void;photoOnly?:boolean}){
 const sources=useMemo(()=>candidates(p,width),[p.image,p.images,width]);
 return <Photo key={p.id+":"+width+":"+sources.join("|")} p={p} sources={sources} width={width} loading={loading} onUnavailable={onUnavailable} photoOnly={photoOnly}/>;
});
