"use client";
import {useEffect,useState} from "react";
import Link from "./StudioLink";
import {site} from "../content/config";
const options=[["website","A new website"],["integration","Add features to our existing website"],["visualisation","Architectural renders & visualisation"],["immersive","360° tours & interactive floor plans"],["film","Media, films & marketing visuals"],["ongoing","Ongoing or white-label agency support"]] as const;
export function AgencyBrief(){
 const [services,setServices]=useState<string[]>([]),[agency,setAgency]=useState(""),[email,setEmail]=useState(""),[website,setWebsite]=useState(""),[details,setDetails]=useState(""),[status,setStatus]=useState("");
 const recipient=site.clientProjectStudio?.contactEmail??site.studioPages?.contactEmail;
 useEffect(()=>{const service=new URLSearchParams(location.search).get("service");if(service&&options.some(([k])=>k===service))setServices([service])},[]);
 const text=()=>["YNOT Studio — Agency collaboration","", "Agency / studio: "+agency,"Email: "+email,"Existing website: "+(website||"Not supplied"),"Services: "+options.filter(([key])=>services.includes(key)).map(([,label])=>label).join("; "),"","Project details:",details].join("\n");
 const valid=!!agency.trim()&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)&&services.length>0&&!!details.trim();
 const copy=async()=>{try{await navigator.clipboard.writeText(text());setStatus("Brief copied. Paste it into your email to YNOT Studio.")}catch{const url=URL.createObjectURL(new Blob([text()],{type:"text/plain"}));const a=document.createElement("a");a.href=url;a.download="ynot-agency-brief.txt";a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);setStatus("Brief downloaded.")}};
 return <form className="agency-form" onSubmit={event=>{event.preventDefault();if(!valid||!recipient)return;window.location.href="mailto:"+recipient+"?subject="+encodeURIComponent("YNOT Studio — Agency collaboration")+"&body="+encodeURIComponent(text());setStatus("Your email draft is ready to review and send.")}}>
 <fieldset><legend>What are you looking for?</legend><div className="agency-form-options">{options.map(([key,label])=><label key={key} className="agency-form-choice"><input type="checkbox" checked={services.includes(key)} onChange={()=>setServices(prev=>prev.includes(key)?prev.filter(x=>x!==key):[...prev,key])}/>{label}</label>)}</div></fieldset>
 <div className="agency-form-row"><label>Agency or studio name<input required autoComplete="organization" value={agency} onChange={e=>setAgency(e.target.value)}/></label><label>Work email<input required type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)}/></label></div>
 <label>Existing website (optional)<input type="text" inputMode="url" autoComplete="url" placeholder="www.youragency.com" value={website} onChange={e=>setWebsite(e.target.value)}/></label>
 <label>Tell us about the project<textarea required rows={4} value={details} onChange={e=>setDetails(e.target.value)} placeholder="The project, the site or the experience you want to create."/></label>
 <div className="agency-actions"><button type="submit" className="agency-primary" disabled={!valid||!recipient}>Prepare collaboration email</button><button type="button" className="agency-link" onClick={()=>void copy()} disabled={!valid}>Copy brief</button><Link className="agency-link" href="/project-studio">Add plans and references</Link></div>
 <p className="agency-notice" role="status">{status||"This opens an email draft for you to review and send, not an automatic submission. You can also prepare a detailed project brief with files."}</p>
 </form>
}
