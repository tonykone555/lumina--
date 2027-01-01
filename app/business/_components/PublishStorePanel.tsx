"use client";
import {useEffect,useState} from "react";
import {readSession} from "@/lib/ynot/supabase-browser";
import type {EditorialDraft,EditorialProduct} from "./EditorialStore";
type Publication={slug:string;published:boolean;updated_at:string};
function group(p:EditorialProduct){return p.category||(/sofa|seat|chair|armchair|bench|stool/i.test(p.title)?"Seating":/light|lamp|pendant|sconce/i.test(p.title)?"Lighting":/table|desk/i.test(p.title)?"Tables":/bed|mattress/i.test(p.title)?"Bedroom":"Objects")}
export default function PublishStorePanel({draft}:{draft:EditorialDraft}){
 const [publication,setPublication]=useState<Publication|null>(null),[prices,setPrices]=useState<Record<string,string>>({}),[confirmed,setConfirmed]=useState(false),[busy,setBusy]=useState(false),[notice,setNotice]=useState(""),[priceKey,setPriceKey]=useState("");
 useEffect(()=>{const id=readSession()?.user?.id;if(!id)return;const key="ynot-retail-preview-prices:"+id;try{const raw=JSON.parse(localStorage.getItem(key)||"{}");if(raw&&typeof raw==="object"&&!Array.isArray(raw))setPrices(raw)}catch{}setPriceKey(key)},[]);
 useEffect(()=>{if(priceKey)try{localStorage.setItem(priceKey,JSON.stringify(prices))}catch{}},[prices,priceKey]);
 const price=(p:EditorialProduct)=>prices[p.id]??(p.price&&p.price>0?String(p.price):"");
 useEffect(()=>{const c=new AbortController();fetch("/api/business/storefront",{credentials:"same-origin",cache:"no-store",signal:c.signal}).then(async r=>{if(r.ok)setPublication((await r.json()).publication);else if(!c.signal.aborted)setNotice("Sign in again if your publishing session has expired.")}).catch(()=>{});return()=>c.abort()},[]);
 const invalid=draft.products.length<1||draft.products.length>100||draft.products.some(p=>!Number.isFinite(Number(price(p)))||Number(price(p))<=0||Number(price(p))>1000000);
 const url=publication?.published?"https://ynotworld.app/storefront/"+publication.slug:"";
 async function save(action:"publish"|"unpublish"){
  setBusy(true);setNotice("");
  try{
   const snapshot={name:draft.name,theme:draft.theme,template:draft.template||"Editorial",accent:draft.accent,about:draft.about,contact:draft.contact||undefined,products:draft.products.map((p,i)=>({id:"item-"+(i+1),title:p.title,image:p.image,category:group(p),price:Math.round(Number(price(p))*100)/100,currency:p.currency||"EUR",description:p.description?.slice(0,1200),images:p.images?.slice(0,3)}))};
   const r=await fetch("/api/business/storefront",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify(action==="publish"?{action,confirmedRights:confirmed,snapshot}:{action})});
   const data=await r.json();if(!r.ok)throw new Error(data.error||"Unable to update your preview.");setPublication(data.publication);setConfirmed(false);setNotice(action==="publish"?"Your shareable store preview is published.":"Your storefront link is no longer public.");
  }catch(e){setNotice(e instanceof Error?e.message:"Unable to update your preview.")}finally{setBusy(false)}
 }
 return <section style={{padding:"22px 0",borderTop:"1px solid #ffffff90",marginTop:24}}>
  <small>YOUR STOREFRONT</small><h2>Share your store.</h2><p>Choose preview selling prices, then publish an unlisted link. Anyone with the link can browse and try the demo bag. Reference price differences are not profit; confirm supplier cost, delivery and fees. Orders, payments and supplier delivery remain disabled.</p>
  <div style={{maxHeight:340,overflow:"auto",display:"grid",gap:10}}>{draft.products.map(p=><label key={p.id} style={{display:"grid",gridTemplateColumns:"42px minmax(0,1fr) 92px",alignItems:"center",gap:8}}><img src={p.image} alt="" width={42} height={42} style={{objectFit:"cover"}}/><span>{p.title}<br/><small>{p.price?("Reference: "+p.price+" "+(p.currency||"EUR")):"No verified reference price"}{p.price&&Number(price(p))>0?(" · Difference: "+(Number(price(p))-p.price).toFixed(2)+" "+(p.currency||"EUR")):""}</small></span><input aria-label={"Preview selling price for "+p.title} type="number" min=".01" max="1000000" step=".01" value={price(p)} onChange={e=>setPrices(old=>({...old,[p.id]:e.target.value}))} style={{minWidth:0,width:"100%",padding:6}}/></label>)}</div>
  {draft.products.length>100&&<p>Choose 100 or fewer objects for this initial release.</p>}
  <label style={{display:"flex",alignItems:"flex-start",gap:10,margin:"18px 0"}}><input type="checkbox" checked={confirmed} onChange={e=>setConfirmed(e.target.checked)}/><span>I confirm I have permission to publish these images and descriptions, and understand the selected products, prices and store contact details will be visible to anyone with the link.</span></label>
  <div className="bo-tools"><button type="button" disabled={busy||invalid||!confirmed} onClick={()=>void save("publish")}>{busy?"Saving…":publication?.published?"Update shared preview":"Publish store preview"}</button>{publication?.published&&<button type="button" disabled={busy} onClick={()=>void save("unpublish")}>Unpublish</button>}</div>
  {url&&<div><a href={url} target="_blank" rel="noopener noreferrer" style={{wordBreak:"break-word"}}>{url}</a><div className="bo-tools"><button type="button" onClick={()=>navigator.clipboard.writeText(url).then(()=>setNotice("Store link copied.")).catch(()=>setNotice("Select and copy the link above."))}>Copy link</button></div></div>}
  {notice&&<p role="status">{notice}</p>}
  <p>No domain purchase or subscription is triggered.</p>
 </section>
}
