import type {Metadata} from "next";
import RoomLivePilot from "@/components/worlds/RoomLivePilot";
export const metadata:Metadata={title:"YNOT Room Live — Camera pilot",robots:{index:false,follow:false}};
export default function RoomLivePage(){return <RoomLivePilot/>}
