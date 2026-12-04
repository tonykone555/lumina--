import approvedRelease from "@/data/merchant/ynot-studio-showcase-approved-release.json";
import reviewedSkips from "@/data/merchant/ynot-studio-showcase-reviewed-skips.json";
import roster from "@/data/merchant/ynot-studio-showcase-production.json";
import {getGrant, matches, MAX_LEASE_MS, sha, token, type Claim} from "@/lib/catalog/studio-pilot";

const skipped = new Set(Object.keys(reviewedSkips));

export function scopeFor(productId:string|null) {
 const index=roster.findIndex(product=>product.id===productId);
 if(index<1||skipped.has(roster[index].id))return null; // The pilot and rejected entries cannot receive this route’s grants.
 let previous=index-1;
 while(previous>0&&skipped.has(roster[previous].id))previous--;
 const product=roster[index];
 const overrides:Readonly<Record<string,string>>=approvedRelease;
 // The owner approved this exact release order for verified clips only. Other jobs retain their original predecessor.
 const predecessorId=overrides[product.id]||roster[previous].id;
 const hash=sha(product.id);
 return {product, hash, claimPath:`studio-showcase/production/${hash}.json`, readyPath:`studio-showcase/ready/${hash}.json`, predecessorPath:`studio-showcase/ready/${sha(predecessorId)}.json`};
}
export type Scope=NonNullable<ReturnType<typeof scopeFor>>;
export function grantFor(raw:string|undefined,scope:Scope,now=Date.now()){
 try{
  const entries:unknown=JSON.parse(raw||"null");
  if(!Array.isArray(entries)||!entries.length||entries.length>5)return null;
  const ids=new Set<string>(), digests=new Set<string>(); let candidate=null;
  for(const entry of entries){
   if(!entry||typeof entry.productId!=="string"||!scopeFor(entry.productId)||ids.has(entry.productId)||digests.has(entry.digest))return null;
   ids.add(entry.productId);digests.add(entry.digest);
   if(entry.productId===scope.product.id)candidate=getGrant(JSON.stringify(entry),now);
  }
  return candidate;
 }catch{return null}
}
export function newClaim(scope:Scope,grantExpiry:number, claimToken=token(), now=Date.now()):Claim{
 return {productId:scope.product.id,digest:sha(claimToken),expiresAt:Math.min(grantExpiry,now+MAX_LEASE_MS),uploadPath:`studio-showcase/media/${scope.hash}-${token().slice(0,22)}.mp4`};
}
export function scopedClaim(scope:Scope, value:unknown):value is Claim{
 if(!value||typeof value!=="object")return false;
 const c=value as Claim;
 const prefix=`studio-showcase/media/${scope.hash}-`;
 return c.productId===scope.product.id&&Number.isSafeInteger(c.expiresAt)&&typeof c.digest==="string"&&/^[a-f0-9]{64}$/.test(c.digest)&&typeof c.uploadPath==="string"&&c.uploadPath.startsWith(prefix)&&/^[A-Za-z0-9_-]{22}\.mp4$/.test(c.uploadPath.slice(prefix.length));
}
export function activeClaim(c:Claim,raw:string,expiry:number,now=Date.now()){
 return expiry>now&&c.expiresAt>now&&c.expiresAt<=expiry&&matches(raw,c.digest);
}
export function productionJob(scope:Scope,claim:Claim) {
 return {productId:scope.product.id,title:scope.product.title,category:scope.product.category,image:scope.product.image,uploadPath:claim.uploadPath,expiresAt:claim.expiresAt,generationLimit:1,maxCredits:15,duration:5};
}
