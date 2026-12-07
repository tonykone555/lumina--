"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
import RentalStoreApp,{type StoreBusiness,type StoreProduct} from "../../rent/RentalStoreApp";
export default function StorePreview(){
 const [data,setData]=useState<{business:StoreBusiness;products:StoreProduct[]}|null>(null),[status,setStatus]=useState("Loading your collection…");
 useEffect(()=>{const controller=new AbortController();const id=new URLSearchParams(window.location.search).get("business");fetch("/api/rent/business",{cache:"no-store",signal:controller.signal}).then(r=>{if(!r.ok)throw Error();return r.json()}).then(d=>{if(!d.signedIn){setStatus("Sign in to your business workspace first.");return}const b=d.businesses?.find((x:any)=>x.id===id)||(!id?d.businesses?.[0]:null);if(!b){setStatus("Business not found.");return}setData({business:{name:b.name,city:b.city,category:b.category,description:b.description},products:(d.equipment||[]).filter((x:any)=>x.business_id===b.id).map((x:any)=>({id:x.id,name:x.name,description:x.description||"",image_url:x.image_url,daily_cents:x.daily_cents,active:x.active===true}))})}).catch(()=>{if(!controller.signal.aborted)setStatus("Could not load your collection.")});return()=>controller.abort()},[]);
 return data?<RentalStoreApp business={data.business} products={data.products} privatePreview/>:<main style={{padding:30}}><p>{status}</p><Link href="/business/workspace">Back to business workspace</Link></main>
}
