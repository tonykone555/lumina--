"use client";
import {useEffect,useState} from "react";
import {usePathname} from "next/navigation";
export default function LiveWelcome(){
 const path=usePathname();
 const [visible,setVisible]=useState(false);
 const [spoken,setSpoken]=useState(false);
 const eligible=path==="/"||path==="/worlds";
 function speak(){
  if(!("speechSynthesis" in window))return;
  const french=navigator.language.startsWith("fr");
  const u=new SpeechSynthesisUtterance(french?"Bienvenue chez YNOT. Je suis votre assistante shopping. Vous cherchez quelque chose de spécial ?":"Hey, welcome to YNOT. I'm your personal shopping assistant. Looking for something special today?");
  u.lang=french?"fr-FR":"en-GB";u.rate=.95;
  u.onstart=()=>setSpoken(true);
  window.speechSynthesis.speak(u);
 }
 useEffect(()=>{
  if(!eligible||sessionStorage.getItem("ynot-welcome-dismissed"))return;
  setVisible(true);
 },[eligible]);
 function dismiss(){sessionStorage.setItem("ynot-welcome-dismissed","1");window.speechSynthesis?.cancel();setVisible(false)}
 if(!eligible||!visible)return null;
 return <aside aria-label="YNOT voice welcome" style={{position:"fixed",bottom:"calc(96px + env(safe-area-inset-bottom))",right:16,zIndex:1000,width:"min(310px,calc(100vw - 32px))",background:"#181a1b",color:"#fff",borderRadius:24,padding:16,boxShadow:"0 8px 36px #0004",fontFamily:"system-ui"}}>
 <div style={{display:"flex",alignItems:"center",gap:12}}><span aria-hidden style={{width:42,height:42,borderRadius:"50%",background:"radial-gradient(circle at 30% 25%,#e0fff3,#78aaa6 45%,#353b56 85%)"}}/><strong>Welcome to YNOT</strong><button onClick={dismiss} aria-label="Dismiss welcome" style={{marginLeft:"auto",background:"transparent",border:0,color:"white",fontSize:22}}>×</button></div>
 <p style={{fontSize:14,margin:"12px 0"}}>Looking for something special today?</p>
 <button onClick={speak} style={{border:0,borderRadius:24,padding:"10px 16px",background:"#fff",color:"#111"}}>{spoken?"Replay welcome":"Hear YNOT"}</button>
 <button onClick={dismiss} style={{border:0,background:"transparent",color:"#ddd",padding:10}}>Browse quietly</button>
 </aside>
}
