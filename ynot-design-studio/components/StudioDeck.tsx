"use client";
import {useEffect,useRef,useState} from "react";
import type {ReactNode} from "react";
type Panel={id:string;title:string;content:ReactNode};
function ChapterDock({panels,active,onChoose}:{panels:Panel[];active:number;onChoose:(i:number)=>void}){
 const ref=useRef<HTMLDivElement>(null),manual=useRef(false),timer=useRef<number>(0),drag=useRef<{x:number;left:number;moved:boolean}|null>(null),ignoreClick=useRef(false),activeRef=useRef(active);
 const choose=(i:number)=>{manual.current=false;window.clearTimeout(timer.current);onChoose(i)};
 const indexAt=(node:HTMLDivElement)=>{
  const center=node.scrollLeft+node.clientWidth/2;const buttons=Array.from(node.querySelectorAll<HTMLButtonElement>(".deck-dock-tab"));
  let index=0,distance=Infinity;
  buttons.forEach((b,i)=>{const d=Math.abs(b.offsetLeft+b.offsetWidth/2-center);if(d<distance){index=i;distance=d}});
  return index
 };
 const center=(i:number)=>{
  const node=ref.current,button=node?.querySelectorAll<HTMLButtonElement>(".deck-dock-tab")[i];if(!node||!button)return;
  node.scrollTo({left:Math.max(0,button.offsetLeft+button.offsetWidth/2-node.clientWidth/2),behavior:"auto"});
 };
 useEffect(()=>{activeRef.current=active;manual.current=false;window.clearTimeout(timer.current);center(active)},[active]);
 useEffect(()=>{const node=ref.current;if(!node)return;const ro=typeof ResizeObserver==="undefined"?null:new ResizeObserver(()=>center(activeRef.current));ro?.observe(node);return()=>{ro?.disconnect();window.clearTimeout(timer.current)}},[]);
 const fr=panels[0]?.title==="Accueil";
 return <nav className="deck-control deck-slider" aria-label={fr?"Faites glisser pour choisir un chapitre":"Swipe to choose a chapter"}>
  <div ref={ref} className="deck-dock-track" onScroll={e=>{if(!manual.current)return;const node=e.currentTarget;window.clearTimeout(timer.current);timer.current=window.setTimeout(()=>{if(!drag.current){const i=indexAt(node);manual.current=false;choose(i);}},150)}}
  onPointerDown={e=>{manual.current=true;ignoreClick.current=false;if(e.pointerType==="mouse"&&e.button===0)drag.current={x:e.clientX,left:e.currentTarget.scrollLeft,moved:false}}}
  onPointerMove={e=>{const d=drag.current;if(!d||e.pointerType!=="mouse")return;if(e.buttons===0){drag.current=null;delete e.currentTarget.dataset.dragging;return}const delta=e.clientX-d.x;if(Math.abs(delta)>6){d.moved=true;e.currentTarget.setPointerCapture(e.pointerId);e.currentTarget.dataset.dragging="true";e.currentTarget.scrollLeft=d.left-delta;}}}
  onPointerUp={e=>{const d=drag.current;drag.current=null;if(d?.moved){ignoreClick.current=true;delete e.currentTarget.dataset.dragging;if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId);const i=indexAt(e.currentTarget);center(i);choose(i)}else if(e.pointerType==="mouse"){manual.current=false;}}}
  onPointerCancel={e=>{drag.current=null;delete e.currentTarget.dataset.dragging;}}
  onWheel={e=>{if(Math.abs(e.deltaX)>Math.abs(e.deltaY))manual.current=true}}
  onClickCapture={e=>{if(ignoreClick.current){e.preventDefault();e.stopPropagation();ignoreClick.current=false}}}
  >{panels.map((panel,i)=><button type="button" className="deck-dock-tab" key={panel.id} aria-current={i===active?"location":undefined} aria-label={fr?"Ouvrir "+panel.title:"Go to "+panel.title+" chapter"} onClick={()=>choose(i)}>{panel.title}</button>)}</div>
 </nav>
}


