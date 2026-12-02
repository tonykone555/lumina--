import {NextRequest, NextResponse} from "next/server";
import {BlobNotFoundError, head, put} from "@vercel/blob";
import {handleUpload, type HandleUploadBody} from "@vercel/blob/client";
import {claimPath, getGrant, job, makeClaim, matches, MAX_BYTES, productId, readyPath, token, type Claim} from "@/lib/catalog/studio-pilot";

export const runtime="nodejs";
export const dynamic="force-dynamic";
const reply=(body:object,status=200)=>NextResponse.json(body,{status,headers:{"Cache-Control":"no-store"}});
const unauthorized=()=>reply({error:"PILOT_CREDENTIAL_INVALID_OR_EXPIRED"},401);
const bearer=(req:NextRequest)=>req.headers.get("authorization")?.match(/^Bearer ([A-Za-z0-9_-]{43})$/)?.[1]||"";
async function metadata(path:string){
 try{return await head(path)}catch(err){if(err instanceof BlobNotFoundError)return null;throw err}
}
async function create(path:string, data:object){
 return put(path,JSON.stringify(data),{access:"public",addRandomSuffix:false,allowOverwrite:false,contentType:"application/json",cacheControlMaxAge:60});
}
async function loadClaim():Promise<Claim|null> {
 const meta=await metadata(claimPath);
 if(!meta)return null;
 const r=await fetch(meta.url,{cache:"no-store",redirect:"error",signal:AbortSignal.timeout(6000)});
 if(!r.ok)throw Error("PILOT_CLAIM_UNAVAILABLE");
 const claim=await r.json() as Claim;
 if(claim.productId!==productId||!Number.isSafeInteger(claim.expiresAt)||typeof claim.digest!=="string"||
  !/^studio-showcase\/media\/[a-f0-9]{64}-[a-f0-9]{32}\.mp4$/.test(claim.uploadPath))throw Error("PILOT_CLAIM_INVALID");
 return claim;
}
async function active(req:NextRequest){
 const raw=bearer(req), grant=getGrant(process.env.YNOT_SHOWCASE_PILOT_GRANT);
 if(!raw||!grant)return null;
 const claim=await loadClaim();
 if(!claim||claim.expiresAt<=Date.now()||!matches(raw,claim.digest)||await metadata(readyPath))return null;
 return claim;
}
export async function GET(req:NextRequest){
 try{
  const claim=await active(req);
  return claim?reply({job:job(claim)}):unauthorized();
 }catch{return reply({error:"PILOT_STORAGE_UNAVAILABLE"},503)}
}
export async function POST(req:NextRequest){
 try{
  const body=await req.json().catch(()=>null);
  if(!body||typeof body!=="object")return reply({error:"INVALID_REQUEST"},400);
  if(body.action==="claim"){
   const grant=getGrant(process.env.YNOT_SHOWCASE_PILOT_GRANT);
   if(!grant||!matches(bearer(req),grant.digest))return unauthorized();
   if(await metadata(readyPath)||await metadata(claimPath))return reply({error:"PILOT_ALREADY_CLAIMED_OR_COMPLETED"},409);
   const claimToken=token(), claim=makeClaim(grant,claimToken);
   // Atomic create-only write at a single fixed pathname. Never overwrite or reissue.
   try{await create(claimPath,claim)}catch(err){
    if(await metadata(claimPath))return reply({error:"PILOT_ALREADY_CLAIMED_OR_COMPLETED"},409);
    throw err;
   }
   return reply({job:job(claim),claimToken},201);
  }
  if(body.type==="blob.upload-completed"){
   try{return reply(await handleUpload({body:body as HandleUploadBody,request:req,
    onBeforeGenerateToken:async()=>{throw Error("PILOT_CALLBACK_ONLY")},onUploadCompleted:async()=>{}}));}
   catch{return unauthorized()}
  }
  const claim=await active(req);
  if(!claim)return unauthorized();
  if(body.type==="blob.generate-client-token"){
   if(body.payload?.pathname!==claim.uploadPath)return reply({error:"PILOT_MEDIA_PATH_MISMATCH"},403);
   return reply(await handleUpload({body:body as HandleUploadBody,request:req,
    onBeforeGenerateToken:async(pathname)=>{
     if(pathname!==claim.uploadPath)throw Error("PILOT_MEDIA_PATH_MISMATCH");
     return {allowedContentTypes:["video/mp4"],maximumSizeInBytes:MAX_BYTES,addRandomSuffix:false,
      allowOverwrite:false,validUntil:Math.min(claim.expiresAt,Date.now()+5*60*1000)};
    },onUploadCompleted:async()=>{}}));
  }
  if(body.action!=="publish")return reply({error:"UNKNOWN_ACTION"},400);
  if(body.productId!==productId)return reply({error:"PILOT_PRODUCT_MISMATCH"},403);
  const clip=await metadata(claim.uploadPath);
  if(!clip||clip.pathname!==claim.uploadPath||clip.contentType!=="video/mp4"||clip.size<1||clip.size>MAX_BYTES)
   return reply({error:"PILOT_MP4_NOT_AVAILABLE"},422);
  if(claim.expiresAt<=Date.now())return unauthorized();
  const item=job(claim);
  const showcase={productId,videoUrl:clip.url,title:"Morsbach Sofa",subtitle:"Sculptural curve · off white",
   referenceImage:item.image,duration:item.duration,source:"google-flow",updatedAt:new Date().toISOString()};
  // The completed registry row is the revocation marker, written atomically once.
  try{await create(readyPath,showcase)}catch(err){
   if(await metadata(readyPath))return reply({error:"PILOT_ALREADY_COMPLETED"},409);
   throw err;
  }
  return reply({showcase},201);
 }catch{return reply({error:"PILOT_OPERATION_UNAVAILABLE"},503)}
}
