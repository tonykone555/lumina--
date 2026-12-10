import type {Metadata} from "next";
import SocialStudio from "@/components/social/SocialStudio";
import catalogue from "@/data/merchant/ynot-live-premium-70-pendant-chairs-review.json";
import production from "@/data/merchant/ynot-studio-showcase-production.json";
import {mosaicLifestyleSuitable} from "@/lib/visual/mosaic-audience";
import {excludedStudioProduct} from "@/lib/visual/studio-exclusions";
import {isTechnicalStudioImage} from "@/lib/visual/studio-cover";
export const metadata:Metadata={title:"Social Studio — YNOT Daily",description:"Create branded posts and short videos from real YNOT discoveries.",robots:{index:false,follow:false}};
export default async function SocialStudioPage({searchParams}:{searchParams:Promise<{theme?:string;color?:string}>}){
 const params=await searchParams;
 const curated=catalogue.products.map(p=>({id:p.id,title:p.title,image:p.image_link,sourceUrl:p.source_product_url,category:p.category}));
 const seen=new Set<string>();
 const seed=[...production,...curated].filter(p=>p.id&&p.title&&p.image?.startsWith("https://")&&p.sourceUrl?.startsWith("https://")&&!excludedStudioProduct(p)&&!isTechnicalStudioImage(p.image)&&mosaicLifestyleSuitable(p.title,p.category)&&!seen.has(p.id)&&(seen.add(p.id),true)).map(({id,title,image,sourceUrl,category})=>({id,title,image,sourceUrl,category}));
 return <SocialStudio seed={seed} initialTheme={params.theme} initialColor={params.color}/>;
}