// Phones use the actual document scroll, just like /process. The browser
// can collapse/paint its native chrome because no nested vertical scroll
// area traps the gesture. Horizontal chapters remain selectable and swipable.
function setupNativeDeck(el:HTMLDivElement,panels:Panel[],activeRef:{current:number},setActive:(i:number)=>void,nativeChoose:{current:((i:number)=>void)|null}){
 const panes=Array.from(el.querySelectorAll<HTMLElement>(":scope > [data-deck-panel]"));
 const saved=panels.map(()=>0);
 const reduced=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
 const scrollEl=()=>document.scrollingElement??document.documentElement;
 const max=()=>Math.max(0,scrollEl().scrollHeight-scrollEl().clientHeight);
 const y=()=>Math.max(0,Math.min(max(),window.scrollY));
 const edge=(d:-1|1)=>d===1?max()-y()<=5:y()<=5;
 let lock=0,timer=0,frame=0,lastY=y();
 let intent:{dir:-1|1;index:number;until:number}|null=null;
 let touch:{x:number;y:number;last:number;dir:-1|0|1;blockedX:boolean;blockedY:boolean;i:number}|null=null;
 const cancel=()=>{intent=null;window.clearTimeout(timer);timer=0};
 const modal=()=>!!document.querySelector(".header.menu-open,.header.dropdown-open,dialog[open],.villa-configurator[data-mobile-options=open],.home-panorama[data-active=true]");
 const blocked=(target:EventTarget|null,axis:"x"|"y")=>{
  let node=target instanceof Element?target:null;
  if(node?.closest("iframe,dialog,input,textarea,select,button,[contenteditable=true],.configurator-viewport,.configurator-options,.home-panorama[data-active=true],.deck-control,.deck-picker"))return true;
  if(axis==="x"&&node?.closest(".configurator-groups,.home-material-rail,.chapter-links,.gallery-rail,.gallery-slide,.vp-links,.collection-hero-links,.material-toolbar,.home-material-library"))return true;
  while(node&&node!==el){if(node instanceof HTMLElement&&!node.hasAttribute("data-deck-panel")){
   const c=getComputedStyle(node),size=axis==="x"?node.scrollWidth-node.clientWidth:node.scrollHeight-node.clientHeight,o=axis==="x"?c.overflowX:c.overflowY;
   if(size>8&&["auto","scroll"].includes(o))return true;
  }node=node.parentElement}return false
 };
 const display=(i:number)=>{panes.forEach((p,j)=>{p.dataset.active=j===i?"true":"false";p.inert=j!==i});activeRef.current=i;setActive(i)};
 const choose=(index:number,position:"saved"|"top"|"bottom"="saved",animate=true)=>{
  const old=activeRef.current,i=Math.max(0,Math.min(panes.length-1,index));cancel();if(i===old&&position==="saved")return;
  saved[old]=y();display(i);
  const target=position==="bottom"?max():position==="top"?0:Math.min(saved[i],max());
  window.scrollTo({top:target,behavior:"instant"});lastY=y();
  if(animate&&old!==i&&!reduced()){panes[i].animate([{transform:"translateX("+(i>old?"10%":"-10%")+")",opacity:.78},{transform:"translateX(0)",opacity:1}],{duration:280,easing:"cubic-bezier(.22,.65,.25,1)"})}
  window.dispatchEvent(new CustomEvent("studio:chapterchange",{detail:panels[i].id}));
  lock=performance.now()+450;
 };
 nativeChoose.current=i=>choose(i);
 const mark=(d:-1|1)=>{if(performance.now()<lock||modal())return;intent={dir:d,index:activeRef.current,until:performance.now()+1800}};
 const advance=()=>{
  if(timer||!intent||touch||modal()||performance.now()>intent.until||performance.now()<lock||activeRef.current!==intent.index||!edge(intent.dir))return;
  const dir=intent.dir,i=intent.index,next=i+dir;if(next<0||next>=panes.length)return;
  timer=window.setTimeout(()=>{timer=0;if(!intent||intent.index!==i||intent.dir!==dir||!edge(dir)||modal()||performance.now()>intent.until)return;choose(next,dir===1?"top":"bottom")},140)
 };
 const scroll=()=>{const now=y();if(intent&&Math.abs(now-lastY)>2&&Math.sign(now-lastY)!==intent.dir)cancel();lastY=now;advance()};
 const wheel=(e:WheelEvent)=>{if(e.ctrlKey||Math.abs(e.deltaY)<=Math.abs(e.deltaX)||blocked(e.target,"y")||modal())return;if(Math.abs(e.deltaY)>5){mark(e.deltaY>0?1:-1);advance()}};
 const start=(e:TouchEvent)=>{cancel();if(e.touches.length!==1){touch=null;return}const t=e.touches[0];touch={x:t.clientX,y:t.clientY,last:t.clientY,dir:0,blockedX:blocked(e.target,"x"),blockedY:blocked(e.target,"y"),i:activeRef.current}};
 const move=(e:TouchEvent)=>{const s=touch;if(!s||e.touches.length!==1)return;const t=e.touches[0],dx=t.clientX-s.x,dy=s.y-t.clientY,delta=s.last-t.clientY;s.last=t.clientY;
  if(Math.abs(dx)>Math.abs(dy)*1.3){s.dir=0;cancel();return}
  if(!s.blockedY&&Math.abs(dy)>18&&Math.abs(dy)>Math.abs(dx)*1.3){s.dir=dy>0?1:-1;if(Math.abs(delta)>6&&Math.sign(delta)!==s.dir){s.dir=0;cancel()}else mark(s.dir)}
 };
 const end=(e:TouchEvent)=>{const s=touch;touch=null;if(!s||!e.changedTouches.length)return;const t=e.changedTouches[0],dx=t.clientX-s.x,dy=s.y-t.clientY;
  if(!s.blockedX&&Math.abs(dx)>64&&Math.abs(dx)>Math.abs(dy)*1.4&&!modal()){choose(s.i+(dx<0?1:-1));return}
  if(!s.blockedY&&Math.abs(dy)>28&&Math.abs(dy)>Math.abs(dx)*1.3&&s.dir){mark(s.dir);advance()}else cancel()
 };
 const touchCancel=()=>{const s=touch;touch=null;if(s?.dir&&!s.blockedY){mark(s.dir);advance()}else cancel()};
 const hash=(value:string)=>{
  let key:string;try{key=decodeURIComponent(value.replace(/^#/,""))}catch{return false}if(!key)return false;if(key==="digital-websites")key="digital-design";
  const target=document.getElementById(key);let i=key==="work"?Math.max(0,panels.findIndex(p=>p.id==="digital-design")):panels.findIndex(p=>p.id===key);
  if(i<0&&target)i=panes.indexOf(target.closest<HTMLElement>("[data-deck-panel]")!);if(i<0||!panes[i])return false;
  choose(i,"top",false);if(target&&panes[i].contains(target)&&target!==panes[i]){
    window.scrollTo({top:Math.max(0,target.getBoundingClientRect().top+window.scrollY-(document.querySelector<HTMLElement>(".header-inner")?.getBoundingClientRect().height??64)-10),behavior:"instant"});lastY=y();
  }return true
 };
 const hashChange=()=>hash(location.hash);
 const links=(e:MouseEvent)=>{if(e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;const a=(e.target as Element|null)?.closest<HTMLAnchorElement>("a[href]");if(!a||a.target==="_blank"||a.hasAttribute("download"))return;const dest=new URL(a.href,location.href);if(dest.origin===location.origin&&dest.pathname===location.pathname&&dest.hash&&hash(dest.hash)){e.preventDefault();history.pushState(null,"",dest.hash)}};
 const key=(e:KeyboardEvent)=>{if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||modal()||(e.target as HTMLElement|null)?.closest("input,textarea,select,button,a,dialog,iframe,.configurator-viewport,[contenteditable=true]"))return;
  if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();choose(activeRef.current+(e.key==="ArrowRight"?1:-1))}
  else if(["ArrowDown","PageDown"," ","ArrowUp","PageUp"].includes(e.key)){const d=e.key==="ArrowUp"||e.key==="PageUp"?-1:1;mark(d);if(edge(d)&&activeRef.current+d>=0&&activeRef.current+d<panes.length){e.preventDefault();advance()}}
 };
 display(activeRef.current);window.scrollTo({top:0,behavior:"instant"});
 window.addEventListener("scroll",scroll,{passive:true});window.addEventListener("wheel",wheel,{passive:true});
 el.addEventListener("touchstart",start,{passive:true});el.addEventListener("touchmove",move,{passive:true});el.addEventListener("touchend",end,{passive:true});el.addEventListener("touchcancel",touchCancel,{passive:true});
 window.addEventListener("hashchange",hashChange);window.addEventListener("popstate",hashChange);document.addEventListener("click",links,true);document.addEventListener("keydown",key);
 frame=requestAnimationFrame(()=>{if(location.hash)hashChange();else window.dispatchEvent(new CustomEvent("studio:chapterchange",{detail:panels[activeRef.current].id}))});
 return()=>{nativeChoose.current=null;cancel();cancelAnimationFrame(frame);window.removeEventListener("scroll",scroll);window.removeEventListener("wheel",wheel);el.removeEventListener("touchstart",start);el.removeEventListener("touchmove",move);el.removeEventListener("touchend",end);el.removeEventListener("touchcancel",touchCancel);window.removeEventListener("hashchange",hashChange);window.removeEventListener("popstate",hashChange);document.removeEventListener("click",links,true);document.removeEventListener("keydown",key);panes.forEach(p=>p.inert=false)};
}

export function StudioDeck({panels}:{panels:Panel[]}){
 const rail=useRef<HTMLDivElement>(null),activeRef=useRef(0),frame=useRef(0),cancelAdvance=useRef<()=>void>(()=>{});
 const [active,setActive]=useState(0),[nativeMode,setNativeMode]=useState<boolean|null>(null);
 const nativeChoose=useRef<((i:number)=>void)|null>(null);
 useEffect(()=>{const q=matchMedia("(max-width:767px)");const update=()=>setNativeMode(q.matches);update();q.addEventListener("change",update);return()=>q.removeEventListener("change",update)},[]);
 const go=(index:number,behavior?:ScrollBehavior)=>{
  const el=rail.current;if(!el)return;
  if(nativeChoose.current){nativeChoose.current(index);return}
  cancelAdvance.current();
  const i=Math.max(0,Math.min(panels.length-1,index));
  el.scrollTo({left:i*el.clientWidth,behavior:behavior??(matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth")});
 };
 useEffect(()=>{
  const el=rail.current;if(!el||nativeMode===null)return;if(nativeMode)return setupNativeDeck(el,panels,activeRef,setActive,nativeChoose);const sections=Array.from(el.querySelectorAll<HTMLElement>(":scope > [data-deck-panel]"));
  // Vertical scrolling stays native within each chapter. Only intentional
  // travel past its lower or upper edge may change the horizontal chapter.
  let intent:{panel:number;until:number;kind:"wheel"|"touch"|"key";direction:-1|1}|null=null;
  let advanceTimer=0,lockUntil=0,wheelQuietUntil=0;
  let touch:{x:number;y:number;i:number;excluded:boolean;verticalExcluded:boolean;lastY:number;direction:-1|0|1}|null=null;
  const lastTops=sections.map(p=>p.scrollTop);
  const clearAdvance=()=>{intent=null;window.clearTimeout(advanceTimer);advanceTimer=0};
  cancelAdvance.current=clearAdvance;
  const atEdge=(pane:HTMLElement,direction:-1|1)=>direction===1?pane.scrollHeight-pane.clientHeight-pane.scrollTop<=4:pane.scrollTop<=4;
  const aligned=(index:number)=>Math.abs(el.scrollLeft-index*el.clientWidth)<=5;
  const verticalBlocked=(target:EventTarget|null)=>{
   let node=target instanceof Element?target:null;
   if(node?.closest("iframe,dialog,input,textarea,select,button,[contenteditable=true],.configurator-viewport,.configurator-options,.home-panorama[data-active=true],.deck-control,.deck-picker"))return true;
   // Do not advance while using any independently scrollable vertical control.
   while(node&&node!==el){if(node instanceof HTMLElement&&!node.hasAttribute("data-deck-panel")&&node.scrollHeight>node.clientHeight+8&&["auto","scroll"].includes(getComputedStyle(node).overflowY))return true;node=node.parentElement}
   return false;
  };
  const modalOpen=()=>!!document.querySelector(".header.menu-open,.header.dropdown-open")||!!sections[activeRef.current]?.querySelector("dialog[open],.villa-configurator[data-mobile-options=open],.home-panorama[data-active=true]");
  const markIntent=(kind:"wheel"|"touch"|"key",direction:-1|1,index=activeRef.current)=>{
   if(index!==activeRef.current||!aligned(index)||performance.now()<lockUntil||modalOpen())return;
   if(intent?.direction!==direction)clearAdvance();
   intent={panel:index,until:performance.now()+(kind==="touch"?2400:1000),kind,direction};
  };
  const maybeAdvance=()=>{
   const i=activeRef.current,pane=sections[i];
   if(advanceTimer||!intent||i!==intent.panel||performance.now()>intent.until||performance.now()<lockUntil||!pane||!aligned(i)||!atEdge(pane,intent.direction)||modalOpen())return;
   const direction=intent.direction,nextIndex=i+direction;if(nextIndex<0||nextIndex>=sections.length)return;
   // Let the final scroll-controlled film frame settle before sliding away.
   if(touch?.direction&&intent.kind==="touch")return;
   advanceTimer=window.setTimeout(()=>{
    advanceTimer=0;
    if(!intent||performance.now()>intent.until||intent.direction!==direction||intent.panel!==i||activeRef.current!==i||!aligned(i)||!atEdge(pane,direction)||modalOpen())return;
    const wasWheel=intent.kind==="wheel";
    clearAdvance();
    const next=sections[nextIndex],nextTop=direction===1?0:Math.max(0,next.scrollHeight-next.clientHeight);
    next.scrollTo({top:nextTop,behavior:"auto"});lastTops[nextIndex]=next.scrollTop;
    go(nextIndex);
    lockUntil=performance.now()+700;
    if(wasWheel)wheelQuietUntil=performance.now()+220;
   },panels[i].id==="opening"&&direction===1?340:120);
  };
  const panelScroll=(e:Event)=>{
   const pane=e.target as HTMLElement,index=sections.indexOf(pane);if(index<0)return;
   const top=pane.scrollTop,previous=lastTops[index];lastTops[index]=top;
   if(index!==activeRef.current)return;
   if(Math.abs(top-previous)<1||intent?.panel!==index)return;
   if((top>previous?1:-1)!==intent.direction){clearAdvance();return}
   maybeAdvance();
  };
  const wheel=(e:WheelEvent)=>{
   if(e.ctrlKey||Math.abs(e.deltaY)<=Math.abs(e.deltaX)*1.2||verticalBlocked(e.target)||modalOpen())return;
   const now=performance.now();
   if(now<lockUntil||now<wheelQuietUntil){wheelQuietUntil=now+220;if(e.cancelable)e.preventDefault();return}
   if(!e.deltaY)return;
   markIntent("wheel",e.deltaY>0?1:-1);maybeAdvance();
  };
  const sync=()=>{
   frame.current=0;
   const i=Math.max(0,Math.min(sections.length-1,Math.round(el.scrollLeft/Math.max(1,el.clientWidth))));
   if(i!==activeRef.current){clearAdvance();activeRef.current=i;setActive(i);window.dispatchEvent(new CustomEvent("studio:chapterchange",{detail:panels[i].id}))}
   sections.forEach((s,j)=>{s.dataset.active=j===i?"true":"false";s.inert=j!==i});
  };
  const schedule=()=>{if(!frame.current)frame.current=requestAnimationFrame(sync)};
  const resize=()=>{el.scrollTo({left:activeRef.current*el.clientWidth,behavior:"auto"});schedule()};
  const navigateHash=(hash:string,instant=false)=>{
   let key:string;try{key=decodeURIComponent(hash.replace(/^#/,""))}catch{return false}if(!key)return false;if(key==="digital-websites")key="digital-design";
   let index=key==="work"?Math.max(0,panels.findIndex(p=>p.id==="digital-design")):panels.findIndex(p=>p.id===key);
   let target=document.getElementById(key);
   if(index<0&&target){index=sections.indexOf(target.closest<HTMLElement>("[data-deck-panel]")!)}
   if(index<0||!sections[index])return false;
   const pane=sections[index];go(index,instant?"auto":undefined);if(instant){activeRef.current=index;setActive(index);sections.forEach((s,j)=>{s.dataset.active=j===index?"true":"false";s.inert=j!==index});}
   // Inner links point to the exact place within the appropriate chapter.
   const inner=target&&pane.contains(target)&&target!==pane?target:null;
   const top=inner?pane.scrollTop+inner.getBoundingClientRect().top-pane.getBoundingClientRect().top-(document.querySelector<HTMLElement>(".header-inner")?.getBoundingClientRect().height??64)-10:0;
   pane.scrollTo({top:Math.max(0,top),behavior:instant?"auto":matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});
   return true
  };
  const hashChange=()=>navigateHash(location.hash,true);
  const links=(e:MouseEvent)=>{
   if(e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
   const a=(e.target as Element|null)?.closest<HTMLAnchorElement>("a[href]");if(!a||a.target==="_blank"||a.hasAttribute("download"))return;
   const dest=new URL(a.href,location.href);if(dest.origin!==location.origin||dest.pathname!==location.pathname||!dest.hash)return;
   if(navigateHash(dest.hash)){e.preventDefault();history.pushState(null,"",dest.hash);}
  };
  const key=(e:KeyboardEvent)=>{
   if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
   if((e.target as HTMLElement|null)?.closest("input,textarea,select,button,a,dialog,iframe,.configurator-viewport,[contenteditable=true]"))return;
   if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();go(activeRef.current+(e.key==="ArrowRight"?1:-1))}
   else if(["ArrowDown","PageDown"," ","ArrowUp","PageUp"].includes(e.key)){if(modalOpen())return;const direction=e.key==="ArrowUp"||e.key==="PageUp"?-1:1;markIntent("key",direction);const i=activeRef.current;if(atEdge(sections[i],direction)&&i+direction>=0&&i+direction<sections.length){e.preventDefault();maybeAdvance()}}
   else if(e.key==="Home"||e.key==="End"){clearAdvance()}
  };
  const blocked=(target:EventTarget|null)=>{
   let node=target instanceof Element?target:null;
   if(node?.closest("iframe,dialog,.configurator-viewport,.configurator-groups,.configurator-options,.home-panorama[data-active=true],.home-material-rail,.chapter-links,.gallery-rail,.deck-control,.deck-picker"))return true;
   while(node&&node!==el){if(node instanceof HTMLElement&&node.scrollWidth>node.clientWidth+8&&["auto","scroll"].includes(getComputedStyle(node).overflowX)&&!node.hasAttribute("data-deck-panel"))return true;node=node.parentElement}
   return false;
  };
  const touchStart=(e:TouchEvent)=>{
   clearAdvance();if(e.touches.length!==1){touch=null;return}
   const t=e.touches[0];touch={x:t.clientX,y:t.clientY,i:activeRef.current,excluded:blocked(e.target),verticalExcluded:verticalBlocked(e.target),lastY:t.clientY,direction:0};
  };
  const touchMove=(e:TouchEvent)=>{
   const start=touch;if(!start)return;if(e.touches.length!==1){touch=null;clearAdvance();return}
   const t=e.touches[0],dx=t.clientX-start.x,dy=start.y-t.clientY,step=start.lastY-t.clientY;start.lastY=t.clientY;
   if(start.verticalExcluded||Math.abs(dx)>Math.abs(dy)*1.2){start.direction=0;clearAdvance();return}
   if(Math.abs(dy)>12&&Math.abs(dy)>Math.abs(dx)*1.3){const direction=dy>0?1:-1;if(Math.abs(step)>8&&Math.sign(step)!==direction){start.direction=0;clearAdvance();return}start.direction=direction;markIntent("touch",direction,start.i)}
  };
  const touchEnd=(e:TouchEvent)=>{
   const start=touch;touch=null;if(!start||!e.changedTouches.length){clearAdvance();return}
   const end=e.changedTouches[0],dx=end.clientX-start.x,dy=end.clientY-start.y;
   if(!start.excluded&&Math.abs(dx)>64&&Math.abs(dx)>Math.abs(dy)*1.5){go(start.i+(dx<0?1:-1));return}
   if(!start.verticalExcluded&&Math.abs(dy)>30&&Math.abs(dy)>Math.abs(dx)*1.3&&start.direction){markIntent("touch",start.direction,start.i);maybeAdvance()}else clearAdvance();
  };
  const touchCancel=()=>{const start=touch;touch=null;if(start?.direction&&!start.verticalExcluded){markIntent("touch",start.direction,start.i);maybeAdvance()}else clearAdvance()};
  el.addEventListener("scroll",schedule,{passive:true});el.addEventListener("scroll",panelScroll,{capture:true,passive:true});el.addEventListener("wheel",wheel,{passive:false});el.addEventListener("touchstart",touchStart,{passive:true});el.addEventListener("touchmove",touchMove,{passive:true});el.addEventListener("touchend",touchEnd,{passive:true});el.addEventListener("touchcancel",touchCancel,{passive:true});
  window.addEventListener("resize",resize);window.addEventListener("hashchange",hashChange);window.addEventListener("popstate",hashChange);document.addEventListener("click",links,true);document.addEventListener("keydown",key);
  const ro=typeof ResizeObserver==="undefined"?null:new ResizeObserver(resize);ro?.observe(el);
  sync();const initial=requestAnimationFrame(()=>{if(location.hash)hashChange()});
  return()=>{clearAdvance();cancelAdvance.current=()=>{};cancelAnimationFrame(initial);cancelAnimationFrame(frame.current);frame.current=0;ro?.disconnect();el.removeEventListener("scroll",schedule);el.removeEventListener("scroll",panelScroll,true);el.removeEventListener("wheel",wheel);el.removeEventListener("touchstart",touchStart);el.removeEventListener("touchmove",touchMove);el.removeEventListener("touchend",touchEnd);el.removeEventListener("touchcancel",touchCancel);window.removeEventListener("resize",resize);window.removeEventListener("hashchange",hashChange);window.removeEventListener("popstate",hashChange);document.removeEventListener("click",links,true);document.removeEventListener("keydown",key);sections.forEach(s=>s.inert=false)};
 },[panels,nativeMode]);
 return <div id="work" className="studio-deck curated-home" data-native-scroll={nativeMode===true?"true":undefined} data-active-chapter={panels[active]?.id}>
 <div className="studio-deck-track" ref={rail} aria-label={panels[0]?.title==="Accueil"?"Défilement vertical ou latéral des chapitres":"Scroll vertically or swipe sideways between Studio chapters"}>{panels.map((panel,i)=><section key={panel.id} id={"deck-"+panel.id} data-deck-panel={panel.id} data-active={i===active?"true":"false"} className="studio-deck-panel" aria-label={panel.title}>{panel.content}</section>)}</div>
 <ChapterDock panels={panels} active={active} onChoose={go}/>
 </div>
}
