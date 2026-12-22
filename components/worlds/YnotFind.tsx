"use client";
import {useEffect,useMemo,useRef,useState} from "react";
import {ArrowLeft,ArrowUp,ArrowUpRight,Camera,Sparkles,Plus} from "lucide-react";
import {buildFindPlan,mergeFindProducts,isMoreRequest,isPhotoOnlyQuestion,type FindDirection,type FindPlan,type FindContext} from "@/lib/visual/find-discovery";
import {groupCatalogueProducts,type EvidenceProduct} from "@/lib/visual/product-classification";

type Product=EvidenceProduct&{id:string;title:string;image:string;price:number;brand?:string;sourceUrl?:string;category?:string;source?:string;images?:string[];currency?:string};
type Row=FindDirection&{products:Product[];unavailable?:boolean;hasMore:boolean;nextPage:number;nextCursor:string;retryAfterMs?:number;maxPrice?:number|null;minPrice?:number|null;cataloguePending?:boolean;sort?:"price";failed?:boolean};
type Photo={mimeType:"image/jpeg";data:string;preview:string};
type Turn={id:number;photo?:Photo;question:string;message:string;rows:Row[];error?:string;engine?:FindPlan["engine"];maxPrice?:number|null;minPrice?:number|null};
const modes=["Imagine","Solve","Inspire"] as const;
const prompts={Imagine:["A chair that looks like a cloud","A floating bedside lamp","A mirror from the future"],Solve:["Make my small room feel bigger","Keep my desk organised","Make my balcony more comfortable"],Inspire:["Objects inspired by nature","Furniture from the year 2050","Quiet luxury under €100"]};
const money=(n:number)=>new Intl.NumberFormat("en",{style:"currency",currency:"EUR"}).format(n);
const rowKey=(turnId:number,index:number)=>turnId+":"+index;
const MAX_ACTIVE_REQUESTS=3; // Concurrency protection, NOT a total product limit.
const AUTOMATIC_REQUESTS=2;
const startRows=(plan:FindPlan):Row[]=>plan.rows.map(r=>({...r,products:[],hasMore:true,nextPage:0,nextCursor:"",retryAfterMs:0,maxPrice:plan.maxPrice,minPrice:plan.minPrice,sort:plan.sort,cataloguePending:true}));
const validProduct=(p:any):p is Product=>!!p&&typeof p.id==="string"&&typeof p.title==="string"&&typeof p.image==="string"&&p.image.startsWith("https://")&&Number.isFinite(p.price)&&p.price>0;
const productKey=(p:Product)=>p.id;
function FindRail({products,onOpen,onNearEnd}:{products:Product[];onOpen:(p:Product)=>void;onNearEnd:()=>void}){
 // Only mount the horizontal viewport plus overscan. The entire result list
 // remains scrollable, and thousands of cards don't create thousands of DOM nodes.
 const rail=useRef<HTMLDivElement>(null),[view,setView]=useState({left:0,width:400,step:180});
 const sync=()=>{const el=rail.current;if(!el)return;const step=Math.max(130,Math.min(230,window.innerWidth*.43))+10;setView(v=>v.left===el.scrollLeft&&v.width===el.clientWidth&&v.step===step?v:{left:el.scrollLeft,width:el.clientWidth,step})};
 useEffect(()=>{const el=rail.current;if(!el)return;sync();const ro=new ResizeObserver(sync);ro.observe(el);window.addEventListener("resize",sync);return()=>{ro.disconnect();window.removeEventListener("resize",sync)}},[]);
 const start=Math.max(0,Math.min(products.length,Math.floor(view.left/view.step)-4)),end=Math.min(products.length,Math.ceil((view.left+view.width)/view.step)+5);
 return <div ref={rail} className="yn-find-rail" onScroll={()=>{sync();const el=rail.current;if(el&&el.scrollWidth-el.scrollLeft-el.clientWidth<280)onNearEnd()}}>
  {start>0&&<div aria-hidden="true" className="yn-find-spacer" style={{width:Math.max(0,start*view.step-10)}}/>}
  {products.slice(start,end).map(p=><a key={productKey(p)} href={"/worlds/studio?product="+encodeURIComponent(p.id)} onClick={e=>{e.preventDefault();onOpen(p)}}><img src={p.image} alt={p.title} loading="lazy" decoding="async" draggable={false}/><span>{p.title}</span><strong>{p.source==="ynot-saved-catalogue"?"~ ":""}{money(p.price)}</strong><small>View product <ArrowUpRight size={12}/></small></a>)}
  {end<products.length&&<div aria-hidden="true" className="yn-find-spacer" style={{width:Math.max(0,(products.length-end)*view.step-10)}}/>}
 </div>
}
function FindResultRow({row,busy,paused,onOpen,onMore}:{row:Row;busy:boolean;paused:boolean;onOpen:(p:Product)=>void;onMore:()=>void}){
 const groups=useMemo(()=>groupCatalogueProducts(row.sort==="price"?[...row.products].sort((a,b)=>a.price-b.price):row.products),[row.products,row.sort]);
 return <section className="yn-find-row">
  <div className="yn-find-row-head"><h2>{row.title}</h2><small>{row.products.length.toLocaleString()} finds{row.hasMore?" · "+(paused?"paused":row.unavailable?"retrying":busy?"searching":"discovering"):""}</small></div>
  {groups.length?groups.map(group=><div className="yn-find-kind" key={group.key}><div className="yn-find-kind-head"><h3>{group.label}</h3><span>{group.entries.length.toLocaleString()}</span></div><FindRail products={group.entries.map(e=>e.product)} onOpen={onOpen} onNearEnd={()=>{if(!paused&&!row.failed)onMore()}}/></div>):<p role="status">{row.failed?"Catalogue connection interrupted. Retry to continue.":row.unavailable?"Reconnecting to the catalogue…":row.hasMore?(paused?"Discovery paused.":"Searching the catalogue for matching products…"):"No matching products found in this direction."}</p>}
  {row.hasMore&&<button type="button" className="yn-find-more" disabled={busy} onClick={onMore}>{busy?"Loading more…":row.failed||row.unavailable?"Retry loading":"Load more products"}</button>}
 </section>
}
export default function YnotFind({onClose,initialQuery=""}:{onClose:()=>void;initialQuery?:string}){
 const [mode,setMode]=useState<typeof modes[number]>("Imagine"),[budget,setBudget]=useState(""),[draft,setDraft]=useState(initialQuery),[turns,setTurns]=useState<Turn[]>([]),[busy,setBusy]=useState(false),[pending,setPending]=useState(""),[useAI,setUseAI]=useState(false),[paused,setPaused]=useState(false);
 const [photo,setPhoto]=useState<Photo|null>(null),[photoError,setPhotoError]=useState(""),[preparing,setPreparing]=useState(false),[pendingPhoto,setPendingPhoto]=useState<Photo|null>(null);const upload=useRef<HTMLInputElement>(null);
 const lock=useRef(false),controller=useRef<AbortController|null>(null),end=useRef<HTMLDivElement>(null),currentTurn=useRef<HTMLElement>(null),input=useRef<HTMLTextAreaElement>(null),sequence=useRef(0);
 const rowLocks=useRef(new Set<string>()),rowRequests=useRef(new Map<string,AbortController>()),rowReadyAt=useRef(new Map<string,number>()),rowLastAttempt=useRef(new Map<string,number>()),rowFailures=useRef(new Map<string,number>()),rowRestarts=useRef(new Set<string>()),[rowBusy,setRowBusy]=useState<Record<string,boolean>>({});
 const active=turns[turns.length-1];const activeCount=useMemo(()=>new Set((active?.rows||[]).flatMap(r=>r.products.map(productKey))).size,[active]);const activeMore=!!active?.rows.some(r=>r.hasMore);
 useEffect(()=>()=>{controller.current?.abort();rowRequests.current.forEach(r=>r.abort())},[]);
 useEffect(()=>{const e=(ev:KeyboardEvent)=>{if(ev.key==="Escape")onClose()};document.addEventListener("keydown",e);return()=>document.removeEventListener("keydown",e)},[onClose]);
 // Only scroll for a new conversation turn; streaming items shouldn't drag
 // the page away from the product the shopper is currently inspecting.
 useEffect(()=>{if(turns.length||pending)(pending?end.current:currentTurn.current)?.scrollIntoView({block:"start",behavior:"smooth"})},[turns.length,pending]);
 async function attach(file?:File){if(!file||lock.current)return;setPhotoError("");setPreparing(true);let url="";try{if(file.size>25000000)throw Error("Choose a photo under 25 MB.");url=URL.createObjectURL(file);const img=new Image();img.src=url;await img.decode();const scale=Math.min(1,1400/Math.max(img.naturalWidth,img.naturalHeight));const canvas=document.createElement("canvas");canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));const ctx=canvas.getContext("2d");if(!ctx)throw Error("Photo preparation unavailable.");ctx.fillStyle="#fff";ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);const preview=canvas.toDataURL("image/jpeg",.82),data=preview.split(",")[1];if(!data||data.length>2800000)throw Error("Choose a smaller photo.");setPhoto({mimeType:"image/jpeg",data,preview});input.current?.focus()}catch{setPhotoError("Could not read this photo. Try a JPEG, PNG or screenshot.")}finally{if(url)URL.revokeObjectURL(url);setPreparing(false)}}
 function openProduct(p:Product){try{sessionStorage.setItem("ynot-find-product",JSON.stringify({...p,brand:p.brand||"",category:p.category||"all",sourceUrl:p.sourceUrl||""}));}catch{setPhotoError("Unable to open the product. Please enable browser storage and try again.");return}window.location.assign("/worlds/studio?product="+encodeURIComponent(p.id))}
 function addPlan(id:number,q:string,plan:FindPlan,attached:Photo|null){
  setTurns(v=>[...v,{id,question:q,photo:attached??undefined,message:plan.message,rows:startRows(plan),engine:plan.engine,maxPrice:plan.maxPrice,minPrice:plan.minPrice}]);
 }
 function updateRow(turnId:number,index:number,update:(r:Row)=>Row){
  setTurns(prev=>prev.map(t=>t.id!==turnId?t:{...t,rows:t.rows.map((r,j)=>j===index?update(r):r)}));
 }
 function resumeRows(){
  setPaused(false);
  if(active)active.rows.forEach((r,j)=>{if(r.failed){rowFailures.current.delete(rowKey(active.id,j));rowRestarts.current.delete(rowKey(active.id,j));updateRow(active.id,j,x=>({...x,failed:false,unavailable:false}))}});
 }
 async function search(q:string,attached:Photo|null=photo){
  q=q.trim()||(attached?"Find similar objects in this photo.":"");if(!q||lock.current||preparing)return;
  // "More" continues existing cursors rather than repeating page zero.
  if(!attached&&isMoreRequest(q)&&active?.rows.length){setDraft("");resumeRows();return}
  controller.current?.abort();
  // Keep old results and cursors, but prioritise the latest request.
  rowRequests.current.forEach(r=>r.abort());
  setDraft("");setPhoto(null);setPhotoError("");setPaused(false);
  const id=++sequence.current,previousTurn=[...turns].reverse().find(t=>!t.error&&t.rows.length);
  const previous:FindContext|undefined=previousTurn?{question:previousTurn.question,rows:previousTurn.rows.map(({query,title,category})=>({query,title,category})),maxPrice:previousTurn.maxPrice,minPrice:previousTurn.minPrice,prices:previousTurn.rows.flatMap(r=>r.products.map(p=>p.price))}:undefined;
  const direct=buildFindPlan({question:q,budget:budget?Number(budget):null,mode,previous});
  // Ordinary text discovery is local and immediate. Optional AI suggestions
  // run in the background without delaying the real catalogue.
  if(!attached){
   addPlan(id,q,direct,null);
   if(!useAI)return;
  }else{lock.current=true;setBusy(true);setPending(q);setPendingPhoto(attached)}
  const job=new AbortController();controller.current=job;
  const history=turns.filter(t=>!t.error).flatMap(t=>[{role:"user",text:t.question},{role:"assistant",text:t.rows.map(r=>r.query).join("; ")}]).slice(-12).map(t=>({...t,text:t.text.slice(0,600)}));
  try{
   const response=await fetch("/api/find",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({question:q,mode,budget:budget?Number(budget):null,history,ai:useAI,planOnly:true,...(previous?{previous:{...previous,prices:previous.prices?.slice(0,300)}}:{}),...(attached?{image:{mimeType:attached.mimeType,data:attached.data}}:{})}),signal:job.signal});
   const d=await response.json();if(!response.ok)throw Error(d.error||"AI assistance unavailable");
   if(job.signal.aborted)return;
   const plan:FindPlan={message:d.message,rows:Array.isArray(d.rows)?d.rows:[],engine:d.engine==="ai"?"ai":"catalogue",maxPrice:d.maxPrice??direct.maxPrice,minPrice:d.minPrice??direct.minPrice,sort:d.sort??direct.sort};
   if(attached)addPlan(id,q,plan,attached);
   else if(plan.engine==="ai")setTurns(v=>v.map(t=>{if(t.id!==id)return t;const known=new Set(t.rows.map(r=>r.query.toLowerCase()+"|"+(r.category||"all")));return {...t,message:"Searching YNOT directly, with additional AI search ideas.",engine:"ai",rows:[...t.rows,...startRows(plan).filter(r=>!known.has(r.query.toLowerCase()+"|"+(r.category||"all")))]}}));
  }catch(e){
   if(job.signal.aborted)return;
   if(attached&&!isPhotoOnlyQuestion(q))addPlan(id,q,{...direct,message:"Photo analysis is unavailable. Searching your written description directly."},attached);
   else if(attached)setTurns(v=>[...v,{id,question:q,photo:attached,message:"",rows:[],error:e instanceof Error?e.message:"Photo analysis unavailable. Describe the object in words."}]);
   // Text searches continue even when optional AI suggestions fail.
  }finally{if(attached){lock.current=false;if(!job.signal.aborted){setBusy(false);setPending("");setPendingPhoto(null)}}}
 }
 async function loadRow(turnId:number,j:number,row:Row,manual=false){
  const key=rowKey(turnId,j);if(!row.hasMore||rowLocks.current.has(key)||rowLocks.current.size>=MAX_ACTIVE_REQUESTS)return;
  const readyAt=rowReadyAt.current.get(key)||0;if(readyAt>Date.now())return;
  if(row.failed&&!manual)return;
  if(manual&&row.failed){rowFailures.current.delete(key);rowRestarts.current.delete(key)}
  rowLocks.current.add(key);rowLastAttempt.current.set(key,Date.now());setRowBusy(prev=>({...prev,[key]:true}));const job=new AbortController();rowRequests.current.set(key,job);
  let timedOut=false;const timeout=window.setTimeout(()=>{timedOut=true;job.abort()},44000);
  try{
   const params=new URLSearchParams({search:"1",category:row.category||"all",term:row.query,page:String(row.nextPage),cursor:row.nextCursor,light:"1",find:"1"});
   const response=await fetch("/api/studio/catalog?"+params,{signal:job.signal,cache:"no-store"});
   const data=await response.json();
   if(response.status===400&&row.nextCursor&&!rowRestarts.current.has(key)){
    rowRestarts.current.add(key);rowReadyAt.current.set(key,Date.now()+250);updateRow(turnId,j,r=>({...r,nextPage:0,nextCursor:"",unavailable:false,failed:false,hasMore:true}));return;
   }
   if(!response.ok||data.error){
    const failure=(rowFailures.current.get(key)||0)+1;rowFailures.current.set(key,failure);
    const retry=Number(data.retryAfterMs)||Number(response.headers.get("Retry-After")||0)*1000||Math.min(60000,1500*2**Math.min(failure,6));
    rowReadyAt.current.set(key,Date.now()+Math.max(1000,retry));updateRow(turnId,j,r=>({...r,unavailable:true,failed:response.status===400,hasMore:true}));return;
   }
   if(job.signal.aborted)return;
   rowFailures.current.delete(key);rowRestarts.current.delete(key);
   const page=Number(data.nextPage),cursor=String(data.nextCursor||""),same=page===row.nextPage&&cursor===row.nextCursor;
   const retry=Math.max(same?2000:150,Number(data.retryAfterMs)||0);
   rowReadyAt.current.set(key,Date.now()+retry);
   const next:Product[]=(Array.isArray(data.products)?data.products:[]).filter(validProduct);
   updateRow(turnId,j,r=>{
    if(r.query!==row.query||r.nextPage!==row.nextPage||r.nextCursor!==row.nextCursor)return r;
    return {...r,products:mergeFindProducts(r.products,next,row.maxPrice,row.minPrice),hasMore:Boolean(data.hasMore),nextPage:Number.isInteger(page)?page:r.nextPage,nextCursor:cursor,cataloguePending:!!data.cataloguePending,retryAfterMs:retry,unavailable:false,failed:false};
   });
  }catch{
   if(!job.signal.aborted||timedOut){const failure=(rowFailures.current.get(key)||0)+1;rowFailures.current.set(key,failure);rowReadyAt.current.set(key,Date.now()+Math.min(60000,1500*2**Math.min(failure,6)));updateRow(turnId,j,r=>({...r,unavailable:true,hasMore:true}))}
  }finally{clearTimeout(timeout);rowLocks.current.delete(key);rowRequests.current.delete(key);setRowBusy(prev=>({...prev,[key]:false}))}
 }
 // Fair concurrent pagination: every direction gets time, even when other
 // directions have thousands of matches. No count/round cap; stop only when
 // catalogue cursors are exhausted, the user pauses, or the dialog closes.
 useEffect(()=>{
  if(!active||paused||busy)return;
  const candidates=active.rows.map((row,j)=>({row,j,key:rowKey(active.id,j)})).filter(({row,key})=>row.hasMore&&!row.failed&&!rowLocks.current.has(key));
  const capacity=AUTOMATIC_REQUESTS-rowLocks.current.size;if(!candidates.length||capacity<=0)return;
  const now=Date.now(),ready=candidates.filter(({key})=>(rowReadyAt.current.get(key)||0)<=now).sort((a,b)=>(rowLastAttempt.current.get(a.key)||0)-(rowLastAttempt.current.get(b.key)||0));
  const wait=ready.length?50:Math.max(50,Math.min(...candidates.map(({key})=>Math.max(0,(rowReadyAt.current.get(key)||0)-now))));
  const timer=window.setTimeout(()=>{const available=candidates.filter(({key})=>(rowReadyAt.current.get(key)||0)<=Date.now()&&!rowLocks.current.has(key)).sort((a,b)=>(rowLastAttempt.current.get(a.key)||0)-(rowLastAttempt.current.get(b.key)||0));for(const {row,j} of available.slice(0,Math.max(0,AUTOMATIC_REQUESTS-rowLocks.current.size)))void loadRow(active.id,j,row)},wait);
  return()=>clearTimeout(timer);
 },[active,rowBusy,busy,paused]);
 const initialSent=useRef(false);useEffect(()=>{if(initialQuery.trim()&&!initialSent.current){initialSent.current=true;void search(initialQuery,null)}},[initialQuery]);
 return <section className="yn-find" role="dialog" aria-modal="true" aria-label="YNOT Find">
 <header><button type="button" onClick={onClose} aria-label="Close Find"><ArrowLeft size={22}/></button><strong><b>YNOT</b> Find</strong><button type="button" disabled={busy||preparing} onClick={()=>upload.current?.click()} aria-label="Upload a photo to find similar objects"><Plus size={22}/></button><input ref={upload} type="file" accept="image/*" hidden onChange={e=>{const f=e.currentTarget.files?.[0];e.currentTarget.value="";void attach(f)}}/></header>
 <div className="yn-find-body">
 {!turns.length&&!pending&&<div className="yn-find-intro"><div className="yn-find-marks" aria-hidden="true">{["#76a9dc","#86c19a","#e8c568","#dd8282"].map(c=><span key={c} style={{color:c}}>×</span>)}</div><h1>What are you imagining?</h1><p>If you can describe it, we can help you discover it.</p><div className="yn-find-modes">{modes.map(m=><button type="button" aria-pressed={mode===m} key={m} onClick={()=>setMode(m)}>{m}</button>)}</div><button className="yn-find-prompt yn-find-all" type="button" onClick={()=>void search("Explore all objects",null)}>Explore all YNOT objects<ArrowUpRight size={16}/></button><small>Try searching for</small>{prompts[mode].map(q=><button className="yn-find-prompt" type="button" key={q} onClick={()=>void search(q)}>{q}<ArrowUpRight size={16}/></button>)}</div>}
 {turns.map(t=><article key={t.id} ref={t.id===active?.id?currentTurn:undefined} className="yn-find-turn"><div className="yn-find-question">{t.photo&&<img className="yn-find-attached" src={t.photo.preview} alt="Your reference photo"/>}{t.question}</div><div className="yn-find-answer"><b><Sparkles size={16}/> YNOT</b>{t.error?<><p role="alert">{t.error}</p><button disabled={busy} onClick={()=>void search(t.question,t.photo??null)}>Retry</button></>:<><p>{t.message}</p>{t.id===active?.id&&<div className="yn-find-progress" role="status"><span>{activeCount.toLocaleString()} unique objects found{activeMore?(paused?" · paused":" · discovering more…"):" · search complete"}</span>{activeMore&&<button type="button" onClick={()=>paused?resumeRows():setPaused(true)}>{paused?"Resume":"Pause"}</button>}</div>}{t.rows.map((r,j)=><FindResultRow key={rowKey(t.id,j)} row={r} busy={!!rowBusy[rowKey(t.id,j)]} paused={t.id!==active?.id||paused} onOpen={openProduct} onMore={()=>void loadRow(t.id,j,r,true)}/>)}</>}</div></article>)}
 {pending&&<article className="yn-find-turn"><div className="yn-find-question">{pendingPhoto&&<img className="yn-find-attached" src={pendingPhoto.preview} alt="Your reference photo"/>}{pending}</div><p role="status" className="yn-find-loading"><Sparkles size={16}/> Analysing your photo…</p></article>}
 <div ref={end}/></div>
 <footer>{!!turns.length&&<div className="yn-find-refine">{["More unusual","Less expensive","Different colours","Show me more","All objects"].map(q=><button type="button" disabled={busy} key={q} onClick={()=>void search(q,null)}>{q}</button>)}</div>}
 <form onSubmit={e=>{e.preventDefault();void search(draft)}}>{photoError&&<p role="alert">{photoError}</p>}{preparing&&<small role="status">Preparing photo…</small>}{photo&&<div className="yn-find-photo-preview"><img className="yn-find-attached" src={photo.preview} alt="Selected reference photo"/><button type="button" onClick={()=>setPhoto(null)} aria-label="Remove photo">×</button><small>Photo analysis uses Gemini. You can also describe the object without AI.</small></div>}
 <textarea ref={input} rows={2} maxLength={500} value={draft} onChange={e=>setDraft(e.target.value)} placeholder={turns.length?"Continue your discovery…":"Describe your ideal object…"} aria-label="Describe your search"/>
 <div><a href="/room" aria-label="Find using room camera"><Camera size={21}/></a><button type="button" className="yn-find-ai" aria-pressed={useAI} onClick={()=>setUseAI(v=>!v)}><Sparkles size={14}/> AI ideas</button><select aria-label="Budget" value={budget} onChange={e=>setBudget(e.target.value)}><option value="">Any price</option>{[50,100,250,500,1000,2500].map(n=><option key={n} value={n}>Under €{n}</option>)}</select><button type="submit" disabled={busy||preparing||(!draft.trim()&&!photo)} aria-label="Find products"><ArrowUp size={22}/></button></div></form><small>Direct catalogue search · AI ideas optional · Prices and availability may change.</small></footer>
 <style jsx global>{`

.yn-find{position:fixed;inset:0;z-index:2147483645;background:linear-gradient(180deg,#111418,#30343a 45%,#151719);color:#fff;display:flex;flex-direction:column;box-sizing:border-box;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px);font:inherit;touch-action:pan-y}.yn-find header{display:flex;align-items:center;justify-content:space-between;padding:10px 16px;flex-shrink:0}.yn-find header strong{font-size:27px;font-weight:400;letter-spacing:-.04em}.yn-find button,.yn-find a{cursor:pointer;color:inherit}.yn-find header button{display:grid;place-items:center;width:42px;height:42px;background:#ffffff0b;border:1px solid #ffffff36;border-radius:50%}.yn-find-body{overflow-y:auto;overscroll-behavior:contain;flex:1;min-height:0;padding:16px;box-sizing:border-box;width:100%;max-width:1000px;margin:auto}.yn-find-intro{text-align:center;max-width:550px;margin:3vh auto}.yn-find-marks{display:flex;justify-content:center;gap:22px;font-size:30px;text-shadow:0 0 7px currentColor}.yn-find h1{font-size:clamp(25px,7vw,42px);letter-spacing:-.05em;font-weight:500;margin:18px 0 10px}.yn-find p{font-size:13px;line-height:1.55;color:#d5dce3}.yn-find small{font-size:11px;color:#b5c3d0}.yn-find-modes{display:flex;justify-content:center;gap:8px;margin:24px 0}.yn-find-modes button,.yn-find-refine button{white-space:nowrap;border:1px solid #ffffff35;background:#ffffff0a;border-radius:999px;padding:9px 14px;font-size:12px}.yn-find-modes button[aria-pressed=true]{color:#17212d;background:#cbe1f7}.yn-find-prompt{width:100%;display:flex;align-items:center;justify-content:space-between;gap:10px;border:1px solid #d5e9ff35;background:#a4c4e314;border-radius:16px;padding:13px;margin:9px 0;text-align:left;font-size:13px}.yn-find-turn{margin-bottom:24px}.yn-find-question{max-width:85%;width:max-content;margin:0 0 15px auto;padding:12px 15px;border-radius:18px;background:#ffffff15;border:1px solid #ffffff20;font-size:14px;overflow-wrap:anywhere}.yn-find-answer>b,.yn-find-loading{display:flex;align-items:center;gap:8px;color:#cbe1ff}.yn-find-row{margin:18px 0}.yn-find-more{border:1px solid #ffffff35;background:#ffffff0a;border-radius:999px;padding:8px 14px;font-size:12px;margin:6px 0}.yn-find-row-head{display:flex;justify-content:space-between;align-items:center;gap:8px}.yn-find-row h2{font-size:17px;font-weight:500;margin:0 0 10px}.yn-find-rail{display:flex;gap:10px;overflow-x:auto;scroll-snap-type:x mandatory;touch-action:pan-x pan-y;scrollbar-width:none;padding-bottom:8px}.yn-find-rail a{flex:0 0 clamp(130px,43vw,230px);min-width:0;display:flex;flex-direction:column;gap:6px;scroll-snap-align:start;text-decoration:none}.yn-find-rail img{width:100%;height:auto;aspect-ratio:3/4;object-fit:contain;background:#ffffff08;border:1px solid #ffffff25;border-radius:17px}.yn-find-rail a>span{font-size:12px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.yn-find-rail strong{font-size:13px}.yn-find-rail a small{display:flex;align-items:center;gap:4px}.yn-find footer{flex-shrink:0;padding:10px 16px 8px;box-sizing:border-box;width:100%;max-width:1000px;margin:auto}.yn-find-refine{display:flex;overflow-x:auto;gap:6px;scrollbar-width:none;padding-bottom:10px}.yn-find form{border:1px solid #d5e9ff50;border-radius:22px;background:#b8d7f112;padding:10px;display:flex;flex-direction:column;gap:5px}.yn-find textarea{resize:none;border:0;background:transparent;color:#fff;outline:none;padding:6px;font:inherit;font-size:16px}.yn-find textarea::placeholder{color:#c4cbd4}.yn-find form>div{display:flex;align-items:center;gap:12px}.yn-find form select{margin-left:auto;background:#30343a;color:white;border:1px solid #ffffff35;border-radius:12px;padding:8px;font-size:12px}.yn-find form button{background:#d6e8fa;color:#192838;border:0;border-radius:14px;width:40px;height:40px;display:grid;place-items:center}.yn-find button:disabled{opacity:.45}.yn-find footer>small{display:block;text-align:center;margin-top:8px}
.yn-find-attached{display:block;width:auto;max-width:100%;max-height:180px;object-fit:contain;border-radius:12px;margin-bottom:8px}.yn-find-photo-preview{display:flex;align-items:center;gap:8px}.yn-find-photo-preview .yn-find-attached{max-width:90px;max-height:72px;margin:0}.yn-find-photo-preview button{flex-shrink:0}.yn-find-photo-preview small{flex:1}
.yn-find-all{background:#d6e8fa!important;color:#192838!important;font-weight:600}
.yn-find-progress{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:8px 0;color:#dcecff;font-size:12px;font-variant-numeric:tabular-nums}
.yn-find-progress button{border:1px solid #ffffff35;background:#ffffff0a;border-radius:999px;padding:7px 12px;color:inherit;font-size:12px}
.yn-find-kind{margin:8px 0 16px}.yn-find-kind-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:6px 0}
.yn-find-kind-head h3{font-size:12px;font-weight:500;line-height:1.3;margin:0;color:#d5dce3}.yn-find-kind-head span{font-size:11px;color:#b5c3d0}
.yn-find-rail{overflow-anchor:none}.yn-find-spacer{flex:0 0 auto;min-width:0;height:1px;scroll-snap-align:none}
.yn-find form .yn-find-ai{display:flex;align-items:center;justify-content:center;gap:4px;width:auto;height:32px;padding:0 10px;border:1px solid #ffffff30;border-radius:16px;background:#ffffff09;color:#dcecff;font-size:11px;white-space:nowrap}
.yn-find form .yn-find-ai[aria-pressed=true]{background:#d6e8fa;color:#192838}.yn-find footer form>div{gap:8px}.yn-find footer>small{font-size:10px}
`}</style></section>
}
