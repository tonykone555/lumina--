import {createHash, randomBytes, timingSafeEqual} from "node:crypto";
import catalogue from "@/data/merchant/ynot-live-premium-70-pendant-chairs-review.json";

export const product = catalogue.products.find(row=>row.id==="gid://shopify/p/wbC0QVMeZ0YzbQJGDyDdK")!;
export const productId = product.id;
export const sha = (s:string)=>createHash("sha256").update(s).digest("hex");
export const readyPath = "studio-showcase/ready/"+sha(productId)+".json";
export const claimPath = "studio-showcase/pilot/flow-initial-v1.json";
export const MAX_BYTES = 60*1024*1024;
export const MAX_LEASE_MS = 30*60*1000;
const hex = /^[a-f0-9]{64}$/;
export const token = ()=>randomBytes(32).toString("base64url");
export function matches(raw:string, digest:string) {
 return /^[A-Za-z0-9_-]{43}$/.test(raw)&&hex.test(digest)&&
  timingSafeEqual(new Uint8Array(Buffer.from(sha(raw),"hex")),new Uint8Array(Buffer.from(digest,"hex")));
}
export type Claim={productId:string; digest:string; expiresAt:number; uploadPath:string};
export type Grant={digest:string;expiresAt:number};
export function getGrant(value:string|undefined, now=Date.now()):Grant|null {
 try{
  const x=JSON.parse(value||"null");
  if(x&&typeof x.digest==="string"&&hex.test(x.digest)&&Number.isSafeInteger(x.expiresAt)&&x.expiresAt>now)
   return {digest:x.digest,expiresAt:x.expiresAt};
 }catch{}
 return null;
}
export function makeClaim(grant:Grant, secret:string, now=Date.now()):Claim {
 return {productId,digest:sha(secret),expiresAt:Math.min(grant.expiresAt,now+MAX_LEASE_MS),
  uploadPath:`studio-showcase/media/${sha(productId)}-${randomBytes(16).toString("hex")}.mp4`};
}
export function job(claim:Claim) {
 return {productId,title:product.title,image:product.image_link,brand:product.brand,category:product.category,
  variantId:product.source_variant_id,uploadPath:claim.uploadPath,expiresAt:claim.expiresAt,
  generationLimit:1,duration:5,prompt:"Five-second vertical editorial product film. Keep the exact sofa shape, seams, silhouette, colour, materials and upholstery from the reference. Gentle camera motion, natural soft light and understated surroundings. No people, invented features, logos or generated text."};
}
