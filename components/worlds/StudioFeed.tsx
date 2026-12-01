"use client";

import {useCallback,useEffect,useMemo,useRef,useState} from "react";
import Link from "next/link";
import {createPortal} from "react-dom";
import {ArrowLeft,ArrowUpRight,Bookmark,Check,ChevronDown,ChevronUp,Share2} from "lucide-react";
import "./StudioFeed.css";
import {YNOT_VISUAL_WORLDS} from "@/lib/visual/expanded-world-taxonomy";

type Variant={id?:string;label?:string;image?:string;images?:string[]};
type Product={variants?:Variant[];id:string;title:string;brand:string;price:number;image:string;sourceUrl:string;category:string;description?:string;images?:string[];score?:number};
type Category="all"|"featured"|"home"|"fashion"|"beauty"|"tech"|"fitness"|"jewelry"|"kitchen"|"outdoor"|"pets"|"travel"|"kids"|"auto"|"electric"|"sports";
const tabs:{key:Category;label:string}[]=[
 {key:"all",label:"For you"},{key:"featured",label:"Best finds"},{key:"home",label:"Home"},{key:"fashion",label:"Fashion"},{key:"beauty",label:"Beauty"},{key:"tech",label:"Tech"},{key:"fitness",label:"Fitness"},{key:"jewelry",label:"Jewelry"},{key:"kitchen",label:"Kitchen"},{key:"outdoor",label:"Outdoor"},{key:"pets",label:"Pets"},{key:"travel",label:"Travel"},{key:"kids",label:"Kids"},{key:"auto",label:"Auto"},{key:"electric",label:"Electric"},{key:"sports",label:"Sports"}
];
type NavStep="categories"|"types"|"styles";
type Subtype={key:string;label:string;test:(title:string)=>boolean};
const subtypeGroups:Record<string,Subtype[]>={
 electric:[{key:"e-bikes",label:"E-bikes",test:t=>/ebike|e-bike|electric bicycle/i.test(t)},{key:"scooters",label:"Scooters",test:t=>/scooter/i.test(t)},{key:"electric-ride",label:"Electric ride",test:t=>/dirt bike|motorcycle|board|efoil|surfboard|electric/i.test(t)}],
 sports:[{key:"football",label:"Football",test:t=>/football|soccer/i.test(t)},{key:"basketball",label:"Basketball",test:t=>/basketball/i.test(t)},{key:"tennis",label:"Tennis",test:t=>/tennis|racket/i.test(t)},{key:"equipment",label:"Equipment",test:t=>/sport|training|ball|equipment/i.test(t)}],
 "home":[
  {key:"lighting",label:"Lighting",test:t=>/pendant|lamp|light|chandelier|fixture/i.test(t)},
  {key:"chairs",label:"Chairs",test:t=>/chair|armchair|recliner|stool/i.test(t)},
  {key:"sofas",label:"Sofas",test:t=>/sofa|couch|loveseat|sectional/i.test(t)},
  {key:"tables",label:"Tables",test:t=>/table|console|desk/i.test(t)},
  {key:"d-cor",label:"Décor",test:t=>/rug|mirror|vase|decor|shelf|cabinet|bed|ottoman/i.test(t)},
 ],
 "fashion":[
  {key:"dresses",label:"Dresses",test:t=>/dress|gown|jumpsuit/i.test(t)},
  {key:"tops",label:"Tops",test:t=>/shirt|blouse|tee|sweater|cardigan|hoodie/i.test(t)},
  {key:"trousers",label:"Trousers",test:t=>/trouser|pant|jean|skirt|shorts/i.test(t)},
  {key:"outerwear",label:"Outerwear",test:t=>/coat|jacket|blazer/i.test(t)},
  {key:"shoes",label:"Shoes",test:t=>/shoe|sneaker|boot|sandal/i.test(t)},
  {key:"bags",label:"Bags",test:t=>/handbag|bag|tote|purse/i.test(t)},
 ],
 "beauty":[
  {key:"skincare",label:"Skincare",test:t=>/serum|moisturiz|skincare|face cream|sunscreen/i.test(t)},
  {key:"makeup",label:"Makeup",test:t=>/lipstick|mascara|foundation|concealer|makeup|blush/i.test(t)},
  {key:"hair",label:"Hair",test:t=>/shampoo|conditioner|hair|curler/i.test(t)},
  {key:"fragrance",label:"Fragrance",test:t=>/perfume|fragrance|eau de/i.test(t)},
 ],
 "tech":[
  {key:"audio",label:"Audio",test:t=>/headphone|earbud|speaker|audio/i.test(t)},
  {key:"phones",label:"Phones",test:t=>/phone|smartphone/i.test(t)},
  {key:"wearables",label:"Wearables",test:t=>/smartwatch|smart watch|wearable/i.test(t)},
  {key:"cameras",label:"Cameras",test:t=>/camera|lens/i.test(t)},
  {key:"computing",label:"Computing",test:t=>/laptop|tablet|keyboard|monitor|computer|projector/i.test(t)},
 ],
 "fitness":[
  {key:"training",label:"Training",test:t=>/dumbbell|kettlebell|resistance|training|weight/i.test(t)},
  {key:"yoga",label:"Yoga",test:t=>/yoga|pilates|mat/i.test(t)},
  {key:"running",label:"Running",test:t=>/running|sneaker|shoe/i.test(t)},
  {key:"gym-gear",label:"Gym gear",test:t=>/gym|sport|fitness|exercise/i.test(t)},
 ],
 "jewelry":[
  {key:"necklaces",label:"Necklaces",test:t=>/necklace|pendant/i.test(t)},
  {key:"earrings",label:"Earrings",test:t=>/earring/i.test(t)},
  {key:"rings",label:"Rings",test:t=>/ring/i.test(t)},
  {key:"bracelets",label:"Bracelets",test:t=>/bracelet/i.test(t)},
  {key:"other-jewelry",label:"Other jewelry",test:t=>/jewel|gemstone/i.test(t)},
 ],
 "kitchen":[
  {key:"coffee",label:"Coffee",test:t=>/coffee|espresso/i.test(t)},
  {key:"appliances",label:"Appliances",test:t=>/air fryer|kettle|blender|mixer|toaster/i.test(t)},
  {key:"dinnerware",label:"Dinnerware",test:t=>/plate|cup|dinnerware|mug|ceramic/i.test(t)},
  {key:"cookware",label:"Cookware",test:t=>/pot|pan|cookware|cast iron|cooking/i.test(t)},
 ],
 "outdoor":[
  {key:"outdoor-furniture",label:"Outdoor furniture",test:t=>/patio|outdoor|pergola|lounge/i.test(t)},
  {key:"lighting",label:"Lighting",test:t=>/lamp|lantern|lighting/i.test(t)},
  {key:"camping",label:"Camping",test:t=>/camp|tent/i.test(t)},
  {key:"garden",label:"Garden",test:t=>/garden|lawn|grill/i.test(t)},
 ],
 "pets":[
  {key:"dogs",label:"Dogs",test:t=>/dog|leash|kennel/i.test(t)},
  {key:"cats",label:"Cats",test:t=>/cat|scratcher/i.test(t)},
  {key:"other-pets",label:"Other pets",test:t=>/pet|aquarium/i.test(t)},
 ],
 "travel":[
  {key:"luggage",label:"Luggage",test:t=>/luggage|suitcase/i.test(t)},
  {key:"bags",label:"Bags",test:t=>/backpack|weekender|duffle/i.test(t)},
  {key:"accessories",label:"Accessories",test:t=>/travel|packing/i.test(t)},
 ],
 "kids":[
  {key:"baby",label:"Baby",test:t=>/baby|nursery|stroller/i.test(t)},
  {key:"toys",label:"Toys",test:t=>/toy|playset|educational/i.test(t)},
  {key:"clothing",label:"Clothing",test:t=>/kids|toddler|children/i.test(t)},
 ],
 "auto":[
  {key:"accessories",label:"Accessories",test:t=>/car|auto|vehicle|phone mount/i.test(t)},
  {key:"care",label:"Care",test:t=>/detailing|cleaner|wash/i.test(t)},
  {key:"interior",label:"Interior",test:t=>/organizer|seat|dashboard/i.test(t)},
 ],
};
const normalizeCategory=(cat:string):Category=>cat==="lighting"||cat==="chairs"||cat==="furniture"?"home":tabs.some(t=>t.key===cat)?cat as Category:"home";
const primary=(name:string)=>subtypeGroups[name]||[];
const matchesSubtype=(p:Product,sub:string)=>primary(normalizeCategory(p.category)).some(x=>x.key===sub&&x.test(p.title));
const styles:Subtype[]=[
{key:"modern",label:"Modern",test:t=>/modern|contemporary|minimal/i.test(t)},
{key:"classic",label:"Classic",test:t=>/classic|traditional|vintage|retro/i.test(t)},
{key:"curved",label:"Curved",test:t=>/curved|rounded|organic/i.test(t)},
{key:"modular",label:"Modular",test:t=>/modular|sectional|adjustable/i.test(t)},
{key:"leather",label:"Leather",test:t=>/leather|suede/i.test(t)},
{key:"boucle",label:"Bouclé",test:t=>/boucl[eé]|teddy|sherpa/i.test(t)},
{key:"wood",label:"Wood",test:t=>/wood|oak|walnut|timber/i.test(t)},
{key:"compact",label:"Compact",test:t=>/compact|mini|portable|foldable/i.test(t)},
{key:"premium",label:"Premium",test:t=>/premium|luxury|professional/i.test(t)},
{key:"wireless",label:"Wireless",test:t=>/wireless|bluetooth|cordless/i.test(t)},
{key:"outdoor",label:"Outdoor",test:t=>/outdoor|waterproof|weatherproof/i.test(t)},
{key:"lightweight",label:"Lightweight",test:t=>/lightweight|ultralight/i.test(t)},
{key:"cotton",label:"Cotton",test:t=>/cotton|linen/i.test(t)},
{key:"hydrating",label:"Hydrating",test:t=>/hydrat|moistur/i.test(t)}];
const productText=(p:Product)=>p.title+" "+(p.description||"");

