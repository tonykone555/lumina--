"use client";
import {useEffect,useRef,useState} from "react";
import {useRouter} from "next/navigation";
import {ArrowLeft,ArrowUpRight,Search,X} from "lucide-react";
import {visualCollections,colourCollections,getCollection,paletteIds,collectionCovers,collectionColourBackground} from "@/lib/visual/collections";
import {PaletteBuilder} from "./CollectionColourControls";
import WorldsCategoryHeader from "@/components/worlds/WorldsCategoryHeader";
import YnotWorldOrb from "@/components/electric/YnotWorldOrb";
type Product={id:string;title:string;image:string;price:number;sourceUrl:string;brand?:string;category?:string;description?:string;images?:string[];source?:string};
type Task={term:string;page:number;cursor:string};
type Job={id:string;controller:AbortController;queue:Task[];seenTasks:Set<string>;busy:boolean;readyAt?:number};
const taskKey=(task:Task)=>JSON.stringify([task.term,task.page,task.cursor]);
const price=(n:number)=>new Intl.NumberFormat("en",{style:"currency",currency:"EUR"}).format(n);
// Search the live catalogue for the requested product in each selected colour,
// rather than filtering only the products that have already loaded.
function collectionProductTerms(slug:string,query:string):string[]{
 const collection=getCollection(slug);if(!collection)return [];
 const product=query.trim().replace(/\s+/g," ");if(!product)return [...collection.terms];
 const colours=paletteIds(slug).map(id=>colourCollections.find(c=>c.id===id)).filter((c):c is (typeof colourCollections)[number]=>Boolean(c));
 if(!colours.length)return [...collection.terms];
 const groups=colours.map(c=>c.id==="colour-multicolour"?["multicolour","multicolor","rainbow","colour block"]:c.subtitle.split("·").map(s=>s.trim()).filter(Boolean));
 const terms:string[]=[];
 for(let i=0;i<Math.max(...groups.map(g=>g.length));i++)for(const group of groups){const colour=group[i];if(colour)terms.push(`${colour} ${product}`)}
 return [...new Set(terms)];
}
function valid(p:any):p is Product{return !!p&&typeof p.id==="string"&&typeof p.title==="string"&&typeof p.image==="string"&&p.image.startsWith("https://")&&typeof p.sourceUrl==="string"&&p.sourceUrl.startsWith("https://")&&Number.isFinite(p.price)&&p.price>0}
export default function VisualCollections({slug}:{slug?:string}){
 const router=useRouter(),collection=getCollection(slug);
 const byColour=slug==="colours"||Boolean(collection?.id.startsWith("colour-")||collection?.id.startsWith("palette-"));
 const [products,setProducts]=useState<Product[]>([]),[loading,setLoading]=useState(false),[failed,setFailed]=useState(false),[more,setMore]=useState(false),[limit,setLimit]=useState(72);
 const [searchDraft,setSearchDraft]=useState(""),[productQuery,setProductQuery]=useState("");
 const [searchReadySlug,setSearchReadySlug]=useState<string|null>(null);
 // Persist the active product search in the collection URL, including browser back.
 useEffect(()=>{const q=(new URLSearchParams(window.location.search).get("q")||"").trim().slice(0,75);setSearchDraft(q);setProductQuery(q);setSearchReadySlug(slug||"")},[slug]);
 function updateProductSearch(value:string){
  const q=value.trim().replace(/\s+/g," ").slice(0,75);setSearchDraft(q);setProductQuery(q);
  const url=new URL(window.location.href);if(q)url.searchParams.set("q",q);else url.searchParams.delete("q");window.history.replaceState(window.history.state,"",url.pathname+url.search+url.hash);
 }
 const job=useRef<Job|null>(null),sentinel=useRef<HTMLDivElement>(null);
 async function load(j:Job){
  if(j.busy||j.controller.signal.aborted||!j.queue.length)return;
  const selected=getCollection(j.id);if(!selected)return;
  j.busy=true;setLoading(true);setFailed(false);
  const delay=Math.max(0,(j.readyAt||0)-Date.now());if(delay)await new Promise<void>(resolve=>setTimeout(resolve,delay));if(j.controller.signal.aborted||job.current!==j)return;
   const batch=j.queue.splice(0,2);
  const results=await Promise.allSettled(batch.map(async task=>{
   const params=new URLSearchParams({search:"1",category:"all",term:task.term,page:String(task.page),light:"1",catalogVersion:"17"});if(task.cursor)params.set("cursor",task.cursor);
   const r=await fetch("/api/studio/catalog?"+params,{signal:j.controller.signal});if(!r.ok)throw Error("Catalogue unavailable");
   const d=await r.json();if(Number(d.retryAfterMs)>0)j.readyAt=Math.max(j.readyAt||0,Date.now()+Number(d.retryAfterMs));const products:Product[]=(Array.isArray(d.products)?d.products:[]).filter(valid).filter((p:Product)=>selected.match.test(p.title));
   const next:Task={term:task.term,page:Number(d.nextPage??task.page+1),cursor:typeof d.nextCursor==="string"?d.nextCursor:""};
   return {products,next:d.hasMore&&Number.isInteger(next.page)&&taskKey(task)!==taskKey(next)?next:null};
  }));
  if(j.controller.signal.aborted||job.current!==j)return;
  const rows:Product[][]=[];let errors=false;
  results.forEach((result,i)=>{if(result.status==="rejected"){errors=true;j.queue.push(batch[i]);return}rows.push(result.value.products);const next=result.value.next;if(next&&!j.seenTasks.has(taskKey(next))){j.seenTasks.add(taskKey(next));j.queue.push(next)}});
  const incoming:Product[]=[];for(let i=0;i<Math.max(0,...rows.map(row=>row.length));i++)for(const row of rows)if(row[i])incoming.push(row[i]);
  setProducts(previous=>{const ids=new Set(previous.map(p=>p.id));return [...previous,...incoming.filter(p=>!ids.has(p.id)&&(ids.add(p.id),true))]});
  j.busy=false;setMore(j.queue.length>0);setFailed(errors);setLoading(false);
 }
 useEffect(()=>{
  setProducts([]);setLimit(72);setFailed(false);setMore(false);setLoading(false);
  if(!collection||searchReadySlug!==(slug||""))return;const controller=new AbortController();const queue=collectionProductTerms(collection.id,byColour?productQuery:"").map(term=>({term,page:0,cursor:""}));const j:Job={id:collection.id,controller,queue,seenTasks:new Set(queue.map(taskKey)),busy:false};
  job.current=j;setMore(true);void load(j);return()=>{controller.abort();if(job.current===j)job.current=null};
 },[slug,productQuery,searchReadySlug]);
 const back=()=>{try{if(collection&&sessionStorage.getItem("ynot-collection-menu-entry")===collection.id){sessionStorage.removeItem("ynot-collection-menu-entry");router.push("/worlds");return}}catch{}router.push(collection?(byColour?"/worlds/collections/colours":"/worlds/collections"):byColour?"/worlds/collections":"/worlds")};
 useEffect(()=>{
  const el=sentinel.current;if(!el||!collection||loading||failed||(!more&&products.length<=limit))return;
  const observer=new IntersectionObserver(entries=>{
   if(!entries.some(entry=>entry.isIntersecting))return;
   const j=job.current;if(!j||j.id!==collection.id||j.busy||j.controller.signal.aborted)return;
   observer.disconnect();
   if(products.length>limit){setLimit(n=>n+72);return}
   if(more){setLimit(n=>n+72);void load(j)}
  },{root:null,rootMargin:"0px 0px 700px 0px",threshold:0});
  observer.observe(el);return()=>observer.disconnect();
 },[slug,productQuery,loading,failed,more,products.length,limit]);
 function openProduct(p:Product){if(!collection)return;try{
  sessionStorage.setItem("ynot-find-product",JSON.stringify(p));
  const params=new URLSearchParams({product:p.id,return:"collection",collection:collection.id});
  if(byColour&&productQuery)params.set("collectionQuery",productQuery);
  router.push("/worlds/studio?"+params.toString())
 }catch{window.location.assign(p.sourceUrl)}}
 return <main className="yn-collections"><WorldsCategoryHeader/>
  <header className="collection-intro"><button onClick={back} aria-label="Go back"><ArrowLeft size={20}/></button><span>YNOT COLLECTIONS</span><h1>{collection?.title||(byColour?"Discover by colour.":"Find your aesthetic.")}</h1><p>{collection?.description||(byColour?"Choose a shade. Explore matching products across different worlds.":"Explore colour, form and material across different worlds.")}</p>{collection&&<small>{collection.subtitle}</small>}</header>
  {!collection&&(!slug||slug==="colours")&&<div className="collection-tabs"><button type="button" aria-pressed={!byColour} onClick={()=>router.push("/worlds/collections")}>Visual collections</button><button type="button" aria-pressed={byColour} onClick={()=>router.push("/worlds/collections/colours")}>By colour</button></div>}
  {byColour&&!collection&&<section className="collection-mosaic collection-solid-mosaic">{[colourCollections[colourCollections.length-1],...colourCollections.slice(0,-1)].map(c=><button key={c.id} onClick={()=>router.push("/worlds/collections/"+c.id)} style={{background:collectionColourBackground(c.id,c.tone)}}><span className="collection-shade"/><span className="collection-label"><small>Explore this shade</small><strong>{c.title}</strong></span><ArrowUpRight className="collection-arrow" size={18}/></button>)}</section>}
  {byColour&&collection&&<form className="collection-product-search" role="search" aria-label="Search products in this colour collection" onSubmit={e=>{e.preventDefault();updateProductSearch(searchDraft);}}>
   <Search size={18} aria-hidden="true"/><input type="text" inputMode="search" enterKeyHint="search" aria-label="Search products in this colour collection" placeholder="Search products…" maxLength={75} value={searchDraft} onChange={e=>setSearchDraft(e.target.value)}/>
   {(searchDraft||productQuery)&&<button type="button" className="collection-search-clear" aria-label="Clear product search" onClick={()=>updateProductSearch("")}><X size={16}/></button>}
   <button type="submit" className="collection-search-submit">Search</button>
  </form>}
  {byColour&&<PaletteBuilder key={slug||"colours"} initialIds={paletteIds(slug)} onExplore={next=>{try{if(sessionStorage.getItem("ynot-collection-menu-entry")===slug)sessionStorage.setItem("ynot-collection-menu-entry",next)}catch{}if(next!==slug)router.push("/worlds/collections/"+next+(productQuery?"?q="+encodeURIComponent(productQuery):""))}}/>}
  {!collection&&!slug&&<section className="collection-mosaic">{visualCollections.map(c=><button key={c.id} onClick={()=>router.push("/worlds/collections/"+c.id)} style={{backgroundColor:c.tone}}><img src={collectionCovers[c.id]} alt="" loading="lazy" decoding="async" onError={e=>{e.currentTarget.style.visibility="hidden"}}/><span className="collection-shade"/><span className="collection-label"><small>{c.subtitle}</small><strong>{c.title}</strong></span><ArrowUpRight className="collection-arrow" size={18}/></button>)}</section>}
  {slug&&slug!=="colours"&&!collection&&<p className="collection-status">Collection not found. <button onClick={back}>Browse collections</button></p>}
  {collection&&<>{products.length>0&&<p className="collection-count">{products.length} matching products loaded</p>}{loading&&!products.length&&<p role="status" className="collection-status">Discovering matching products…</p>}{!loading&&failed&&<p className="collection-status">Some catalogue results are temporarily unavailable. <button onClick={()=>{if(job.current)void load(job.current)}}>Retry</button></p>}{!loading&&!products.length&&!failed&&!more&&<p className="collection-status">No matching products found right now.</p>}<section className="collection-products">{products.slice(0,limit).map(p=><button key={p.id} onClick={()=>openProduct(p)}><img src={p.image} alt={p.title} loading="lazy"/><strong>{p.title}</strong><small>{p.source==="ynot-saved-catalogue"?"~ ":""}{price(p.price)}</small></button>)}</section>{(more||products.length>limit||loading)&&<div ref={sentinel} className="collection-infinite-sentinel" role="status" aria-live="polite">{loading&&products.length>0&&<><span className="collection-spinner" aria-hidden="true"/>Loading more products…</>}</div>}{!loading&&!failed&&!more&&products.length>0&&products.length<=limit&&<p className="collection-end">You've explored all available matches.</p>}</>}

  <YnotWorldOrb canBack onBack={back} onSearch={q=>router.push("/worlds/studio?view=grid&q="+encodeURIComponent(q))}/>
  <style jsx global>{`
  html:has(.yn-collections),body:has(.yn-collections){height:auto!important;min-height:100%!important;overflow-y:auto!important;overflow-x:hidden!important;background:#0b0b0c!important}.yn-collections{min-height:100dvh;background:linear-gradient(180deg,#0b0b0c,#252628 38%,#0b0b0c);color:#fff;padding:calc(env(safe-area-inset-top,0px) + 70px) 0 120px;overflow:visible}
  .yn-collections .collection-intro{position:relative;text-align:center;padding:12px 42px 25px;max-width:800px;margin:auto}.collection-intro>button{position:absolute;left:12px;top:10px;border:1px solid #fff3;background:#fff1;border-radius:50%;color:#fff;width:40px;height:40px;display:grid;place-items:center;cursor:pointer}.collection-intro>span{font-size:11px;letter-spacing:.22em;color:#ffffffbd;font-weight:650}.collection-intro h1{font-size:clamp(28px,7vw,52px);letter-spacing:-.045em;line-height:1.04;margin:10px 0}.collection-intro p{font-size:13px;color:#ddd;line-height:1.5;margin:0 auto;max-width:440px}.collection-intro>small{display:block;color:white;margin-top:8px;font-size:12px}
  .collection-mosaic{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:3px;max-width:1440px;margin:auto}.collection-mosaic>button{position:relative;width:100%;aspect-ratio:1/1;border:0;border-radius:0;padding:0;overflow:hidden;text-align:left;color:#fff;cursor:pointer;isolation:isolate}.collection-mosaic>button>img{width:100%;height:100%;object-fit:cover;position:absolute;inset:0}.collection-shade{position:absolute;inset:0;background:linear-gradient(180deg,transparent 30%,#0004 54%,#000e 100%);pointer-events:none}.collection-label{position:absolute;left:12px;right:10px;bottom:14px;display:flex;flex-direction:column;gap:5px;text-shadow:0 2px 6px #000b}.collection-label small{font-size:clamp(10px,2.7vw,14px);font-weight:600;line-height:1.3}.collection-label strong{font-size:clamp(21px,5.4vw,36px);line-height:1.04;letter-spacing:-.035em}.collection-arrow{position:absolute;top:10px;right:10px;filter:drop-shadow(0 1px 3px #000)}
  .collection-products{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:3px;max-width:1440px;margin:auto}.collection-products>button{color:#fff;background:#141414;border:0;border-radius:0;padding:0 0 12px;text-align:left;overflow:hidden;cursor:pointer;min-width:0}.collection-products img{width:100%;aspect-ratio:1/1;object-fit:cover;display:block;background:#252525}.collection-products strong,.collection-products small{display:block;margin:7px 9px 0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:12px}.collection-products small{color:#ddd;font-size:11px}.collection-status{padding:24px 12px;text-align:center;color:#ddd;font-size:13px}.collection-status button{background:#fff;color:#111;border:0;border-radius:999px;padding:8px 14px;cursor:pointer;margin:8px}
  .collection-product-search{box-sizing:border-box;display:flex;align-items:center;gap:8px;width:calc(100% - 24px);max-width:780px;min-height:48px;margin:0 auto 16px;padding:5px 6px 5px 13px;border:1px solid #ffffff3b;background:rgba(255,255,255,.075);border-radius:999px;color:#fff;backdrop-filter:blur(16px)}
  .collection-product-search:focus-within{border-color:#ffffffa8}.collection-product-search>svg{flex:none;color:#ffffffa8}.collection-product-search input{flex:1;min-width:0;width:100%;border:0!important;outline:none!important;box-shadow:none!important;background:transparent!important;color:#fff!important;padding:7px 0;font:inherit;font-size:16px}.collection-product-search input::placeholder{color:#ffffff90}
  .collection-product-search button{flex:none;display:grid;place-items:center;cursor:pointer;font:inherit;font-size:13px;border:0;border-radius:999px}.collection-search-clear{background:transparent;color:#fff;width:32px;height:34px;padding:0}.collection-search-submit{min-height:36px;padding:0 15px;background:#fff;color:#111;font-weight:600!important}.collection-product-search button:focus-visible{outline:2px solid #fff;outline-offset:2px}
  .collection-tabs{display:flex;justify-content:center;gap:8px;margin:0 auto 18px;padding:0 12px}.collection-tabs button{border-radius:999px;border:1px solid #fff4;background:#ffffff0d;color:#fff;padding:11px 20px;cursor:pointer;font:inherit;font-size:13px}.collection-tabs button[aria-pressed=true]{background:#fff;color:#111;border-color:#fff}.collection-colour-surface{position:absolute;inset:0;background:linear-gradient(140deg,#ffffff38,transparent 55%,#0002)}.collection-count{padding:0 12px;text-align:center;color:#bbb;font-size:12px}.collection-status button:disabled{opacity:.55;cursor:wait}
  .collection-infinite-sentinel{min-height:36px;display:flex;align-items:center;justify-content:center;gap:8px;padding:12px;color:#ffffffa8;font-size:12px}.collection-spinner{width:15px;height:15px;border:2px solid #fff3;border-top-color:#eee;border-radius:50%;animation:collection-spin .8s linear infinite}.collection-end{text-align:center;color:#fff8;font-size:12px;padding:18px 12px}@keyframes collection-spin{to{transform:rotate(360deg)}}@media(prefers-reduced-motion:reduce){.collection-spinner{animation:none}}
  @media(min-width:850px){.collection-mosaic{grid-template-columns:repeat(3,minmax(0,1fr))}.collection-products{grid-template-columns:repeat(4,minmax(0,1fr))}}
  `}</style>
 </main>
}
