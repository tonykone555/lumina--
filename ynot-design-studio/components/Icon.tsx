import type {SVGProps} from "react";
type Name="up-right"|"down"|"left"|"right"|"plus"|"close"|"pause"|"play"|"chevron";
const paths:Record<Name,string>={
 "up-right":"M6 18 18 6M8 6h10v10","down":"M12 5v14m-6-6 6 6 6-6","left":"m15 5-7 7 7 7","right":"m9 5 7 7-7 7","plus":"M12 5v14M5 12h14","close":"m6 6 12 12M18 6 6 18","pause":"M9 5v14m6-14v14","play":"m8 5 12 7-12 7z","chevron":"m6 9 6 6 6-6"};
export function Icon({name,...props}:{name:Name}&SVGProps<SVGSVGElement>){return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" width="1em" height="1em" {...props}><path d={paths[name]}/></svg>}
