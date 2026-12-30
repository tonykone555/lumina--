"use client";
import {useEffect} from "react";
import {usePathname} from "next/navigation";

const SELECTOR=".chapter-tiles>.chapter-tile,.gallery-mosaic>figure,.collection-project-grid>.collection-project-tile,.project-puzzle>.puzzle-tile,.vp-index-grid>.vp-index-card,.render-catalogue-grid>.render-catalogue-card,.service-visual-grid>.service-visual-card";
const order=[5,0,7,2,6,1,4,3];
const cadence=[480,620,390,550,450,700];
const picturePattern=["fade","slide-left","zoom","fade","slide-right","flip","zoom","fade"] as const;
type PictureMotion=(typeof picturePattern)[number];
const pictureDuration:Record<PictureMotion,number>={fade:1800,"slide-left":1800,"slide-right":1800,zoom:1900,flip:1650};

// Reserve the single visible 3D turn across both picture entrances and
// caption reversals. Slides and dissolves can continue while one turns.
let flipEndsAt=0;
export function mosaicFlipAvailableAt(){return flipEndsAt}
export function reserveMosaicFlip(now:number,duration:number){
 if(now<flipEndsAt)return false;
 flipEndsAt=now+duration+60;
 return true;
}

export function MosaicMotion({enabled}:{enabled:boolean}){
 const path=usePathname();
 useEffect(()=>{
  if(!enabled||!("IntersectionObserver"in window))return;
  const preference=window.matchMedia("(prefers-reduced-motion: reduce)");
  if(preference.matches)return;
  const tiles=Array.from(document.querySelectorAll<HTMLElement>(SELECTOR));
  const pending=new Set<HTMLElement>(),queued=new Set<HTMLElement>();
  const priority=new Map<HTMLElement,number>(),motions=new Map<HTMLElement,PictureMotion>();
  const running=new Map<HTMLElement,()=>void>();
  let frame=0,timer=0,nextAt=0,step=0,stillIndex=0;
  const active=(el:HTMLElement)=>el.closest<HTMLElement>("[data-deck-panel]")?.dataset.active!=="false";
  const visible=(el:HTMLElement)=>{
   if(!active(el))return false;
   const r=el.getBoundingClientRect(),p=el.closest<HTMLElement>("[data-deck-panel]")?.getBoundingClientRect();
   const left=Math.max(0,p?.left??0,r.left),right=Math.min(innerWidth,p?.right??innerWidth,r.right);
   const top=Math.max(0,p?.top??0,r.top),bottom=Math.min(innerHeight*.98,p?.bottom??innerHeight,r.bottom);
   return right-left>4&&bottom-top>1;
  };
  const still=(el:HTMLElement)=>!el.querySelector("video")?el.querySelector<HTMLImageElement>("img"):null;
  // Only move the already-loaded photo, never its grid cell. During the
  // move its stationary, lightly toned duplicate is the frame background.
  // This uses the identical decoded URL and crop, not another requested asset.
  const entrance=(el:HTMLElement,motion:PictureMotion)=>{
   const img=still(el),backing=img?.parentElement;
   if(!img||!backing||!img.complete||!img.naturalWidth||!(img.currentSrc||img.src))return false;
   const ir=img.getBoundingClientRect(),br=backing.getBoundingClientRect();
   const style=getComputedStyle(img);
   if(ir.width<2||ir.height<2||Math.abs(ir.width-br.width)>3||Math.abs(ir.height-br.height)>3||style.objectFit==="contain")return false;
   if(motion==="flip"&&!reserveMosaicFlip(performance.now(),pictureDuration.flip))return false;
   backing.dataset.mosaicBacking="true";
   backing.style.setProperty("--mosaic-backing-image","url("+JSON.stringify(img.currentSrc||img.src)+")");
   backing.style.setProperty("--mosaic-backing-position",style.objectPosition||"center");
   backing.style.setProperty("--mosaic-backing-size",style.objectFit==="fill"?"100% 100%":"cover");
   img.dataset.mosaicPhotoMotion=motion;
   if(motion==="flip")img.style.setProperty("--mosaic-photo-turn",tiles.indexOf(el)%2===0?"-24deg":"24deg");
   const finish=()=>{
    window.clearTimeout(cleanupTimer);
    img.removeEventListener("animationend",finish);
    delete img.dataset.mosaicPhotoMotion;img.style.removeProperty("--mosaic-photo-turn");
    delete backing.dataset.mosaicBacking;
    backing.style.removeProperty("--mosaic-backing-image");backing.style.removeProperty("--mosaic-backing-position");backing.style.removeProperty("--mosaic-backing-size");
    running.delete(el);
   };
   const cleanupTimer=window.setTimeout(finish,pictureDuration[motion]+300);
   running.set(el,finish);
   img.addEventListener("animationend",finish,{once:true});
   el.dataset.mosaicEnteredAt=String(performance.now());
   el.dataset.mosaicPictureTime=String(pictureDuration[motion]);
   return true;
  };
  const show=(el:HTMLElement,instant=false)=>{
   const motion=motions.get(el);
   if(!instant&&motion)entrance(el,motion);
   el.dataset.mosaicState="shown";pending.delete(el);queued.delete(el);observer.unobserve(el);
  };
  // Start one visible photograph at a time; don't keep a page waiting for
  // a locked 3D turn, let a queued planar animation go first instead.
  const pump=()=>{
   if(timer)return;
   for(const el of queued)if(!pending.has(el)||!visible(el))queued.delete(el);
   if(!queued.size)return;
   const now=performance.now(),delay=nextAt-now;
   if(delay>0){timer=window.setTimeout(()=>{timer=0;pump()},Math.ceil(delay));return}
   const candidates=Array.from(queued,el=>({el,top:el.getBoundingClientRect().top}));
   candidates.sort((a,b)=>Math.floor(a.top/110)-Math.floor(b.top/110)||(priority.get(a.el)??0)-(priority.get(b.el)??0));
   const next=candidates.find(c=>motions.get(c.el)!=="flip"||now>=mosaicFlipAvailableAt());
   if(!next){timer=window.setTimeout(()=>{timer=0;pump()},Math.max(16,Math.ceil(mosaicFlipAvailableAt()-now)));return}
   show(next.el);
   nextAt=performance.now()+cadence[step++%cadence.length];
   if(queued.size)pump();
  };
  const observer=new IntersectionObserver(entries=>{
   for(const entry of entries){const el=entry.target as HTMLElement;if(entry.isIntersecting&&pending.has(el)&&active(el))queued.add(el);else queued.delete(el)}
   pump();
  },{threshold:.035,rootMargin:"0px 0px -2% 0px"});
  tiles.forEach(el=>{
   const siblings=el.parentElement?Array.from(el.parentElement.children):[];
   const i=Math.max(0,siblings.indexOf(el));
   priority.set(el,order[i%order.length]+Math.random()*.2);
   if(visible(el)||!still(el)){el.dataset.mosaicState="shown";return}
   const motion=picturePattern[stillIndex++%picturePattern.length];
   motions.set(el,motion);el.dataset.mosaicMotion=motion;
   el.dataset.mosaicState="waiting";pending.add(el);observer.observe(el);
  });
  const flush=()=>{frame=0;for(const el of pending)if(visible(el))queued.add(el);pump()};
  const chapter=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(flush)};
  const focus=(event:FocusEvent)=>{const tile=(event.target instanceof Element?event.target.closest<HTMLElement>(SELECTOR):null);if(tile){if(pending.has(tile))show(tile,true);running.get(tile)?.()}};
  const onPreference=()=>{if(preference.matches){window.clearTimeout(timer);timer=0;for(const el of Array.from(pending))show(el,true);for(const finish of Array.from(running.values()))finish()}};
  window.addEventListener("studio:chapterchange",chapter);
  document.addEventListener("focusin",focus);
  preference.addEventListener("change",onPreference);
  return()=>{
   cancelAnimationFrame(frame);window.clearTimeout(timer);observer.disconnect();
   window.removeEventListener("studio:chapterchange",chapter);document.removeEventListener("focusin",focus);preference.removeEventListener("change",onPreference);
   for(const finish of Array.from(running.values()))finish();
   tiles.forEach(el=>{delete el.dataset.mosaicState;delete el.dataset.mosaicEnteredAt;delete el.dataset.mosaicPictureTime;delete el.dataset.mosaicMotion});
  };
 },[enabled,path]);
 return null;
}
