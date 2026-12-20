import "server-only";
import {searchSavedDiscovery,searchViewDiscovery} from "@/lib/catalog/saved-discovery";
import {studioCoverImage,isTechnicalStudioImage} from "@/lib/visual/studio-cover";
import {excludedStudioProduct} from "@/lib/visual/studio-exclusions";
import {mosaicProductCategory} from "@/lib/visual/mosaic-themes";
import {mosaicLifestyleSuitable} from "@/lib/visual/mosaic-audience";

type Seed={id:string;title:string;brand:string;price:number;image:string;sourceUrl:string;category:string;images?:string[]};
const rejected=/gift card|digital download|pattern only|manual pdf|replacement part|screen protector for|charger cable only|pillow case only|sofa cover|chair cover|slipcover|wall sticker|free shipping/i;
export async function mosaicInitialCatalogue(curated:Seed[]):Promise<Seed[]>{
 // Prefill both real YNOT indexes in parallel. Each indexed call retrieves up to
 // 300 rows; users see hundreds of objects on first load, not 10-item waves.
 const indexed=await Promise.allSettled([searchSavedDiscovery([],"all",0,300),searchSavedDiscovery([],"all",300,300),searchViewDiscovery([],"all",0,300),searchViewDiscovery([],"all",300,300)]);
 const rows:Seed[]=indexed.flatMap(result=>result.status==="fulfilled"?result.value.products.flatMap(p=>{
  const category=mosaicProductCategory(p.title,p.category)||"";
  const image=studioCoverImage([p.image,...p.images]);
  if(!category||!image||rejected.test(p.title)||excludedStudioProduct(p)||!mosaicLifestyleSuitable(p.title,category))return [];
  return [{id:p.id,title:p.title,brand:p.brand,price:p.price,image,images:[...new Set([image,...p.images.filter(im=>!isTechnicalStudioImage(im))])].slice(0,4),sourceUrl:p.url,category}];
 }):[]);
 // Preserve the curated entrance, but include every eligible indexed item.
 // The client deduplicates further pages using the same stable upstream id.
 const seen=new Set<string>();const products=[...curated,...rows].filter(p=>!seen.has(p.id)&&(seen.add(p.id),true));
 console.info("YNOT Mosaic initial catalogue",{indexed:rows.length,total:products.length,failedReads:indexed.filter(r=>r.status==="rejected").length});
 return products;
}
