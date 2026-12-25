import type {Metadata} from "next";
import {cache} from "react";
import {notFound} from "next/navigation";
import {getCatalogProduct} from "@/lib/commerce/catalog-store";
export const dynamic="force-dynamic";
const loadProduct=cache(async(id:string)=>getCatalogProduct(id).catch(()=>null));
function eligible(p:any,id:string){return p&&p.ynot_id===id&&p.active===true&&p.ad_eligible===true&&p.commerce_status==="commerce_ready"&&p.feed_selected===true&&Number.isFinite(Number(p.ynot_price))&&Number(p.ynot_price)>0&&/^[A-Z]{3}$/.test(String(p.currency||""))&&[p.image_url,...(Array.isArray(p.image_urls)?p.image_urls:[])].some(v=>typeof v==="string"&&v.startsWith("https://"));}
function description(p:any){return (typeof p.description==="string"&&p.description.trim()?p.description.replace(/<[^>]*>/g," ").replace(/\s+/g," ").trim():`Explore ${p.title}${p.brand?" by "+p.brand:""} on YNOT. View product images, price and ordering details.`);}
export async function generateMetadata({params}:{params:Promise<{id:string}>}):Promise<Metadata>{const {id}=await params;const p=await loadProduct(id);if(!eligible(p,id))return {robots:{index:false,follow:false}};const url="https://ynotworld.app/shopping/"+encodeURIComponent(id);const title=String(p.title);const desc=description(p).slice(0,160);const images=[p.image_url,...(Array.isArray(p.image_urls)?p.image_urls:[])].filter((v):v is string=>typeof v==="string"&&v.startsWith("https://"));return {title,description:desc,alternates:{canonical:url},robots:{index:true,follow:true},openGraph:{type:"website",url,title,description:desc,images},twitter:{card:"summary_large_image",title,description:desc,images:images.slice(0,1)}};}
export default async function ShoppingProduct({params}:{params:Promise<{id:string}>}){
 const {id}=await params;
 const p=await loadProduct(id);
 if(!p||p.ynot_id!==id||p.active!==true||p.ad_eligible!==true||p.commerce_status!=="commerce_ready"||p.feed_selected!==true)notFound();
 const images=[...new Set([p.image_url,...(Array.isArray(p.image_urls)?p.image_urls:[])].filter((v):v is string=>typeof v==="string"&&v.startsWith("https://")))];
 const price=Number(p.ynot_price),currency=String(p.currency||"");
 if(!images.length||!Number.isFinite(price)||price<=0||! /^[A-Z]{3}$/.test(currency))notFound();
 const schema={"@context":"https://schema.org","@type":"Product",name:String(p.title),image:images,description:description(p),sku:id,...(p.brand?{brand:{"@type":"Brand",name:String(p.brand)}}:{}),offers:{"@type":"Offer",url:"https://ynotworld.app/shopping/"+encodeURIComponent(id),price,priceCurrency:currency}};
 return <main style={{maxWidth:1000,margin:"auto",padding:24,fontFamily:"system-ui"}}>
 <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema).replace(/</g,"\\u003c")}}/>
 <header style={{fontWeight:700,letterSpacing:4}}>YNOT</header>
 <nav aria-label="Product directory"><a href="/shopping">All products</a>{p.category&&<> · <a href={"/shopping?category="+encodeURIComponent(String(p.category))}>{String(p.category)}</a></>}{p.brand&&<> · <a href={"/shopping?brand="+encodeURIComponent(String(p.brand))}>{String(p.brand)}</a></>}</nav>
 <h1>{String(p.title)}</h1>
 <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(240px,1fr))",gap:16}}>
 {images.map((src,i)=><img key={src} src={src} alt={String(p.title)+" — image "+(i+1)} loading={i===0?"eager":"lazy"} style={{width:"100%",aspectRatio:"1 / 1",objectFit:"contain",background:"#f5f5f5",borderRadius:12}}/>)}
 </div>
 <p style={{fontSize:24}}>{price.toFixed(2)} {currency}</p>
 <p>{typeof p.description==="string"?p.description:"Explore this product through YNOT."}</p>
 <p>Confirm current availability and delivery before ordering.</p>
 <a href={"/p/"+encodeURIComponent(id)} style={{display:"inline-block",padding:"14px 24px",background:"#111",color:"#fff",borderRadius:24}}>View in YNOT</a>
 </main>
}
