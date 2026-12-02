"use client";

import {Fragment,useEffect,useMemo,useRef,useState} from "react";
import {createPortal} from "react-dom";
import {ChevronDown,ShoppingBag,Sparkles,X,ExternalLink} from "lucide-react";
import "./ProductDetailModalV2.css";
import {originalMp4, originalPoster, ynotOriginals} from "@/lib/catalog/ynot-originals";
import ProductAiMotion from "./ProductAiMotion";
import ProductVideoRail from "./ProductVideoRail";

type Variant={
  id:string;label:string;price:number|null;currency?:string;image?:string;images?:string[];url?:string;available:boolean;
};
export type ProductDetailV2Product={
  id:string;variantId?:string;title:string;brand?:string;price:number|null;currency?:string;image:string;images?:string[];
  url?:string;source?:string;description?:string;variants?:Variant[];tags?:string[];
};
type Props={
  product:ProductDetailV2Product;
  similar:ProductDetailV2Product[];
  liked:boolean;
  checkoutBusy?:boolean;
  checkoutError?:string;
  visualSimilarLoading?:boolean;
  onClose:()=>void;
  onImage:(src:string)=>void;
  onSave:()=>void;
  onOpenProduct:(product:ProductDetailV2Product)=>void;
  onSwipeProduct:(direction:-1|1)=>void;
  onMore:(direction:"More like this"|"Cheaper"|"More premium")=>void;
  onSelectVariant:(variant:Variant)=>void;
};

