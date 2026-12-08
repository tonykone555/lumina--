"use client";
import {useParams} from "next/navigation";
import VisualCollections from "@/components/worlds/VisualCollections";
export default function CollectionPage(){const p=useParams();return <VisualCollections slug={String(p.collection||"")}/>}
