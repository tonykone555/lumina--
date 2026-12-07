"use client";
import { useState } from "react";
import { quote, type DepositMode } from "./model";
export default function RentalPayments() {
 const [rent,setRent]=useState(100), [deposit,setDeposit]=useState(500), [commission,setCommission]=useState(20), [mode,setMode]=useState<DepositMode>("registration");
 const [language,setLanguage]=useState("en");
 const fr=language==="fr";
 const q=quote(Math.round(rent*100),Math.round(deposit*100),Math.round(commission*100),mode);
 const money=(n:number)=>new Intl.NumberFormat(fr?"fr-FR":"en-IE",{style:"currency",currency:"EUR"}).format(n/100);
 return <main style={{maxWidth:640,margin:"40px auto",padding:24,color:"inherit"}}><header style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}><h1>YNOT Protect</h1><select aria-label="Language" value={language} onChange={e=>setLanguage(e.target.value)}><option value="en">English</option><option value="fr">Français</option></select></header>
 <p>{fr?"Simulation uniquement — aucun paiement réel.":"Preview only — no live payments."}</p>
 <section style={{display:"grid",gap:18,border:"1px solid #9995",borderRadius:24,padding:24}}>
 <label>{fr?"Prix de location":"Rental price"} (€)<input style={{display:"block",width:"100%"}} type="number" min="0" max="100000" value={rent} onChange={e=>setRent(Math.min(100000,Math.max(0,Number(e.target.value)||0)))}/></label>
 <label>{fr?"Caution":"Security deposit"} (€)<input style={{display:"block",width:"100%"}} type="number" min="0" max="100000" value={deposit} onChange={e=>setDeposit(Math.min(100000,Math.max(0,Number(e.target.value)||0)))}/></label>
 <label>Commission ({commission}%)<input style={{display:"block",width:"100%"}} type="range" min="0" max="40" value={commission} onChange={e=>setCommission(Number(e.target.value))}/></label>
 <label>{fr?"Type de caution":"Deposit mode"}<select style={{display:"block",width:"100%"}} value={mode} onChange={e=>setMode(e.target.value as DepositMode)}><option value="registration">{fr?"Enregistrement carte":"Card registration"}</option><option value="authorization">{fr?"Préautorisation":"Card authorization"}</option><option value="escrow">{fr?"Séquestre":"Escrow"}</option><option value="guarantee">{fr?"Garantie (non confirmée)":"Guarantee (unconfirmed)"}</option></select></label>
 <hr/><p>{fr?"Paiement aujourd’hui":"Customer pays today"}: <strong>{money(q.customerChargeMinor)}</strong></p><p>{fr?"Montant bloqué":"Card authorization"}: {money(q.authorizedMinor)}</p><p>YNOT: {money(q.commissionMinor)}</p><p>{fr?"Revenu brut propriétaire":"Owner gross earnings"}: {money(q.ownerGrossMinor)}</p>
 <small>{fr?"Hors frais, taxes et assurance. Modes soumis à validation.":"Before fees, taxes and insurance. Deposit modes subject to provider approval."}</small><button disabled>{fr?"Paiement indisponible":"Live checkout disabled"}</button></section></main>;
}
