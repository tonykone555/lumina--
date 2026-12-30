import type {Metadata} from "next";
import DealStudioFeed from "@/components/worlds/DealStudioFeed";
export const metadata:Metadata={title:"YNOT Deals",description:"Verified discounts from trusted online retailers, discovered through the YNOT catalogue.",robots:{index:false,follow:true}};
export default function DealsPage(){return <DealStudioFeed/>;}
