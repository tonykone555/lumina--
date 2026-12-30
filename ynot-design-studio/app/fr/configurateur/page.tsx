import type {Metadata} from "next";
import {FrenchPage} from "../../../components/FrenchStudio";
export const metadata:Metadata={title:"Configurateur de mobilier et matériaux",description:"YNOT Studio : services digitaux pour l’immobilier et l’architecture.",alternates:{languages:{"fr":"https://ynot-design-studio.vercel.app/fr/configurateur","en":"https://ynot-design-studio.vercel.app/configurator"}}};
export default function Page(){return <FrenchPage section="configurateur"/>}