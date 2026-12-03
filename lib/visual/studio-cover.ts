/** Technical images remain in product galleries, never as Studio discovery covers. */
export function isTechnicalStudioImage(url:string):boolean{
 try{
  const path=decodeURIComponent(new URL(url).pathname).toLowerCase();
  const file=path.split("/").pop()||"";
  return /(?:^|[\W_])(?:sizes?|dimensions?|measurements?|measures?|measuring|dimensional|specifications?|specs?|technical|schematic|diagram|blueprint|floorplan|floor[_-]?plan|size[_-]?chart|assembly|installation|instruction|drawing|dimensioned|maß|masse|medidas|mesures)(?:[\W_]|\d|$)/i.test(file);
 }catch{return true}
}
export function studioCoverImage(images:unknown[]):string|undefined{
 return images.find((u):u is string=>typeof u==="string"&&u.startsWith("https://")&&!isTechnicalStudioImage(u));
}
