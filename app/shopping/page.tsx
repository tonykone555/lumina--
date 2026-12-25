import type {Metadata} from "next";
import {listPublicDirectoryPage} from "@/lib/commerce/catalog-store";
export const dynamic="force-dynamic";
type Query={category?:string;brand?:string;after?:string};
function url(q:Query){const p=new URLSearchParams();for(const [k,v] of Object.entries(q))if(typeof v==="string"&&v)p.set(k,v);return "/shopping"+(p.size?"?"+p.toString():"");}
function clean(q:Query):Query{return {category:typeof q.category==="string"?q.category.slice(0,200):undefined,brand:typeof q.brand==="string"?q.brand.slice(0,200):undefined,after:typeof q.after==="string"?q.after.slice(0,500):undefined};}
export async function generateMetadata({searchParams}:{searchParams:Promise<Query>}):Promise<Metadata>{const q=clean(await searchParams);const title=[q.brand,q.category,"Shop products"].filter(Boolean).join(" · ");return {title,description:"Explore "+[q.brand,q.category].filter(Boolean).join(" ")+" products, images and prices on YNOT.",alternates:{canonical:url(q)},robots:{index:true,follow:true}};}
export default async function Directory({searchParams}:{searchParams:Promise<Query>}){
 const q=clean(await searchParams);
 const rows:any[]=await listPublicDirectoryPage(q.after,q.category,q.brand);
 const categories=Array.from(new Set<string>(rows.map(p=>String(p.category||"")).filter(Boolean))).sort();
 const brands=Array.from(new Set<string>(rows.map(p=>String(p.brand||"")).filter(Boolean))).sort();
 const products=rows.filter(p=>p.ynot_id&&Number.isFinite(Number(p.ynot_price))&&Number(p.ynot_price)>0&&/^[A-Z]{3}$/.test(String(p.currency||""))&&[p.image_url,...(Array.isArray(p.image_urls)?p.image_urls:[])].some(v=>typeof v==="string"&&v.startsWith("https://")));
 return <main style={{maxWidth:1200,margin:"auto",padding:24,fontFamily:"system-ui"}}>
 <header><a href="/shopping">YNOT · Shopping</a></header>
 <h1>{[q.brand,q.category,"Products"].filter(Boolean).join(" ")}</h1>
 <nav aria-label="Categories" style={{display:"flex",gap:12,flexWrap:"wrap",marginBottom:20}}>{categories.map(c=><a key={c} href={url({category:c})}>{c}</a>)}</nav>
 <nav aria-label="Brands" style={{display:"flex",gap:12,flexWrap:"wrap",marginBottom:24}}>{brands.map(b=><a key={b} href={url({brand:b})}>{b}</a>)}</nav>
 <section style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(160px,1fr))",gap:20}}>
 {products.map(p=>{const image=[p.image_url,...(Array.isArray(p.image_urls)?p.image_urls:[])].find(v=>typeof v==="string"&&v.startsWith("https://"));return <article key={p.ynot_id}><a href={"/shopping/"+encodeURIComponent(String(p.ynot_id))}><img src={image} alt={String(p.title)} loading="lazy" style={{width:"100%",aspectRatio:"1",objectFit:"contain",background:"#f5f5f5"}}/><h2 style={{fontSize:16}}>{String(p.title)}</h2></a><p>{Number(p.ynot_price).toFixed(2)} {String(p.currency)}</p></article>})}
 </section>
 {!products.length&&<p>No eligible products on this page.</p>}
 <nav style={{marginTop:24}}>{q.after&&<a href={url({category:q.category,brand:q.brand})}>First page · </a>}{rows.length===100&&<a href={url({...q,after:String(rows[rows.length-1].ynot_id)})}>Next products</a>}</nav>
 </main>;
}
