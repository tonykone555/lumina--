"use client";
import {useEffect,useRef,useState} from "react";
import "./HomepageProductReveal.css";

const photos=[
 {id:"example-olive",en:"Olive composition",fr:"Composition olive",src:"https://cdn.shopify.com/s/files/1/0609/3094/9367/files/sculptural-green-round-sofa-with-asymmetrical-curve-back-for-open-living-main-pr-3112.webp"},
 {id:"example-sofa",en:"Sculptural seating",fr:"Assise sculpturale",src:"https://cdn.shopify.com/s/files/1/0819/5594/6830/files/303_0d71734a-ad93-4a92-a10b-fb734200f21d.png"},
 {id:"example-lamp",en:"Alabaster lighting",fr:"Luminaire en albâtre",src:"https://cdn.shopify.com/s/files/1/0680/5635/1020/files/Radilum_Horizon_Obelisk_Alabaster_Floor_Lamp_14.jpg"},
 {id:"example-walnut",en:"Natural walnut",fr:"Noyer naturel",src:"https://cdn.shopify.com/s/files/1/0715/0105/4265/files/Dorel_Square_Walnut_Dining_Table_with_Sculptural_Base_Modern_Pedestal_Design_13.jpg"},
 {id:"example-stone",en:"Stone & reflective surfaces",fr:"Pierre et reflets",src:"https://cdn.shopify.com/s/files/1/0609/3094/9367/files/sculptural-sintered-stone-side-table-with-mirrored-metal-base-main-product-image-5115.webp"}
];
const destination="https://ynotworld.app/business/dropshipping?product=";
const clamp=(n:number)=>Math.max(0,Math.min(1,n));
export function HomepageProductReveal({locale="en"}:{locale?:"en"|"fr"}){
 const fr=locale==="fr",section=useRef<HTMLElement>(null),stage=useRef<HTMLDivElement>(null);
 const [active,setActive]=useState(0),[previous,setPrevious]=useState(0),[requested,setRequested]=useState(0),[loaded,setLoaded]=useState<number[]>([0]);
 const names=photos.map(p=>fr?p.fr:p.en);
 useEffect(()=>{
  let frame=0; const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  const update=()=>{frame=0;const node=section.current,view=stage.current;if(!node||!view||!node.clientHeight)return;
   const height=view.getBoundingClientRect().height,offset=-node.getBoundingClientRect().top;
   const progress=height?offset/height:0;
   const copy=reduced.matches?1:clamp((progress-.06)/.32),thumbs=reduced.matches?1:clamp((progress-.28)/.24);
   node.style.setProperty("--product-copy",String(copy));node.style.setProperty("--product-thumbs",String(thumbs));
   node.dataset.copyVisible=String(copy>.08);node.dataset.thumbsVisible=String(thumbs>.08);
  };
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(update)};
  update();document.addEventListener("scroll",schedule,{capture:true,passive:true});window.addEventListener("resize",schedule);window.addEventListener("studio:chapterchange",schedule);reduced.addEventListener("change",schedule);
  return()=>{document.removeEventListener("scroll",schedule,true);window.removeEventListener("resize",schedule);window.removeEventListener("studio:chapterchange",schedule);reduced.removeEventListener("change",schedule);cancelAnimationFrame(frame)};
 },[]);
 useEffect(()=>{
  if(requested===active||!loaded.includes(requested))return;
  setPrevious(active);setActive(requested);
 },[requested,loaded,active]);
 return <section ref={section} className="homepage-product-reveal" id="product-reveal-demo" aria-labelledby="product-reveal-title">
   <div ref={stage} className="homepage-product-image" data-header-tone="dark">
     {photos.map((p,i)=>(i===0||i===requested||loaded.includes(i))&&<img key={p.id} data-active={active===i} data-previous={previous===i} data-product-photo={i}
       src={p.src+"?width=1600"} srcSet={[760,1100,1600].map(w=>p.src+"?width="+w+" "+w+"w").join(",")}
       sizes="100vw" alt={active===i?names[i]:""} aria-hidden={active!==i} decoding="async" loading="eager"
       onLoad={()=>setLoaded(old=>old.includes(i)?old:[...old,i])} onError={()=>{if(requested===i)setRequested(active)}}/>)}
     <div className="homepage-product-story">
       <div className="homepage-product-copy">
         <p className="homepage-product-kicker">{fr?"Concept de boutique YNOT":"YNOT storefront concept"}</p>
         <h2 id="product-reveal-title">{fr?<>Le produit.<br/>Avant les mots.</>:<>The product.<br/>Before the words.</>}</h2>
         <p>{fr?"Une nouvelle façon de découvrir vos produits en ligne.":"A more immersive way to experience your catalogue online."}</p>
         <a className="homepage-product-cta" href={destination+photos[active].id+"#store-preview"}>{fr?"Essayer la page produit":"Try the product page"}</a>
       </div>
       <div className="homepage-product-gallery">
         <div className="homepage-product-caption"><span aria-live="polite">{names[active]}</span><small>{fr?"Visuels illustratifs":"Illustrative products"}</small></div>
         <div className="homepage-product-thumbs" role="group" aria-label={fr?"Choisir un visuel":"Choose a product image"}>
           {photos.map((p,i)=><button type="button" key={p.id} aria-label={names[i]} aria-pressed={i===active} onClick={()=>setRequested(i)}><img src={p.src+"?width=200"} alt="" loading="lazy" decoding="async"/></button>)}
         </div>
       </div>
     </div>
   </div>
 </section>;
}
