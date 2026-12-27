"use client";
import {useEffect,useState} from "react";
import type {Site} from "../content/config";
type Studio=NonNullable<Site["studioPages"]>;
export function InquiryForm({studio}:{studio:Studio}){
 const labels=studio.contactLabels;
 const [name,setName]=useState(""),[email,setEmail]=useState(""),[service,setService]=useState(studio.services[0]?.title??""),[location,setLocation]=useState(""),[details,setDetails]=useState(""),[copied,setCopied]=useState(false);
 useEffect(()=>{if(new URLSearchParams(window.location.search).get("from")!=="configurator")return;try{const summary=sessionStorage.getItem("ynot-configurator-brief");if(summary){setDetails(summary);sessionStorage.removeItem("ynot-configurator-brief");const interactive=studio.services.find(s=>s.title==="Interactive experiences");if(interactive)setService(interactive.title);}}catch{}},[studio.services]);
 const brief=()=>["YNOT Design Studio — Project inquiry","",labels.name+": "+name,labels.email+": "+email,labels.service+": "+service,labels.location+": "+location,"",labels.details+":",details].join("\n");
 const download=()=>{const blob=new Blob([brief()],{type:"text/plain;charset=utf-8"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="ynot-design-brief.txt";a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)};
 const copy=async()=>{try{await navigator.clipboard.writeText(brief());setCopied(true)}catch{download()}};
 return <form className="inquiry-form" onSubmit={e=>{e.preventDefault();if(studio.contactEmail)window.location.href="mailto:"+studio.contactEmail+"?subject="+encodeURIComponent("YNOT Design Studio project inquiry")+"&body="+encodeURIComponent(brief());else download()}}>
  <label>{labels.name}<input required value={name} onChange={e=>setName(e.target.value)} autoComplete="name"/></label><label>{labels.email}<input required type="email" value={email} onChange={e=>setEmail(e.target.value)} autoComplete="email"/></label>
  <label>{labels.service}<select value={service} onChange={e=>setService(e.target.value)}>{studio.services.map(s=><option key={s.title}>{s.title}</option>)}</select></label><label>{labels.location}<input value={location} onChange={e=>setLocation(e.target.value)}/></label>
  <label className="inquiry-details">{labels.details}<textarea required value={details} onChange={e=>setDetails(e.target.value)} rows={4}/></label><div className="inquiry-actions"><button type="submit">{studio.contactEmail?labels.draft:labels.download}</button><button type="button" onClick={()=>void copy()} disabled={!name||!email||!details}>{copied?labels.copied:labels.copy}</button></div><p className="inquiry-notice">{studio.contactEmail?"An email draft opens for your review before sending.":labels.notice}</p>
 </form>
}
