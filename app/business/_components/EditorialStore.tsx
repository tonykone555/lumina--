"use client";
import {Fragment,useEffect,useRef,useState} from "react";
import styles from "./editorial-store.module.css";

export type EditorialProduct={id:string;title:string;image:string;category?:string;price?:number;currency?:string;description?:string;images?:string[]};
export type StoreTemplate="Editorial"|"Gallery"|"Boutique"|"Catalogue"|"Mosaic"|"Glass";
export const storeTemplates:readonly {id:StoreTemplate;label:string;description:string}[]=[
 {id:"Editorial",label:"Editorial",description:"Full-bleed imagery and an expressive mosaic."},
 {id:"Gallery",label:"Gallery",description:"A split feature with an orderly product gallery."},
 {id:"Boutique",label:"Boutique",description:"A compact, product-first shop."},
 {id:"Catalogue",label:"Catalogue",description:"Full-height furniture imagery with floating titles."},
 {id:"Mosaic",label:"Mosaic",description:"Wide architectural features and paired image-led tiles."},
 {id:"Glass",label:"Glass",description:"Translucent panels over a cinematic interior backdrop."}
];
export function normalizeStoreTemplate(value:unknown):StoreTemplate{return value==="Gallery"||value==="Boutique"||value==="Editorial"||value==="Catalogue"||value==="Mosaic"||value==="Glass"?value:"Editorial"}
export type EditorialDraft={name:string;theme:"Silver"|"Sand"|"Noir";template?:StoreTemplate;accent:string;about:string;contact?:string;products:EditorialProduct[]};
function money(value:number,currency="EUR"){try{return new Intl.NumberFormat("en-IE",{style:"currency",currency}).format(value)}catch{return `${value.toFixed(2)} ${currency}`}}
function previewPrice(p:EditorialProduct,illustrative=false){const hasPrice=typeof p.price==="number"&&Number.isFinite(p.price)&&p.price>=0;return {amount:hasPrice?p.price!:89+([...p.id].reduce((n,c)=>n+c.charCodeAt(0),0)%8)*15,currency:hasPrice?(p.currency||"EUR"):"EUR",label:hasPrice&&!illustrative?"Catalogue reference price":"Demo price"}}
function previewTotal(entries:{product:EditorialProduct;quantity:number}[],illustrative:boolean){const totals=new Map<string,number>();entries.forEach(({product,quantity})=>{const p=previewPrice(product,illustrative);totals.set(p.currency,(totals.get(p.currency)||0)+p.amount*quantity)});return [...totals].map(([currency,value])=>money(value,currency)).join(" + ")||money(0)}

