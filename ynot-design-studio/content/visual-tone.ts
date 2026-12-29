/* Offline colour samples of the actual approved site media, in OKLab.
   Reordering is visual only: source images and linked records remain intact. */
import raw from "./visual-tones.json";
type Sample=number[];
type Asset={src?:string;kind?:string;poster?:string};
const tones=raw as Record<string,Sample>;
const score=(p:Sample)=>p[0]-.42*p[2]-.16*p[1];
function sample(asset?:Asset){if(!asset)return undefined;return tones[asset.kind==="video"?(asset.poster??asset.src??""):(asset.src??"")]}
export function toneOrder<T>(items:readonly T[],asset:(item:T)=>Asset|undefined):T[]{
 const sorted=items.map((item,i)=>({item,i,p:sample(asset(item))})).filter(v=>v.p).sort((a,b)=>score(b.p!)-score(a.p!)||a.i-b.i).map(v=>v.item);
 let i=0;
 // An unmeasured asset remains at its original slot.
 return items.map(item=>sample(asset(item))?sorted[i++]:item);
}
export function toneOrderStills<T>(items:readonly T[],asset:(item:T)=>Asset|undefined):T[]{
 return toneOrder(items,item=>{const a=asset(item);return a?.kind==="image"?a:undefined});
}
const hexTone=(hex:string)=>{const v=hex.replace(/^#/,"");if(!/^[a-f0-9]{6}$/i.test(v))return .5;const [r,g,b]=[0,2,4].map(i=>parseInt(v.slice(i,i+2),16)/255);return .2126*r+.7152*g+.0722*b-.10*(r-b)};
export function toneOrderSwatches<T>(items:readonly T[],colour:(item:T)=>string):T[]{return items.slice().sort((a,b)=>hexTone(colour(b))-hexTone(colour(a)))}
