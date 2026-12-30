"use client";
import {useEffect,useId,useRef,useState} from "react";
import Link from "next/link";
import type {Site} from "../content/config";
type Data=NonNullable<Site["configurator"]>;
type Group=Data["groups"][number];
const money=(cents:number)=>new Intl.NumberFormat("en-IE",{style:"currency",currency:"EUR"}).format(cents/100);
const totalFor=(o:Group["options"][number])=>(o.product?.priceCents??0)+(o.allowanceCents??0);
const firstSelections=(data:Data)=>Object.fromEntries(data.groups.map(g=>[g.id,g.options[0].id]));
type Option=Group["options"][number];
function ProductSprite({group,option}:{group:Group;option:Option}){
 const sprite=option.sprite;const id=useId().replace(/[^a-zA-Z0-9_-]/g,"");
 if(!sprite)return null;
 const f=sprite.frame;
 const shadow=group.id!=="light";
 return <>
 {shadow&&<span className="config-sprite-shadow" aria-hidden="true" style={{left:(f.x+f.w*.12)+"%",top:(f.y+f.h-1.6)+"%",width:(f.w*.76)+"%",height:(group.id==="floor-lamp"?1.5:3.3)+"%"}}/>}
 <svg className="config-product-sprite" data-layer={group.id} data-selection={option.id} aria-hidden="true" style={{left:f.x+"%",top:f.y+"%",width:f.w+"%",height:f.h+"%"}} viewBox={sprite.box.join(" ")} preserveAspectRatio="xMidYMid meet"><defs><filter id={"sprite-alpha-"+id} colorInterpolationFilters="sRGB"><feComponentTransfer><feFuncA type="table" tableValues="0 0 .32 .76 1"/></feComponentTransfer></filter></defs><image href={sprite.src} width={sprite.width} height={sprite.height} filter={group.id==="table"&&option.id==="glass-prism"?undefined:"url(#sprite-alpha-"+id+")"}/></svg>
 </>;
}
function CompositeWall({data,option}:{data:Data;option:Option}){
 const uid=useId().replace(/[^a-zA-Z0-9_-]/g,"");const atlas=data.compositor?.wallAtlas;
 if(!atlas||option.textureIndex===undefined||option.textureIndex<2)return null;
 const u=atlas.width/3,v=atlas.height/3,idx=option.textureIndex;
 return <svg className="configurator-wall-surface" viewBox="0 0 1672 941" aria-hidden="true" preserveAspectRatio="none">
 <defs><clipPath id={"wall-cut-"+uid}><path clipRule="evenodd" d="M963 172 L1672 101 L1672 673 L963 651 Z M1207 544 L1556 546 L1556 616 L1207 609 Z"/></clipPath><linearGradient id={"wall-shade-"+uid} x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#3a2a19" stopOpacity=".19"/><stop offset=".6" stopColor="#49311d" stopOpacity=".08"/><stop offset="1" stopColor="#4a2d15" stopOpacity=".28"/></linearGradient><radialGradient id={"wall-glow-"+uid} cx=".68" cy=".03" r=".40"><stop offset="0" stopColor="#ffdc99" stopOpacity=".43"/><stop offset="1" stopColor="#ffe6bb" stopOpacity="0"/></radialGradient></defs>
 <g clipPath={"url(#wall-cut-"+uid+")"}><svg x="962" y="100" width="711" height="575" viewBox={[(idx%3)*u+1,Math.floor(idx/3)*v+1,u-2,v-2].join(" ")} preserveAspectRatio="none"><image href={atlas.src} width={atlas.width} height={atlas.height}/></svg><rect x="962" y="100" width="711" height="575" fill={"url(#wall-shade-"+uid+")"}/><rect x="962" y="100" width="711" height="575" fill={"url(#wall-glow-"+uid+")"}/></g>
 </svg>;
}
export function VillaConfigurator({data,embedded=false,editorial=false,locale="en"}:{data:Data;embedded?:boolean;editorial?:boolean;locale?:"en"|"fr"}){
 const fr=locale==="fr";
 const t=(en:string,frText:string)=>fr?frText:en;
 const money=(cents:number)=>new Intl.NumberFormat(fr?"fr-FR":"en-IE",{style:"currency",currency:"EUR"}).format(cents/100);
 const [chosen,setChosen]=useState<Record<string,string>>(()=>firstSelections(data));
 const [active,setActive]=useState(data.groups.find(g=>g.id==="sofa")?.id??data.groups[0].id);
 const [fit,setFit]=useState(editorial),[copied,setCopied]=useState(false),[mobileOptions,setMobileOptions]=useState(false),[showMarkers,setShowMarkers]=useState(!editorial);
 const viewport=useRef<HTMLDivElement>(null),scene=useRef<HTMLDivElement>(null),dialog=useRef<HTMLDialogElement>(null),quoteButton=useRef<HTMLButtonElement>(null);
 const group=data.groups.find(g=>g.id===active)??data.groups[0];
 const picked=(g:Group)=>g.options.find(o=>o.id===chosen[g.id])??g.options[0];
 const current=picked(group);
 const composed=data.baseScenes?.find(v=>Object.entries(v.when).every(([key,id])=>chosen[key]===id));
 const imageFor=(o:Group["options"][number])=>o.variants?.find(v=>Object.entries(v.when).every(([key,id])=>chosen[key]===id))?.image??o.image??data.media.src;
 const selected=data.groups.map(g=>({group:g,option:picked(g)}));
 const productSubtotal=selected.reduce((sum,{option})=>sum+(option.product?.priceCents??0),0);
 const allowances=selected.reduce((sum,{option})=>sum+(option.allowanceCents??0),0);
 const total=productSubtotal+allowances;
 const wall=selected.find(x=>x.group.id==="wall")?.option;
 const unpricedFinish=selected.some(({option})=>!option.product&&option.id!=="none"&&option.allowanceCents===undefined);
 const hasComposite=!!data.compositor;
 const sceneGroups=[...data.groups].sort((a,b)=>["floor-lamp","sofa","accent-table","table","light"].indexOf(a.id)-["floor-lamp","sofa","accent-table","table","light"].indexOf(b.id));
 const changes=selected.filter(({group,option})=>option.id!==group.options[0].id).length;
 const focusScene=(g:Group,instant=false)=>{
  const el=viewport.current,inner=scene.current;if(!el||!inner)return;
  const left=inner.offsetWidth*g.x/100-el.clientWidth/2;
  el.scrollTo({left:Math.max(0,Math.min(el.scrollWidth-el.clientWidth,left)),behavior:instant||window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});
 };
 useEffect(()=>{
  const el=viewport.current;if(!el)return;const initial=data.groups.find(g=>g.id==="sofa")??data.groups[0];
  const sync=()=>focusScene(initial,true);
  sync();if(typeof ResizeObserver==="undefined")return;const resize=new ResizeObserver(sync);resize.observe(el);return()=>resize.disconnect();
 },[data.groups,fit]);
 useEffect(()=>{
  if(data.compositor)return;
  const images=data.groups.flatMap(g=>g.options.flatMap(o=>[o.image,...(o.variants??[]).map(v=>v.image)]).filter(Boolean));
  [...images,...(data.baseScenes??[]).map(v=>v.src)].forEach(src=>{if(src){const img=new Image();img.src=src;}});
 },[data.groups,data.baseScenes,data.compositor]);
 useEffect(()=>{if(window.matchMedia("(max-width: 900px)").matches)setFit(true)},[]);
 useEffect(()=>{if(!embedded||!mobileOptions)return;const el=viewport.current?.closest(".villa-configurator");if(!el)return;const observer=new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)setMobileOptions(false)},{rootMargin:"100px 0px"});observer.observe(el);return()=>observer.disconnect()},[embedded,mobileOptions]);
 useEffect(()=>{const close=()=>setMobileOptions(false);window.addEventListener("studio:chapterchange",close);return()=>window.removeEventListener("studio:chapterchange",close)},[]);
 const activate=(g:Group)=>{setActive(g.id);focusScene(g);if(!editorial&&window.matchMedia("(max-width: 900px)").matches){setMobileOptions(true);const el=viewport.current;if(el){const panel=document.querySelector(".studio-deck[data-native-scroll=true]")?null:el.closest<HTMLElement>("[data-deck-panel]");const top=el.getBoundingClientRect().top+(panel?.scrollTop??window.scrollY)-(panel?.getBoundingClientRect().top??0)-68;(panel??window).scrollTo({top:Math.max(0,top),behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});}}};
 const select=(g:Group,id:string)=>{setChosen(prev=>({...prev,[g.id]:id}));setCopied(false);};
 const reset=()=>{setChosen(firstSelections(data));setCopied(false);};
 const quoteText=()=>["YNOT Studio — Villa interior configuration","","Design selection (illustrative concept):",...selected.map(({group,option})=>group.label+": "+option.label+(option.product?" — YNOT catalogue reference: "+option.product.title+" ("+money(option.product.priceCents)+")\n"+option.product.href:option.allowanceCents!==undefined?" — Example material allowance "+money(option.allowanceCents):option.id==="none"?" — Not included":" — Finish quote required")),"","Catalogue references: "+money(productSubtotal),"Example finish allowance: "+(unpricedFinish?"Quote required":money(allowances)),"Indicative demo total: "+money(total)+(unpricedFinish?" (finish quote required)":""),"",data.notice].join("\n");
 const download=()=>{const blob=new Blob([quoteText()],{type:"text/plain;charset=utf-8"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="YNOT-villa-design-brief.txt";a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)};
 const copy=async()=>{try{await navigator.clipboard.writeText(quoteText());setCopied(true)}catch{download()}};
 const openQuote=()=>{setMobileOptions(false);dialog.current?.showModal()};
 const closeQuote=()=>{dialog.current?.close();quoteButton.current?.focus()};
 const contact=()=>{try{sessionStorage.setItem("ynot-configurator-brief",quoteText());}catch{}};
 return <section className={"villa-configurator"+(embedded?" config-embedded":"")+(editorial?" config-editorial":"")} data-mobile-options={mobileOptions?"open":"closed"} data-header-tone="light" aria-labelledby={embedded?"home-configurator-title":"configurator-title"}>
  <header className="configurator-heading"><div><p>{data.eyebrow}</p>{embedded?<h2 id="home-configurator-title">{t("Design your space","Imaginez votre espace")}</h2>:<h1 id="configurator-title">{data.title}</h1>}</div><p>{data.description}{embedded&&<> <Link className="config-open-full" href={fr?"/fr/configurateur":"/configurator"}>{t("Open full configurator ↗","Configurateur en plein écran ↗")}</Link></>}</p></header>
  <div className="configurator-workspace">
   <div className="configurator-visual">
    <div className={"configurator-viewport"+(fit?" config-fit":"")} ref={viewport} tabIndex={0} aria-label={t("Villa design scene. Pan horizontally to see the room on small screens.","Scène d’aménagement. Faites glisser horizontalement sur les petits écrans.")}>
     <div className="configurator-scene" ref={scene}>
      <img className="configurator-base" src={data.compositor?(wall?.id==="walnut"?data.compositor.walnutScene:data.compositor.stoneScene):(composed?.src??data.media.src)} alt={data.media.alt} draggable={false} fetchPriority={embedded?"auto":"high"}/>
      {hasComposite?<>{wall&&<CompositeWall data={data} option={wall}/>}
      {sceneGroups.map(g=><ProductSprite key={g.id} group={g} option={picked(g)}/>)}</>:<>      {data.groups.map(g=>{const o=picked(g);const covered=o.id==="none"||composed?.covers.includes(g.id)||(composed&&(g.id==="wall"||g.id==="light")&&o.id===g.options[0].id);return <img key={g.id} data-layer={g.id} data-selection={o.id} className="configurator-layer" src={imageFor(o)} style={{visibility:covered?"hidden":undefined,clipPath:o.mask?"none":composed?.clips?.[g.id]??o.clip??g.clip,maskImage:o.mask,WebkitMaskImage:o.mask}} alt="" aria-hidden="true" draggable={false}/>})}
</>}
      {showMarkers&&data.groups.map(g=><button className="config-hotspot" key={g.id} type="button" aria-pressed={g.id===active} aria-label={t("Configure ","Configurer ")+g.label} title={g.label} style={{left:g.x+"%",top:g.y+"%"}} onClick={()=>activate(g)}><span className="config-hotspot-icon" aria-hidden="true">+</span></button>)}
     </div>
    </div>
    <div className="configurator-image-tools"><p>{editorial?t("Select a detail","Sélectionner un détail"):t("Customise a piece","Personnaliser un élément")}</p><button className="config-markers-toggle" type="button" aria-pressed={!showMarkers} onClick={()=>setShowMarkers(v=>!v)}>{showMarkers?t("Hide markers","Masquer les repères"):t("Show markers","Afficher les repères")}</button><button className="config-fit-toggle" type="button" aria-pressed={fit} onClick={()=>{setMobileOptions(false);setFit(f=>!f)}}>{fit?t("Explore view","Explorer la vue"):t("Fit room","Afficher la pièce")}</button><button type="button" onClick={reset}>{t("Reset","Réinitialiser")}</button></div>
    <nav className="configurator-groups" aria-label={t("Design features","Éléments d’aménagement")}>{[...data.groups].sort((a,b)=>["sofa","table","wall","light","floor-lamp","accent-table"].indexOf(a.id)-["sofa","table","wall","light","floor-lamp","accent-table"].indexOf(b.id)).map(g=><button type="button" key={g.id} aria-pressed={g.id===active} onClick={()=>activate(g)}><span className="config-group-swatch" style={{background:picked(g).swatch}}/>{g.label}</button>)}</nav>
   </div>
   <aside className={"configurator-options"+(mobileOptions?" config-mobile-open":"")} aria-label={t("Design options","Options d’aménagement")}>
    <div className="config-options-heading"><div><p>{t("Make it yours","Personnalisez votre espace")} · {group.options.filter(o=>o.id!=="none").length} {group.id==="wall"?t("finishes","finitions"):t("models","modèles")}</p><h2>{group.label}</h2></div><button type="button" className="config-options-close" onClick={()=>setMobileOptions(false)} aria-label={t("Close design options","Fermer les options")}>{t("Close","Fermer")}</button></div>
    <div className={"config-option-list"+(hasComposite?" config-model-grid":"")} role="group" aria-label={group.label+t(" models and finishes"," · modèles et finitions")}>{group.options.map(o=><button type="button" key={o.id} aria-pressed={current.id===o.id} onClick={()=>select(group,o.id)} className="config-option">
     <span className={"config-option-swatch"+(o.product?" config-product-option":"")} style={{backgroundColor:o.product?"#f5f4f1":o.swatch,backgroundImage:o.id==="none"?"none":"url("+ (o.textureIndex!==undefined&&data.compositor?data.compositor.wallAtlas.src:o.product?.image??o.image??data.media.src)+")",backgroundPosition:o.textureIndex!==undefined?((o.textureIndex%3)*50)+"% "+Math.floor(o.textureIndex/3)*50+"%":o.product?"center":group.preview,backgroundSize:o.textureIndex!==undefined?"300% 300%":undefined}}/>
     <span className="config-option-copy"><strong>{o.label}</strong><small>{o.description}</small><small>{o.product?money(o.product.priceCents)+t(" reference"," (référence)"):o.allowanceCents!==undefined?money(o.allowanceCents)+t(" example allowance"," (estimation)"):o.id==="none"?t("Not included","Non inclus"):t("Quote required","Sur devis")}</small></span><span className="config-radio" aria-hidden="true">{current.id===o.id?"✓":""}</span>
    </button>)}</div>
    {current.product?<div className="config-reference"><p>{t("Matching catalogue reference","Référence du catalogue")}</p><a className="config-reference-link" href={current.product.href} target="_blank" rel="noopener noreferrer"><span className="config-reference-photo" style={{background:current.swatch}}><img key={current.product.image} src={current.product.image} alt={"Catalogue photo of "+current.product.title} onError={e=>{e.currentTarget.hidden=true}}/></span><div><strong>{current.product.title}</strong><span>{money(current.product.priceCents)}</span><small>{t("View product on YNOT ↗","Voir le produit sur YNOT ↗")}</small></div></a><p className="config-small">{t("AI concept preview; check exact product dimensions and finish. Catalogue price checked","Aperçu conceptuel IA ; vérifiez les dimensions et finitions réelles. Tarif du catalogue vérifié le")} {data.priceDate}; {t("availability and price may change.","prix et disponibilité susceptibles de changer.")}</p></div>:current.id==="none"?<div className="config-reference"><p>{t("Optional accent","Élément facultatif")}</p><strong>{t("Nothing selected","Aucun élément sélectionné")}</strong><p className="config-small">{t("Choose a model above to add it to your room and estimate.","Choisissez un modèle pour l’ajouter à votre espace.")}</p></div>:<div className="config-reference"><p>{t("Material finish","Finition du matériau")}</p><strong>{current.label}</strong><p className="config-small">{current.allowanceCents!==undefined?t("Example project allowance only. Confirm surface area, material specification and installation in a real quote.","Estimation indicative. Surface, matériau et pose à confirmer sur devis."):t("This finish is unpriced and excluded from the estimate. Request a reviewed project quote.","Cette finition est exclue de l’estimation. Demandez un devis détaillé.")}</p></div>}
   </aside>
  </div>
  <div className="configurator-quote-bar"><div className="configurator-total" aria-live="polite"><small>Indicative demo total · {changes} {changes===1?"change":"changes"}</small><strong>{money(total)}{unpricedFinish&&<sup> + finish</sup>}</strong><span>{unpricedFinish?"Finish quote required; not included in total":money(productSubtotal)+" catalogue references + "+money(allowances)+" example finish allowance"}</span></div><div className="configurator-quote-actions"><button type="button" onClick={reset} className="config-reset">Reset</button><button ref={quoteButton} type="button" className="config-quote-button" onClick={openQuote}>{editorial?t("Prepare design brief","Préparer mon brief"):t("Prepare quote","Préparer une estimation")}</button></div></div>
  <div className={"configurator-details"+(embedded?" config-embedded-details":"")}><p className="eyebrow">{t("A new way to explore design","Une autre manière d’explorer le design")}</p><h2>{t("From visual concept to catalogue.","Du concept visuel au catalogue.")}</h2><p>{data.notice}</p>{embedded?<Link href={fr?"/fr/configurateur":"/configurator"}>{t("Explore the full configurator","Découvrir le configurateur complet")}</Link>:<Link href={fr?"/fr":"/#immersive-experiences"}>{t("Back to Design Studio","Retour au Studio")}</Link>}</div>
  <dialog ref={dialog} className="configurator-dialog" aria-labelledby="configuration-summary-title" onClose={()=>quoteButton.current?.focus()} onClick={e=>{if(e.target===dialog.current)closeQuote()}}>
   <div className="config-dialog-inner"><header><p>YNOT / Studio</p><button aria-label={t("Close design quote","Fermer le brief")} type="button" onClick={closeQuote}>{t("Close","Fermer")}</button></header><h2 id="configuration-summary-title">{t("Your design brief","Votre brief de design")}</h2><p>{t("Review the options you have selected.","Vérifiez les options sélectionnées.")}</p>
   <div className="config-summary-list">{selected.map(({group,option})=><div key={group.id} className="config-summary-row"><span className="config-group-swatch" style={{background:option.swatch}}/><div><small>{group.label}</small><strong>{option.label}</strong>{option.product?<a href={option.product.href} target="_blank" rel="noopener noreferrer">{option.product.title} ↗</a>:<small>{option.id==="none"?"Not included":option.allowanceCents!==undefined?"Illustrative finish allowance":"Finish quote required"}</small>}</div><b>{!option.product&&option.id!=="none"&&option.allowanceCents===undefined?"Quote required":money(totalFor(option))}</b></div>)}</div>
   <div className="config-summary-total"><p>Catalogue references <strong>{money(productSubtotal)}</strong></p><p>Example finish allowance <strong>{unpricedFinish?"Quote required":money(allowances)}</strong></p><p>Indicative demo total <strong>{money(total)}{unpricedFinish?" + finish":""}</strong></p></div><p className="config-small">{data.notice}</p><div className="config-dialog-actions"><button type="button" onClick={download}>{t("Download brief","Télécharger le brief")}</button><button type="button" onClick={()=>void copy()}>{copied?t("Copied","Copié"):t("Copy brief","Copier le brief")}</button><Link href={fr?"/fr/contact?service=immersive":"/contact?from=configurator"} onClick={contact}>{t("Start project enquiry","Parlons de votre projet")}</Link></div><p className="config-small">{t("No enquiry is sent automatically.","Aucune demande n’est envoyée automatiquement.")}</p></div>
  </dialog>
 </section>
}
