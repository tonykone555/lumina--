export type Audience="all"|"men"|"women";
export type Pair=readonly [string,string];
export function mosaicAudience(value:unknown):Audience{return value==="men"||value==="women"?value:"all"}
export const audienceLabel=(a:Audience)=>a==="men"?"Men":a==="women"?"Women":"All";
const men=/\b(?:men|mens|menswear|male|gentleman|beard|shaving|cufflinks|men's)\b/i;
const women=/\b(?:women|womens|womenswear|female|ladies|women's)\b/i;
const unisex=/\b(?:unisex|gender neutral|for everyone)\b/i;
const personal=new Set(["fashion","jewelry","beauty","fitness"]);
export function audienceScore(title:string,category:string,audience:Audience):number{
 if(audience==="all"||!personal.has(category)||unisex.test(title))return 0;
 const m=men.test(title),w=women.test(title);
 if(m&&w)return 0;
 return audience==="men"?(m?80:w?-80:0):(w?80:m?-80:0);
}
export function audienceSchedule(schedule:readonly Pair[],audience:Audience):Pair[]{
 if(audience==="all")return [...schedule];
 const out:Pair[]=[],seen=new Set<string>();
 const add=(c:string,q:string)=>{const k=c+"|"+q.toLowerCase();if(!seen.has(k)){seen.add(k);out.push([c,q])}};
 for(const [c,q] of schedule){
  const relevant=personal.has(c)||c==="all"&&/\b(?:clothing|shirt|dress|shoes|sneakers|fragrance|perfume|grooming|watch|jewellery|jewelry|sportswear|handbag|wallet)\b/i.test(q);
  if(relevant&&!men.test(q)&&!women.test(q)&&!unisex.test(q))add(c,audience+" "+q);
  add(c,q);
 }
 return out;
}
type Lane={weight:number;queries:Pair[]};
export function mosaicLanes(full:readonly Pair[],audience:Audience):Lane[]{
 const home:Pair[]=[["home","modern sculptural furniture"],["home","industrial floor lamp"],["home","modern sofa"],["home","walnut desk"],["kitchen","espresso coffee machine"]];
 const tech:Pair[]=[["tech","wireless headphones"],["tech","mechanical keyboard"],["tech","gaming monitor"],["tech","portable speakers"],["tech","digital camera"]];
 const mens:Pair[]=[["fashion","men sneakers"],["fashion","men linen shirts"],["jewelry","men wristwatch"],["fashion","men jackets"],["fashion","men leather wallets"],["fashion","men cargo trousers"],["fashion","men loafers"]];
 const womens:Pair[]=[["fashion","women sneakers"],["fashion","women dresses"],["jewelry","women jewelry"],["fashion","women handbags"],["fashion","women jackets"],["fashion","women trousers"],["fashion","women boots"]];
 const fitness:Pair[]=[["fitness","adjustable dumbbells"],["sports","football training equipment"],["fitness","running shoes"],["sports","tennis racket"]];
 const mobility:Pair[]=[["electric","electric bikes"],["auto","car accessories"],["electric","electric scooter"],["auto","car detailing kit"]];
 const outdoors:Pair[]=[["outdoor","outdoor lounge furniture"],["travel","travel backpack"],["outdoor","camping equipment"],["travel","luggage"]];
 const beauty:Pair[]=audience==="women"?[["beauty","women fragrance"],["beauty","men fragrance"],["beauty","skincare"],["beauty","beard grooming"]]:[["beauty","men fragrance"],["beauty","skincare"],["beauty","beard grooming"],["beauty","women fragrance"]];
 const tail=(cats:string[])=>full.filter(([c])=>cats.includes(c));
 const unique=(rows:Pair[])=>{const seen=new Set<string>();return rows.filter(([c,q])=>{const k=c+"|"+q.toLowerCase();if(seen.has(k))return false;seen.add(k);return true})};
 return [
 {weight:5,queries:unique([...home,...tail(["home","kitchen","pets","kids"])])},
 {weight:4,queries:unique([...tech,...tail(["tech"])])},
 {weight:audience==="men"?3:audience==="women"?1:2,queries:unique([...mens,...tail(["fashion","jewelry"]).map(([c,q])=>[c,"men "+q] as const)])},
 {weight:audience==="women"?3:audience==="men"?1:2,queries:unique([...womens,...tail(["fashion","jewelry"]).map(([c,q])=>[c,"women "+q] as const)])},
 {weight:2,queries:unique([...fitness,...tail(["fitness","sports"])])},
 {weight:2,queries:unique([...mobility,...tail(["auto","electric"])])},
 {weight:2,queries:unique([...outdoors,...tail(["outdoor","travel"])])},
 {weight:1,queries:unique([...beauty,...tail(["beauty"])])}
 ];
}
// Smooth weighted round-robin. Preserve every result, never discard excess rows.
export function weaveMosaic<T>(buckets:T[][],weights:number[]):T[]{
 const out:T[]=[],indices=buckets.map(()=>0),credits=buckets.map(()=>0);
 while(true){const available=buckets.map((b,i)=>indices[i]<b.length?i:-1).filter(i=>i>=0);if(!available.length)break;
  const total=available.reduce((n,i)=>n+weights[i],0);for(const i of available)credits[i]+=weights[i];
  const next=available.reduce((a,b)=>credits[b]>credits[a]?b:a);credits[next]-=total;out.push(buckets[next][indices[next]++]);
 }
 return out;
}
