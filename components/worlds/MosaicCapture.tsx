"use client";
import {useEffect,useRef,useState} from "react";
import {Video, X, Download, LoaderCircle, Smartphone, Monitor} from "lucide-react";

type Result={url:string;duration:number;width:number;height:number};
const KEY="ynot-capture-pilot-access";
export default function MosaicCapture({category,query,color="all",theme="all"}:{category:string;query:string;color?:string;theme?:string}){
 const [open,setOpen]=useState(false),[access,setAccess]=useState(""),[busy,setBusy]=useState(false),[message,setMessage]=useState(""),[result,setResult]=useState<Result|null>(null);
 const [configured,setConfigured]=useState<boolean|null>(null);
 const [orientation,setOrientation]=useState<"portrait"|"landscape">("portrait");
 const active=useRef(false);
 useEffect(()=>{try{setAccess(sessionStorage.getItem(KEY)||"")}catch{}},[]);
 useEffect(()=>{if(!open)return;let live=true;void fetch("/api/mosaic/capture",{cache:"no-store"}).then(r=>r.json()).then(d=>{if(live)setConfigured(d.configured===true)}).catch(()=>{if(live)setConfigured(false)});return()=>{live=false}},[open]);
 async function start(){
  if(active.current||!access.trim()||configured!==true)return;
  active.current=true;setBusy(true);setMessage("Preparing the browser and recording your Mosaic…");setResult(null);
  try{
   const r=await fetch("/api/mosaic/capture",{method:"POST",headers:{"Content-Type":"application/json","x-ynot-capture-access":access.trim()},body:JSON.stringify({category,query,orientation,color,theme})});
   const d=await r.json().catch(()=>({}));
   if(!r.ok||typeof d.url!=="string")throw new Error(d.error||"Capture could not finish. Please try again.");
   try{sessionStorage.setItem(KEY,access.trim())}catch{}
   setResult(d);setMessage("");
  }catch(e){setMessage(e instanceof Error?e.message:"Capture failed.")}
  finally{active.current=false;setBusy(false)}
 }
 return <>
  <button className="ym-capture-trigger" type="button" aria-label="Capture Mosaic" onClick={()=>setOpen(true)}><Video size={18}/><span>Capture</span></button>
  {open&&<div className="ym-capture-shade" onClick={()=>{if(!busy)setOpen(false)}}><section className="ym-capture-panel" role="dialog" aria-modal="true" aria-label="Capture Mosaic" onClick={e=>e.stopPropagation()}>
    <header><div><strong>YNOT Capture</strong><small>Automatic Mosaic recording</small></div><button type="button" aria-label="Close capture" disabled={busy} onClick={()=>setOpen(false)}><X size={20}/></button></header>
    <p>15 seconds · Full HD · Real Mosaic footage</p>
    {!result&&<div className="ym-capture-formats" role="group" aria-label="Video orientation"><button type="button" aria-pressed={orientation==="portrait"} disabled={busy} onClick={()=>setOrientation("portrait")}><Smartphone size={20}/><strong>Portrait</strong><small>9:16 · 1080 × 1920</small></button><button type="button" aria-pressed={orientation==="landscape"} disabled={busy} onClick={()=>setOrientation("landscape")}><Monitor size={20}/><strong>Landscape</strong><small>16:9 · 1920 × 1080</small></button></div>}
    {configured===false?<p role="status">Capture pilot is not configured on this deployment.</p>:configured===null?<p role="status">Checking capture availability…</p>:<>
     {!result&&<label>Capture access (first use only)<input type="password" autoComplete="off" placeholder="Enter your capture access code" value={access} disabled={busy} onChange={e=>setAccess(e.target.value)}/></label>}
     {result?<><video src={result.url} controls playsInline preload="metadata"/><a className="ym-capture-action" href={result.url} target="_blank" rel="noopener noreferrer"><Download size={18}/> Open / save MP4</a><button type="button" className="ym-capture-secondary" onClick={()=>{setResult(null);setMessage("")}} disabled={busy}>Record another</button></>:<button className="ym-capture-action" type="button" onClick={start} disabled={busy||!access.trim()}>{busy?<LoaderCircle className="ym-capture-spin" size={18}/>:<Video size={18}/>} {busy?"Recording…":"Start capture"}</button>}
    </>}
    {message&&<p role="status" aria-live="polite">{message}</p>}
   </section></div>}
 </>;
}
