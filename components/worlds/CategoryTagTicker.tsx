"use client";
import {useEffect,useRef,useState,type CSSProperties} from "react";

export default function CategoryTagTicker({text}:{text:string}){
 const frame=useRef<HTMLSpanElement>(null),line=useRef<HTMLSpanElement>(null);
 const [metrics,setMetrics]=useState({overflow:false,duration:12});
 const [visible,setVisible]=useState(false);
 useEffect(()=>{
  const el=frame.current,measure=line.current;if(!el||!measure)return;
  const sync=()=>{const width=measure.getBoundingClientRect().width-(parseFloat(getComputedStyle(measure).paddingRight)||0);setMetrics({overflow:width>el.clientWidth+1,duration:Math.max(7,(width+24)/26)})};
  sync();const resize=new ResizeObserver(sync);resize.observe(el);resize.observe(measure);
  const observer=new IntersectionObserver(entries=>setVisible(entries[0]?.isIntersecting??false));observer.observe(el);
  return()=>{resize.disconnect();observer.disconnect()};
 },[text]);
 return <span className="yn-category-ticker" ref={frame} data-scroll={metrics.overflow?"true":"false"} data-visible={visible?"true":"false"} style={{"--ticker-duration":metrics.duration+"s"} as CSSProperties}>
  <span className="yn-category-ticker-track"><span ref={line} className="yn-category-ticker-line">{text}</span>{metrics.overflow&&<span className="yn-category-ticker-line" aria-hidden="true">{text}</span>}</span>
  <style jsx>{`
  .yn-category-ticker{display:block;min-width:0;width:100%;overflow:hidden;color:#fff;font-size:clamp(11px,1.15vw,14px);font-weight:600;line-height:1.35;letter-spacing:.015em;text-shadow:0 1px 3px #000b;white-space:nowrap;pointer-events:none}
  .yn-category-ticker-track{display:flex;width:max-content;gap:0;align-items:center}
  .yn-category-ticker-line{display:block;flex:none;white-space:nowrap}
  .yn-category-ticker[data-scroll=true]{mask-image:linear-gradient(to right,#000 0%,#000 calc(100% - 12px),transparent);-webkit-mask-image:linear-gradient(to right,#000 0%,#000 calc(100% - 12px),transparent)}
  .yn-category-ticker[data-scroll=true] .yn-category-ticker-line{padding-right:24px}
  .yn-category-ticker[data-scroll=true] .yn-category-ticker-track{animation:yn-category-slide var(--ticker-duration) linear infinite;animation-play-state:paused}
  .yn-category-ticker[data-scroll=true][data-visible=true] .yn-category-ticker-track{animation-play-state:running}
  @keyframes yn-category-slide{from{transform:translateX(0)}to{transform:translateX(-50%)}}
  @media(max-width:650px){.yn-category-ticker{font-size:clamp(10px,2.7vw,12px)}}
  @media(prefers-reduced-motion:reduce){.yn-category-ticker[data-scroll=true]{mask-image:none;-webkit-mask-image:none;text-overflow:ellipsis}.yn-category-ticker[data-scroll=true] .yn-category-ticker-track{animation:none;display:block;width:100%;overflow:hidden}.yn-category-ticker-line{overflow:hidden;text-overflow:ellipsis;padding-right:0!important}.yn-category-ticker-line[aria-hidden=true]{display:none}}
  `}</style>
 </span>
}
