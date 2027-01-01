import type {Metadata} from "next";
import {notFound} from "next/navigation";
import EditorialStore,{type StoreTemplate} from "@/app/business/_components/EditorialStore";
import {catalogueStore} from "@/app/business/_components/storefront-sample";
import {readPublicStore,slugOk} from "@/lib/ynot/storefront-publishing";
export const dynamic="force-dynamic";
export const metadata:Metadata={title:"Storefront preview",robots:{index:false,follow:false},alternates:{canonical:null}};
export default async function StorefrontPage({params,searchParams}:{params:Promise<{slug:string}>;searchParams:Promise<{product?:string;theme?:string}>}){
 const {slug}=await params;if(!slugOk(slug))notFound();
 const sample=slug==="ynot-editions";
 const {product,theme}=await searchParams;
 const template:StoreTemplate=theme==="Editorial"||theme==="Gallery"||theme==="Boutique"||theme==="Mosaic"||theme==="Glass"?theme:"Catalogue";
 const draft=sample?{...catalogueStore,template}:await readPublicStore(slug);if(!draft)notFound();
 return <main style={{position:"fixed",inset:0,zIndex:10000,overflow:"auto",background:"#f4f1eb",color:"#121310",fontFamily:"Arial,sans-serif"}}>
 <div style={{padding:"10px 20px",textAlign:"center",fontSize:12,background:"#121310",color:"#f4f1eb"}}>{sample?"YNOT EDITIONS · Furniture store demonstration":"Store preview · Orders are not enabled"}</div>
 <EditorialStore draft={draft} illustrative initialProductId={typeof product==="string"?product:undefined} storeSlug={slug} featureImage={sample?"https://ynot-design-studio.vercel.app/architecture/pine-interior-01.webp":undefined}/>
 {sample&&<div style={{textAlign:"center",padding:"32px 20px 50px",background:"#f4f1eb"}}><a href="/business/dropshipping#store-editor" style={{color:"#121310",borderBottom:"1px solid",paddingBottom:5}}>Create your own store</a></div>}
 </main>
}
