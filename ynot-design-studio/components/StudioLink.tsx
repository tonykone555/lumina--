import Link from "next/link";
import type {AnchorHTMLAttributes} from "react";
// Standalone public HTML experiences are document destinations, not
// Next.js app-router paths. No RSC prefetch or unnecessary route requests.
export default function StudioLink({href,...props}:AnchorHTMLAttributes<HTMLAnchorElement>&{href:string}){
 return /\.html(?:[?#]|$)/i.test(href)?<a href={href} {...props}/>:<Link href={href} {...props}/>;
}
