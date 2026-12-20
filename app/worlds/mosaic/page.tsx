import type {Metadata} from "next";
import MosaicWorld from "@/components/worlds/MosaicWorld";
import catalogue from "@/data/merchant/ynot-live-premium-70-pendant-chairs-review.json";
import production from "@/data/merchant/ynot-studio-showcase-production.json";
import {isTechnicalStudioImage} from "@/lib/visual/studio-cover";
import {excludedStudioProduct} from "@/lib/visual/studio-exclusions";
import {mosaicProductCategory} from "@/lib/visual/mosaic-themes";
import {mosaicInitialCatalogue} from "@/lib/visual/mosaic-seed";
export const metadata:Metadata={title:"YNOT Mosaic — Explore in every direction",description:"A free-moving world of objects. Drag, zoom and discover.",alternates:{canonical:"https://ynotworld.app/worlds/mosaic"}};
export default async function MosaicPage({searchParams}:{searchParams:Promise<{capture?:string}>}){
 const capture=(await searchParams).capture==="1";
 const curated=catalogue.products.map(p=>({id:p.id,title:p.title,brand:p.brand,price:p.ynot_discovery_price_eur,image:p.image_link,sourceUrl:p.source_product_url,category:p.category}));
 const seen=new Set<string>();
 const products=[...production,...curated].filter(p=>p.id&&p.title&&p.image?.startsWith("https://")&&p.sourceUrl?.startsWith("https://")&&Number.isFinite(p.price)&&p.price>0&&!isTechnicalStudioImage(p.image)&&!excludedStudioProduct(p)&&!seen.has(p.id)&&(seen.add(p.id),true)).map(({id,title,brand,price,image,sourceUrl,category})=>({id,title,brand,price,image,sourceUrl,category:mosaicProductCategory(title,category)})).filter(p=>!!p.category);
 const initial=await mosaicInitialCatalogue(products);
 return <MosaicWorld seed={initial} initialCapture={capture}/>;
}
