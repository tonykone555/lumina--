/* Colour distributions measured from the actual images (OKLab). Matching
   chroma and neutral/stone/wood/foliage/sky fractions gives a more coherent
   visual sequence than averaging RGB or sorting lightness alone. */
import raw from "./visual-palettes.json";
type Sample=number[];
type Asset={src?:string;kind?:string;poster?:string};
const palettes=raw as Record<string,Sample>;
const weights=[1,.65,1.3,1.3,1.8,1.8,1.2,.9];
function source(asset?:Asset){return asset&&(asset.kind==="video"?(asset.poster??asset.src):asset.src)}
function sample(asset?:Asset){const s=source(asset);return s?palettes[s]:undefined}
function distance(a:Sample,b:Sample){
 let sum=0;for(let i=0;i<8;i++){const d=(Math.sqrt(a[i])-Math.sqrt(b[i]))*weights[i];sum+=d*d}
 return Math.sqrt(sum)+.7*Math.abs(a[8]-b[8])+.25*Math.max(0,b[8]-a[8]);
}
function startScore(p:Sample){return p[0]+p[2]+.35*p[8]}
function pathScore<T>(seq:{item:T;p:Sample}[]){let cost=0;for(let i=1;i<seq.length;i++)cost+=distance(seq[i-1].p,seq[i].p);return cost}
export function toneOrder<T>(items:readonly T[],asset:(item:T)=>Asset|undefined):T[]{
 const known=items.flatMap(item=>{const p=sample(asset(item));return p?[{item,p}]:[]});
 if(known.length<2)return items.slice();
 // Start from light cream, then follow neighbouring real colour families.
 known.sort((a,b)=>startScore(b.p)-startScore(a.p));
 let order=[known.shift()!];
 while(known.length){const prior=order[order.length-1].p;let chosen=0;for(let i=1;i<known.length;i++)if(distance(prior,known[i].p)<distance(prior,known[chosen].p))chosen=i;order.push(known.splice(chosen,1)[0])}
 // A few bounded two-opt passes remove sharp jumps between clusters.
 if(order.length<=50)for(let pass=0;pass<6;pass++){
  let best=order,bestScore=pathScore(order);
  for(let i=1;i<order.length-1;i++)for(let j=i+1;j<order.length;j++){
   const candidate=[...order.slice(0,i),...order.slice(i,j+1).reverse(),...order.slice(j+1)];
   const cost=pathScore(candidate);if(cost<bestScore-.00001){bestScore=cost;best=candidate}
  }if(best===order)break;order=best;
 }
 let at=0;return items.map(item=>sample(asset(item))?order[at++].item:item);
}
export function toneOrderStills<T>(items:readonly T[],asset:(item:T)=>Asset|undefined):T[]{return toneOrder(items,item=>{const a=asset(item);return a?.kind==="image"?a:undefined})}
const hexTone=(hex:string)=>{const v=hex.replace(/^#/,"");if(!/^[a-f0-9]{6}$/i.test(v))return .5;const [r,g,b]=[0,2,4].map(i=>parseInt(v.slice(i,i+2),16)/255);return .2126*r+.7152*g+.0722*b-.10*(r-b)};
export function toneOrderSwatches<T>(items:readonly T[],colour:(item:T)=>string):T[]{return items.slice().sort((a,b)=>hexTone(colour(b))-hexTone(colour(a)))}

/** Keep images from a named villa adjacent, with tonal order inside that villa.
    Non-portfolio items and video/text positions retain their own sequence. */
export function villaOrderStills<T>(items:readonly T[],asset:(item:T)=>Asset|undefined):T[]{
 const villa=(item:T)=>{const a=asset(item);return a?.kind==="image"?a.src?.match(/^\/portfolio\/([^/]+)\//)?.[1]:undefined};
 const groups=new Map<string,T[]>();
 for(const item of items){const name=villa(item);if(name){const group=groups.get(name)??[];group.push(item);groups.set(name,group)}}
 const ordered=Array.from(groups.values()).flatMap(group=>toneOrder(group,asset));
 let i=0;return items.map(item=>villa(item)?ordered[i++]:item);
}
