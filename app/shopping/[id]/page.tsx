import {notFound} from "next/navigation";
import {getCatalogProduct} from "@/lib/commerce/catalog-store";
export const dynamic="force-dynamic";
export default async function ShoppingProduct({params}:{params:Promise<{id:string}>}){
 const {id}=await params;
 const p=await getCatalogProduct(id).catch(()=>null);
 if(!p||p.ynot_id!==id||p.active!==true||p.ad_eligible!==true||p.commerce_status!=="commerce_ready"||p.feed_selected!==true)notFound();
 const images=[...new Set([p.image_url,...(Array.isArray(p.image_urls)?p.image_urls:[])].filter((v):v is string=>typeof v==="string"&&v.startsWith("https://")))];
 const price=Number(p.ynot_price),currency=String(p.currency||"");
 if(!images.length||!Number.isFinite(price)||price<=0||! /^[A-Z]{3}$/.test(currency))notFound();
 return <main style={{maxWidth:1000,margin:"auto",padding:24,fontFamily:"system-ui"}}>
 <header style={{fontWeight:700,letterSpacing:4}}>YNOT</header>
 <h1>{String(p.title)}</h1>
 <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(240px,1fr))",gap:16}}>
 {images.slice(0,12).map((src,i)=><img key={src} src={src} alt={String(p.title)+" — image "+(i+1)} loading={i===0?"eager":"lazy"} style={{width:"100%",aspectRatio:"1 / 1",objectFit:"contain",background:"#f5f5f5",borderRadius:12}}/>)}
 </div>
 <p style={{fontSize:24}}>{price.toFixed(2)} {currency}</p>
 <p>{typeof p.description==="string"?p.description:"Explore this product through YNOT."}</p>
 <p>Confirm current availability and delivery before ordering.</p>
 <a href={"/p/"+encodeURIComponent(id)} style={{display:"inline-block",padding:"14px 24px",background:"#111",color:"#fff",borderRadius:24}}>View in YNOT</a>
 </main>
}
