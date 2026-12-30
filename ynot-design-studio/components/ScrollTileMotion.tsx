"use client";
import {useEffect} from "react";
import {usePathname} from "next/navigation";

export function ScrollTileMotion(){
 const path=usePathname();
 useEffect(()=>{
  const tiles=Array.from(document.querySelectorAll<HTMLElement>("#main .scroll-caption-tile"));
  let frame=0,timer=0,nextTurnAt=0,turn=0;
  const preference=window.matchMedia('(prefers-reduced-motion: reduce)');
  const thresholds=[.28,.41,.32,.38,.26,.35,.30,.43];
  const cadence=[650,820,570,740,610];
  const ranks=new Map<HTMLElement,number>();
  // Each mosaic starts in ivory, passes through sand and wood and
  // ends in deep charcoal; colours follow the image group sequence.
  const groups=new Map<Element,HTMLElement[]>();
  for(const el of tiles){
   const group=el.closest(".render-catalogue-grid,.chapter-tiles,.service-visual-grid,.vp-index-grid,.gallery-mosaic,.collection-project-grid,.project-puzzle,.category-grid")??el.parentElement;
   if(group){const list=groups.get(group)??[];list.push(el);groups.set(group,list)}
  }
  const glassEntrances=new Set<HTMLElement>();
  // Keep the cadence, but mix opaque flips with planar slides. Carry
  // the pattern across short mosaic groups so both directions appear.
  const colourMotions=["flip","slide-left","flip","slide-right"] as const;
  let colourIndex=0;
  for(const list of groups.values())list.forEach((el,i)=>{
   ranks.set(el,i);
   const tone=list.length===1?2:Math.round(5*i/(list.length-1));
   el.dataset.reverseTone=String(tone);
   // About one in three cells keeps its photography and receives a glass
   // sheet. Others retain the graded opaque title flip. No random layout
   // changes or extra media are needed when the user revisits a chapter.
   const glass=el.dataset.storyFace!=="true"&&list.length>=2&&i%3===1;
   el.dataset.reverseStyle=glass?"glass":"colour";
   if(!glass)el.dataset.reverseMotion=colourMotions[colourIndex++%colourMotions.length];
   if(glass){
    const mosaic=el.closest<HTMLElement>(".chapter-tiles>.chapter-tile,.gallery-mosaic>figure,.collection-project-grid>.collection-project-tile,.project-puzzle>.puzzle-tile,.vp-index-grid>.vp-index-card,.render-catalogue-grid>.render-catalogue-card,.service-visual-grid>.service-visual-card");
    if(mosaic&&mosaic.dataset.mosaicFade!=="true"){mosaic.dataset.mosaicGlass="true";delete mosaic.dataset.mosaicFlip;glassEntrances.add(mosaic)}
   }
  });
  const near=new Set<HTMLElement>();
  const update=()=>{
   frame=0;window.clearTimeout(timer);timer=0;
   const h=innerHeight,now=performance.now(),reduced=preference.matches;
   let recheck=Infinity;
   const turns:{el:HTMLElement;back:boolean;top:number;rank:number}[]=[];
   for(const el of near){
    const r=el.getBoundingClientRect(),panel=el.closest<HTMLElement>("[data-deck-panel]");
    const rank=ranks.get(el)??0;
    const visible=panel?.dataset.active!=="false"&&r.width>0&&r.height>0&&r.left<innerWidth&&r.right>0&&r.bottom>30&&r.top<h;
    if(!visible){delete el.dataset.scrollFace;continue}
    // The final editorial tile at the end of a chapter cannot physically
    // scroll to the upper threshold. Reveal it once it is fully on screen
    // and the visitor reaches the end of the document or desktop panel.
    const native=panel?.closest<HTMLElement>(".studio-deck")?.dataset.nativeScroll==="true"||!panel;
    const remaining=native?document.documentElement.scrollHeight-window.scrollY-h:(panel!.scrollHeight-panel!.scrollTop-panel!.clientHeight);
    const finalStory=el.dataset.storyFace==="true"&&el.closest(".chapter-tile")?.nextElementSibling===null;
    const visibleStoryHeight=Math.max(0,Math.min(r.bottom,h)-Math.max(r.top,0));
    const endReveal=finalStory&&remaining<=100&&visibleStoryHeight>=Math.min(r.height,h)*.75;
    const back=endReveal||r.top+Math.min(r.height*.5,h*.45)<h*thresholds[rank%thresholds.length];
    const current=el.dataset.scrollFace==="back";
    if(current===back)continue;
    if(reduced){if(back)el.dataset.scrollFace="back";else delete el.dataset.scrollFace;continue}
    if(back){
     const root=el.closest<HTMLElement>("[data-mosaic-state]");
     const entered=Number(root?.dataset.mosaicEnteredAt??"0");
     // Never reveal a title before its photograph gets a chance to enter.
     if(root?.dataset.mosaicState==="waiting"){recheck=Math.min(recheck,180);continue}
     const pictureTime=root?.dataset.mosaicFade==="true"?2200:1250;
     if(entered>0&&now-entered<pictureTime){recheck=Math.min(recheck,pictureTime-(now-entered));continue}
    }
    turns.push({el,back,top:r.top,rank});
   }
   if(turns.length){
    // Use staggered thresholds plus an actual time gate. A fast scroll or
    // a large desktop viewport can no longer turn a whole row at once.
    turns.sort((a,b)=>Math.floor(a.top/100)-Math.floor(b.top/100)||((a.rank*5)%9)-((b.rank*5)%9));
    if(now>=nextTurnAt){
     const first=turns.shift()!;
     if(first.back)first.el.dataset.scrollFace="back";else delete first.el.dataset.scrollFace;
     nextTurnAt=now+cadence[turn++%cadence.length];
    }
    if(turns.length)recheck=Math.min(recheck,Math.max(1,nextTurnAt-now));
   }
   if(Number.isFinite(recheck)){timer=window.setTimeout(()=>{timer=0;schedule()},Math.max(16,Math.ceil(recheck)))}
  };
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(update)};
  const observer=new IntersectionObserver(entries=>{
   for(const entry of entries){const el=entry.target as HTMLElement;if(entry.isIntersecting)near.add(el);else{near.delete(el);delete el.dataset.scrollFace}}
   schedule();
  },{rootMargin:"120px 0px 120px 0px"});
  for(const el of tiles)observer.observe(el);
  window.addEventListener("scroll",schedule,{capture:true,passive:true});
  window.addEventListener("resize",schedule);
  window.addEventListener("studio:chapterchange",schedule);
  preference.addEventListener("change",schedule);
  return()=>{observer.disconnect();cancelAnimationFrame(frame);window.clearTimeout(timer);preference.removeEventListener("change",schedule);window.removeEventListener("scroll",schedule,true);window.removeEventListener("resize",schedule);window.removeEventListener("studio:chapterchange",schedule);for(const el of tiles){delete el.dataset.scrollFace;delete el.dataset.reverseTone;delete el.dataset.reverseStyle;delete el.dataset.reverseMotion}for(const el of glassEntrances)delete el.dataset.mosaicGlass}
 },[path]);
 return null;
}
