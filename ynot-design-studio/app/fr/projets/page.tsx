import type {Metadata} from "next";
import {FrenchPage} from "../../../components/FrenchStudio";
export const metadata:Metadata={title:"Projets et références visuelles",description:"YNOT Studio : services digitaux pour l’immobilier et l’architecture.",alternates:{languages:{"fr":"https://ynot-design-studio.vercel.app/fr/projets","en":"https://ynot-design-studio.vercel.app/portfolio"}}};
export default function Page(){return <FrenchPage section="projets"/>}