function money(product:ProductDetailV2Product){
  if(product.price==null)return"";
  try{return new Intl.NumberFormat(undefined,{style:"currency",currency:product.currency||"EUR",maximumFractionDigits:0}).format(product.price)}
  catch{return String(product.price)}
}
function clean(value:string){return String(value||"").replace(/\s+/g," ").trim()}
function sourceKind(product:ProductDetailV2Product){
  const s=String(product.source||"").toLowerCase();
  if(s.includes("ebay"))return"YNOT · Marketplace";
  return"YNOT · Commerce";
}
function media(product:ProductDetailV2Product){
  return [...new Set<string>([
    product.image,
    ...(product.images||[]),
    ...(product.variants||[]).flatMap(v=>[v.image,...(v.images||[])])
  ].filter(Boolean) as string[])];
}
function descriptionSections(value:string){
  const raw=String(value||"").replace(/\r/g,"").replace(/<br\s*\/?\s*>/gi,"\n").replace(/<\/(?:p|div|li|h[1-6])\s*>/gi,"\n").replace(/<[^>]+>/g," ").replace(/&nbsp;/gi," ").replace(/&amp;/gi,"&").trim();
  if(!raw)return [];
  const paragraphs=raw.split(/\n\s*\n+|\n+/).map(x=>x.replace(/\s+/g," ").trim()).filter(Boolean);
  const result:string[]=[];
  for(const paragraph of paragraphs){
    const sentences=paragraph.match(/[^.!?]+(?:[.!?]+[”’"']*|$)/g)||[paragraph];
    let block="";
    for(const sentence of sentences){
      const part=sentence.trim();
      if(!part)continue;
      if(block&&(block.length+part.length+1>360||block.split(/(?<=[.!?])\s+/).length>=2)){result.push(block.trim());block="";}
      block=block?block+" "+part:part;
    }
    if(block.trim())result.push(block.trim());
  }
  return result.length?result:[raw];
}
function usableVariants(product:ProductDetailV2Product){
  const seen=new Set<string>();
  return (product.variants||[]).filter(v=>{
    const label=clean(v.label);
    const k=label.toLowerCase();
    if(!v.id||!label||/^default(?: title)?$|^option$/i.test(label)||seen.has(k))return false;
    seen.add(k);return true;
  });
}

export default function ProductDetailModalV2({
  product,similar,liked,checkoutBusy,checkoutError,visualSimilarLoading,onClose,onImage,onSave,onOpenProduct,onSwipeProduct,onMore,onSelectVariant
}:Props){
  const [descriptionOpen,setDescriptionOpen]=useState(false);
  const [optionsOpen,setOptionsOpen]=useState(false);
  const [bundleQty,setBundleQty]=useState<1|2>(1);
  const swipeRef=useRef<{x:number;y:number;blocked:boolean}|null>(null);
  useEffect(()=>{
    document.documentElement.classList.add("ynot-pv2-open");
    document.body.classList.add("ynot-pv2-open");
    const purge=()=>{
      document.querySelectorAll(".ynot-pv2 .ynot-force-about-section,.ynot-pv2 [data-ynot-force-about='true'],.ynot-pv2 .ynot-force-extras").forEach(node=>node.remove());
    };
    purge();
    const observer=new MutationObserver(purge);
    observer.observe(document.body,{subtree:true,childList:true});
    return()=>{
      observer.disconnect();
      document.documentElement.classList.remove("ynot-pv2-open");
      document.body.classList.remove("ynot-pv2-open");
    };
  },[]);
  const images=useMemo(()=>media(product),[product]);
  const variants=useMemo(()=>usableVariants(product),[product]);
  const activeIndex=Math.max(0,images.findIndex(src=>src===product.image));
  const activeVariant=variants.find(v=>v.id===product.variantId);
  const lastGalleryPointer=useRef(0);
  const activateImage=(src:string,e?:React.SyntheticEvent)=>{
    if(!src)return;
    e?.preventDefault();
    e?.stopPropagation();
    lastGalleryPointer.current=Date.now();
    onImage(src);
  };
  const cycleImage=(e?:React.SyntheticEvent)=>{
    if(images.length<2)return;
    activateImage(images[(activeIndex+1)%images.length],e);
  };
  const checkoutWithKlarna=()=>{
    window.dispatchEvent(new CustomEvent("ynot:checkout-product-klarna",{detail:{product,quantity:bundleQty,discountPercent:bundleQty===2?15:0}}));
  };
  const touchStart=(e:React.TouchEvent<HTMLElement>)=>{
    const target=e.target as HTMLElement;
    const blocked=Boolean(target.closest("button,a,input,.ynot-pv2-thumbs,.ynot-pv2-similar-track,.ynot-pv2-options"));
    const touch=e.touches[0];
    swipeRef.current=touch?{x:touch.clientX,y:touch.clientY,blocked}:null;
  };
  const touchEnd=(e:React.TouchEvent<HTMLElement>)=>{
    const start=swipeRef.current;swipeRef.current=null;
    if(!start||start.blocked)return;
    const touch=e.changedTouches[0];if(!touch)return;
    const dx=touch.clientX-start.x,dy=touch.clientY-start.y;
    if(Math.abs(dx)>=64&&Math.abs(dx)>Math.abs(dy)*1.25)onSwipeProduct(dx<0?1:-1);
  };

  const original=ynotOriginals.find(clip=>clip.productId===product.id);
  return <div className="ynot-pv2-backdrop" role="presentation" onClick={onClose}>
    <aside className="ynot-pv2" data-ynot-product={JSON.stringify(product)} role="dialog" aria-modal="true" aria-label={clean(product.title)} onClick={e=>e.stopPropagation()} onTouchStart={touchStart} onTouchEnd={touchEnd}>
      <button className="ynot-pv2-close" onClick={onClose} aria-label="Close product"><X/></button>

      <section className="ynot-pv2-gallery">
        <button className="ynot-pv2-hero" type="button" onClick={cycleImage} aria-label={images.length>1?"Show next product image":"Product image"}>
          <img src={product.image} alt={clean(product.title)} draggable={false}/>
          {!original&&<ProductAiMotion product={product}/>}
          {images.length>1&&<span className="ynot-pv2-images-button" aria-hidden="true">Images · {activeIndex+1}/{images.length}</span>}
        </button>
        {images.length>1&&<div className="ynot-pv2-thumbs" aria-label="Product images">
          {images.map((src,index)=><button key={src} className={src===product.image?"active":""} onClick={e=>activateImage(src,e)} aria-label={`View image ${index+1}`}>
            <img src={src} alt="" draggable={false}/>
          </button>)}
        </div>}
        {images.length>1&&<div className="ynot-pv2-dots" aria-hidden="true">
          {images.slice(0,8).map((_,index)=><i key={index} className={index===activeIndex?"active":""}/>)}
        </div>}
      </section>

      <section className="ynot-pv2-reviews">
        <h3>Reviews</h3>
        <div className="ynot-pv2-bundle">
          <button className={bundleQty===1?"active":""} onClick={()=>setBundleQty(1)}>
            <span><b>1 item</b><small>Standard price</small></span>
            <strong>{money(product)}</strong>
          </button>
          <button className={bundleQty===2?"active":""} onClick={()=>setBundleQty(2)}>
            <span><b>2 items</b><small>Bundle · 15% off</small></span>
            <strong>{product.price!=null?money({...product,price:Math.round(product.price*2*.85*100)/100}):""}</strong>
          </button>
        </div>
      </section>

      {Number(product.price||0)>=200&&<div className="ynot-pv2-flexpay"><span className="ynot-pv2-flexpay-badge" aria-hidden="true">✹</span><b>Flexible payment</b></div>}

      <section className="ynot-pv2-similar">
        <div className="ynot-pv2-section-label"><Sparkles/><span>{visualSimilarLoading?"Finding similar picks…":"Similar picks"}</span></div>
        <div className="ynot-pv2-similar-track">
          {similar.map(item=><button key={item.id} className="ynot-pv2-similar-card" onClick={()=>onOpenProduct(item)}>
            <img src={item.image} alt=""/>
            <span><b>{item.brand||"Independent store"}</b><small>{clean(item.title)}</small><em>{money(item)}</em></span>
          </button>)}
        </div>
      </section>

      {original&&<section aria-label="YNOT product film" style={{padding:"4px 18px 16px"}}>
        <h3 style={{fontSize:14,margin:"0 0 8px"}}>YNOT product film</h3>
        <video key={original.id} src={originalMp4(original.id)} poster={originalPoster(original.id)}
          aria-label={original.title+" product video"} controls playsInline muted preload="none"
          style={{width:"100%",maxHeight:"min(52vh,400px)",objectFit:"contain",background:"#171714",borderRadius:12}}/>
      </section>}
      <section className="ynot-pv2-video-rail" style={{padding:"4px 18px 12px"}}>
        <ProductVideoRail product={product} maxItems={6}/>
      </section>

      <section className="ynot-pv2-info">
        <small className="ynot-pv2-brand">{product.brand||"Independent store"}</small>
        <span className="ynot-pv2-source">{sourceKind(product)}</span>
        <h2>{clean(product.title)}</h2>
        <strong>{money(product)}</strong>

        {variants.length>0&&<button className="ynot-pv2-option" onClick={()=>setOptionsOpen(true)}>
          <span>{activeVariant?.label||"Choose option"}</span><ChevronDown/>
        </button>}

        <div className="ynot-pv2-actions">
          <button className="ynot-pv2-bag ynot-pv2-shop" type="button" disabled={checkoutBusy} data-bundle-quantity={bundleQty} data-bundle-discount={bundleQty===2?"15":"0"} data-ynot-cta-label="SHOP" onClick={()=>window.dispatchEvent(new CustomEvent("ynot:add-product-to-bag",{detail:{product,quantity:bundleQty,discountPercent:bundleQty===2?15:0}}))}>
            <ShoppingBag/><span>SHOP</span>
          </button>
          <button className="ynot-pv2-klarna" type="button" disabled={checkoutBusy} aria-label="Checkout with Klarna" data-payment-method="klarna" data-bundle-quantity={bundleQty} data-bundle-discount={bundleQty===2?"15":"0"} onClick={checkoutWithKlarna}>
            <span className="ynot-pv2-klarna-mark">Klarna.</span>
          </button>
        </div>

        <div className="ynot-pv2-directions">
          <button onClick={()=>onMore("More like this")}>More like this <small>Y</small></button>
          <button onClick={()=>onMore("Cheaper")}>Cheaper <small>Y</small></button>
          <button onClick={()=>onMore("More premium")}>More premium <small>Y</small></button>
        </div>

        {checkoutError&&<p className="ynot-pv2-error">{checkoutError}. You have not been charged.</p>}

        <button className={`ynot-pv2-description-toggle ${descriptionOpen?"active":""}`} onClick={()=>setDescriptionOpen(v=>!v)}>
          Description {descriptionOpen?"−":"+"}
        </button>
        {descriptionOpen&&<div className="ynot-pv2-description">
          {descriptionSections(product.description||("Discover more details about "+clean(product.title)+".")).map((section,index,sections)=><Fragment key={index}>
            <div className="ynot-pv2-description-block">
              {index>0&&<h4>{index===1?"Product details":index===2?"Designed with details in mind":"More to discover"}</h4>}
              <p>{section}</p>
            </div>
            {index < sections.length-1 && images.length>0 && <button className="ynot-pv2-description-image" type="button" onClick={()=>activateImage(images[(index+1)%images.length])} aria-label={"View product image "+((index+1)%images.length+1)}>
              <img src={images[(index+1)%images.length]} alt={clean(product.title)+" — product detail "+(index+1)} loading="lazy"/>
            </button>}
          </Fragment>)}
          {product.url&&<a href={product.url} target="_blank" rel="noopener noreferrer">Original product <ExternalLink/></a>}
        </div>}
      </section>

      {optionsOpen&&typeof document!=="undefined"&&createPortal(
        <div className="ynot-pv2-options-backdrop" onClick={()=>setOptionsOpen(false)}>
          <section className="ynot-pv2-options" role="dialog" aria-modal="true" aria-label="Choose a variant" onClick={e=>e.stopPropagation()}>
            <header><div><small>PRODUCT OPTIONS</small><h3>Choose a variant</h3></div><button onClick={()=>setOptionsOpen(false)} aria-label="Close options"><X/></button></header>
            <div className="ynot-pv2-options-list">
              {variants.map(v=><button key={v.id} disabled={!v.available} className={v.id===product.variantId?"active":""} onClick={()=>{onSelectVariant(v);setOptionsOpen(false)}}>
                {v.image&&<img src={v.image} alt=""/>}<span><b>{v.label}</b>{v.price!=null&&<small>{money({...product,price:v.price,currency:v.currency||product.currency})}</small>}</span>
              </button>)}
            </div>
          </section>
        </div>,
        document.body
      )}
    </aside>
  </div>
}
