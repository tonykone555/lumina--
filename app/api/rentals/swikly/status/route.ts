import { NextResponse } from "next/server";
export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export async function GET() {
  // Public status deliberately contains no credentials or provider account details.
  return NextResponse.json({ provider: "swikly", configured: Boolean(process.env.SWIKLY_API_KEY && process.env.SWIKLY_ACCOUNT_ID), livePaymentsEnabled: false }, { headers: { "Cache-Control": "no-store" } });
}