function urlOk(url:string){return /^https:\/\//.test(url)}
function Picture({url,alt,eager=false}:{url:string;alt:string;eager?:boolean}){
 const [failed,setFailed]=useState(false);useEffect(()=>setFailed(false),[url]);
 return !failed&&urlOk(url)?<img src={url} alt={alt} loading={eager?"eager":"lazy"} decoding="async" referrerPolicy="no-referrer" onError={()=>setFailed(true)}/>:<div className={styles.imageFallback} role="img" aria-label={`${alt}: image unavailable`}>{alt}</div>;
}
export default function EditorialStore({draft,illustrative=false,initialProductId,storeSlug,featureImage}:{draft:EditorialDraft;illustrative?:boolean;initialProductId?:string;storeSlug?:string;featureImage?:string}){
 const [active,setActive]=useState<EditorialProduct|null>(null),[photo,setPhoto]=useState(0),[filter,setFilter]=useState(""),[category,setCategory]=useState("All"),[sort,setSort]=useState("featured"),[cartReady,setCartReady]=useState(false);
 const [view,setView]=useState<"product"|"cart"|"checkout"|null>(null),[cart,setCart]=useState<Record<string,number>>({});
 const [method,setMethod]=useState<"Card"|"Digital wallet">("Card"),[delivery,setDelivery]=useState<"Standard"|"Express">("Standard");
 const dialog=useRef<HTMLDialogElement>(null),collection=useRef<HTMLElement>(null),openedInitial=useRef(false);
 const template=normalizeStoreTemplate(draft.template),list=draft.products,groups=Array.from(new Set(list.map(p=>p.category).filter((x):x is string=>!!x))),hero=list[0];
 const items=list.filter(p=>(category==="All"||p.category===category)&&p.title.toLowerCase().includes(filter.trim().toLowerCase()));
 if(sort!=="featured")items.sort((a,b)=>{const ap=previewPrice(a,illustrative),bp=previewPrice(b,illustrative);return ap.currency.localeCompare(bp.currency)||(sort==="low"?ap.amount-bp.amount:bp.amount-ap.amount)});
 useEffect(()=>{if(!storeSlug)return;try{const raw=JSON.parse(localStorage.getItem("ynot-shop-cart:"+storeSlug)||"{}");const clean:Record<string,number>={};for(const p of list){const n=raw?.[p.id];if(Number.isInteger(n)&&n>0&&n<=99)clean[p.id]=n}setCart(clean)}catch{}setCartReady(true)},[storeSlug]);
 useEffect(()=>{if(storeSlug&&cartReady)try{localStorage.setItem("ynot-shop-cart:"+storeSlug,JSON.stringify(cart))}catch{}},[cart,storeSlug,cartReady]);
 const curatedMosaic=template==="Mosaic"&&category==="All"&&sort==="featured"&&!filter.trim()&&items.length>0;
 const themedStory=template==="Mosaic"||template==="Catalogue"||template==="Glass";
 const backdrop=(template==="Mosaic"||template==="Glass")&&featureImage?featureImage:hero?.image;
 const galleries=active?Array.from(new Set([active.image,...(active.images||[])])):[];
 const entries=list.filter(p=>cart[p.id]>0).map(product=>({product,quantity:cart[product.id]})),count=entries.reduce((n,e)=>n+e.quantity,0),subtotal=previewTotal(entries,illustrative);
 const activePrice=active?previewPrice(active,illustrative):null;
 useEffect(()=>{if(!illustrative||!initialProductId||openedInitial.current)return;const product=list.find(p=>p.id===initialProductId);if(product){openedInitial.current=true;setPhoto(0);setActive(product);setView("product")}},[illustrative,initialProductId,list]);
 useEffect(()=>{if(view&&dialog.current&&!dialog.current.open)dialog.current.showModal();else if(!view&&dialog.current?.open)dialog.current.close();if(view&&dialog.current){dialog.current.scrollTop=0;dialog.current.style.setProperty("--product-reveal","100%");dialog.current.style.setProperty("--product-photo-shift","0%")}},[view]);
 useEffect(()=>{if(active&&!list.some(p=>p.id===active.id)){setActive(null);setView(v=>v==="product"?null:v)}},[list,active]);
 function open(p:EditorialProduct){setPhoto(0);setActive(p);setView("product");if(dialog.current){dialog.current.scrollTop=0;dialog.current.style.setProperty("--product-reveal","100%");dialog.current.style.setProperty("--product-photo-shift","0%")}}
 function selectPhoto(i:number){setPhoto(i);if(dialog.current){dialog.current.scrollTop=0;dialog.current.style.setProperty("--product-reveal","100%");dialog.current.style.setProperty("--product-photo-shift","0%")}}
 function revealBackground(el:HTMLDialogElement){if(view!=="product")return;const p=Math.min(1,Math.max(0,el.scrollTop)/Math.max(1,el.clientHeight*.65));el.style.setProperty("--product-reveal",`${(1-p)*100}%`);el.style.setProperty("--product-photo-shift",`${-p*13}%`)}
 function quantity(id:string,delta:number){setCart(previous=>{const next={...previous};const value=Math.max(0,Math.min(99,(previous[id]||0)+delta));if(value)next[id]=value;else delete next[id];return next})}
 function close(){setView(null);setActive(null)}
 function remove(id:string){setCart(previous=>{const next={...previous};delete next[id];return next})}
 return <div className={styles.store} data-theme={draft.theme.toLowerCase()} data-template={template.toLowerCase()} style={{"--store-accent":draft.accent,...(template==="Glass"&&backdrop?{"--glass-image":`url(${JSON.stringify(backdrop)})`}:{})} as React.CSSProperties} aria-label={`${template} storefront preview`}>
  <div className={styles.storeNav}><strong>{draft.name.trim()||"YOUR BRAND"}</strong><button onClick={()=>collection.current?.scrollIntoView({behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"start"})}>Collection</button><button className={styles.navCart} onClick={()=>setView("cart")} aria-label={`Open demo cart, ${count} items`}>Bag ({count})</button></div>
  {template!=="Catalogue"&&<section className={styles.hero} data-has-image={!!hero}>
   {hero&&template!=="Boutique"&&<div className={styles.heroImage}><Picture url={backdrop||hero.image} alt={backdrop===featureImage?"Concept interior with natural timber and woodland views":hero.title} eager/></div>}
   <div className={styles.heroText}><span>{template==="Gallery"?"THE GALLERY":template==="Boutique"?"THE SHOP":"THE COLLECTION"}</span><h2>{draft.name.trim()||(template==="Gallery"?"Designed to be discovered.":template==="Boutique"?"Find your next favourite.":"Objects, considered.")}</h2>{template!=="Mosaic"&&<p>{draft.about.trim()||"A considered collection for the way you live."}</p>}<button onClick={()=>collection.current?.scrollIntoView({behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"start"})}>{template==="Boutique"?"Browse the shop":template==="Gallery"?"View the gallery":"Explore the edit"}</button></div>
  </section>}
  <section ref={collection} className={styles.collection}><div className={styles.collectionIntro}><div><small>{illustrative?"ILLUSTRATIVE SHOWCASE":"YOUR SELECTED COLLECTION"}</small><h3>{template==="Boutique"?"Shop the collection.":template==="Gallery"||template==="Catalogue"?"The collection.":"Discover the details."}</h3></div><label className={styles.filter}>Search collection<input value={filter} onChange={e=>setFilter(e.target.value)} placeholder="Search objects"/></label></div>
   {(storeSlug||template==="Catalogue"||template==="Mosaic"||template==="Glass")&&<div className={styles.storeFilters}><div role="group" aria-label="Collections">{["All",...groups].map(g=><button type="button" key={g} aria-pressed={category===g} onClick={()=>setCategory(g)}>{g}</button>)}</div><label>Sort <select value={sort} onChange={e=>setSort(e.target.value)}><option value="featured">Featured</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option></select></label></div>}
   <div className={styles.mosaic} data-editorial-grid={curatedMosaic}>{items.map((p,i)=>{
    const feature=curatedMosaic&&i%5===0;
    const tail=curatedMosaic?(items.length-1)%5:items.length%4;
    const tailStart=items.length-tail;
    const endSpan=template==="Mosaic"&&!feature&&tail>0&&i>=tailStart?(tail===1?4:tail===2?2:tail===3&&i===items.length-1?2:1):1;
    return <Fragment key={p.id}><button type="button" className={styles.tile} data-feature={template==="Editorial"&&i%5===0||feature} data-end-span={endSpan} data-last-wide={template==="Mosaic"&&!feature&&i===items.length-1&&tail%2===1} onClick={()=>open(p)} aria-label={`View ${p.title}`}><div className={styles.tileImage}><Picture url={p.image} alt={p.title}/></div><div className={styles.tileCaption}><span>{p.title}</span>{template==="Catalogue"||template==="Mosaic"?<small>{p.category||"Objects"}</small>:<small>{money(previewPrice(p,illustrative).amount,previewPrice(p,illustrative).currency)} <span className={styles.priceLabel}>{previewPrice(p,illustrative).label}</span></small>}</div></button>
    {feature&&<div className={styles.mosaicText} data-tone={i===0?"ivory":i%10===5?"stone":"charcoal"}>{i===0?<><small>THE COLLECTION</small><h3>{draft.name.trim()||"Objects, considered."}</h3><p>{draft.about.trim()||"Discover the objects in this collection."}</p></>:i===5?<><small>EXPLORE</small><h3>By collection.</h3><div className={styles.mosaicCategories}>{groups.length?groups.map(g=><button type="button" key={g} onClick={()=>{setCategory(g);collection.current?.scrollIntoView({block:"start",behavior:"auto"})}}>{g}</button>):<span>{items.length} objects</span>}</div></>:<><small>{p.category||"THE EDIT"}</small><h3>{p.title}</h3><p>{p.description? p.description.slice(0,200)+(p.description.length>200?"…":""):"Explore this object in detail."}</p><button type="button" className={styles.textLink} onClick={()=>open(p)}>View object</button></>}</div>}</Fragment>
   })}</div>
   {!items.length&&<p className={styles.empty}>{list.length?"No objects match this search.":"Select products to create your collection."}</p>}
  </section>
  <footer className={styles.storeFooter}><small>{draft.name.trim()||"YOUR BRAND"}</small><p>{draft.contact||"Designed with YNOT Business"}</p><span>{illustrative?"Illustrative store preview. Prices and checkout are demonstrations only.":"Private store draft · Product references only. Payments and fulfilment not enabled."}</span></footer>
  <dialog ref={dialog} className={styles.dialog} data-theme={draft.theme.toLowerCase()} data-template={template.toLowerCase()} data-view={view||undefined} onClose={close} onScroll={e=>revealBackground(e.currentTarget)} onClick={e=>{if(e.target===e.currentTarget)close()}} aria-label={view==="product"?(active?.title||"Product details"):view==="cart"?"Demo shopping bag":"Demo checkout"}>
   <div className={styles.dialogInner}>
    <div className={styles.journeyNav}><span>{draft.name.trim()||"YOUR BRAND"} <small>STORE PREVIEW</small></span><button className={styles.close} onClick={close} aria-label="Close storefront preview">{view==="product"?"×":"Close"}</button></div>
    {view==="product"&&active&&activePrice&&<div className={styles.productPage}>
     <div className={styles.productGallery} aria-label="Full product image"><div className={styles.detailImage}><Picture url={galleries[photo]||active.image} alt={active.title} eager/></div></div>
     <section className={styles.productStory} data-story-grid={themedStory} aria-label="Product information">
      <div className={styles.detailCopy}><small>{active.category||"OBJECT DETAILS"}</small><h3>{active.title}</h3>
       <p>{active.description||"Explore this object in the collection. Product photography, specifications and customer-facing details can be tailored before launch."}</p>
       {galleries.length>1&&<div className={styles.additionalViews}><small>ADDITIONAL VIEWS</small><div className={styles.thumbs}>{galleries.map((u,i)=><button type="button" key={u} onClick={()=>selectPhoto(i)} aria-pressed={i===photo} aria-label={"Show full image "+(i+1)}><Picture url={u} alt={active.title+" view "+(i+1)}/></button>)}</div></div>}
       <p className={styles.note}>{illustrative?"Illustrative example. Product details, availability and selling terms must be confirmed before launch.":"Discovery candidate. Check price, stock, supply and resale rights before offering it for sale."}</p>
      </div>
      {themedStory&&<div className={styles.storyVisual}><div className={styles.storyDetailImage} data-crop={galleries.length===1}><Picture url={galleries.length>1?galleries.find(u=>u!==galleries[photo])||active.image:active.image} alt={galleries.length>1?active.title+" additional photograph":active.title+" detail crop"}/></div><div className={styles.storyCategory}><small>{galleries.length>1?"ANOTHER VIEW":"A CLOSER LOOK"}</small><h4>{active.category||"Objects"}</h4><span>{draft.name.trim()||"Your collection"}</span></div></div>}
      <div className={styles.productPurchase}>
       <div className={styles.productPrice}><span>{activePrice.label}</span>{money(activePrice.amount,activePrice.currency)}</div>
       <div className={styles.productActions}><button type="button" className={styles.primary} onClick={()=>{quantity(active.id,1);setView("cart")}}>Add to demo bag</button><button type="button" className={styles.secondary} onClick={()=>setView("cart")}>View bag ({count})</button></div>
       <p className={styles.note}>Preview only. No order is placed.</p>
      </div>
     </section>
    </div>}
    {view==="cart"&&<section className={styles.journeyPage}><small>YOUR COLLECTION</small><h3>Shopping bag.</h3><p className={styles.note}>Demo cart. Prices are illustrative or catalogue references, not final selling prices.</p>
     {!entries.length?<div className={styles.cartEmpty}><p>Your shopping bag is empty.</p><button className={styles.primary} onClick={close}>Continue browsing</button></div>:<>
      <div className={styles.cartItems}>{entries.map(({product,quantity:qty})=>{const p=previewPrice(product,illustrative);return <article className={styles.cartRow} key={product.id}><button className={styles.cartPhoto} onClick={()=>open(product)} aria-label={`View ${product.title}`}><Picture url={product.image} alt={product.title}/></button><div className={styles.cartInfo}><strong>{product.title}</strong><span>{money(p.amount,p.currency)} · {p.label}</span><div className={styles.cartControls}><button type="button" onClick={()=>quantity(product.id,-1)} aria-label={`Decrease quantity of ${product.title}`}>−</button><output aria-label={`Quantity of ${product.title}`}>{qty}</output><button type="button" onClick={()=>quantity(product.id,1)} aria-label={`Increase quantity of ${product.title}`} disabled={qty>=99}>+</button><button type="button" className={styles.remove} onClick={()=>remove(product.id)}>Remove</button></div></div><strong className={styles.lineTotal}>{money(p.amount*qty,p.currency)}</strong></article>})}</div>
      <div className={styles.summary}><div><span>Demo subtotal</span><strong aria-live="polite">{subtotal}</strong></div><p className={styles.note}>Shipping, taxes and availability are not calculated in this preview.</p><button className={styles.primary} onClick={()=>setView("checkout")}>Preview checkout</button><button className={styles.secondary} onClick={close}>Continue browsing</button></div>
     </>}
    </section>}
    {view==="checkout"&&<section className={styles.journeyPage}><small>CHECKOUT DEMONSTRATION</small><h3>Complete your order.</h3><p className={styles.demoNotice}>This is a visual checkout preview only. No personal details, payment information or money are collected.</p>
     <div className={styles.checkoutGrid}><div className={styles.checkoutFields}><h4>Delivery</h4><div className={styles.deliveryPreview}>Customer address <span>Not collected in preview</span></div><fieldset><legend>Delivery method</legend>{(["Standard","Express"] as const).map(x=><label key={x} className={styles.method}><input type="radio" name="delivery-preview" checked={delivery===x} onChange={()=>setDelivery(x)}/><span>{x} delivery<small>Cost to confirm</small></span></label>)}</fieldset>
     <fieldset><legend>Payment method</legend>{(["Card","Digital wallet"] as const).map(x=><label className={styles.method} key={x}><input type="radio" name="payment-preview" checked={method===x} onChange={()=>setMethod(x)}/><span>{x}<small>{x==="Card"?"Payment provider at launch":"Wallet availability at launch"}</small></span></label>)}</fieldset>
     <div className={styles.paymentMock}><strong>{method==="Card"?"Card payment":"Digital wallet"}</strong><span>Payment layout preview · not connected</span>{method==="Card"?<div className={styles.cardMock} aria-hidden="true"><div><small>Cardholder name</small><span>Full name</span></div><div><small>Card number</small><span>•••• &nbsp; •••• &nbsp; •••• &nbsp; ••••</span></div><div className={styles.cardMockRow}><div><small>Expiry date</small><span>MM / YY</span></div><div><small>Security code</small><span>•••</span></div></div></div>:<div className={styles.walletMock} aria-hidden="true">Digital wallet checkout</div>}<span>Illustrative fields only. No payment information entered.</span></div></div>
     <div className={styles.orderPanel}><h4>Order summary</h4>{entries.map(({product,quantity:qty})=>{const p=previewPrice(product,illustrative);return <div className={styles.orderLine} key={product.id}><div className={styles.orderImage}><Picture url={product.image} alt={product.title}/></div><span>{product.title}<small>Qty {qty}</small></span><strong>{money(p.amount*qty,p.currency)}</strong></div>})}<div className={styles.summary}><div><span>Demo total</span><strong>{subtotal}</strong></div><div><span>Delivery &amp; tax</span><span>To confirm</span></div><button className={styles.primary} disabled>Place order (preview only)</button><p className={styles.note}>Payments are disabled. This demo never places an order.</p><button className={styles.secondary} onClick={()=>setView("cart")}>Back to shopping bag</button></div></div></div>
    </section>}
   </div>
  </dialog>
 </div>
}
