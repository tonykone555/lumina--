import {NextRequest, NextResponse} from "next/server";
import {BlobNotFoundError, head, put} from "@vercel/blob";
import {handleUpload,type HandleUploadBody} from "@vercel/blob/client";
import {matches, MAX_BYTES, token, type Claim} from "@/lib/catalog/studio-pilot";
import {activeClaim,grantFor,newClaim,productionJob,scopeFor,scopedClaim,type Scope} from "@/lib/catalog/studio-production";

export const runtime="nodejs";
export const dynamic="force-dynamic";
const reply=(body:object,status=200)=>NextResponse.json(body,{status,headers:{"Cache-Control":"no-store"}});
const unauthorized=()=>reply({error:"SHOWCASE_CREDENTIAL_INVALID_OR_EXPIRED"},401);
const bearer=(req:NextRequest)=>req.headers.get("authorization")?.match(/^Bearer ([A-Za-z0-9_-]{43})$/)?.[1]||"";
const grant=(scope:Scope)=>grantFor(process.env.YNOT_SHOWCASE_PRODUCTION_GRANTS,scope);
async function metadata(path:string){
 try{return await head(path)}catch(err){if(err instanceof BlobNotFoundError)return null;throw err}
}
async function create(path:string,data:object){
 return put(path,JSON.stringify(data),{access:"public",addRandomSuffix:false,allowOverwrite:false,contentType:"application/json",cacheControlMaxAge:60});
}
async function active(req:NextRequest,scope:Scope):Promise<Claim|null>{
 const raw=bearer(req), g=grant(scope);
 if(!raw||!g)return null;
 const meta=await metadata(scope.claimPath);
 if(!meta)return null;
 const r=await fetch(meta.url,{cache:"no-store",redirect:"error",signal:AbortSignal.timeout(6000)});
 if(!r.ok)throw Error("SHOWCASE_CLAIM_UNAVAILABLE");
 const claim:unknown=await r.json();
 if(!scopedClaim(scope,claim))throw Error("SHOWCASE_CLAIM_INVALID");
 return activeClaim(claim,raw,g.expiresAt)&&!await metadata(scope.readyPath)?claim:null;
}
export async function GET(req:NextRequest){
 try{
  const scope=scopeFor(req.nextUrl.searchParams.get("productId"));
  if(!scope)return unauthorized();
  const claim=await active(req,scope);
  return claim?reply({job:productionJob(scope,claim)}):unauthorized();
 }catch{return reply({error:"SHOWCASE_STORAGE_UNAVAILABLE"},503)}
}
export async function POST(req:NextRequest){
 try{
  const scope=scopeFor(req.nextUrl.searchParams.get("productId"));
  if(!scope)return unauthorized();
  const body=await req.json().catch(()=>null);
  if(!body||typeof body!=="object")return reply({error:"INVALID_REQUEST"},400);
  if(body.action==="claim"){
   const g=grant(scope);
   if(!g||!matches(bearer(req),g.digest))return unauthorized();
   if(await metadata(scope.readyPath)||await metadata(scope.claimPath))return reply({error:"SHOWCASE_ALREADY_CLAIMED_OR_COMPLETED"},409);
   if(!await metadata(scope.predecessorPath))return reply({error:"PRIOR_SHOWCASE_NOT_PUBLISHED"},409);
   if(g.expiresAt<=Date.now())return unauthorized();
   const claimToken=token(),claim=newClaim(scope,g.expiresAt,claimToken);
   try{await create(scope.claimPath,claim)}catch(err){
    if(await metadata(scope.claimPath))return reply({error:"SHOWCASE_ALREADY_CLAIMED_OR_COMPLETED"},409);
    throw err;
   }
   return reply({job:productionJob(scope,claim),claimToken},201);
  }
  if(body.type==="blob.upload-completed"){
   try{return reply(await handleUpload({body:body as HandleUploadBody,request:req,onBeforeGenerateToken:async()=>{throw Error("CALLBACK_ONLY")},onUploadCompleted:async()=>{}}));}
   catch{return unauthorized()}
  }
  const claim=await active(req,scope);
  if(!claim)return unauthorized();
  if(body.type==="blob.generate-client-token"){
   if(body.payload?.pathname!==claim.uploadPath)return reply({error:"SHOWCASE_MEDIA_PATH_MISMATCH"},403);
   return reply(await handleUpload({body:body as HandleUploadBody,request:req,onBeforeGenerateToken:async pathname=>{
    if(pathname!==claim.uploadPath||claim.expiresAt<=Date.now())throw Error("INVALID_MEDIA_SCOPE");
    return {allowedContentTypes:["video/mp4"],maximumSizeInBytes:MAX_BYTES,addRandomSuffix:false,allowOverwrite:false,validUntil:Math.min(claim.expiresAt,Date.now()+5*60*1000)};
   },onUploadCompleted:async()=>{}}));
  }
  if(body.action!=="publish")return reply({error:"UNKNOWN_ACTION"},400);
  if(body.productId!==scope.product.id)return reply({error:"SHOWCASE_PRODUCT_MISMATCH"},403);
  if(body.accuracyVerified!==true)return reply({error:"SHOWCASE_ACCURACY_REVIEW_REQUIRED"},422);
  const clip=await metadata(claim.uploadPath);
  if(!clip||clip.pathname!==claim.uploadPath||clip.contentType!=="video/mp4"||clip.size<1||clip.size>MAX_BYTES)return reply({error:"SHOWCASE_MP4_NOT_AVAILABLE"},422);
  if(claim.expiresAt<=Date.now())return unauthorized();
  const {id,image,overlayTitle,overlaySubtitle}=scope.product;
  const duration="publishedDuration" in scope.product ? scope.product.publishedDuration : 5;
  const showcase={productId:id,videoUrl:clip.url,title:overlayTitle,subtitle:overlaySubtitle,referenceImage:image,duration,source:"google-flow",qualityStatus:"verified",updatedAt:new Date().toISOString()};
  try{await create(scope.readyPath,showcase)}catch(err){
   if(await metadata(scope.readyPath))return reply({error:"SHOWCASE_ALREADY_COMPLETED"},409);
   throw err;
  }
  return reply({showcase},201);
 }catch{return reply({error:"SHOWCASE_OPERATION_UNAVAILABLE"},503)}
}
