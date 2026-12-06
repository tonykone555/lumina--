import { NextResponse } from "next/server";
import { verifySwiklyAuthentication } from "../client";
export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export async function GET() {
  if(process.env.VERCEL_ENV !== "preview") return new NextResponse(null,{status:404});
  const result=await verifySwiklyAuthentication();
  return NextResponse.json(result,{headers:{"Cache-Control":"no-store"}});
}
