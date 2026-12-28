// A guest preference is not an authenticated user, session or membership.
// Only the explicit public shopping surfaces below can use it.
export const GUEST_COOKIE="__Host-ynot-guest";
export const GUEST_ENTRY="/ynot-access/guest";
const worldIds=new Set(["electric","fashion","home-interiors","beauty","sports","fitness","baby-kids","jewelry","tech","automotive","outdoor","pets","kitchen","travel"]);
const guestPages=new Set(["/","/worlds","/worlds/studio","/worlds/deals","/worlds/mosaic","/worlds/vision","/worlds/collections","/worlds/rent","/worlds/unique","/bag","/privacy","/about/ynot-world","/electric"]);
const guestAssets=new Set([
 "/icon.svg","/favicon.ico","/manifest.webmanifest","/ynot-microphone.jpg","/unique-cover.svg","/deals/produce.webp","/deals/protein.webp","/deals/pantry.webp","/deals/household.webp",
 "/price-source-normalizer.js","/country-currency-bag.js","/ynot-button-reliability.js","/ynot-deal-popup.js","/ynot-deal-enhancer.js","/popup-image-tap-cycle.js","/ynot-deal-swipe.js","/ynot-bag-icon-sync.js","/ynot-saves-edge.js","/ynot-deal-final-media.js","/mobile-popup-close-stability.js","/product-card-tap-stability.js","/ynot-deal-tap-heart.js","/mobile-gallery-ynot-fix.js","/product-detail-placement-fix.js","/product-gallery-chrome-kill.js","/product-options-glass.js","/force-real-variant-media.js","/profile-avatar-open.js","/final-mobile-control-lock.js","/ynot-world-drag-stability.js","/etsy-card-enhancer.js","/ynot-deals-stability.js","/ebay-load-guard.js","/category-world-remap.js"
]);
const guestReadApi=new Set(["/api/studio/catalog","/api/studio/showcases","/api/catalog","/api/worlds/album-covers/feed"]);
const guestLookupApi=new Set(["/api/find","/api/commerce/product-link"]);
const slug=/^[a-z0-9][a-z0-9-]{0,99}$/;
const collectionSlug=/^[a-z0-9][a-z0-9~-]{0,150}$/;
export function isGuestPage(path:string){
 const p=path.length>1?path.replace(/\/$/,""):path;
 if(guestPages.has(p))return true;
 const parts=p.split("/");
 if(parts[1]!=="worlds")return false;
 if(parts[2]==="collections")return parts.length===4&&collectionSlug.test(parts[3]);
 return parts.length>=3&&parts.length<=5&&worldIds.has(parts[2])&&parts.slice(3).every(s=>slug.test(s));
}
export function guestLanding(next:string|null|undefined){
 if(!next||next.length>1500||!next.startsWith("/")||next.startsWith("//")||next.includes("\\")||/[\u0000-\u0020]/.test(next))return "/worlds";
 try{
  const url=new URL(next,"https://ynotworld.app");
  return url.origin==="https://ynotworld.app"&&isGuestPage(url.pathname)&&url.pathname!=="/"?url.pathname+url.search:"/worlds";
 }catch{return "/worlds"}
}
export function guestRequestAllowed(method:string,path:string,params:URLSearchParams,origin:string|null,siteOrigin:string){
 const p=path.length>1?path.replace(/\/$/,""):path;
 if(method==="GET"||method==="HEAD"){
  if(isGuestPage(p)||guestAssets.has(p))return true;
  if(p==="/api/studio/showcases"&&params.has("jobs"))return false;
  return guestReadApi.has(p)||/^\/api\/commerce\/product\/[A-Za-z0-9_.:%-]{1,600}$/.test(p)&&!p.includes("..");
 }
 // These POSTs are search/lookups only, never writes. Their handlers also
 // use reduced-cost guest behavior. Cross-origin callers cannot use them.
 return method==="POST"&&origin===siteOrigin&&guestLookupApi.has(p);
}
