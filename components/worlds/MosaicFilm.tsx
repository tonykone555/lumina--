"use client";
import {useEffect,useMemo,useRef,useState} from "react";
import {Clapperboard,Play,X,RefreshCw} from "lucide-react";
import {FILM_FORMATS,FILM_MS,filmPlan,filmPose,type FilmCamera,type FilmFormat,type FilmPlan,type FilmTile,type FilmViewport} from "@/lib/visual/mosaic-film";
type State="preparing"|"ready"|"running"|"complete"|"blocked";
export default function MosaicFilm({format,take,tiles,viewport,title,palette,loading,hasMore,error,onPose,onExit,onMore,onRetry,onStudio}:{format:FilmFormat;take:number;tiles:FilmTile[];viewport:FilmViewport;title:string;palette:string[];loading:boolean;hasMore:boolean;error:string;onPose:(c:FilmCamera)=>void;onExit:()=>void;onMore:()=>void;onRetry:()=>void;onStudio:(id:string)=>void}){
 const [state,setState]=useState<State>("preparing"),[plan,setPlan]=useState<FilmPlan|null>(null),[phase,setPhase]=useState(0),[failure,setFailure]=useState("");
 const raf=useRef(0),stateRef=useRef<State>("preparing"),startAt=useRef(0),keepImages=useRef<HTMLImageElement[]>([]);
 const change=(s:State)=>{stateRef.current=s;setState(s)};
 const shownState=state==="preparing"&&!plan&&(error||!loading)?"blocked":state;
 const displayed=useRef<State>(shownState);displayed.current=shownState;
 const candidate=useMemo(()=>plan?null:filmPlan(tiles,viewport,format,take),[plan,tiles,viewport,format,take]);
 useEffect(()=>{if(!plan&&candidate){setPlan(candidate);onPose(candidate.frames[0].pose)}},[plan,candidate,onPose]);
 useEffect(()=>{if(!plan)return;let disposed=false;let timeout=0;
  const images=plan.images.map(src=>{const img=new Image();img.decoding="async";return {img,loaded:new Promise<boolean>(resolve=>{const loaded=()=>{if(!img.naturalWidth){resolve(false);return}if(typeof img.decode==="function")void img.decode().then(()=>resolve(true),()=>resolve(false));else resolve(true)};img.onload=loaded;img.onerror=()=>resolve(false);img.src=src;if(img.complete)loaded()})}});
  keepImages.current=images.map(x=>x.img);
  void Promise.race([Promise.all(images.map(x=>x.loaded)),new Promise<boolean[]>(resolve=>{timeout=window.setTimeout(()=>resolve([false]),25000)})]).then(async results=>{
   window.clearTimeout(timeout);if(disposed)return;
   if(!results.every(Boolean)){setFailure("Some product images did not load. Choose another take or retry.");change("blocked");return}
   // Give the real canvas two paint cycles before marking the recording ready.
   await new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())));
   if(!disposed)change("ready");
  });
  return()=>{disposed=true;window.clearTimeout(timeout);keepImages.current=[]};
 },[plan]);
 function start(){
  if(!plan||(stateRef.current!=="ready"&&stateRef.current!=="complete"))return false;
  cancelAnimationFrame(raf.current);onPose(plan.frames[0].pose);setPhase(0);change("running");startAt.current=performance.now();
  const tick=(now:number)=>{const ms=Math.min(FILM_MS,Math.max(0,now-startAt.current));onPose(filmPose(plan.frames,ms));
   const next=ms>=13000?3:format==="discovery"&&ms>=9000&&ms<12000?2:ms>=1800?1:0;setPhase(next);
   if(ms<FILM_MS)raf.current=requestAnimationFrame(tick);else{raf.current=0;change("complete")}
  };
  raf.current=requestAnimationFrame(tick);return true;
 }
 useEffect(()=>{const w=window as Window&{__ynotFilm?:{start:()=>boolean;status:()=>{state:State;duration:number;coverage:number;format:FilmFormat;title:string};exit:()=>void}};
  w.__ynotFilm={start,status:()=>({state:displayed.current,duration:FILM_MS/1000,coverage:plan?.coverage||0,format,title}),exit:onExit};
  const key=(e:KeyboardEvent)=>{if(e.key==="Escape")onExit()};const wheel=(e:WheelEvent)=>{if(stateRef.current==="running")e.preventDefault()};
  window.addEventListener("keydown",key);window.addEventListener("wheel",wheel,{passive:false});
  return()=>{delete w.__ynotFilm;window.removeEventListener("keydown",key);window.removeEventListener("wheel",wheel)};
 },[plan,format,title,onExit,onPose]);
 useEffect(()=>()=>{cancelAnimationFrame(raf.current)},[]);
 const formatLabel=FILM_FORMATS.find(x=>x.id===format)?.label||"The Aesthetic";
 const brand=phase===3;
 return <div className="ym-film" data-film-state={shownState} data-film-format={format} data-film-take={take} aria-label="Mosaic cinematic mode">
  <div className={"ym-film-brand"+(brand?" ym-film-ending":"")}>
   <small>YNOT MOSAIC</small>
   <strong>{brand?"Discover differently.":title}</strong>
   <div className="ym-film-colours">{palette.map((c,i)=><i key={i} style={{background:c}}/>)}</div>
   <span>{brand?"YNOTWORLD.APP":formatLabel.toUpperCase()}</span>
  </div>
  {phase===2&&plan?.spotlight&&<div className="ym-film-product">{plan.spotlight.title}</div>}
  {shownState!=="running"&&<div className={"ym-film-panel"+(shownState==="complete"?" ym-film-complete":"")}>
   {shownState==="preparing"?<><Clapperboard size={20}/><strong>Preparing your film</strong><small>Waiting for a full mosaic and sharp product images.</small><button type="button" onClick={onMore}>Load more objects</button></>:shownState==="blocked"?<><strong>Not ready to record</strong><small>{failure||error||"Not enough matching objects for a continuous camera tour."}</small><button type="button" onClick={onRetry}><RefreshCw size={15}/> Try another take</button>{hasMore&&<button type="button" onClick={onMore}>Load more objects</button>}</>:<><strong>{shownState==="complete"?"Tour complete":"Ready to film · 15 seconds"}</strong><button type="button" onClick={start}><Play size={16}/> {shownState==="complete"?"Replay tour":"Start tour"}</button>{shownState==="complete"&&plan?.spotlight&&<button type="button" onClick={()=>onStudio(plan.spotlight!.id)}>Open Studio showcase</button>}</>}
   <button type="button" className="ym-film-exit" aria-label="Exit cinematic mode" onClick={onExit}><X size={20}/></button>
  </div>}
 </div>
}
