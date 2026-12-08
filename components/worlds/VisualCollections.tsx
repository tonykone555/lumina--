"use client";
import {useEffect,useState} from "react";
import {useRouter} from "next/navigation";
import {ArrowLeft,ArrowUpRight} from "lucide-react";
import {visualCollections,collectionCovers} from "@/lib/visual/collections";
import WorldsCategoryHeader from "@/components/worlds/WorldsCategoryHeader";
import YnotWorldOrb from "@/components/electric/YnotWorldOrb";
type Product={id:string;title:string;image:string;price:number;sourceUrl:string;brand?:string;category?:string;description?:string;images?:string[]};
const cache=new Map<string,Product[]>();
const price=(n:number)=>new Intl.NumberFormat("en",{style:"currency",currency:"EUR"}).format(n);
function valid(p:any):p is Product{return !!p&&typeof p.id==="string"&&typeof p.title==="string"&&typeof p.image==="string"&&p.image.startsWith("https://")&&typeof p.sourceUrl==="string"&&p.sourceUrl.startsWith("https://")&&Number.isFinite(p.price)&&p.price>0}
export default function VisualCollections({slug}:{slug?:string}){
 const router=useRouter(),collection=visualCollections.find(c=>c.id===slug);
 const [products,setProducts]=useState<Product[]>([]),[loading,setLoading]=useState(false),[failed,setFailed]=useState(false),[retry,setRetry]=useState(0);
 useEffect(()=>{
  if(!collection)return;const controller=new AbortController();const prior=cache.get(collection.id);if(prior){setProducts(prior);setLoading(false);setFailed(false);return}
  setProducts([]);setLoading(true);setFailed(false);
  Promise.allSettled(collection.terms.map(async term=>{const params=new URLSearchParams({search:"1",category:"all",term,page:"0",light:"1"});const r=await fetch("/api/studio/catalog?"+params,{signal:controller.signal});if(!r.ok)throw Error("Catalogue unavailable");const d=await r.json();return (Array.isArray(d.products)?d.products:[]).filter(valid).filter(p=>collection.match.test(p.title)).slice(0,12)})).then(results=>{
   if(controller.signal.aborted)return;const seen=new Set<string>(),rows=results.map(r=>r.status==="fulfilled"?r.value:[]),items:Product[]=[];
   for(let i=0;i<12;i++)for(const row of rows){const p=row[i];if(p&&!seen.has(p.id)){seen.add(p.id);items.push(p)}}
   if(items.length)cache.set(collection.id,items);setProducts(items);setFailed(results.some(r=>r.status==="rejected"));setLoading(false);
  });return()=>controller.abort();
 },[slug,retry]);
 const back=()=>router.push(collection?"/worlds/collections":"/worlds");
 function openProduct(p:Product){try{sessionStorage.setItem("ynot-find-product",JSON.stringify(p));router.push("/worlds/studio?product="+encodeURIComponent(p.id))}catch{window.location.assign(p.sourceUrl)}}
 return <main className="yn-collections"><WorldsCategoryHeader/>
  <header className="collection-intro"><button onClick={back} aria-label="Go back"><ArrowLeft size={20}/></button><span>YNOT COLLECTIONS</span><h1>{collection?.title||"Find your aesthetic."}</h1><p>{collection?.description||"Explore colour, form and material across different worlds."}</p>{collection&&<small>{collection.subtitle}</small>}</header>
  {!collection&&!slug&&<section className="collection-mosaic">{visualCollections.map(c=><button key={c.id} onClick={()=>router.push("/worlds/collections/"+c.id)} style={{backgroundColor:c.tone}}><img src={collectionCovers[c.id]} alt="" loading="eager" onError={e=>{e.currentTarget.style.visibility="hidden"}}/><span className="collection-shade"/><span className="collection-label"><small>{c.subtitle}</small><strong>{c.title}</strong></span><ArrowUpRight className="collection-arrow" size={18}/></button>)}</section>}
  {slug&&!collection&&<p className="collection-status">Collection not found. <button onClick={back}>Browse collections</button></p>}
  {collection&&<>{loading&&<p role="status" className="collection-status">Discovering matching products…</p>}{!loading&&failed&&<p className="collection-status">Some catalogue results are temporarily unavailable. <button onClick={()=>{cache.delete(collection.id);setRetry(v=>v+1)}}>Retry</button></p>}{!loading&&!products.length&&!failed&&<p className="collection-status">No matching products found right now.</p>}<section className="collection-products">{products.map(p=><button key={p.id} onClick={()=>openProduct(p)}><img src={p.image} alt={p.title} loading="lazy"/><strong>{p.title}</strong><small>{price(p.price)}</small></button>)}</section></>}
  <YnotWorldOrb canBack onBack={back} onSearch={q=>router.push("/worlds/studio?view=grid&q="+encodeURIComponent(q))}/>
  <style jsx global>{`
  html:has(.yn-collections),body:has(.yn-collections){height:auto!important;min-height:100%!important;overflow-y:auto!important;overflow-x:hidden!important;background:#0b0b0c!important}.yn-collections{min-height:100dvh;background:linear-gradient(180deg,#0b0b0c,#252628 38%,#0b0b0c);color:#fff;padding:calc(env(safe-area-inset-top,0px) + 70px) 0 120px;overflow:visible}
  .yn-collections .collection-intro{position:relative;text-align:center;padding:12px 42px 25px;max-width:800px;margin:auto}.collection-intro>button{position:absolute;left:12px;top:10px;border:1px solid #fff3;background:#fff1;border-radius:50%;color:#fff;width:40px;height:40px;display:grid;place-items:center;cursor:pointer}.collection-intro>span{font-size:11px;letter-spacing:.22em;color:#ffffffbd;font-weight:650}.collection-intro h1{font-size:clamp(28px,7vw,52px);letter-spacing:-.045em;line-height:1.04;margin:10px 0}.collection-intro p{font-size:13px;color:#ddd;line-height:1.5;margin:0 auto;max-width:440px}.collection-intro>small{display:block;color:white;margin-top:8px;font-size:12px}
  .collection-mosaic{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:3px;max-width:1440px;margin:auto}.collection-mosaic>button{position:relative;width:100%;aspect-ratio:1/1;border:0;border-radius:0;padding:0;overflow:hidden;text-align:left;color:#fff;cursor:pointer;isolation:isolate}.collection-mosaic>button>img{width:100%;height:100%;object-fit:cover;position:absolute;inset:0}.collection-shade{position:absolute;inset:0;background:linear-gradient(180deg,transparent 30%,#0004 54%,#000e 100%);pointer-events:none}.collection-label{position:absolute;left:12px;right:10px;bottom:14px;display:flex;flex-direction:column;gap:5px;text-shadow:0 2px 6px #000b}.collection-label small{font-size:clamp(10px,2.7vw,14px);font-weight:600;line-height:1.3}.collection-label strong{font-size:clamp(21px,5.4vw,36px);line-height:1.04;letter-spacing:-.035em}.collection-arrow{position:absolute;top:10px;right:10px;filter:drop-shadow(0 1px 3px #000)}
  .collection-products{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:3px;max-width:1440px;margin:auto}.collection-products>button{color:#fff;background:#141414;border:0;border-radius:0;padding:0 0 12px;text-align:left;overflow:hidden;cursor:pointer;min-width:0}.collection-products img{width:100%;aspect-ratio:1/1;object-fit:cover;display:block;background:#252525}.collection-products strong,.collection-products small{display:block;margin:7px 9px 0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:12px}.collection-products small{color:#ddd;font-size:11px}.collection-status{padding:24px 12px;text-align:center;color:#ddd;font-size:13px}.collection-status button{background:#fff;color:#111;border:0;border-radius:999px;padding:8px 14px;cursor:pointer;margin:8px}
  @media(min-width:850px){.collection-mosaic{grid-template-columns:repeat(3,minmax(0,1fr))}.collection-products{grid-template-columns:repeat(4,minmax(0,1fr))}}
  `}</style>
 </main>
}
