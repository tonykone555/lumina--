import type {Metadata} from "next";
import {FrenchPage} from "../../../components/FrenchStudio";
export const metadata:Metadata={title:"Notre méthode de création",description:"YNOT Studio : services digitaux pour l’immobilier et l’architecture.",alternates:{languages:{"fr":"https://ynot-design-studio.vercel.app/fr/processus","en":"https://ynot-design-studio.vercel.app/process"}}};
export default function Page(){return <FrenchPage section="processus"/>}