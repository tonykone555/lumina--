"use client";
import {useEffect,useRef,useState} from "react";
export type AurelBagItem={group:string;choice:string;quantity:number};
const key="aurel-demo-bag-v1";
function read():AurelBagItem[]|undefined{try{const raw=sessionStorage.getItem(key);if(!raw)return [];const v=JSON.parse(raw);return Array.isArray(v)?v.filter(x=>x&&typeof x.group==="string"&&typeof x.choice==="string"&&Number.isInteger(x.quantity)&&x.quantity>0&&x.quantity<=99).slice(0,45):[]}catch{return undefined}}
export function useAurelBag(){
 const [bag,setLocal]=useState<AurelBagItem[]>([]);const cache=useRef<AurelBagItem[]>([]);
 useEffect(()=>{const sync=()=>{const v=read();if(v){cache.current=v;setLocal(v)}};sync();window.addEventListener("aurel:bag-change",sync);return()=>window.removeEventListener("aurel:bag-change",sync)},[]);
 const setBag=(fn:(items:AurelBagItem[])=>AurelBagItem[])=>{const next=fn(read()??cache.current).map(x=>({...x,quantity:Math.min(99,x.quantity)}));cache.current=next;setLocal(next);try{sessionStorage.setItem(key,JSON.stringify(next));window.dispatchEvent(new Event("aurel:bag-change"))}catch{/* local fallback */}};
 const add=(group:string,choice:string)=>setBag(items=>items.some(i=>i.group===group&&i.choice===choice)?items.map(i=>i.group===group&&i.choice===choice?{...i,quantity:i.quantity+1}:i):[...items,{group,choice,quantity:1}]);
 return {bag,setBag,add};
}
