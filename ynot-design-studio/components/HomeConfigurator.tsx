"use client";
import {useEffect,useRef,useState} from "react";
import type {Site} from "../content/config";
import {VillaConfigurator} from "./VillaConfigurator";
type Data=NonNullable<Site["configurator"]>;
export function HomeConfigurator({data,editorial=false}:{data:Data;editorial?:boolean}){
 const ref=useRef<HTMLDivElement>(null);const [ready,setReady]=useState(false);
 useEffect(()=>{const el=ref.current;if(!el)return;if(typeof IntersectionObserver==="undefined"){setReady(true);return;}const observer=new IntersectionObserver(([entry])=>{if(entry.isIntersecting){setReady(true);observer.disconnect();}},{rootMargin:"800px 0px"});observer.observe(el);return()=>observer.disconnect();},[]);
 return <div id="home-configurator" ref={ref} className={"home-configurator"+(editorial?" home-configurator-editorial":"")} data-header-tone="light">{ready?<VillaConfigurator data={data} embedded editorial={editorial}/>:<div className="configurator-loading-preview">{!editorial&&<><p>YNOT / Design configurator</p><h2>Design your space</h2></>}<img src={data.media.src} alt={data.media.alt} loading="lazy" decoding="async"/><span>Explore furniture, lighting and materials</span></div>}</div>
}
