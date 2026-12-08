"use client";
import {useEffect,useState} from "react";
import {createPortal} from "react-dom";
import {useRouter} from "next/navigation";
import {Camera,UserRound} from "lucide-react";
import AuthGate from "@/components/lumina/AuthGate";
import YnotFind from "@/components/worlds/YnotFind";
import {readSession} from "@/lib/ynot/supabase-browser";

export default function WorldsCategoryHeader(){
 const router=useRouter(),[ready,setReady]=useState(false),[profileRequest,setProfileRequest]=useState(0),[findOpen,setFindOpen]=useState(false),[account,setAccount]=useState<{avatar?:string}|null>(null);
 useEffect(()=>{const onAccount=(event:Event)=>setAccount((event as CustomEvent<{avatar?:string}>).detail||null);const changed=()=>{if(!readSession())setAccount(null)};window.addEventListener("ynot:account-ready",onAccount);window.addEventListener("ynot:auth-changed",changed);setReady(true);return()=>{window.removeEventListener("ynot:account-ready",onAccount);window.removeEventListener("ynot:auth-changed",changed)}},[]);
 if(!ready)return null;
 return createPortal(<><header className="yn-category-header"><button className="yn-category-icon" type="button" aria-label={account?"Open profile":"Open sign in"} onClick={()=>setProfileRequest(n=>n+1)}>{account?.avatar?<img src={account.avatar} alt="Your profile"/>:<UserRound size={22} strokeWidth={2}/>}</button><button type="button" className="yn-category-find" aria-label="Open YNOT Find" onClick={()=>setFindOpen(true)}>YNOT FIND</button><button className="yn-category-icon" type="button" aria-label="Scan with YNOT Room camera" onClick={()=>router.push("/room")}><Camera size={22} strokeWidth={2}/></button></header><AuthGate openRequest={profileRequest} topLayer/>{findOpen&&<YnotFind onClose={()=>setFindOpen(false)}/>}<style jsx global>{`.yn-category-header{position:fixed;z-index:2147483005;top:calc(8px + env(safe-area-inset-top,0px));left:max(12px,env(safe-area-inset-left,0px));right:max(12px,env(safe-area-inset-right,0px));display:grid;grid-template-columns:44px minmax(0,1fr) 44px;align-items:center;gap:12px;pointer-events:none}.yn-category-header>button{display:flex;align-items:center;justify-content:center;box-sizing:border-box;pointer-events:auto;touch-action:manipulation;cursor:pointer;height:44px;padding:0;border:1px solid rgba(255,255,255,.3);color:#fff;background:rgba(35,36,39,.32);backdrop-filter:blur(18px) saturate(1.15);-webkit-backdrop-filter:blur(18px) saturate(1.15);box-shadow:inset 0 1px 5px #ffffff18}.yn-category-header .yn-category-icon{width:44px;border-radius:50%;overflow:hidden}.yn-category-icon img{width:100%;height:100%;object-fit:cover}.yn-category-icon svg{flex-shrink:0;pointer-events:none}.yn-category-header .yn-category-find{justify-self:center;width:min(174px,100%);border-radius:999px;font:600 12px system-ui;letter-spacing:.19em;white-space:nowrap}.yn-category-header>button:focus-visible{outline:2px solid white;outline-offset:3px}`}</style></>,document.body)
}
