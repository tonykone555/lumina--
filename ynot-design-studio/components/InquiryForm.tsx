"use client";
import {useEffect,useState} from "react";
import type {Site} from "../content/config";
import {ProjectChoices} from "./ProjectChoices";
type Studio=NonNullable<Site["studioPages"]>;
export function InquiryForm({studio,projectStudio}:{studio:Studio;projectStudio?:Site["clientProjectStudio"]}){
 const labels=studio.contactLabels;
 const [name,setName]=useState(""),[email,setEmail]=useState(""),[service,setService]=useState(studio.services[0]?.title??""),[location,setLocation]=useState(""),[details,setDetails]=useState(""),[copied,setCopied]=useState(false),[projectType,setProjectType]=useState(""),[selectedServices,setSelectedServices]=useState<string[]>([]);
 useEffect(()=>{if(new URLSearchParams(window.location.search).get("from")!=="configurator")return;try{const summary=sessionStorage.getItem("ynot-configurator-brief");if(summary){setDetails(summary);sessionStorage.removeItem("ynot-configurator-brief");const interactive=studio.services.find(s=>s.title==="Interactive experiences");if(interactive)setService(interactive.title);const configurator=projectStudio?.services.find(s=>s.title==="Furniture & material configurators");if(configurator)setSelectedServices([configurator.title]);}}catch{}},[studio.services,projectStudio]);
 const brief=()=>["YNOT Design Studio — Project inquiry","",labels.name+": "+name,labels.email+": "+email,...(projectStudio?["Project type: "+(projectType||"To discuss"),"Services: "+(selectedServices.join(" · ")||"To discuss")]:[labels.service+": "+service]),labels.location+": "+location,"",labels.details+":",details].join("\n");
 const download=()=>{const blob=new Blob([brief()],{type:"text/plain;charset=utf-8"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="ynot-design-brief.txt";a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)};
 const referenceParams=new URLSearchParams();if(projectType)referenceParams.set("type",projectType);selectedServices.forEach(s=>referenceParams.append("service",s));const referenceHref="/project-studio"+(referenceParams.toString()?"?"+referenceParams.toString():"");
 const valid=()=>!!name.trim()&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)&&!!details.trim();
 const toggle=(v:string)=>setSelectedServices(previous=>previous.includes(v)?previous.filter(s=>s!==v):[...previous,v]);
 const copy=async()=>{try{await navigator.clipboard.writeText(brief());setCopied(true)}catch{download()}};
 return <form className="inquiry-form" onSubmit={e=>{e.preventDefault();if(studio.contactEmail)window.location.href="mailto:"+studio.contactEmail+"?subject="+encodeURIComponent("YNOT Design Studio project inquiry")+"&body="+encodeURIComponent(brief());else download()}}>
  {projectStudio&&<div className="inquiry-choices"><ProjectChoices projectTypes={projectStudio.projectTypes} services={projectStudio.services} type={projectType} selectedServices={selectedServices} onType={setProjectType} onService={toggle}/><a className="inquiry-reference-link" style={{display:"inline-block",marginTop:16,textDecoration:"underline",fontSize:12}} href={referenceHref}>Add plans or photos in Project Studio ↗</a><h2 className="inquiry-contact-details-title">Your contact details</h2></div>}
  <label>{labels.name}<input required value={name} onChange={e=>setName(e.target.value)} autoComplete="name"/></label><label>{labels.email}<input required type="email" value={email} onChange={e=>setEmail(e.target.value)} autoComplete="email"/></label>
  {!projectStudio&&<label>{labels.service}<select value={service} onChange={e=>setService(e.target.value)}>{studio.services.map(s=><option key={s.title}>{s.title}</option>)}</select></label>}<label>{labels.location}<input value={location} onChange={e=>setLocation(e.target.value)}/></label>
  <label className="inquiry-details">{labels.details}<textarea required value={details} onChange={e=>setDetails(e.target.value)} rows={4}/></label><div className="inquiry-actions"><button type="submit">{studio.contactEmail?labels.draft:labels.download}</button>{studio.contactEmail&&<button type="button" onClick={download} disabled={!valid()}>{labels.download}</button>}<button type="button" onClick={()=>void copy()} disabled={!valid()}>{copied?labels.copied:labels.copy}</button></div><p className="inquiry-notice">{studio.contactEmail?"An email draft opens for your review before sending.":labels.notice}</p>
 </form>
}
