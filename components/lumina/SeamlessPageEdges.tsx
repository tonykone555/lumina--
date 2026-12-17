"use client";
import {useEffect} from "react";
import {usePathname} from "next/navigation";

/**
 * All YNOT pages share one edge-to-edge viewport policy. No fake image,
 * no copied blurred picture and no fixed overlay covering product cards.
 * Scrolling content moves through the actual viewport including the
 * site-controllable iOS safe areas.
 */
export default function SeamlessPageEdges(){
 const pathname=usePathname();
 useEffect(()=>{
  const root=document.documentElement;
  // Vision is its own fixed canvas. Do not opt it into mobile document scrolling.
  if(pathname==="/worlds/vision"){
   root.removeAttribute("data-ynot-document-scroll");root.removeAttribute("data-ynot-viewport-bleed");root.setAttribute("data-ynot-vision-lock","true");
   // Safari owns its browser chrome; allow it to sample the real page.
   const saved=Array.from(document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')).map(node=>({node,media:node.getAttribute("media")}));
   saved.forEach(({node})=>node.setAttribute("media","not all"));
   return()=>{saved.forEach(({node,media})=>{if(media===null)node.removeAttribute("media");else node.setAttribute("media",media)});root.removeAttribute("data-ynot-vision-lock")};
  }
  const browsing=(pathname==="/"&&!!document.querySelector("main.worlds"))||pathname==="/worlds"||(pathname.startsWith("/worlds/")&&!pathname.startsWith("/worlds/studio"));
  root.setAttribute("data-ynot-viewport-bleed","true");
  if(pathname==="/live"){
   const metas=Array.from(document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]'));
   const saved=metas.map(node=>({node,media:node.getAttribute("media"),content:node.getAttribute("content")}));
   const tint=document.createElement("meta");tint.name="theme-color";tint.content="#303033";
   metas.forEach(m=>m.setAttribute("media","not all"));document.head.prepend(tint);
   return()=>{tint.remove();saved.forEach(({node,media,content})=>{if(media===null)node.removeAttribute("media");else node.setAttribute("media",media);if(content===null)node.removeAttribute("content");else node.setAttribute("content",content)});root.removeAttribute("data-ynot-viewport-bleed")};
  }
  if(browsing){
   // Let Safari sample the scrolling page instead of forcing a solid black
   // status-bar tint when its native toolbar changes between expanded/collapsed.
   const metas=Array.from(document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]'));
   const saved=metas.map(m=>({node:m,media:m.getAttribute("media")}));
   // Retain Next.js-owned metadata nodes; disable their fixed tint only here.
   metas.forEach(m=>m.setAttribute("media","not all"));
   root.setAttribute("data-ynot-document-scroll","true");
   // Leave scrolling to the user and Safari: no artificial scroll offset.
   return()=>{saved.forEach(({node,media})=>{if(media===null)node.removeAttribute("media");else node.setAttribute("media",media)});root.removeAttribute("data-ynot-document-scroll");root.removeAttribute("data-ynot-viewport-bleed")};
  }
  return()=>root.removeAttribute("data-ynot-viewport-bleed");
 },[pathname]);
 return <style jsx global>{`
 html[data-ynot-document-scroll="true"],html[data-ynot-document-scroll="true"] body{background:#080808!important;}
 /* No top/bottom fences on YNOT's scrolling documents. Page content itself
    reaches the viewport edge. Navigation floats above the scrolling cards. */
 @media(max-width:800px){
  html[data-ynot-viewport-bleed="true"],
  html[data-ynot-viewport-bleed="true"] body{
   width:100%!important;height:auto!important;min-height:100%!important;
   margin:0!important;padding:0!important;
   overflow-x:clip!important;
  }
  html[data-ynot-document-scroll="true"],
  html[data-ynot-document-scroll="true"] body{
   overflow-y:auto!important;overscroll-behavior-y:auto!important;
   -webkit-overflow-scrolling:touch!important;
  }
  /* Do not move the whole page out of flow or reserve blank safe-area bands. */
  html[data-ynot-document-scroll="true"] body .worlds,
  html[data-ynot-document-scroll="true"] body .page:has(>.grid),
  html[data-ynot-document-scroll="true"] body .page:has(>.albums),
  html[data-ynot-document-scroll="true"] body .page:has(>.products){
   position:relative!important;top:auto!important;bottom:auto!important;
   height:auto!important;max-height:none!important;min-height:100dvh!important;
   margin-top:0!important;margin-bottom:0!important;
   padding-top:0!important;padding-bottom:0!important;
   border:0!important;border-radius:0!important;
   overflow:visible!important;touch-action:pan-y;
  }
  /* Actual scrollable masonry begins flush at the top, not behind a reserved
     56/64/110/170px zone. */
  html[data-ynot-document-scroll="true"] body .worlds .worldGrid,
  html[data-ynot-document-scroll="true"] body .page:has(>.grid)>.grid,
  html[data-ynot-document-scroll="true"] body .page:has(>.albums)>.albums,
  html[data-ynot-document-scroll="true"] body .page:has(>.products)>.products{
   position:relative!important;
   top:auto!important;bottom:auto!important;
   margin-top:0!important;margin-bottom:0!important;
   padding-top:0!important;padding-bottom:0!important;
   border-top:0!important;border-bottom:0!important;
   transform:none!important;
  }
  html[data-ynot-document-scroll="true"] body .page:has(>.products)>.chips{
   top:0!important;
  }
  html[data-ynot-document-scroll="true"] body .worlds:before{display:none!important}
  /* Keep only the interactive controls inset. The tiles themselves have no
     safe-area padding or opaque wrapper. */
  html[data-ynot-document-scroll="true"] .worldsFloat,
  html[data-ynot-document-scroll="true"] .subFloat,
  html[data-ynot-document-scroll="true"] .productFloat{
   top:calc(7px + env(safe-area-inset-top,0px))!important;
  }
  html[data-ynot-viewport-bleed="true"] .studio-stage,
  html[data-ynot-viewport-bleed="true"] .ynot-pv2-backdrop,
  html[data-ynot-viewport-bleed="true"] .yr-product-fullscreen{
   inset:0!important;border:0!important;border-radius:0!important;
  }
 }

 /* Keep the native status-area sampling free of any site-owned opaque canopy.
    Only the floating controls use safe-area offsets, never the scrolling grid. */
 @media(max-width:899px){
  html[data-ynot-document-scroll="true"] body main.page:has(>.grid,>.albums,>.products)::before,
  html[data-ynot-document-scroll="true"] body main.page:has(>.grid,>.albums,>.products)::after,
  html[data-ynot-document-scroll="true"] body .yn-category-header::before,
  html[data-ynot-document-scroll="true"] body .yn-category-header::after{
   content:none!important;display:none!important;background:none!important;
  }
  html[data-ynot-document-scroll="true"] body .yn-category-header{
   background:transparent!important;box-shadow:none!important;
   backdrop-filter:none!important;-webkit-backdrop-filter:none!important;
  }
  html[data-ynot-document-scroll="true"] body main.page:has(>.grid,>.albums,>.products),
  html[data-ynot-document-scroll="true"] body main.page>:is(.grid,.albums,.products){
   padding-top:0!important;margin-top:0!important;border-top:0!important;
   clip-path:none!important;mask-image:none!important;-webkit-mask-image:none!important;
  }
 }
 `}</style>;
}
