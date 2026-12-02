const assert=require("node:assert/strict"), fs=require("node:fs"), vm=require("node:vm"), ts=require("typescript");
function load(path,resolve,extras={}){
 const output=ts.transpileModule(fs.readFileSync(path,"utf8"),{compilerOptions:{esModuleInterop:true,module:ts.ModuleKind.CommonJS}}).outputText;
 const x={exports:{}};vm.runInNewContext(output,{exports:x.exports,URL,Buffer,Uint8Array,AbortSignal,process,require:resolve,...extras});return x.exports;
}
async function test(){
 const logic=load("lib/catalog/studio-pilot.ts",n=>n.startsWith("@/data/")?require("../data/merchant/ynot-live-premium-70-pendant-chairs-review.json"):require(n));
 class NotFound extends Error{}
 const blobs=new Map();
 const stub={
  BlobNotFoundError:NotFound,
  head:async path=>{if(!blobs.has(path))throw new NotFound();const b=blobs.get(path);return {url:"https://stub.blob.invalid/"+path,pathname:path,size:b.size??1200,contentType:b.contentType};},
  put:async(path,content,options)=>{await new Promise(r=>setImmediate(r));assert.equal(options.allowOverwrite,false);if(blobs.has(path))throw Error("Blob exists");blobs.set(path,{content,contentType:options.contentType});}
 };
 const next=require("next/server");
 const client={handleUpload:async({body,onBeforeGenerateToken})=>onBeforeGenerateToken(body.payload.pathname)};
 const route=load("app/api/studio/showcases/pilot/route.ts",n=>n==="@vercel/blob"?stub:n==="@vercel/blob/client"?client:n==="@/lib/catalog/studio-pilot"?logic:require(n),
 {fetch:async url=>new Response(blobs.get(new URL(url).pathname.slice(1)).content)});
 const bootstrap=logic.token();process.env.YNOT_SHOWCASE_PILOT_GRANT=JSON.stringify({digest:logic.sha(bootstrap),expiresAt:Date.now()+60000});
 const req=(key,body)=>new next.NextRequest("https://ynotworld.app/api/studio/showcases/pilot",{method:body?"POST":"GET",headers:key?{Authorization:"Bearer "+key}:{},body:body?JSON.stringify(body):undefined});
 assert.equal((await route.POST(req("",{action:"claim"}))).status,401);
 const outcomes=await Promise.all([route.POST(req(bootstrap,{action:"claim"})),route.POST(req(bootstrap,{action:"claim"}))]);
 assert.deepEqual(outcomes.map(x=>x.status).sort(),[201,409]);
 const result=await outcomes.find(x=>x.status===201).json(), k=result.claimToken;
 assert.equal(result.job.generationLimit,1);
 assert.equal((await route.GET(req(bootstrap))).status,401);
 assert.equal((await route.GET(req(k))).status,200);
 assert.equal((await route.POST(req(k,{action:"publish",productId:"other"}))).status,403);
 assert.equal((await route.POST(req(k,{action:"publish",productId:logic.productId}))).status,422);
 const requestToken=path=>route.POST(req(k,{type:"blob.generate-client-token",payload:{pathname:path}}));
 assert.notEqual((await requestToken("other.mp4")).status,200);
 const signing=await requestToken(result.job.uploadPath);
 assert.equal(signing.status,200);assert.equal((await signing.json()).allowOverwrite,false);
 blobs.set(result.job.uploadPath,{contentType:"video/mp4"});
 const published=await Promise.all([route.POST(req(k,{action:"publish",productId:logic.productId})),route.POST(req(k,{action:"publish",productId:logic.productId}))]);
 assert.deepEqual(published.map(x=>x.status).sort(),[201,409]);
 assert.equal((await route.GET(req(k))).status,401);
 assert.equal((await requestToken(result.job.uploadPath)).status,401);
 assert.equal((await route.POST(req(bootstrap,{action:"claim"}))).status,409);
 const claim=logic.makeClaim({digest:logic.sha(bootstrap),expiresAt:Date.now()-1},k);
 assert.ok(claim.expiresAt<Date.now());
 console.log("PASS: atomic claim/publish, product and upload isolation, no retry generation, expiration and revocation.");
}
test().catch(error=>{console.error(error);process.exitCode=1;});
