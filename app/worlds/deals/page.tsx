import type {Metadata} from "next";
import DealsFeed from "@/components/worlds/DealsFeed";
import snapshot from "@/data/deals/snapshot.json";
export const metadata:Metadata={title:"YNOT Deals",description:"A dated supermarket offer comparison pilot in Spain.",robots:{index:false,follow:true}};
export default function DealsPage(){return <DealsFeed snapshot={snapshot}/>;}
