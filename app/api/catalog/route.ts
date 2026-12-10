import {NextRequest} from "next/server";
import {searchCatalogue} from "@/lib/catalog/search-catalogue";
export const runtime="nodejs";
export const dynamic="force-dynamic";
export async function GET(req:NextRequest){return searchCatalogue(req)}
