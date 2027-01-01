import {NextRequest,NextResponse} from "next/server";
import {randomBytes} from "node:crypto";
import {ownerFromToken,snapshotSchema,storeRest} from "@/lib/ynot/storefront-publishing";
export const dynamic="force-dynamic";
const reply=(data:unknown,status=200)=>NextResponse.json(data,{status,headers:{"Cache-Control":"no-store"}});
function token(req:NextRequest){return req.cookies.get("ynot-admin-session")?.value||""}
async function owner(req:NextRequest){return ownerFromToken(token(req))}
async function read(id:string,bearer:string){const r=await storeRest(bearer,"?owner_id=eq."+encodeURIComponent(id)+"&select=slug,published,updated_at&limit=1");if(!r.ok)throw new Error("Unable to load publication");return (await r.json())[0]||null;}
export async function GET(req:NextRequest){try{const id=await owner(req);if(!id)return reply({error:"Approved account required."},401);return reply({publication:await read(id,token(req))})}catch{return reply({error:"Publication service unavailable."},503)}}
export async function POST(req:NextRequest){
 if(req.headers.get("origin")!==req.nextUrl.origin)return reply({error:"Forbidden"},403);
 try{const id=await owner(req);if(!id)return reply({error:"Approved account required."},401);
 const text=await req.text();if(text.length>350000)return reply({error:"Store preview too large."},413);
 let body;try{body=JSON.parse(text)}catch{return reply({error:"Invalid request."},400)}
 if(body.action==="unpublish"){const r=await storeRest(token(req),"?owner_id=eq."+encodeURIComponent(id),{method:"PATCH",body:JSON.stringify({published:false,updated_at:new Date().toISOString()})});if(!r.ok)throw new Error("Unpublish failed");return reply({publication:await read(id,token(req))})}
 if(body.action!=="publish"||body.confirmedRights!==true)return reply({error:"Confirm permission to share the selected product imagery and copy."},400);
 const parsed=snapshotSchema.safeParse(body.snapshot);if(!parsed.success)return reply({error:"Complete the store name, images, currencies and positive preview prices."},400);
 const earlier=await read(id,token(req));const stem=parsed.data.name.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,40).replace(/-$/,"")||"store";
 const slug=earlier?.slug||stem+"-"+randomBytes(8).toString("hex");
 const r=await storeRest(token(req),"?on_conflict=owner_id",{method:"POST",headers:{Prefer:"resolution=merge-duplicates,return=minimal"},body:JSON.stringify({owner_id:id,slug,snapshot:parsed.data,published:true,updated_at:new Date().toISOString()})});if(!r.ok)throw new Error("Publish failed");
 return reply({publication:await read(id,token(req))});
 }catch{return reply({error:"Could not update your preview. Please try again."},503)}
}
