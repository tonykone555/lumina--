import {NextRequest,NextResponse} from "next/server";

export const dynamic="force-dynamic";

export async function GET(req:NextRequest){
  const auth=req.headers.get("authorization")||"";
  const token=auth.toLowerCase().startsWith("bearer ")?auth.slice(7).trim():req.cookies.get("ynot-admin-session")?.value||"";
  const url=String(process.env.NEXT_PUBLIC_SUPABASE_URL||process.env.SUPABASE_URL||"").replace(/\/$/,"");
  const anon=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY||process.env.SUPABASE_ANON_KEY;
  if(!token||!url||!anon)return NextResponse.json({admin:false},{status:200});
  try{
   const ar=await fetch(url+"/rest/v1/rpc/ynot_is_approved_admin",{method:"POST",headers:{apikey:anon,Authorization:"Bearer "+token,"Content-Type":"application/json"},body:"{}",cache:"no-store"});
   const approved=ar.ok&&await ar.json()===true;
   return NextResponse.json({admin:approved},{headers:{"Cache-Control":"no-store"}});
  }catch{return NextResponse.json({admin:false},{status:200})}
}


export async function POST(req:NextRequest){
  const auth=req.headers.get("authorization")||"";
  const token=auth.toLowerCase().startsWith("bearer ")?auth.slice(7).trim():"";
  if(!token)return NextResponse.json({error:"SIGN_IN_REQUIRED"},{status:401});
  const check=await GET(req);
  const body=await check.json().catch(()=>({admin:false}));
  if(!body?.admin)return NextResponse.json({error:"ADMIN_REQUIRED"},{status:403});
  const response=NextResponse.json({admin:true,ready:true});
  response.cookies.set("ynot-admin-session",token,{httpOnly:true,secure:true,sameSite:"lax",path:"/",maxAge:60*60});
  return response;
}
