import type {Metadata} from "next";
import {FrenchPage} from "../../../components/FrenchStudio";
export const metadata:Metadata={title:"Travaillons ensemble",description:"YNOT Studio : services digitaux pour l’immobilier et l’architecture.",alternates:{languages:{"fr":"https://ynot-design-studio.vercel.app/fr/contact","en":"https://ynot-design-studio.vercel.app/work-with-us"}}};
export default function Page(){return <FrenchPage section="contact"/>}