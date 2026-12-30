"use client";
import {useEffect,useState} from "react";
import Link from "./StudioLink";
import {site} from "../content/config";
const enOptions=[["website","A new website"],["integration","Add features to our existing website"],["visualisation","Architectural renders & visualisation"],["immersive","360° tours & interactive floor plans"],["film","Media, films & marketing visuals"],["ongoing","Ongoing or white-label agency support"]] as const;
const frOptions=[["website","Un nouveau site web"],["integration","Enrichir notre site existant"],["visualisation","Rendus et visualisation architecturale"],["immersive","Visites à 360° et plans interactifs"],["film","Films, médias et visuels marketing"],["ongoing","Accompagnement continu ou en marque blanche"]] as const;
export function AgencyBrief({locale="en"}:{locale?:"en"|"fr"}={}){
 const fr=locale==="fr",options=fr?frOptions:enOptions;
 const t=(en:string,frText:string)=>fr?frText:en;
 const subject=t("YNOT Studio — Agency collaboration","YNOT Studio — Collaboration professionnelle");
 
 const [services,setServices]=useState<string[]>([]),[agency,setAgency]=useState(""),[email,setEmail]=useState(""),[website,setWebsite]=useState(""),[details,setDetails]=useState(""),[status,setStatus]=useState("");
 const recipient=site.clientProjectStudio?.contactEmail??site.studioPages?.contactEmail;
 useEffect(()=>{const service=new URLSearchParams(location.search).get("service");if(service&&options.some(([k])=>k===service))setServices([service])},[]);
 const text=()=>[subject,"",t("Agency / studio: ","Agence / studio : ")+agency,t("Email: ","E-mail : ")+email,t("Existing website: ","Site existant : ")+(website||t("Not supplied","Non renseigné")),t("Services: ","Services : ")+options.filter(([key])=>services.includes(key)).map(([,label])=>label).join("; "),"",t("Project details:","Détails du projet :"),details].join("\n");
 const valid=!!agency.trim()&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)&&services.length>0&&!!details.trim();
 const copy=async()=>{try{await navigator.clipboard.writeText(text());setStatus(t("Brief copied. Paste it into your email to YNOT Studio.","Brief copié. Collez-le dans votre e-mail à YNOT Studio."))}catch{const url=URL.createObjectURL(new Blob([text()],{type:"text/plain"}));const a=document.createElement("a");a.href=url;a.download="ynot-agency-brief.txt";a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);setStatus(t("Brief downloaded.","Brief téléchargé."))}};
 return <form className="agency-form" onSubmit={event=>{event.preventDefault();if(!valid||!recipient)return;window.location.href="mailto:"+recipient+"?subject="+encodeURIComponent(subject)+"&body="+encodeURIComponent(text());setStatus(t("Your email draft is ready to review and send.","Votre brouillon est prêt à être relu et envoyé."))}}>
 <fieldset><legend>{t("What are you looking for?","Que recherchez-vous ?")}</legend><div className="agency-form-options">{options.map(([key,label])=><label key={key} className="agency-form-choice"><input type="checkbox" checked={services.includes(key)} onChange={()=>setServices(prev=>prev.includes(key)?prev.filter(x=>x!==key):[...prev,key])}/>{label}</label>)}</div></fieldset>
 <div className="agency-form-row"><label>{t("Agency or studio name","Nom de votre agence ou studio")}<input required autoComplete="organization" value={agency} onChange={e=>setAgency(e.target.value)}/></label><label>{t("Work email","E-mail professionnel")}<input required type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)}/></label></div>
 <label>{t("Existing website (optional)","Site web existant (facultatif)")}<input type="text" inputMode="url" autoComplete="url" placeholder={fr?"www.votre-agence.fr":"www.youragency.com"} value={website} onChange={e=>setWebsite(e.target.value)}/></label>
 <label>{t("Tell us about the project","Parlez-nous de votre projet")}<textarea required rows={4} value={details} onChange={e=>setDetails(e.target.value)} placeholder={t("The project, the site or the experience you want to create.","Le projet, le site ou l’expérience que vous souhaitez créer.")}/></label>
 <div className="agency-actions"><button type="submit" className="agency-primary" disabled={!valid||!recipient}>{t("Prepare collaboration email","Préparer mon e-mail")}</button><button type="button" className="agency-link" onClick={()=>void copy()} disabled={!valid}>{t("Copy brief","Copier le brief")}</button><Link className="agency-link" href="/project-studio">{t("Add plans and references","Joindre plans et références (EN)")}</Link></div>
 <p className="agency-notice" role="status">{status||t("This opens an email draft for you to review and send, not an automatic submission. You can also prepare a detailed project brief with files.","Votre messagerie ouvrira un brouillon à vérifier avant l’envoi. Aucun e-mail n’est transmis automatiquement. Vous pouvez également préparer un brief avec des fichiers.")}</p>
 </form>
}
