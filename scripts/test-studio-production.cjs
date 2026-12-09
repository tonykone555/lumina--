const assert=require("node:assert/strict"), fs=require("node:fs"), vm=require("node:vm"), ts=require("typescript");
function load(path,resolve,extras={}){
 const output=ts.transpileModule(fs.readFileSync(path,"utf8"),{compilerOptions:{esModuleInterop:true,module:ts.ModuleKind.CommonJS}}).outputText;
 const x={exports:{}};vm.runInNewContext(output,{exports:x.exports,URL,Buffer,Uint8Array,AbortSignal,process,require:resolve,...extras});return x.exports;
}
async function test(){
 const pilot=load("lib/catalog/studio-pilot.ts",n=>n.startsWith("@/data/")?require("../data/merchant/ynot-live-premium-70-pendant-chairs-review.json"):require(n));
 const roster=require("../data/merchant/ynot-studio-showcase-production.json");
 const reviewedSkips=require("../data/merchant/ynot-studio-showcase-reviewed-skips.json");
 const release=require("../data/merchant/ynot-studio-showcase-approved-release.json");
 const logic=load("lib/catalog/studio-production.ts",n=>n.endsWith("approved-release.json")?release:n.endsWith("reviewed-skips.json")?reviewedSkips:n.startsWith("@/data/")?roster:n==="@/lib/catalog/studio-pilot"?pilot:require(n));
 assert.equal(roster.length,51);assert.equal(new Set(roster.map(row=>row.id)).size,51);assert.equal(logic.scopeFor(roster[0].id),null);
 class NotFound extends Error{}
 const blobs=new Map();
 const stub={
  BlobNotFoundError:NotFound,
  head:async path=>{if(!blobs.has(path))throw new NotFound();const b=blobs.get(path);return {url:"https://stub.blob.invalid/"+path,pathname:path,size:b.size??1200,contentType:b.contentType};},
  put:async(path,content,options)=>{await new Promise(r=>setImmediate(r));assert.equal(options.allowOverwrite,false);if(blobs.has(path))throw Error("Blob exists");blobs.set(path,{content,contentType:options.contentType});}
 };
 const next=require("next/server");
 const client={handleUpload:async({body,onBeforeGenerateToken})=>onBeforeGenerateToken(body.payload.pathname)};
 const route=load("app/api/studio/showcases/production/route.ts",n=>n==="@vercel/blob"?stub:n==="@vercel/blob/client"?client:n==="@/lib/catalog/studio-pilot"?pilot:n==="@/lib/catalog/studio-production"?logic:require(n),
 {fetch:async url=>new Response(blobs.get(new URL(url).pathname.slice(1)).content)});
 const id=roster[6].id,nextId=roster[7].id,scope=logic.scopeFor(id);
 const readyPath=product=>`studio-showcase/ready/${pilot.sha(product.id)}.json`;
 assert.deepEqual(Object.keys(reviewedSkips),[1,2,3,4,5,9,13,14].map(i=>roster[i].id));
 for(const skip of Object.keys(reviewedSkips))assert.equal(logic.scopeFor(skip),null);
 assert.equal(scope.predecessorPath,readyPath(roster[0]));
 assert.equal(logic.scopeFor(roster[10].id).predecessorPath,readyPath(roster[8]));
 assert.equal(logic.scopeFor(roster[15].id).predecessorPath,readyPath(roster[12]));
 assert.equal(logic.scopeFor(roster[16].id).predecessorPath,readyPath(roster[15]));
 const releasePositions=[18,19,20,21,22,24,25,27,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51];
 assert.deepEqual(Object.keys(release),releasePositions.map(pos=>roster[pos-1].id));
 for(const [index,pos] of releasePositions.entries())assert.equal(logic.scopeFor(roster[pos-1].id).predecessorPath,readyPath(roster[(index?releasePositions[index-1]:16)-1]));
 for(const pos of [17,23,26,28])assert.equal(logic.scopeFor(roster[pos-1].id).predecessorPath,readyPath(roster[pos-2]));
 const bootstrap=pilot.token(), other=pilot.token();
 const grantRows=[{productId:id,digest:pilot.sha(bootstrap),expiresAt:Date.now()+60000},{productId:nextId,digest:pilot.sha(other),expiresAt:Date.now()+60000}];
 process.env.YNOT_SHOWCASE_PRODUCTION_GRANTS=JSON.stringify(grantRows);
 assert.equal(logic.grantFor(JSON.stringify([...grantRows,grantRows[0]]),scope),null);
 assert.equal(logic.grantFor(JSON.stringify(grantRows),scope,Date.now()+120000),null);
 const req=(key,body,productId=id)=>new next.NextRequest("https://ynotworld.app/api/studio/showcases/production?"+new URLSearchParams({productId}),{method:body?"POST":"GET",headers:key?{Authorization:"Bearer "+key}:{},body:body?JSON.stringify(body):undefined});
 assert.equal((await route.POST(req(bootstrap,{action:"claim"},roster[1].id))).status,401);
 assert.equal((await route.POST(req(bootstrap,{action:"claim"},nextId))).status,401);
 assert.equal((await route.POST(req(bootstrap,{action:"claim"}))).status,409);
 blobs.set(scope.predecessorPath,{contentType:"application/json"});
 assert.equal((await route.POST(req(other,{action:"claim"},nextId))).status,409);
 assert.equal((await route.POST(req("",{action:"claim"}))).status,401);
 const outcomes=await Promise.all([route.POST(req(bootstrap,{action:"claim"})),route.POST(req(bootstrap,{action:"claim"}))]);
 assert.deepEqual(outcomes.map(x=>x.status).sort(),[201,409]);
 const result=await outcomes.find(x=>x.status===201).json(), k=result.claimToken;
 assert.equal(result.job.generationLimit,1);
 assert.equal((await route.GET(req(bootstrap))).status,401);
 assert.equal((await route.GET(req(k))).status,200);
 assert.equal((await route.POST(req(k,{action:"publish",productId:"other"}))).status,403);
 assert.equal((await route.POST(req(k,{action:"publish",productId:id,accuracyVerified:true}))).status,422);
 assert.equal((await route.GET(req(k,undefined,nextId))).status,401);
 assert.equal((await route.POST(req(k,{action:"publish",productId:id}))).status,422);
 const requestToken=path=>route.POST(req(k,{type:"blob.generate-client-token",payload:{pathname:path}}));
 assert.notEqual((await requestToken("other.mp4")).status,200);
 const signing=await requestToken(result.job.uploadPath);
 assert.equal(signing.status,200);assert.equal((await signing.json()).allowOverwrite,false);
 blobs.set(result.job.uploadPath,{contentType:"video/mp4"});
 const published=await Promise.all([route.POST(req(k,{action:"publish",productId:id,accuracyVerified:true})),route.POST(req(k,{action:"publish",productId:id,accuracyVerified:true}))]);
 assert.deepEqual(published.map(x=>x.status).sort(),[201,409]);
 assert.equal((await route.GET(req(k))).status,401);
 assert.equal((await requestToken(result.job.uploadPath)).status,401);
 assert.equal((await route.POST(req(bootstrap,{action:"claim"}))).status,409);
 const claim=logic.newClaim(scope,Date.now()-1,k);
 assert.equal((await route.POST(req(other,{action:"claim"},nextId))).status,201);
 assert.ok(claim.expiresAt<Date.now());
 const outdoor=roster[31];const os=logic.scopeFor(outdoor.id);assert.equal(outdoor.publishedDuration,4.125);
 const scoped=pilot.token();process.env.YNOT_SHOWCASE_PRODUCTION_GRANTS=JSON.stringify([{productId:outdoor.id,digest:pilot.sha(scoped),expiresAt:Date.now()+60000}]);
 blobs.set(os.predecessorPath,{contentType:"application/json"});
 const oClaim=await route.POST(req(scoped,{action:"claim"},outdoor.id));assert.equal(oClaim.status,201);
 const oJob=await oClaim.json(); assert.equal(oJob.job.duration,5);
 blobs.set(oJob.job.uploadPath,{contentType:"video/mp4"});
 const oPub=await route.POST(req(oJob.claimToken,{action:"publish",productId:outdoor.id,accuracyVerified:true},outdoor.id));
 assert.equal(oPub.status,201);assert.equal((await oPub.json()).showcase.duration,4.125);
 assert.equal((await route.GET(req(oJob.claimToken,undefined,outdoor.id))).status,401);
 assert.equal(roster[45].id,"gid://shopify/p/1AAvb7r5u6KhRZ7IuIWMOa");assert.equal(roster[45].publishedDuration,3.875);
 console.log("PASS: atomic claim/publish, product and upload isolation, no retry generation, expiration and revocation.");
}
test().catch(error=>{console.error(error);process.exitCode=1;});
