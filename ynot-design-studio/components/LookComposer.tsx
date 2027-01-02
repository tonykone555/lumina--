"use client";
import {useState,useMemo} from "react";
import {type Group,type Region,euro} from "./room-designer-engine";
import {catalogueLook,catalogueSearchHref} from "./style-matcher";
const examples=[
 ["Mediterranean","Warm Mediterranean living room with ivory boucle sofa, travertine coffee table, rattan pendant and walnut floor lamp."],
 ["Japandi","Calm Japandi room with cream sofa, round oak coffee table, paper floor lamp and pale pine side table."],
 ["Contemporary","Modern luxury with grey modular sofa, glass coffee table, brass globe pendant and brass side table."],
 ["Industrial","Industrial loft with brown leather sofa, black metal coffee table and smoked glass pendant."],
] as const;
export type LookChoice={group:string;choice:string};
export function LookComposer({groups,regions,roomReady,onApply,onMark,embedded,brief,setBrief,preview,original}:{groups:Group[];regions:Region[];roomReady:boolean;onApply:(choices:LookChoice[],excluded:string[])=>void;onMark:(item:LookChoice)=>void;embedded?:boolean;brief:string;setBrief:(s:string)=>void;preview:string;original:string}){
 const [submitted,setSubmitted]=useState(""),[showBefore,setShowBefore]=useState(false),[chosen,setChosen]=useState<Record<string,string>>({});
 const result=useMemo(()=>submitted?catalogueLook(submitted,groups):null,[submitted,groups]);
 const picks=(r:NonNullable<typeof result>,overrides:Record<string,string>)=>r.matches.flatMap(m=>m.options.length?[{group:m.request.id,choice:overrides[m.request.id]??m.options[0].model.id}]:[]);
 const design=(text:string)=>{const v=text.trim().slice(0,600);if(!v)return;setBrief(v);setSubmitted(v);setShowBefore(false);const r=catalogueLook(v,groups);setChosen({});onApply(picks(r,{}),r.excluded)};
 return <section className="rd-look" id="design-the-look" aria-label="Describe your room design">
 <div className="rd-look-intro"><p className="eyebrow">DESIGN A LOOK</p><h2>Tell us what you imagine.</h2><p>Describe colours, materials and furniture. Find matching catalogue pieces and place them together in the room.</p></div>
 <form onSubmit={e=>{e.preventDefault();design(brief)}}><label htmlFor="rd-look-brief">Your design brief</label><textarea id="rd-look-brief" rows={3} maxLength={600} value={brief} onChange={e=>setBrief(e.target.value)} placeholder="A warm Mediterranean room with an ivory boucle sofa, travertine coffee table and rattan pendant…" required/><div className="rd-look-examples">{examples.map(([label,txt])=><button type="button" key={label} onClick={()=>{setBrief(txt)}}>{label}</button>)}</div><button type="submit" className="rd-primary" disabled={!brief.trim()||!roomReady}>Create this look</button></form>
 {result&&<div className="rd-look-result" aria-live="polite">
 <div className="rd-look-summary"><strong>{result.style==="Custom brief"?"Your coordinated selection":result.style.charAt(0).toUpperCase()+result.style.slice(1)+" selection"}</strong><span>Checked {result.searched} demo catalogue references · {result.matches.length} requested object types</span></div>
 {result.matches.length===0&&<p>No objects to add. Describe the pieces you want to include.</p>}
 {preview&&<div className="rd-look-visual"><img src={showBefore&&original?original:preview} alt={showBefore?"Original room photograph":"Your current room with selected catalogue furniture"} /><div className="rd-look-visual-actions"><div role="group" aria-label="Look comparison"><button type="button" aria-pressed={showBefore} onClick={()=>setShowBefore(true)}>Before</button><button type="button" aria-pressed={!showBefore} onClick={()=>setShowBefore(false)}>After</button></div><a href="#room-editor">Adjust in room</a></div></div>}
 <div className="rd-look-grid">{result.matches.map(m=>{
  const selected=m.options.find(x=>x.model.id===chosen[m.request.id])??m.options[0],model=selected?.model,placed=!!model&&regions.some(r=>r.group===m.request.id&&r.choice===model.id);
  return <article className="rd-look-card" key={m.request.id} data-group={m.request.id}>
    <p>{m.request.label}</p>
    {model?.product?<><a href={embedded?"/website-demo/maison-aurel/product/"+encodeURIComponent(m.request.id)+"/"+encodeURIComponent(model.id):model.product.href} target="_blank" rel="noreferrer"><img src={model.product.image} alt={model.product.title} loading="lazy"/><strong>{model.label}</strong></a><span>{euro(model.product.priceCents)} reference</span><small>{selected.hits.length? "Matched: "+selected.hits.join(", "):m.request.features.length?"Closest available reference":"Style suggestion"}{m.request.features.length&&selected.hits.length<m.request.features.length?" · not an exact match":""}</small>
    <label>Alternative<select aria-label={"Choose "+m.request.label+" alternative"} value={model.id} onChange={e=>{const next={...chosen,[m.request.id]:e.target.value};setChosen(next);onApply(picks(result,next),result.excluded)}}>{m.options.map(o=><option key={o.model.id} value={o.model.id}>{o.model.label}</option>)}</select></label>
    {placed?<span className="rd-look-placed">Placed in room</span>:<button type="button" disabled={!roomReady} onClick={()=>onMark({group:m.request.id,choice:model.id})}>Mark a location</button>}</>:<div className="rd-look-missing"><strong>More catalogue options</strong><small>Not available as an editable object in this demo.</small></div>}
    <a className="rd-look-search" href={catalogueSearchHref(m.request)} target="_blank" rel="noreferrer">Search full YNOT catalogue</a>
  </article>
 })}</div>
 <p className="rd-look-foot">Local matching and placement study. Full catalogue search opens YNOT with its existing sign-in. Only pieces with prepared product cutouts can be placed here.</p>
 </div>}
 </section>
}