const money=(n:number)=>new Intl.NumberFormat("en-GB",{style:"currency",currency:"EUR",maximumFractionDigits:2}).format(n);
const storageKey="ynot-saved-items";
const valid=(p:Product)=>Boolean(p.id&&p.title&&p.image&&p.price>0&&p.category);
export default function StudioFeed({products}:{products:Product[]}){
 const [bagOpen,setBagOpen]=useState(false);
 const [checkoutBusy,setCheckoutBusy]=useState(false);
 const [checkoutError,setCheckoutError]=useState("");
 const [shippingCountry,setShippingCountry]=useState("FR");
 const startCheckout=async()=>{if(checkoutBusy||!bag.length)return;setCheckoutBusy(true);setCheckoutError("");try{const response=await fetch("/api/checkout/cart-session",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({items:bag.map(p=>({id:p.id,title:p.title,brand:p.brand,price:p.price,currency:"EUR",image:p.image,url:p.sourceUrl,source:"shopify-global-catalog",category:p.category,quantity:p.quantity})),region:{country:shippingCountry},paymentPreference:"now"})});const data=await response.json();if(!response.ok||!data.url)throw new Error(data.error||"Unable to start checkout");const url=new URL(data.url);if(url.protocol!=="https:"||url.hostname!=="checkout.stripe.com")throw new Error("Invalid checkout link");window.location.assign(url.href)}catch(e){setCheckoutError(e instanceof Error?e.message:"Unable to start checkout")}finally{setCheckoutBusy(false)}};

 const [bag,setBag]=useState<Array<Product & {quantity:number}>>([]);
 useEffect(()=>{try{const stored=JSON.parse(localStorage.getItem("ynot-studio-bag")||"[]");if(Array.isArray(stored))setBag(stored)}catch{}},[]);
 const changeBag=(next:Array<Product & {quantity:number}>)=>{setBag(next);try{localStorage.setItem("ynot-studio-bag",JSON.stringify(next))}catch{}};
 useEffect(()=>{if(!bagOpen)return;const previous=document.body.style.overflow;document.body.style.overflow="hidden";const close=(e:KeyboardEvent)=>{if(e.key==="Escape")setBagOpen(false)};window.addEventListener("keydown",close);return()=>{document.body.style.overflow=previous;window.removeEventListener("keydown",close)}},[bagOpen]);
 const [category,setCategory]=useState<Category>("all");
 const [index,setIndex]=useState(0);
 const [flipped,setFlipped]=useState(false);
 useEffect(()=>setFlipped(false),[index,category]);
 const [navOpen,setNavOpen]=useState(false);
 const navRef=useRef<HTMLElement>(null);
 useEffect(()=>{if(!navOpen)return;const close=(e:PointerEvent)=>{if(e.target instanceof Node&&!navRef.current?.contains(e.target))setNavOpen(false)};const key=(e:KeyboardEvent)=>{if(e.key==="Escape")setNavOpen(false)};document.addEventListener("pointerdown",close);document.addEventListener("keydown",key);return()=>{document.removeEventListener("pointerdown",close);document.removeEventListener("keydown",key)}},[navOpen]);
 const [navStep,setNavStep]=useState<NavStep>("categories");
 const [subtype,setSubtype]=useState("");
 const [style,setStyle]=useState("");
 const [saved,setSaved]=useState<string[]>([]);
 const [catalog,setCatalog]=useState<Product[]>(products);
 const [nextPage,setNextPage]=useState(0);
 const [loadingMore,setLoadingMore]=useState(false);
 const [loadError,setLoadError]=useState(false);
 const loadingRef=useRef(false);
 const nextRef=useRef(0);
 const [hasMore,setHasMore]=useState(true);
 const [toast,setToast]=useState("");
 const [scrubbing,setScrubbing]=useState(false);
 const zipper=useRef<HTMLDivElement>(null);
 const swipe=useRef<{x:number;y:number;at:number}|null>(null);
 const lastWheel=useRef(0);
 const deepLinkConsumed=useRef(false);
 const categoryItems=useMemo(()=>category==="all"?catalog:category==="featured"?catalog.filter(p=>Number(p.score||0)>=63).sort((a,b)=>Number(b.score||0)-Number(a.score||0)):catalog.filter(p=>normalizeCategory(p.category)===category),[category,catalog]);
 const typedItems=useMemo(()=>!subtype?categoryItems:categoryItems.filter(p=>matchesSubtype(p,subtype)),[categoryItems,subtype]);
 const items=useMemo(()=>!style?typedItems:typedItems.filter(p=>styles.some(x=>x.key===style&&x.test(productText(p)))),[typedItems,style]);
 const subOptions=useMemo(()=>primary(category).map(option=>({key:option.key,label:option.label,products:categoryItems.filter(p=>option.test(p.title))})).filter(x=>x.products.length>0),[category,categoryItems]);
 const styleOptions=useMemo(()=>[{key:"",label:"All styles",products:typedItems},...styles.map(x=>({key:x.key,label:x.label,products:typedItems.filter(p=>x.test(productText(p)))})).filter(x=>x.products.length>=3)],[typedItems]);
 const displayBubbles=useMemo(()=>{
  if(navStep==="categories")return tabs.map(tab=>({key:tab.key,label:tab.label,products:tab.key==="all"?catalog:tab.key==="featured"?catalog.filter(p=>Number(p.score||0)>=63):catalog.filter(p=>normalizeCategory(p.category)===tab.key)}));
  if(navStep==="types")return subOptions;
  return styleOptions;
 },[navStep,catalog,subOptions,styleOptions]);
 const categoryScroll=useRef<HTMLDivElement>(null);
 useEffect(()=>{if(!navOpen)return;const el=categoryScroll.current;if(!el||displayBubbles.length<2||matchMedia("(prefers-reduced-motion: reduce)").matches)return;let frame=0,last=0,position=0,pausedUntil=0;const pause=()=>{pausedUntil=performance.now()+2200};const tick=(now:number)=>{const dt=last?Math.min(now-last,50):0;last=now;const second=el.children[displayBubbles.length] as HTMLElement|undefined;const first=el.children[0] as HTMLElement|undefined;const cycle=second&&first?second.offsetLeft-first.offsetLeft:0;if(now<pausedUntil||el.matches(":hover")||el.contains(document.activeElement)){position=el.scrollLeft}else if(cycle>0&&el.scrollWidth>el.clientWidth){position=(position+dt*.025)%cycle;el.scrollLeft=position}frame=requestAnimationFrame(tick)};el.addEventListener("pointerdown",pause);el.addEventListener("pointerup",pause);el.addEventListener("touchend",pause);el.addEventListener("wheel",pause);frame=requestAnimationFrame(tick);return()=>{cancelAnimationFrame(frame);el.removeEventListener("pointerdown",pause);el.removeEventListener("pointerup",pause);el.removeEventListener("touchend",pause);el.removeEventListener("wheel",pause)}},[navOpen,navStep,category,subtype,displayBubbles.length]);
 const current=items[Math.min(index,Math.max(0,items.length-1))];
 const [preview,setPreview]=useState("");
 const [detail,setDetail]=useState<{id:string;description?:string;images?:string[];variants?:Variant[]}|null>(null);
 const [detailLoading,setDetailLoading]=useState(false);
 useEffect(()=>{
  if(!flipped||!current)return;
  const controller=new AbortController(),id=current.id;
  const collect=(...values:unknown[]):string[]=>Array.from(new Set(values.flat(Infinity).filter((x):x is string=>typeof x==="string"&&/^https?:\/\//i.test(x))));
  const base={...current,url:current.sourceUrl,currency:"EUR",source:"shopify"};
  let enriched:any=base;
  const publish=()=>{if(controller.signal.aborted)return;const images=collect(current.image,current.images,enriched.image,enriched.images,current.variants?.map(v=>[v.image,v.images]),Array.isArray(enriched.variants)?enriched.variants.map((v:any)=>[v.image,v.images]):[]);setDetail({id,description:enriched.description||current.description,images,variants:Array.isArray(enriched.variants)&&enriched.variants.length?enriched.variants:current.variants});};
  setDetailLoading(true);
  void (async()=>{
   try{
    const response=await fetch("/api/commerce/product/"+encodeURIComponent(id),{cache:"no-store",signal:controller.signal});
    const data=await response.json();
    if(response.ok&&data.product){enriched={...base,...data.product,id,images:collect(base.image,base.images,data.product.image,data.product.images),price:base.price,currency:base.currency};publish()}
   }catch{}
   if(controller.signal.aborted)return;
   try{
    const response=await fetch("/api/commerce/product-link",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(enriched),cache:"no-store",signal:controller.signal});
    const data=await response.json();
    if(response.ok&&data.product){const previous=enriched;enriched={...previous,...data.product,id,images:collect(previous.image,previous.images,data.product.image,data.product.images),price:base.price,currency:base.currency};}
   }catch{}
   publish();
   if(!controller.signal.aborted)setDetailLoading(false);
  })();
  return()=>controller.abort();
 },[flipped,current?.id]);
 const description=(detail?.id===current?.id?detail?.description:undefined)||current?.description||"";
 useEffect(()=>setPreview(""),[current?.id]);
 const variants=(detail?.id===current?.id?detail?.variants:undefined)||current?.variants||[];
 const gallery=Array.from(new Set([current?.image,...(Array.isArray(current?.images)?current.images:[]),...(detail?.id===current?.id&&Array.isArray(detail?.images)?detail.images:[]),...variants.flatMap(v=>[v.image,...(Array.isArray(v.images)?v.images:[])])].filter((u):u is string=>typeof u==="string"&&/^https:\/\//.test(u))));
 const currentIndex=Math.min(index,Math.max(0,items.length-1));
 const setSafeIndex=useCallback((next:number)=>setIndex(Math.max(0,Math.min(items.length-1,Math.round(next)))),[items.length]);
 useEffect(()=>{try{const value=JSON.parse(localStorage.getItem(storageKey)||"[]");if(Array.isArray(value))setSaved(value.filter(x=>typeof x==="string"))}catch{}},[]);
 useEffect(()=>{setIndex(0)},[category,subtype,style]);
 const loadMore=useCallback(async()=>{
  if(loadingRef.current||nextRef.current>=14)return;
  loadingRef.current=true;setLoadingMore(true);setLoadError(false);
  const page=nextRef.current;
  try{
   const response=await fetch("/api/studio/catalog?page="+page,{cache:"force-cache",signal:AbortSignal.timeout(35000)});
   if(!response.ok)throw new Error("CATALOG_UNAVAILABLE");
   const data=await response.json() as {products?:Product[];hasMore?:boolean};
   const incoming=(Array.isArray(data.products)?data.products:[]).filter(valid);
   setCatalog(previous=>{const keys=new Set(previous.map(p=>p.id));const titles=new Set(previous.map(p=>(p.title+"|"+p.brand).toLowerCase().replace(/[^a-z0-9]/g,"")));const fresh=incoming.filter(p=>{const key=(p.title+"|"+p.brand).toLowerCase().replace(/[^a-z0-9]/g,"");if(keys.has(p.id)||titles.has(key))return false;keys.add(p.id);titles.add(key);return true});return [...previous,...fresh]});
   nextRef.current=page+1;setNextPage(nextRef.current);setHasMore(Boolean(data.hasMore)&&nextRef.current<14);
  }catch{setLoadError(true)}
  finally{loadingRef.current=false;setLoadingMore(false)}
 },[]);
 useEffect(()=>{void loadMore()},[loadMore]);
 useEffect(()=>{if(hasMore&&!loadingMore&&!loadError&&(nextPage<4||items.length-currentIndex<20||(category!=="all"&&items.length<20)))void loadMore()},[items.length,currentIndex,category,hasMore,loadingMore,loadError,loadMore]);
 useEffect(()=>{if(!toast)return;const t=window.setTimeout(()=>setToast(""),2500);return()=>clearTimeout(t)},[toast]);
 useEffect(()=>{if(!current)return;const nearby=items.slice(currentIndex+1,currentIndex+5);for(const p of nearby){const image=new Image();image.src=p.image}},[items,currentIndex,current?.id]);
 const save=()=>{
  if(!current)return;
  let list:Array<Record<string,unknown>>=[];
  try{const stored=JSON.parse(localStorage.getItem(storageKey)||"[]");if(Array.isArray(stored))list=stored.filter(x=>x&&typeof x==="object")}catch{}
  const exists=list.some(p=>String(p.id)===current.id);
  const item={id:current.id,title:current.title,brand:current.brand,price:current.price,currency:"EUR",image:current.image,images:gallery,url:current.sourceUrl,source:"shopify-global-catalog",section:"Studio",sections:["Studio"],badge:"Saved from Studio",note:"Saved from YNOT Studio interior catalogue"};
  const next=exists?list.filter(p=>String(p.id)!==current.id):[item,...list];
  try{localStorage.setItem(storageKey,JSON.stringify(next));localStorage.setItem("ynot-saved-products",JSON.stringify(next.map(p=>p.id)))}catch{}
  setSaved(next.map(p=>String(p.id)));window.dispatchEvent(new Event("ynot:saves-changed"));
  setToast(exists?"Removed from Saves":"Saved");
 };
 const share=async()=>{if(!current)return;const url=window.location.origin+"/worlds/studio?product="+encodeURIComponent(current.id);try{if(navigator.share)await navigator.share({title:current.title,url});else{await navigator.clipboard.writeText(url);setToast("Link copied")}}catch{}};
 useEffect(()=>{if(deepLinkConsumed.current)return;const params=new URLSearchParams(window.location.search);const selected=params.get("product");if(!selected){deepLinkConsumed.current=true;return}const idx=items.findIndex(p=>p.id===selected);if(idx>=0){setIndex(idx);deepLinkConsumed.current=true}},[items]);
 const expandSelection=async(cat:Category,sub:string,variation:string)=>{
 if(cat==="all"||cat==="featured")return;
 const label=primary(cat).find(x=>x.key===sub)?.label||cat;
 const extra=styles.find(x=>x.key===variation)?.label||"";
 try{const params=new URLSearchParams({category:cat,term:[extra,label].filter(Boolean).join(" ")});const res=await fetch("/api/studio/catalog?"+params);if(!res.ok)return;const data=await res.json() as {products?:Product[]};setCatalog(prev=>{const ids=new Set(prev.map(p=>p.id));return [...prev,...(data.products||[]).filter(p=>valid(p)&&!ids.has(p.id)&&(ids.add(p.id),true))]})}catch{}
 };
 const onBubbleSelect=(key:string)=>{
  if(navStep==="categories"){
   const next=key as Category;
   setCategory(next);setSubtype("");setStyle("");
   setNavStep(next==="all"||next==="featured"?"categories":"types");if(next==="all"||next==="featured")setNavOpen(false);void expandSelection(next,"","");
  }else if(navStep==="types"){
   setSubtype(key);setStyle("");setNavStep("styles");void expandSelection(category,key,"");
  }else{
   setStyle(key);setNavOpen(false);void expandSelection(category,subtype,key);
  }
  setIndex(0);
 };
 const backLevel=()=>{
  if(navStep==="styles"){setStyle("");setSubtype("");setNavStep("types")}
  else if(navStep==="types"){setCategory("all");setSubtype("");setStyle("");setNavStep("categories")}
  setIndex(0);
 };
 const selectFromPoint=(clientY:number)=>{const el=zipper.current;if(!el)return;const b=el.getBoundingClientRect();const percent=Math.min(1,Math.max(0,(clientY-b.top)/b.height));setSafeIndex(percent*(items.length-1))};
 const onZipperDown=(e:React.PointerEvent<HTMLDivElement>)=>{e.preventDefault();e.stopPropagation();setScrubbing(true);e.currentTarget.setPointerCapture(e.pointerId);selectFromPoint(e.clientY)};
 const onZipperMove=(e:React.PointerEvent<HTMLDivElement>)=>{if(scrubbing)selectFromPoint(e.clientY)};
 const onZipperUp=(e:React.PointerEvent<HTMLDivElement>)=>{setScrubbing(false);if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId)};
 const onStageDown=(e:React.PointerEvent<HTMLElement>)=>{if((e.target as HTMLElement).closest("button,a,input,.studio-glass-nav"))return;swipe.current={x:e.clientX,y:e.clientY,at:Date.now()}};
 const onStageUp=(e:React.PointerEvent<HTMLElement>)=>{const start=swipe.current;swipe.current=null;if(!start)return;const dy=e.clientY-start.y;const dx=e.clientX-start.x;if(Math.abs(dy)>52&&Math.abs(dy)>Math.abs(dx)){setNavOpen(false);setFlipped(false);setSafeIndex(currentIndex+(dy<0?1:-1))}else if(Math.hypot(dx,dy)<12&&(e.target as HTMLElement).closest(".studio-glass-card"))setFlipped(v=>!v)};
 const onWheel=(e:React.WheelEvent<HTMLElement>)=>{if((e.target as HTMLElement).closest(".studio-project-panel,.studio-zip,.studio-bubble-browser"))return;if(Math.abs(e.deltaY)<12)return;const now=Date.now();if(now-lastWheel.current<360)return;lastWheel.current=now;setNavOpen(false);setSafeIndex(currentIndex+(e.deltaY>0?1:-1))};
 if(!current&&!navOpen)return <main className="studio-empty"><Link href="/worlds/studio">YNOT Studio</Link><p>{loadingMore?"Finding products in this collection…":"No products found in this collection yet."}</p><button onClick={()=>{setCategory("all");setSubtype("");setStyle("");setNavStep("categories")}} style={{padding:"12px 18px",borderRadius:30}}>All products</button>{loadError&&<button onClick={()=>void loadMore()}>Retry search</button>}</main>;
 if(!current)return <main className="studio-empty"><p>Finding products in this collection…</p><button onClick={()=>{setCategory("all");setSubtype("");setStyle("");setNavStep("categories");setNavOpen(false)}}>All products</button></main>;
 const matchingWorld=normalizeCategory(current.category);
 const worldIds:Record<string,string>={home:"home-interiors",fashion:"fashion",beauty:"beauty",tech:"tech",fitness:"fitness",jewelry:"jewelry",kitchen:"kitchen",outdoor:"outdoor",pets:"pets",travel:"travel",kids:"baby-kids",auto:"automotive",electric:"electric",sports:"sports"};
 const selectedWorld=worldIds[matchingWorld]||"home-interiors";
 const taxonomyWorld=YNOT_VISUAL_WORLDS.find(w=>w.id===selectedWorld);
 const productWords=(current.title||"").toLowerCase();
 const taxonomyCandidates=taxonomyWorld?.categories.flatMap(c=>c.subcategories.map(s=>({category:c.id,subcategory:s.id,term:s.queries[0]||s.title})))||[];
 const bestPath=taxonomyCandidates.map(p=>({...p,hit:p.term.toLowerCase().split(/\s+/).filter(w=>w.length>3&&productWords.includes(w)).length})).sort((a,b)=>b.hit-a.hit)[0];
 const categoryPath=matchingWorld==="home"?(current.category==="lighting"||/chandelier|lamp|light/i.test(current.title)?"lighting/chandeliers":current.category==="chairs"||/chair/i.test(current.title)?"living/armchairs":/sofa|couch|loveseat/i.test(current.title)?"living/sofas":"living/coffee-tables"):(bestPath?bestPath.category+"/"+bestPath.subcategory:null);
 const masonryParams=new URLSearchParams({studio:"1",product:current.id,title:current.title,brand:current.brand||"",image:current.image,price:String(current.price),url:current.sourceUrl||"",description:current.description||"",origin:"studio"});
 const masonryHref=categoryPath?"/worlds/"+selectedWorld+"/"+categoryPath+"?"+masonryParams.toString():"/worlds/studio?product="+encodeURIComponent(current.id);
 const progress=items.length>1?currentIndex/(items.length-1):0;
 return <main className="studio-stage studio-glass-stage" tabIndex={0} aria-label="YNOT Studio product gallery" onPointerDown={onStageDown} onPointerUp={onStageUp} onPointerCancel={()=>{swipe.current=null}} onWheel={onWheel} onKeyDown={e=>{if((e.target as HTMLElement).closest("button,a"))return;if(e.key==="ArrowDown"){e.preventDefault();setSafeIndex(currentIndex+1)}else if(e.key==="ArrowUp"){e.preventDefault();setSafeIndex(currentIndex-1)}else if(e.key==="Escape")setFlipped(false)}}>
 <header className="studio-glass-header"><Link href="/worlds" aria-label="Back to Masonic"><ArrowLeft size={22}/></Link><i/></header>
 <nav ref={navRef} className="studio-glass-nav" data-open={navOpen} aria-label="Studio categories" onPointerDown={e=>e.stopPropagation()} onPointerUp={e=>e.stopPropagation()} onWheel={e=>e.stopPropagation()}>
 <button type="button" className="studio-glass-nav-toggle" aria-expanded={navOpen} onClick={()=>{setNavOpen(v=>!v);setFlipped(false)}}>{category==="all"?"YNOT STUDIO":tabs.find(t=>t.key===category)?.label||"YNOT STUDIO"}</button>
 {navOpen&&<div className="studio-glass-nav-panel">
 {navStep!=="categories"&&<div className="studio-glass-nav-level"><button type="button" onClick={backLevel} aria-label="Previous category level"><ArrowLeft size={16}/></button><span>{navStep==="types"?tabs.find(t=>t.key===category)?.label:subtype.replaceAll("-"," ")}</span><button type="button" onClick={()=>{setCategory("all");setSubtype("");setStyle("");setNavStep("categories");setIndex(0);setFlipped(false);setNavOpen(false)}}>All</button></div>}
 <div className="studio-glass-nav-scroll" ref={categoryScroll} key={navStep+category+subtype}>{(displayBubbles.length>1?[...displayBubbles,...displayBubbles,...displayBubbles]:displayBubbles).map((option,i)=><button type="button" className="studio-glass-nav-choice" key={option.key+"-"+i} tabIndex={i>=displayBubbles.length?-1:0} onClick={()=>{setFlipped(false);onBubbleSelect(option.key)}}><span>{option.products[0]?.image?<img src={option.products[0].image} alt="" loading="lazy"/>:option.label.slice(0,1)}</span><small>{option.label}</small></button>)}</div>
 {navStep==="types"&&<button type="button" className="studio-glass-nav-all" onClick={()=>setNavOpen(false)}>View all {tabs.find(t=>t.key===category)?.label} products</button>}
 </div>}
 </nav>
 <div className="studio-glass-viewport">
 <div key={current.id} className="studio-glass-card" data-flipped={flipped}>
 <div className="studio-glass-inner">
 <div className="studio-glass-face studio-glass-front" aria-hidden={flipped}>
 <div className="studio-glass-media"><img src={current.image} alt={current.title} fetchPriority="high" draggable={false}/></div>
 <button type="button" className="studio-glass-flip studio-glass-title-bubble" tabIndex={flipped?-1:0} onClick={()=>setFlipped(true)} aria-label="Show product price and description"><span>{current.title}</span><ArrowUpRight size={20}/></button>
 </div>
 <div className="studio-glass-face studio-glass-reverse" aria-hidden={!flipped}>
 <button type="button" className="studio-glass-return" tabIndex={flipped?0:-1} onClick={()=>setFlipped(false)} aria-label="Return to product image"><ArrowLeft size={21}/></button>
 <div className="studio-glass-details studio-reverse-sections" onPointerDown={e=>e.stopPropagation()} onPointerUp={e=>e.stopPropagation()} onWheel={e=>e.stopPropagation()}>
 <div className="studio-reverse-photo"><img src={preview||current.image} alt={current.title} draggable={false}/></div>

 {detailLoading&&gallery.length<2&&<small style={{textAlign:"center",color:"#aaa"}}>Loading product photos…</small>}
 {gallery.length>1&&<div className="studio-reverse-gallery" aria-label="All product photos">{gallery.map((url,i)=><button key={url} tabIndex={flipped?0:-1} type="button" aria-label={"View product image "+(i+1)} aria-pressed={(preview||current.image)===url} onClick={()=>setPreview(url)}><img src={url} alt="" loading="lazy"/></button>)}</div>}
 <div className="studio-reverse-heading"><small>{current.brand||"YNOT Studio"}</small><h1>{current.title}</h1><strong className="studio-glass-price">{money(current.price)}</strong></div>
 <section className="studio-reverse-description"><small>Description</small><p>{description.replace(/<[^>]*>/g," ").trim()||(detailLoading?"Loading product details…":`${current.title} — offered by ${current.brand||"an independent merchant"}. Listed at ${money(current.price)}. Visit the product page for materials, dimensions and other specifications. (Catalogue summary)`)}</p></section>
 </div>
 <div className="studio-shop-footer"><div className="studio-glass-actions"><button type="button" className="studio-shop-button" tabIndex={flipped?0:-1} onClick={()=>{if(!bag.some(p=>p.id===current.id))changeBag([...bag,{...current,quantity:1}]);setBagOpen(true)}}>SHOP</button><button type="button" tabIndex={flipped?0:-1} onClick={save} aria-label={saved.includes(current.id)?"Remove from Saves":"Save product"}><Bookmark size={20} fill={saved.includes(current.id)?"currentColor":"none"}/></button><button type="button" tabIndex={flipped?0:-1} onClick={share} aria-label="Share product"><Share2 size={20}/></button></div><div className="studio-klarna-note"><strong>Klarna.</strong> Flexible payments, subject to eligibility</div></div>
 </div></div></div></div>
 {!flipped&&<div className="studio-catalog-scrub" onPointerDown={e=>e.stopPropagation()} onPointerUp={e=>e.stopPropagation()} onWheel={e=>e.stopPropagation()}><input aria-label={`Browse ${tabs.find(t=>t.key===category)?.label||"all"} catalogue quickly`} type="range" min={0} max={Math.max(1,items.length-1)} value={currentIndex} disabled={items.length<2} onChange={e=>{setNavOpen(false);setSafeIndex(Number(e.target.value))}} style={{background:`linear-gradient(to right,#ffffffb0 ${progress*100}%,#ffffff24 ${progress*100}%)`}}/></div>}
 {loadError&&<button className="studio-glass-retry" onClick={()=>void loadMore()}>Retry loading products</button>}
 {bagOpen&&typeof document!=="undefined"&&createPortal(<div className="studio-bag-overlay" role="dialog" aria-modal="true" aria-label="YNOT shopping bag"><header><button autoFocus type="button" aria-label="Close shopping bag" onClick={()=>setBagOpen(false)}><ArrowLeft size={24}/></button><h1>YNOT <span>Bag</span></h1><span>{bag.reduce((n,p)=>n+p.quantity,0)}</span></header><div className="studio-bag-items">{bag.length===0?<p>Your bag is empty.</p>:bag.map(p=><article key={p.id}><img src={p.image} alt={p.title}/><div><small>{p.brand}</small><h2>{p.title}</h2><strong>{money(p.price)}</strong><div className="studio-bag-qty"><button aria-label="Decrease quantity" onClick={()=>changeBag(bag.map(x=>x.id===p.id?{...x,quantity:x.quantity-1}:x).filter(x=>x.quantity>0))}>−</button><span>{p.quantity}</span><button aria-label="Increase quantity" onClick={()=>changeBag(bag.map(x=>x.id===p.id?{...x,quantity:x.quantity+1}:x))}>+</button><button onClick={()=>changeBag(bag.filter(x=>x.id!==p.id))}>Remove</button></div></div></article>)}</div><footer><div><span>Subtotal</span><strong>{money(bag.reduce((n,p)=>n+p.price*p.quantity,0))}</strong></div><small>Shipping and taxes calculated at checkout.</small><label className="studio-bag-region">Deliver to <select value={shippingCountry} onChange={e=>{setShippingCountry(e.target.value);setCheckoutError("")}} disabled={checkoutBusy}><option value="FR">France</option><option value="ES">Spain</option><option value="BE">Belgium</option><option value="DE">Germany</option><option value="CH">Switzerland</option><option value="GB">United Kingdom</option></select></label>{checkoutError&&<p role="alert" style={{fontSize:13,color:"#ffb5c8",margin:0}}>{checkoutError==="CHECKOUT_DISABLED"?"Checkout is temporarily unavailable.":checkoutError==="MERCHANT_CHECKOUT_ONLY"?"An item in your bag is not eligible for YNOT checkout.":checkoutError.replaceAll("_"," ")}</p>}<button disabled={checkoutBusy||!bag.length} onClick={()=>void startCheckout()}>{checkoutBusy?"Preparing secure checkout…":"CHECKOUT"}</button><button className="studio-bag-continue" onClick={()=>setBagOpen(false)}>Continue shopping</button></footer></div>,document.body)}
 {toast&&<div className="studio-toast" role="status"><Check size={16}/>{toast}</div>}
 </main>
}