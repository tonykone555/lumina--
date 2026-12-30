"use client";
import {usePathname} from "next/navigation";
import type {ReactNode} from "react";
export function LayoutFooter({horizontal,children}:{horizontal:boolean;children:ReactNode}){
 const path=usePathname();return (horizontal&&path==="/")||path==="/fr"||path.startsWith("/fr/")?null:children;
}
