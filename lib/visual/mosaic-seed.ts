import "server-only";
import {searchSavedDiscovery} from "@/lib/catalog/saved-discovery";
import {studioCoverImage,isTechnicalStudioImage} from "@/lib/visual/studio-cover";
import {excludedStudioProduct} from "@/lib/visual/studio-exclusions";
import {mosaicProductCategory} from "@/lib/visual/mosaic-themes";
import {mosaicLifestyleSuitable} from "@/lib/visual/mosaic-audience";

type Seed={id:string;title:string;brand:string;price:number;image:string;sourceUrl:string;category:string;images?:string[]};
const rejected=/gift card|digital download|pattern only|manual pdf|replacement part|screen protector for|charger cable only|pillow case only|sofa cover|chair cover|slipcover|wall sticker|free shipping/i;
export async function mosaicInitialCatalogue(curated:Seed[]):Promise<Seed[]>{
 // Prefill Mosaic from two real YNOT catalogue pages; do not make the user
 // wait for the client discovery loop just to fill the first visible rings.
 const indexed=await Promise.allSettled([searchSavedDiscovery([],"all",0,100),searchSavedDiscovery([],"all",100,100)]);
 const rows:Seed[]=indexed.flatMap(result=>result.status==="fulfilled"?result.value.products.flatMap(p=>{
  const category=mosaicProductCategory(p.title,p.category)||"";
  const image=studioCoverImage([p.image,...p.images]);
  if(!category||!image||rejected.test(p.title)||excludedStudioProduct(p)||!mosaicLifestyleSuitable(p.title,category))return [];
  return [{id:p.id,title:p.title,brand:p.brand,price:p.price,image,images:[...new Set([image,...p.images.filter(im=>!isTechnicalStudioImage(im))])].slice(0,4),sourceUrl:p.url,category}];
 }):[]);
 // Preserve the curated entrance, but include every eligible indexed item.
 // The client deduplicates further pages using the same stable upstream id.
 const seen=new Set<string>();return [...curated,...rows].filter(p=>!seen.has(p.id)&&(seen.add(p.id),true));
}
