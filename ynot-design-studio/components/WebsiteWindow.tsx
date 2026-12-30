"use client";
import {useState,useRef} from "react";
export function WebsiteWindow(){
 const [active,setActive]=useState(false);const frame=useRef<HTMLIFrameElement>(null);
 return <div className="agency-website-window" data-interactive={active}>
  <div className="agency-website-top"><span>CASA LUMA / SAMPLE PROPERTY WEBSITE</span><div className="agency-window-controls"><button type="button" aria-pressed={active} onClick={()=>setActive(!active)}>{active?"Finish demo":"Try demo"}</button><a href="/website-demo/casa-luma.html" target="_blank" rel="noopener noreferrer">Full view</a></div></div>
  <iframe ref={frame} src="/website-demo/casa-luma.html" title="Working responsive Casa Luma sample property website" loading="lazy" tabIndex={active?0:-1} inert={!active} allow="fullscreen" allowFullScreen/>
 </div>
}
