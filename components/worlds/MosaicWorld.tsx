"use client";
import {useEffect,useLayoutEffect,useRef,useState,useMemo,useCallback,type PointerEvent as ReactPointerEvent} from "react";
import {useRouter} from "next/navigation";
import {ArrowLeft,Minus,Plus,RefreshCw,LayoutGrid,Layers,ChevronLeft,ChevronRight} from "lucide-react";
import "./MosaicWorld.css";
import MosaicThemes from "./MosaicThemes";
import MosaicFilm from "./MosaicFilm";
import VisionWall from "./VisionWall";
import {canonicalProduct,classifyProduct,productSectionLabel} from "@/lib/visual/product-classification";
import {appendMosaicClusters} from "@/lib/visual/mosaic-clusters";
import {mosaicSectionLayout,mosaicSectionVisible,mosaicSectionCamera,mosaicSectionStart,mosaicSectionJump,mosaicSectionProfile,mosaicFocusPlan,mosaicFocusTurn,mosaicSpatialMissing} from "@/lib/visual/mosaic-section-layout";
import {mosaicPresentationSuitable,replaceFailedMosaicSlots,mosaicOrganizedBatch} from "@/lib/visual/mosaic-presentation";
import CatalogueImage,{cataloguePhotoSignature} from "./CatalogueImage";
import {mosaicChunkIndex as indexOf,mosaicBounds,mosaicDemand} from "@/lib/visual/mosaic-viewport";
import {filmFormat,filmTake,type FilmFormat,type FilmTile} from "@/lib/visual/mosaic-film";
import {mosaicAudience,audienceLabel,audienceSuitable,mosaicLifestyleSuitable,type Audience} from "@/lib/visual/mosaic-audience";
import {mosaicColor,mosaicTheme,mosaicColourIds,mosaicColourSelection,mosaicColourMatches,mosaicColourLabel,mosaicColourNext,mosaicBackgroundTurn,mosaicQuickSearchMatches,mosaicMatchesTheme} from "@/lib/visual/mosaic-themes";
type Product={productSection?:string;productKind?:string;classificationVersion?:number;description?:string;tags?:string[];variants?:unknown[];id:string;title:string;brand:string;price:number;image:string;sourceUrl:string;category:string;images?:string[];mosaicNiche?:string;mosaicTone?:string;mosaicMatchedColor?:string};
type Camera={x:number;y:number;z:number};
type Point={x:number;y:number};
const CELL=92,SIDE=4,CHUNK=CELL*SIDE,COUNT=13,STORAGE="ynot-mosaic-return-v17";
// Fetch real matching objects automatically, including subsequent live pages.
// Keep discovery running behind the immutable product wall.
const AUTO_DISCOVERY_TARGET=720;
const INITIAL={x:-24,y:-36,z:1.1};
const SCROLL_MID=12000;
const FILTER_CACHE_LIMIT=8,FILTER_CACHE_TTL=5*60*1000;
type FilterSnapshot={products:Product[];pending:Product[];paging:{page:number;cursor:string;more:boolean;version:number};savedAt:number};
const filterKey=(category:string,query:string,color:string,theme:string,audience:Audience)=>JSON.stringify([category,query.trim().toLowerCase(),color,theme,audience]);
function matchesSelection(p:Product,category:string,color:string){return (category==="all"||classifyProduct(p).category===category)&&mosaicColourMatches(p.title,p.mosaicMatchedColor,color)}
const categories=[["all","All objects"],["home","Home"],["fashion","Fashion"],["beauty","Beauty"],["tech","Tech"],["fitness","Fitness"],["jewelry","Jewelry"],["kitchen","Kitchen"],["outdoor","Outdoor"],["pets","Pets"],["travel","Travel"],["kids","Kids"],["auto","Auto"],["electric","Electric"],["sports","Sports"]];
function valid(p:any):p is Product{return !!p&&typeof p.id==="string"&&typeof p.title==="string"&&typeof p.image==="string"&&p.image.startsWith("https://")&&typeof p.sourceUrl==="string"&&p.sourceUrl.startsWith("https://")&&Number.isFinite(p.price)&&p.price>0}
const lowValue=/personal(?:i[sz]ed|ized)|custom(?: name| text)|family tree|memorial|funeral|wedding favor|birthday gift|gift for|novelty|funny saying|wall sticker|sticker only|replacement part|screen protector|phone case|chair cover|sofa cover|slipcover|pillow case|digital download|pattern only|manual pdf/i;
const premiumCue=/solid wood|marble|travertine|linen|velvet|ceramic|stone|brass|walnut|oak|designer|architectural|sculptural|handmade|ergonomic|modular|smart|wireless|touchscreen|premium/i;
function mosaicPresentationProduct(p:Product){return !lowValue.test(p.title)}
function mosaicPresentationScore(p:Product){
 const section=String(p.category||"");
 return (premiumCue.test(p.title)?8:0)+(section==="home"||section==="lighting"||section==="fashion"||section==="beauty"?3:0)+(p.image?1:0);
}
function uniqueProducts(items:Product[],curate=false,presentation=false){
 const ids=new Set<string>();
 const result=items.filter(p=>valid(p)&&mosaicPresentationProduct(p)&&(!presentation||mosaicPresentationSuitable(p))&&!ids.has(p.id)&&(ids.add(p.id),true)).map(canonicalProduct);
 return curate?result.sort((a,b)=>mosaicPresentationScore(b)-mosaicPresentationScore(a)||a.title.localeCompare(b.title)||a.id.localeCompare(b.id)):result;
}
function slots(cx:number,cy:number){const pos=((cx*13+cy*7)%9+9)%9,rx=pos%3,ry=Math.floor(pos/3),out:{x:number;y:number;size:number}[]=[];for(let y=0;y<SIDE;y++)for(let x=0;x<SIDE;x++){if(x===rx&&y===ry){out.push({x,y,size:2});continue}if(x>=rx&&x<=rx+1&&y>=ry&&y<=ry+1)continue;out.push({x,y,size:1})}return out}
function imageUrl(src:string,width:number){try{const u=new URL(src);if(u.hostname==="cdn.shopify.com")u.searchParams.set("width",String(width));return u.toString()}catch{return src}}
function Tile({p,x,y,size,onOpen,onUnavailable,highRes=false,inViewport=true}:{p:Product;x:number;y:number;size:number;onOpen:()=>void;onUnavailable?:()=>void;highRes?:boolean;inViewport?:boolean}){
 const width=highRes?(size>100?900:520):(size>100?420:240);
 return <button className="ym-tile" type="button" aria-label={p.title+" · "+productSectionLabel(p)} onClick={onOpen} style={{left:x,top:y,width:size,height:size}}><CatalogueImage p={p} width={width} loading={inViewport||highRes?"eager":"lazy"} photoOnly onUnavailable={onUnavailable}/></button>
}
export default function MosaicWorld({seed,initialCapture=false,initialVision=false}:{seed:Product[];initialCapture?:boolean;initialVision?:boolean}){
 const categoryMode=!initialVision&&!initialCapture,defaultCategory=categoryMode?"home":"all";
 const unique=(items:Product[],curate=false)=>uniqueProducts(items,curate,categoryMode);
 const arrange=(placed:Product[],incoming:Product[],homeFirst=false)=>appendMosaicClusters(placed,incoming,true,homeFirst);
 const router=useRouter(),surface=useRef<HTMLDivElement>(null),[products,setProducts]=useState(()=>arrange([],unique(seed,true).filter(p=>matchesSelection(p,defaultCategory,"all")&&mosaicLifestyleSuitable(p.title,p.category)),true).placed),[camera,setCamera]=useState<Camera>(INITIAL),[viewport,setViewport]=useState({w:390,h:760}),[scrollOffset,setScrollOffset]=useState(0),[category,setCategory]=useState(defaultCategory),[query,setQuery]=useState(""),[draft,setDraft]=useState(""),[ready,setReady]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState(""),[more,setMore]=useState(true),[hint,setHint]=useState(true),[wanted,setWanted]=useState(AUTO_DISCOVERY_TARGET),[manualDiscovery,setManualDiscovery]=useState(false),[cataloguePending,setCataloguePending]=useState(true),[pageTick,setPageTick]=useState(0),[searchPartial,setSearchPartial]=useState(false),[coolingDown,setCoolingDown]=useState(false);
 const [captureMode,setCaptureMode]=useState(initialCapture),[color,setColor]=useState("all"),[theme,setTheme]=useState("all"),[audience,setAudience]=useState<Audience>("all");
 const [vision,setVision]=useState(initialVision),[productIndex,setProductIndex]=useState(0),[wallFocus,setWallFocus]=useState(false);
 const productIndexRef=useRef(0),swipeStart=useRef<number|null>(null),visionVisible=useRef<number[]>([]);
 const selectIndex=(index:number)=>{const n=Math.max(0,Math.min(data.current.length-1,index));productIndexRef.current=n;setProductIndex(n)};
 const [film,setFilm]=useState<{format:FilmFormat;take:number}|null>(null);
 const cam=useRef<Camera>(INITIAL),data=useRef(products),paging=useRef({page:0,cursor:"",more:true,version:22}),job=useRef<AbortController|null>(null),generation=useRef(0),frame=useRef(0),pointers=useRef(new Map<number,Point>()),gesture=useRef({moved:false,start:{x:0,y:0},last:{x:0,y:0},vx:0,vy:0,pinch:0}),suppress=useRef(false),dimensions=useRef(viewport),moreRef=useRef(true),emptyStreak=useRef(0),nextRequestAt=useRef(0),pending=useRef<Product[]>([]),filterCache=useRef(new Map<string,FilterSnapshot>()),restoredFilters=useRef<string|null>(null);
 // Cache real products already received in this session across filters, so
 // switching colours or typing a new search doesn't wait for an API roundtrip.
 const knownProducts=useRef<Map<string,Product>|null>(null);
 if(!knownProducts.current)knownProducts.current=new Map(seed.map(p=>[p.id+":"+(p.mosaicMatchedColor||"all"),p]));
 function rememberProducts(items:readonly Product[]){for(const p of items)knownProducts.current!.set(p.id+":"+(p.mosaicMatchedColor||"all"),p)}
 type FocusPage={page:number;cursor:string;more:boolean;readyAt:number};
 type ColourPage={page:number;cursor:string;more:boolean;readyAt:number};
 const backgroundPage=useRef<ColourPage>({page:0,cursor:"",more:true,readyAt:0}),activeRounds=useRef(0),backgroundWorking=useRef(false);
 const colourPages=useRef(new Map<string,ColourPage>()),colourRound=useRef(0);
 const focusPages=useRef(new Map<string,FocusPage>()),focusRounds=useRef(0);
 const [activeFocus,setActiveFocus]=useState("");
 const [photoFailures,setPhotoFailures]=useState<Map<string,string>>(()=>new Map());
 const photoRetryHistory=useRef(new Set<string>()),slotReplacements=useRef(new Map<string,string>()),stagingRounds=useRef(0),frontierDemand=useRef(false);const failuresRef=useRef(photoFailures);failuresRef.current=photoFailures;
 const markPhotoFailure=useCallback((id:string,signature:string)=>setPhotoFailures(old=>{if(old.get(id)===signature)return old;const next=new Map(old);next.set(id,signature);return next}),[]);
 // Failed photos are replaced with a new product of the same kind in place.
 // Never put descriptive text in the image-only wall.
  function acceptIncoming(incoming:Product[],flush=false){
  if(!categoryMode)return arrange(data.current,incoming,category==="all"&&!query&&theme==="all"&&color==="all");
  const failures=failuresRef.current,all=unique([...pending.current,...incoming]);
  const currentIds=new Set(data.current.map(p=>p.id));
  const refreshed=arrange(data.current,all.filter(p=>currentIds.has(p.id)&&failures.get(p.id)!==cataloguePhotoSignature(p))).placed;
  const failed=new Set(refreshed.filter(p=>failures.get(p.id)===cataloguePhotoSignature(p)).map(p=>p.id));
  const replacement=replaceFailedMosaicSlots(refreshed,all,failed);
  for(const [old,id] of replacement.replacement)slotReplacements.current.set(old,id);
  const oldIds=new Set(replacement.placed.map(p=>p.id));
  const existing=replacement.incoming.filter(p=>oldIds.has(p.id));
  const fresh=replacement.incoming.filter(p=>!oldIds.has(p.id)&&failures.get(p.id)!==cataloguePhotoSignature(p));
  const batch=mosaicOrganizedBatch(fresh,flush||frontierDemand.current||!data.current.length||++stagingRounds.current%4===0);
  const arranged=arrange(replacement.placed,[...existing,...batch.ready]);return {placed:arranged.placed,pending:batch.pending};
 }
 const stableLayout=useRef<{generation:number;layout:ReturnType<typeof mosaicSectionLayout<Product>>}|null>(null);
 const layout=useMemo(()=>{const prior=stableLayout.current,same=prior?.generation===generation.current?prior.layout:undefined;return mosaicSectionLayout(products,viewport.w,same,undefined,new Set(photoFailures.keys()),slotReplacements.current,categoryMode)},[products,viewport.w,photoFailures]);
 const sectionLayout=useRef(layout),sectionGeneration=useRef(generation.current),filmActive=useRef(false),restoringCamera=useRef(false),positionedGeneration=useRef(-1),interacted=useRef(false);
 filmActive.current=!!film;
 moreRef.current=more;
 useLayoutEffect(()=>{
  const changedFilter=sectionGeneration.current!==generation.current;
  sectionLayout.current=layout;sectionGeneration.current=generation.current;stableLayout.current={generation:generation.current,layout};
  if(filmActive.current||initialVision)return;
  if(changedFilter){positionedGeneration.current=-1;interacted.current=false}
  const v=dimensions.current,restoring=restoringCamera.current;
  const start=!restoring&&positionedGeneration.current!==generation.current&&!interacted.current;
  const next=start?mosaicSectionStart(layout,v,INITIAL.z,categoryMode&&moreRef.current):mosaicSectionCamera(cam.current,v,layout,categoryMode&&moreRef.current);
  // Very small result sets can grow into a navigable wall. Set the initial
  // position once there is room above and below, but never override a gesture.
  if(restoring||layout.height*INITIAL.z>v.h+CELL*2||interacted.current)positionedGeneration.current=generation.current;
  restoringCamera.current=false;
  if(next.x!==cam.current.x||next.y!==cam.current.y||next.z!==cam.current.z){cam.current=next;setCamera(next)}
 },[layout,initialVision,film,more]);
 const updateCamera=useCallback((c:Camera)=>{
  interacted.current=true;
  // New results occupy only unused slots, so panning never needs to pause.
  const v=dimensions.current,currentLayout=sectionLayout.current,next=mosaicSectionCamera(c,v,currentLayout,categoryMode&&moreRef.current);
  cam.current=next;setCamera(next);
  if(moreRef.current){
   const needed=categoryMode?mosaicDemand(next,v):0;
   const nearEdge=currentLayout.spatial?mosaicSpatialMissing(currentLayout,next,v).length>0||needed>data.current.length:next.y+currentLayout.height*next.z<v.h*2;
   frontierDemand.current=nearEdge;
   if(nearEdge){
    setWanted(w=>Math.max(w,needed,data.current.length+COUNT*12));
    // Products already received but waiting for a full aesthetic group are
    // released immediately when the user reaches a growing frontier.
    if(categoryMode&&pending.current.length){const nextProducts=appendMosaicClusters(data.current,pending.current,true).placed;pending.current=[];data.current=nextProducts;setProducts(nextProducts)}
   }
  }
 },[categoryMode]);
 const filmPose=useCallback((c:Camera)=>{cam.current=c;setCamera(c)},[]);
 const stop=useCallback(()=>{cancelAnimationFrame(frame.current);frame.current=0},[]);
 useEffect(()=>{try{const saved=JSON.parse(sessionStorage.getItem(STORAGE)||"null");if(saved?.paging?.version===22&&Array.isArray(saved.products)&&saved.camera&&Number.isFinite(saved.camera.x)&&Number.isFinite(saved.camera.y)&&Number.isFinite(saved.camera.z)){const cached=unique(saved.products).filter(p=>matchesSelection(p,saved.category||"all",mosaicColourSelection(saved.color))&&audienceSuitable(p.title,p.category,mosaicAudience(saved.audience))&&(mosaicLifestyleSuitable(p.title,p.category)||(saved.query||saved.category&&saved.category!=="all"||saved.color&&saved.color!=="all"||saved.theme&&saved.theme!=="all")));const restored=saved.paging?.version===22?cached:appendMosaicClusters([],cached,true).placed;pending.current=unique(Array.isArray(saved.pending)?saved.pending:[]).filter(p=>matchesSelection(p,saved.category||"all",mosaicColourSelection(saved.color))&&audienceSuitable(p.title,p.category,mosaicAudience(saved.audience))&&(mosaicLifestyleSuitable(p.title,p.category)||(saved.query||saved.category&&saved.category!=="all"||saved.color&&saved.color!=="all"||saved.theme&&saved.theme!=="all")));rememberProducts(restored);data.current=restored;restoringCamera.current=true;stableLayout.current={generation:generation.current,layout:mosaicSectionLayout(restored,dimensions.current.w,undefined,{ids:Array.isArray(saved.tileOrder)?saved.tileOrder:[],columns:saved.columns},undefined,undefined,categoryMode)};setProducts(restored);cam.current={...saved.camera,z:Math.max(.45,Math.min(1.7,saved.camera.z))};setCamera(cam.current);setCategory(saved.category||"all");setColor(mosaicColourSelection(saved.color));setTheme(mosaicTheme(saved.theme).id);setAudience(mosaicAudience(saved.audience));setQuery(saved.query||"");setDraft(saved.query||"");if(saved.paging?.version===22&&Number.isInteger(saved.paging.page)){paging.current=mosaicColourIds(saved.color).length>1?{page:0,cursor:"",more:true,version:22}:saved.paging;setMore(paging.current.more!==false)}restoredFilters.current=filterKey(saved.category||"all",saved.query||"",mosaicColourSelection(saved.color),mosaicTheme(saved.theme).id,mosaicAudience(saved.audience));setWanted(Math.max(AUTO_DISCOVERY_TARGET,restored.length+104,mosaicDemand(cam.current,dimensions.current)));sessionStorage.removeItem(STORAGE)}}catch{}setReady(true);return()=>{stop();job.current?.abort()}},[stop]);
 useEffect(()=>{
  const el=surface.current;if(!el)return;
  // Vision is a fixed viewport, not the tall virtual Mosaic scroll document.
  if(initialVision){
   const root=el.closest<HTMLElement>(".ym-world");if(!root)return;
   const visual=window.visualViewport;
   let stageHeight=Math.round(visual?.height||window.innerHeight),stageWidth=window.innerWidth,frame=0;
   const sync=()=>{
    const active=document.activeElement;
    const editing=!!active?.closest(".ym-filter")&&active.matches("input,select,textarea");
    const width=window.innerWidth,visibleHeight=Math.round(visual?.height||window.innerHeight),top=Math.max(0,Math.round(visual?.offsetTop||0));
    if(!editing||width!==stageWidth){stageHeight=visibleHeight;stageWidth=width}
    root.style.setProperty("--yv-stage-height",stageHeight+"px");
    root.style.setProperty("--yv-ui-top",top+"px");
    root.style.setProperty("--yv-ui-bottom",Math.max(0,stageHeight-visibleHeight-top)+"px");
    root.dataset.visionEditing=editing?"1":"0";
    const next={w:width,h:stageHeight};dimensions.current=next;setViewport(prev=>prev.w===next.w&&prev.h===next.h?prev:next);
   };
   const queue=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(sync)};
   setScrollOffset(0);window.scrollTo({top:0,left:0,behavior:"instant"});sync();
   visual?.addEventListener("resize",queue);visual?.addEventListener("scroll",queue);window.addEventListener("resize",queue);
   root.addEventListener("focusin",queue);root.addEventListener("focusout",queue);
   return()=>{cancelAnimationFrame(frame);visual?.removeEventListener("resize",queue);visual?.removeEventListener("scroll",queue);window.removeEventListener("resize",queue);root.removeEventListener("focusin",queue);root.removeEventListener("focusout",queue);delete root.dataset.visionEditing;["--yv-stage-height","--yv-ui-top","--yv-ui-bottom"].forEach(p=>root.style.removeProperty(p))};
  }
  let previous=window.scrollY,initializing=true,raf=0,settle=0;
  const measure=()=>{const next={w:el.clientWidth,h:Math.max(1,Math.round(window.visualViewport?.height||window.innerHeight))};dimensions.current=next;setViewport(next)};
  const center=()=>{if(initialCapture){setScrollOffset(0);return}window.scrollTo({top:SCROLL_MID,left:0,behavior:"instant"});previous=window.scrollY;setScrollOffset(previous)};
  const scroll=()=>{if(initialCapture)return;const next=window.scrollY,delta=next-previous;previous=next;setScrollOffset(next);if(!initializing&&Math.abs(delta)<SCROLL_MID/2&&delta){stop();setHint(false);updateCamera({...cam.current,y:cam.current.y-delta})}window.clearTimeout(settle);settle=window.setTimeout(()=>{if(previous<1000||previous>SCROLL_MID*2-1000){initializing=true;center();requestAnimationFrame(()=>{initializing=false})}},180)};
  const wheel=(e:WheelEvent)=>{e.preventDefault();stop();setHint(false);if(e.ctrlKey||e.metaKey){const old=cam.current,n=Math.max(.45,Math.min(1.7,old.z*Math.exp(-e.deltaY*.004)));updateCamera({z:n,x:e.clientX-(e.clientX-old.x)*n/old.z,y:e.clientY-(e.clientY-old.y)*n/old.z})}else updateCamera({...cam.current,x:cam.current.x-e.deltaX,y:cam.current.y-e.deltaY})};
  const ro=new ResizeObserver(measure);ro.observe(el);measure();window.addEventListener("resize",measure);window.visualViewport?.addEventListener("resize",measure);window.addEventListener("scroll",scroll,{passive:true});el.addEventListener("wheel",wheel,{passive:false});
  raf=requestAnimationFrame(()=>{center();initializing=false});
  return()=>{cancelAnimationFrame(raf);window.clearTimeout(settle);ro.disconnect();window.removeEventListener("resize",measure);window.visualViewport?.removeEventListener("resize",measure);window.removeEventListener("scroll",scroll);el.removeEventListener("wheel",wheel)};
 },[stop,updateCamera,initialVision,initialCapture]);
 // The live presentation uses the existing progressive catalogue, one product at a time.
 const focused=products[Math.min(productIndex,Math.max(0,products.length-1))];
 function toggleVision(enabled:boolean){
  setVision(enabled);stop();
  const u=new URL(location.href);u.searchParams.delete("vision");if(enabled&&!initialVision)u.searchParams.set("view","product");else u.searchParams.delete("view");window.history.replaceState(window.history.state,"",u.href);
  if(enabled){setHint(false);selectIndex(0);setWallFocus(false)}
 }
 useEffect(()=>{
  if(!vision||initialVision)return;
  for(const p of products.slice(productIndex+1,productIndex+4)){const img=new Image();img.src=imageUrl(p.image,1000)}
  if(more&&products.length-productIndex<12)setWanted(v=>Math.max(v,products.length+48));
 },[vision,products,productIndex,more,initialVision]);
 useEffect(()=>{
  if(!vision||captureMode||film)return;
  const onStep=(event:Event)=>{const d=(event as CustomEvent<{direction?:string;id?:string;reply?:(ok:boolean,product?:Product)=>void}>).detail;
   const n=d.id?data.current.findIndex(p=>p.id===d.id):initialVision&&!wallFocus&&d.direction!=="previous"?productIndexRef.current:productIndexRef.current+(d.direction==="previous"?-1:1);
   if(n<0||n>=data.current.length){d.reply?.(false);return}selectIndex(n);if(initialVision)setWallFocus(true);d.reply?.(true,data.current[n])};
  window.addEventListener("ynot:live-step-product",onStep);return()=>window.removeEventListener("ynot:live-step-product",onStep);
 },[vision,captureMode,film,initialVision,wallFocus]);
 useEffect(()=>{if(!initialVision)return;const close=()=>setWallFocus(false);window.addEventListener("ynot:live-resume-wall",close);return()=>window.removeEventListener("ynot:live-resume-wall",close)},[initialVision]);
 const filmTiles=useMemo(()=>{if(!film)return [];const out:FilmTile[]=[];const count=Math.min(products.length,520),r=Math.ceil((Math.sqrt(Math.ceil(count/COUNT))-1)/2);for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){const start=indexOf(x,y)*COUNT;if(start>=count)continue;slots(x,y).forEach((s,i)=>{const p=products[start+i];if(!p||start+i>=count)return;const gap=3+((i+Math.abs(x*3+y*5))%3),size=s.size*CELL-gap;out.push({id:p.id,title:p.title,src:imageUrl(p.image,size>100?900:520),x:x*CHUNK+s.x*CELL+gap/2,y:y*CHUNK+s.y*CELL+gap/2,size})})}return out},[film,products]);
 const exitFilm=useCallback(()=>{stop();setFilm(null);const url=new URL(location.href);url.searchParams.delete("film");url.searchParams.delete("take");window.history.replaceState(window.history.state,"",url.href)},[stop]);
 function chooseFilm(format:FilmFormat,take=0){stop();setHint(false);setError("");setWanted(v=>Math.max(v,220));setFilm({format,take});const url=new URL(location.href);url.searchParams.set("film",format);url.searchParams.set("take",String(take));window.history.replaceState(window.history.state,"",url.href)}
 // The render band stays small; a larger search band keeps unseen objects
 // buffered in all four directions. Chunk boundaries, not individual camera
 // pixels, control when tile lists are rebuilt.
 const bounds=mosaicBounds(camera,viewport,240);
 const visible=useMemo(()=>{const out:{x:number;y:number;size:number;p:Product}[]=[],missing:{x:number;y:number;size:number;key:string}[]=[];
  if(initialVision&&!captureMode&&!film)return {out,missing};
  if(!film)return {out:mosaicSectionVisible(layout,camera,viewport),missing:categoryMode?mosaicSpatialMissing(layout,camera,viewport):missing};
  for(let y=bounds.top;y<=bounds.bottom;y++)for(let x=bounds.left;x<=bounds.right;x++){
   const start=indexOf(x,y)*COUNT;
   slots(x,y).forEach((s,i)=>{const gap=3+((i+Math.abs(x*3+y*5))%3),tile={x:x*CHUNK+s.x*CELL+gap/2,y:y*CHUNK+s.y*CELL+gap/2,size:s.size*CELL-gap},p=products[start+i];if(p)out.push({...tile,p});else missing.push({...tile,key:x+":"+y+":"+i})});
  }
  return {out,missing};
 },[bounds.left,bounds.right,bounds.top,bounds.bottom,products,initialVision,captureMode,film,layout,camera,viewport]);

 const activeArea=useMemo(()=>{
  if(initialVision||!visible.out.length)return "";
  let nearest:Product|undefined,distance=Infinity;
  for(const t of visible.out){const x=camera.x+(t.x+t.size/2)*camera.z,y=camera.y+(t.y+t.size/2)*camera.z;
   if(x<0||y<0||x>viewport.w||y>viewport.h)continue;
   const d=(x-viewport.w/2)**2+(y-viewport.h/2)**2;if(d<distance){distance=d;nearest=t.p}}
  return nearest?mosaicSectionProfile(nearest).key:"";
 },[visible.out,camera,viewport,initialVision]);

 // Prioritise continuation for the object kind at the viewport centre.
 useEffect(()=>{
  if(vision||initialVision||captureMode||film||!activeArea)return;
  const timer=window.setTimeout(()=>{if(activeArea!==activeFocus){focusRounds.current=0;setActiveFocus(activeArea)}},180);
  return()=>window.clearTimeout(timer);
 },[activeArea,activeFocus,vision,initialVision,captureMode,film]);
 const focusZone=layout.zones.find(g=>g.key===(activeFocus||activeArea));
 const focusPlan=mosaicColourIds(color).length<=1&&!vision&&!initialVision&&!captureMode&&!film&&focusZone?mosaicFocusPlan(focusZone.key,focusZone.section):null;
 const focusMore=!!focusPlan&&focusPages.current.get(focusPlan.key)?.more!==false;
 const discovering=more||focusMore;moreRef.current=discovering;
 const backgroundEnabled=categoryMode&&!captureMode&&!film&&category!=="all",backgroundMore=backgroundEnabled&&backgroundPage.current.more;
 // Retry a bounded number of temporary failures after the supplier has had
 // time to recover. Never leave failed photos permanently cached as broken.
 useEffect(()=>{
  if(!photoFailures.size||vision||captureMode||film)return;
  const timer=window.setTimeout(()=>{
   const eligible=data.current.filter(p=>photoFailures.get(p.id)===cataloguePhotoSignature(p)&&!photoRetryHistory.current.has(p.id+":"+cataloguePhotoSignature(p))).sort((a,b)=>Number(mosaicSectionProfile(b).key===activeFocus)-Number(mosaicSectionProfile(a).key===activeFocus)).slice(0,8);
   if(!eligible.length)return;
   for(const p of eligible)photoRetryHistory.current.add(p.id+":"+cataloguePhotoSignature(p));
   setPhotoFailures(old=>{const next=new Map(old);for(const p of eligible)if(next.get(p.id)===cataloguePhotoSignature(p))next.delete(p.id);return next});
  },45000);
  return()=>window.clearTimeout(timer);
 },[activeFocus,photoFailures,vision,captureMode,film]);

 // Publish only the bounded customer-facing products actually available in Mosaic.
 // The voice agent consumes this context; it never duplicates provider searches.
 useEffect(()=>{
  if(!ready)return;
  const publish=()=>{const items=visible.out.filter(t=>{const x=camera.x+t.x*camera.z,y=camera.y+t.y*camera.z,size=t.size*camera.z;return x+size>0&&y+size>0&&x<viewport.w&&y<viewport.h}).map(t=>t.p);
   const detail={query,category,color,theme,audience,view:initialVision?"vision":vision?"product":"mosaic",selectedId:vision&&(!initialVision||wallFocus)?focused?.id:undefined,total:products.length,loading:busy||(!error&&more&&!products.length),hasMore:discovering,error:error?"Catalogue temporarily unavailable":undefined,products:unique(vision?(initialVision&&!wallFocus?[...visionVisible.current.map(i=>products[i]).filter(Boolean),...products.slice(0,8)]:[...(focused?[focused]:[]),...(initialVision?visionVisible.current.map(i=>products[i]).filter(Boolean).slice(0,4):[]),...products.slice(Math.max(0,productIndex-1),productIndex+7)]):[...items,...products.slice(0,12)]).slice(0,8).map(p=>({id:p.id,title:p.title,brand:p.brand,price:p.price,currency:"EUR",category:p.category,matchedColor:p.mosaicMatchedColor&&p.mosaicMatchedColor!=="all"?p.mosaicMatchedColor:undefined,description:String((p as Product & {description?:string}).description||"").replace(/<[^>]*>/g," ").replace(/\s+/g," ").slice(0,700)}))};
   window.dispatchEvent(new CustomEvent("ynot:live-mosaic-context",{detail}));
  };
  window.addEventListener("ynot:live-read-mosaic",publish);
  // Publish when search state changes; live-read requests get current viewport.
  publish();return()=>window.removeEventListener("ynot:live-read-mosaic",publish);
 },[ready,query,category,color,theme,audience,products,busy,more,discovering,error,visible.out,camera,viewport,vision,focused,productIndex,initialVision,wallFocus]);
 const demand=mosaicDemand(camera,viewport);
 useEffect(()=>{if(more)setWanted(v=>Math.max(v,demand+COUNT*4))},[demand,more]);
 useEffect(()=>{
  if(!ready||busy||job.current)return;
  const turn=mosaicBackgroundTurn(discovering&&!error,backgroundMore,activeRounds.current,backgroundPage.current.readyAt,Date.now());
  if(!turn)return;
  const isBackground=turn==="background";
  if(isBackground)activeRounds.current=0;else activeRounds.current++;

  const selectedColours=mosaicColourIds(color),multi=!isBackground&&selectedColours.length>1;
  const requestColour=isBackground?"all":multi?mosaicColourNext(selectedColours,colourPages.current,colourRound.current,Date.now()):color;
  if(!requestColour)return;
  if(multi)colourRound.current=(selectedColours.indexOf(requestColour)+1)%selectedColours.length;
  let colourPage=multi?(colourPages.current.get(requestColour)||{page:0,cursor:"",more:true,readyAt:0}):null;
  const focusKey=focusPlan?.key||"",focusSection=focusZone?.section||"";
  const focusState=focusMore?(focusPages.current.get(focusKey)||{page:0,cursor:"",more:true,readyAt:0}):null;
  const lane=isBackground?"background":mosaicFocusTurn(paging.current.more,!!focusState,focusRounds.current,nextRequestAt.current,focusState?.readyAt||0,Date.now());
  if(!lane)return;
  const isFocus=lane==="focus"&&!!focusState;
  if(isFocus)focusRounds.current++;else if(!isBackground)focusRounds.current=0;
  let sectionPage=focusState;
  const controller=new AbortController(),token=generation.current;job.current=controller;backgroundWorking.current=isBackground;setBusy(true);
  const current=()=>!controller.signal.aborted&&token===generation.current;
  const wait=(ms:number)=>new Promise<void>(resolve=>{const timer=window.setTimeout(done,ms);function done(){window.clearTimeout(timer);controller.signal.removeEventListener("abort",done);resolve()}controller.signal.addEventListener("abort",done,{once:true})});
  void(async()=>{
   let lastError="Catalogue unavailable";
   try{
    const delay=Math.max(0,(isBackground?Math.max(backgroundPage.current.readyAt,nextRequestAt.current):isFocus?sectionPage!.readyAt:Math.max(nextRequestAt.current,colourPage?.readyAt||0))-Date.now());
    if(delay>0){if(!isBackground)setCoolingDown(delay>2000);await wait(delay);if(!current())return;setCoolingDown(false)}
    if(!isBackground&&emptyStreak.current>5)await wait(Math.min(1000,(emptyStreak.current-5)*100));
    for(let attempt=0;attempt<3&&current();attempt++){
     try{
      const {page,cursor}=isBackground?backgroundPage.current:isFocus?sectionPage!:colourPage||paging.current;
      const params=new URLSearchParams({page:String(page),category:isBackground?"all":category,light:"1",mosaicColor:requestColour,mosaicTheme:isBackground?"all":theme,mosaic:"1",mosaicVersion:"27",mosaicPresentation:categoryMode?"1":"0",audience:isBackground?"all":audience});
      if(isFocus){params.set("mosaicFocus",focusKey);params.set("mosaicFocusSection",focusSection)}
      if(cursor)params.set("cursor",cursor);if(query&&!isBackground){params.set("term",query);params.set("search","1")}
      const requestController=new AbortController();
      const abortRequest=()=>requestController.abort();controller.signal.addEventListener("abort",abortRequest,{once:true});
      const timeout=window.setTimeout(abortRequest,35000);
      let r:Response,d:any;
      try{r=await fetch("/api/studio/catalog?"+params,{signal:requestController.signal,cache:"no-store"});d=await r.json()}finally{clearTimeout(timeout);controller.signal.removeEventListener("abort",abortRequest)}
      if(!current())return;
      const upstreamDelay=Number(d.retryAfterMs);
      const cooldown=Date.now()+Math.max(String(d.source||"").startsWith("YNOT indexed")?75:500,Number.isFinite(upstreamDelay)&&upstreamDelay>0?upstreamDelay:0);
      if(isBackground)backgroundPage.current={...backgroundPage.current,readyAt:cooldown};else if(isFocus){sectionPage={...sectionPage!,readyAt:cooldown};focusPages.current.set(focusKey,sectionPage)}else nextRequestAt.current=cooldown;
      if(r.status===429){const resume=Date.now()+(Number.isFinite(upstreamDelay)&&upstreamDelay>0?upstreamDelay:60000);nextRequestAt.current=Math.max(nextRequestAt.current,resume);if(isBackground)backgroundPage.current={...backgroundPage.current,readyAt:resume};else if(isFocus){sectionPage={...sectionPage!,readyAt:resume};focusPages.current.set(focusKey,sectionPage)}setPageTick(v=>v+1);return}
      if(!isBackground&&query&&Number(d.searchProgress?.failedStreams)>0&&!upstreamDelay)setSearchPartial(true);
      if(r.status===400&&cursor&&String(d.error||"").includes("continuation")){if(isBackground)backgroundPage.current={page:0,cursor:"",more:true,readyAt:0};else if(isFocus){sectionPage={page:0,cursor:"",more:true,readyAt:0};focusPages.current.set(focusKey,sectionPage)}else if(colourPage){colourPage={page:0,cursor:"",more:true,readyAt:0};colourPages.current.set(requestColour,colourPage)}else paging.current={page:0,cursor:"",more:true,version:22};lastError="Refreshing catalogue";continue}
      if(!r.ok||d.error)throw Error(d.error||"Catalogue unavailable");
      const nextPage=Number(d.nextPage),nextCursor=String(d.nextCursor||"");
      const hasMore=!!d.hasMore&&Number.isInteger(nextPage)&&(page!==nextPage||cursor!==nextCursor);
      if(isBackground){
       backgroundPage.current={page:hasMore?nextPage:page,cursor:nextCursor,more:hasMore,readyAt:cooldown};
       const incoming=unique(Array.isArray(d.products)?d.products:[]);
       rememberProducts(incoming);
       // The other departments are cache-only. Only new items from the
       // selected unfiltered category can enter its existing, stable wall.
       if(!query&&color==="all"&&theme==="all"&&audience==="all"){
        const matching=incoming.filter(p=>matchesSelection(p,category,"all"));
        if(matching.length){const arranged=acceptIncoming(matching,!hasMore&&!discovering);pending.current=arranged.pending;data.current=arranged.placed;setProducts(arranged.placed)}
       }
       setPageTick(v=>v+1);return;
      }
      if(isFocus){
       sectionPage={page:hasMore?nextPage:page,cursor:nextCursor,more:hasMore,readyAt:cooldown};focusPages.current.set(focusKey,sectionPage);
      }else if(colourPage){
       colourPage={page:hasMore?nextPage:page,cursor:nextCursor,more:hasMore,readyAt:cooldown};colourPages.current.set(requestColour,colourPage);
       const anyMore=selectedColours.some(id=>colourPages.current.get(id)?.more!==false);
       paging.current={page:0,cursor:"",more:anyMore,version:22};setCataloguePending(anyMore);
      }else{
       setCataloguePending(d.cataloguePending===true&&hasMore);
       paging.current={page:hasMore?nextPage:page,cursor:nextCursor,more:hasMore,version:22};
      }
      const incoming=unique([...pending.current,...(Array.isArray(d.products)?d.products:[])]).filter(p=>matchesSelection(p,category,color)&&audienceSuitable(p.title,p.category,audience)&&(mosaicLifestyleSuitable(p.title,p.category)||(query||category!=="all"||theme!=="all"||color!=="all")));
      // Every valid page is rendered immediately, including sparse departments.
      const existingColours=multi?new Map(data.current.map(p=>[p.id,p.mosaicMatchedColor])):null;const sameVariant=incoming.filter(p=>{const old=existingColours?.get(p.id);return !old||!p.mosaicMatchedColor||old===p.mosaicMatchedColor});rememberProducts(incoming);const arranged=acceptIncoming(sameVariant,!hasMore);const next=arranged.placed;
      emptyStreak.current=next.length===data.current.length?emptyStreak.current+1:0;pending.current=arranged.pending;
      data.current=next;setProducts(next);if(!isFocus){moreRef.current=paging.current.more;setMore(paging.current.more)}
      const key=filterKey(category,query,color,theme,audience);filterCache.current.delete(key);filterCache.current.set(key,{products:next,pending:arranged.pending,paging:{...paging.current},savedAt:Date.now()});while(filterCache.current.size>FILTER_CACHE_LIMIT){const oldest=filterCache.current.keys().next().value;if(oldest===undefined)break;filterCache.current.delete(oldest)}
      // Advance the request loop even when an upstream page only has duplicates
      // or zero eligible matches; relying on product count could stall.
      setPageTick(v=>v+1);
      return;
     }catch(e){if(!current())return;lastError=e instanceof Error?e.message:"Unable to load more objects";if(attempt<2)await wait(450*(attempt+1))}
    }
    if(current()){if(isBackground){backgroundPage.current={...backgroundPage.current,readyAt:Date.now()+10000};setPageTick(v=>v+1)}else if(isFocus){focusPages.current.set(focusKey,{...sectionPage!,readyAt:Date.now()+10000});setPageTick(v=>v+1)}else if(colourPage){colourPages.current.set(requestColour,{...colourPage,readyAt:Date.now()+10000});setPageTick(v=>v+1)}else setError(lastError)}
   }finally{if(job.current===controller){job.current=null;backgroundWorking.current=false;setCoolingDown(false);setBusy(false)}}
  })();
 },[ready,busy,error,discovering,backgroundMore,more,focusMore,activeFocus,focusZone?.key,focusZone?.section,products.length,wanted,cataloguePending,pageTick,category,query,color,theme,audience,vision,captureMode,film]);
 function writeFilters(nextCategory:string,nextQuery:string,nextColor:string,nextTheme:string,nextAudience:Audience){const url=new URL(location.href);for(const [key,value] of [["category",nextCategory],["q",nextQuery],["color",nextColor],["theme",nextTheme],["audience",nextAudience]]){if(!value||value==="all")url.searchParams.delete(key);else url.searchParams.set(key,value)}window.history.replaceState(window.history.state,"",url.href)}
  function resetFilter(nextCategory:string,nextQuery:string,nextColor=color,nextTheme=theme,nextAudience=audience){if(categoryMode&&nextCategory==="all")nextCategory=defaultCategory;activeRounds.current=0;backgroundWorking.current=false;selectIndex(0);setWallFocus(false);visionVisible.current=[];generation.current++;slotReplacements.current.clear();stagingRounds.current=0;frontierDemand.current=false;colourPages.current.clear();colourRound.current=0;focusPages.current.clear();focusRounds.current=0;setActiveFocus("");job.current?.abort();job.current=null;stop();setBusy(false);setCoolingDown(false);setError("");setSearchPartial(false);setManualDiscovery(false);setMore(true);setCataloguePending(true);moreRef.current=true;nextRequestAt.current=0;emptyStreak.current=0;pending.current=[];paging.current={page:0,cursor:"",more:true,version:22};const themed=nextColor!=="all"||nextTheme!=="all";const cached=filterCache.current.get(filterKey(nextCategory,nextQuery,nextColor,nextTheme,nextAudience));const usable=cached&&Date.now()-cached.savedAt<FILTER_CACHE_TTL?cached:null;const next=unique([...knownProducts.current!.values(),...data.current].filter(p=>failuresRef.current.get(p.id)!==cataloguePhotoSignature(p)&&matchesSelection(p,nextCategory,nextColor)&&(!nextQuery||mosaicQuickSearchMatches(nextQuery,p.title,p.brand))&&mosaicMatchesTheme([p.title,p.description,...(p.tags||[])].filter(Boolean).join(" "),nextTheme)&&audienceSuitable(p.title,p.category,nextAudience)&&(nextCategory!=="all"||themed||!!nextQuery||mosaicLifestyleSuitable(p.title,p.category))),true);const homeFirst=!themed&&nextCategory==="all"&&!nextQuery;const arranged=arrange([],next,homeFirst).placed;const initial=usable?arrange(usable.products.filter(p=>failuresRef.current.get(p.id)!==cataloguePhotoSignature(p)),arranged).placed:arranged;if(usable){pending.current=usable.pending;paging.current=mosaicColourIds(nextColor).length>1?{page:0,cursor:"",more:true,version:22}:{...usable.paging};moreRef.current=paging.current.more;setMore(paging.current.more)}data.current=initial;setProducts(initial);setWanted(Math.max(AUTO_DISCOVERY_TARGET,initial.length+260));setPageTick(v=>v+1);setCategory(nextCategory);setQuery(nextQuery);setDraft(nextQuery);setColor(nextColor);setTheme(nextTheme);setAudience(nextAudience);setHint(false);cam.current=INITIAL;setCamera(INITIAL);writeFilters(nextCategory,nextQuery,nextColor,nextTheme,nextAudience)}
 useEffect(()=>{const params=new URLSearchParams(location.search);if(params.get("capture")==="1"){setCaptureMode(true);setHint(false)}const requested=params.get("category");const next=categories.some(([id])=>id===requested)&&(!categoryMode||requested!=="all")?requested!:defaultCategory;const pendingVoice=sessionStorage.getItem("ynot-live-pending-search");const startVision=initialVision||params.get("view")==="product"||params.get("vision")==="1"||!!pendingVoice;sessionStorage.removeItem("ynot-live-pending-search");const term=(pendingVoice||params.get("q")||"").slice(0,100),c=mosaicColourSelection(params.get("color")),t=mosaicTheme(params.get("theme")).id,a=mosaicAudience(params.get("audience"));const f=filmFormat(params.get("film"));if(pendingVoice||((f||["category","q","color","theme","audience"].some(k=>params.has(k)))&&restoredFilters.current!==filterKey(next,term,c,t,a)))resetFilter(next,term,c,t,a);if(startVision)toggleVision(true);if(f)chooseFilm(f,filmTake(params.get("take")));},[]);
 useEffect(()=>{const onVoiceSearch=(event:Event)=>{const d=(event as CustomEvent<{query:string;color?:string}>).detail;const term=d?.query?.trim().slice(0,100);if(term){const nextColor=d.color===undefined?color:mosaicColourSelection(d.color);resetFilter(initialVision?"all":category,term,nextColor,theme,audience);toggleVision(true)}};window.addEventListener("ynot:mosaic-search",onVoiceSearch);return()=>window.removeEventListener("ynot:mosaic-search",onVoiceSearch)},[category,query,color,theme,audience,seed]);
 useEffect(()=>{if(ready)writeFilters(category,query,color,theme,audience)},[ready,category,query,color,theme,audience]);
 useEffect(()=>{if(!captureMode||!ready)return;const w=window as Window & {__ynotCapture?:{pose:(c:Camera)=>Promise<void>}};w.__ynotCapture={pose:async(c)=>{stop();updateCamera(c);await new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())))}};return()=>{delete w.__ynotCapture}},[captureMode,ready,stop,updateCamera]);
 function zoom(z:number,p:Point={x:viewport.w/2,y:viewport.h/2}){const c=cam.current,n=Math.max(.45,Math.min(1.7,z));updateCamera({z:n,x:p.x-(p.x-c.x)*n/c.z,y:p.y-(p.y-c.y)*n/c.z})}
 function down(e:ReactPointerEvent<HTMLDivElement>){if(e.button!==0&&e.pointerType==="mouse")return;stop();setHint(false);pointers.current.set(e.pointerId,{x:e.clientX,y:e.clientY});const g=gesture.current;if(pointers.current.size===1){g.start=g.last={x:e.clientX,y:e.clientY};g.moved=false;g.vx=g.vy=g.pinch=0;suppress.current=false}else if(pointers.current.size===2){g.moved=true;suppress.current=true;const [a,b]=Array.from(pointers.current.values());g.pinch=Math.hypot(a.x-b.x,a.y-b.y)}}
 function move(e:ReactPointerEvent<HTMLDivElement>){if(!pointers.current.has(e.pointerId))return;const g=gesture.current;pointers.current.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointers.current.size===2){const [a,b]=Array.from(pointers.current.values()),dist=Math.hypot(a.x-b.x,a.y-b.y),r=surface.current?.getBoundingClientRect();if(g.pinch&&r)zoom(cam.current.z*dist/g.pinch,{x:(a.x+b.x)/2-r.left,y:(a.y+b.y)/2});g.pinch=dist;return}const dx=e.clientX-g.last.x,dy=e.clientY-g.last.y;if(!g.moved&&Math.hypot(e.clientX-g.start.x,e.clientY-g.start.y)>6){g.moved=true;suppress.current=true;try{e.currentTarget.setPointerCapture(e.pointerId)}catch{}}if(g.moved){g.vx=dx;g.vy=dy;updateCamera({...cam.current,x:cam.current.x+dx,y:cam.current.y+dy})}g.last={x:e.clientX,y:e.clientY}}
 function up(e:ReactPointerEvent<HTMLDivElement>){if(!pointers.current.has(e.pointerId))return;pointers.current.delete(e.pointerId);const g=gesture.current;if(pointers.current.size){const p=Array.from(pointers.current.values())[0];g.last=p;g.vx=g.vy=0;return}if(e.type==="pointerup"&&g.moved&&!matchMedia("(prefers-reduced-motion: reduce)").matches){let vx=Math.max(-28,Math.min(28,g.vx)),vy=Math.max(-28,Math.min(28,g.vy));const glide=()=>{vx*=.91;vy*=.91;if(Math.abs(vx)+Math.abs(vy)<.25){frame.current=0;return}updateCamera({...cam.current,x:cam.current.x+vx,y:cam.current.y+vy});frame.current=requestAnimationFrame(glide)};frame.current=requestAnimationFrame(glide)}}
 function open(p:Product){if(suppress.current)return;stop();// Persist the selected object first: the large Mosaic cache can exceed browser storage quota.
  const selected={...p,description:String((p as Product & {description?:string}).description||"").slice(0,5000)};
  try{sessionStorage.setItem("ynot-find-product",JSON.stringify(selected))}catch{}
  try{localStorage.setItem("ynot-mosaic-selected-product-v1",JSON.stringify({product:selected,expires:Date.now()+5*60*1000}))}catch{}
  try{sessionStorage.setItem(STORAGE,JSON.stringify({camera:cam.current,tileOrder:sectionLayout.current.tiles.map(t=>t.p.id),columns:sectionLayout.current.columns,products:data.current,pending:pending.current,category,query,color,theme,audience,paging:paging.current}))}catch{}router.push("/worlds/studio?return=mosaic&product="+encodeURIComponent(p.id))}
 useEffect(()=>{
  const onOpen=(event:Event)=>{const d=(event as CustomEvent<{id:string;reply:(ok:boolean)=>void}>).detail;const p=data.current.find(item=>item.id===d?.id);if(!p){d?.reply?.(false);return}try{if(vision){selectIndex(data.current.findIndex(item=>item.id===p.id));if(initialVision)setWallFocus(true);d.reply?.(true);return}suppress.current=false;open(p);d.reply?.(true)}catch{d.reply?.(false)}};
  window.addEventListener("ynot:live-open-product",onOpen);return()=>window.removeEventListener("ynot:live-open-product",onOpen);
 },[category,query,color,theme,audience,router,vision,initialVision]);
 return <main className="ym-world" data-capture={captureMode?"1":undefined} data-film={film?"1":undefined} data-product-view={vision&&!film&&!captureMode?"1":undefined} data-vision-wall={initialVision?"1":undefined} style={{"--ym-scroll":scrollOffset+"px","--ym-view-height":viewport.h+"px"} as React.CSSProperties}><div className="ym-surface" ref={surface} tabIndex={0} aria-label="Mosaic canvas. Drag or use arrow keys to explore." onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onPointerLeave={e=>{if(e.pointerType==="mouse"&&!e.currentTarget.hasPointerCapture(e.pointerId))up(e)}} onKeyDown={e=>{if(e.target!==e.currentTarget)return;const delta:Record<string,number[]>={ArrowLeft:[90,0],ArrowRight:[-90,0],ArrowUp:[0,90],ArrowDown:[0,-90]};if(delta[e.key]){e.preventDefault();const [x,y]=delta[e.key];updateCamera({...cam.current,x:cam.current.x+x,y:cam.current.y+y})}}}>
 <div className="ym-plane" style={{transform:"translate("+camera.x+"px,"+(camera.y+scrollOffset)+"px) scale("+camera.z+")"}}>{discovering&&!vision&&!film&&!captureMode&&visible.missing.map(t=><div key={t.key} className="ym-tile-loading" aria-hidden="true" style={{left:t.x,top:t.y,width:t.size,height:t.size}}/>)}{(!vision||captureMode||film)&&visible.out.map(t=><Tile key={t.p.id+":"+cataloguePhotoSignature(t.p)+(photoRetryHistory.current.has(t.p.id+":"+cataloguePhotoSignature(t.p))?":retry":"")} {...t} highRes={captureMode||!!film} inViewport={camera.x+(t.x+t.size)*camera.z>-120&&camera.y+(t.y+t.size)*camera.z>-120&&camera.x+t.x*camera.z<viewport.w+120&&camera.y+t.y*camera.z<viewport.h+120} onOpen={()=>open(t.p)} onUnavailable={film||photoFailures.get(t.p.id)===cataloguePhotoSignature(t.p)?undefined:()=>markPhotoFailure(t.p.id,cataloguePhotoSignature(t.p))}/>)}</div></div>
 <header className="ym-header"><button className="ym-orb" type="button" aria-label="Back to YNOT worlds" onClick={()=>router.push("/worlds")}><ArrowLeft size={20}/></button><div className="ym-brand">YNOT <small>{initialVision?"VISION":"MOSAIC"}</small></div><button className="ym-glass" type="button" aria-label={initialVision?"Switch to Mosaic":"Switch to Vision"} aria-pressed={initialVision} title={initialVision?"YNOT Mosaic":"YNOT Vision"} onClick={()=>{const params=new URLSearchParams();for(const [k,v] of [["category",category],["q",query],["color",color],["theme",theme],["audience",audience]])if(v&&v!=="all")params.set(k,v);const suffix=params.toString();router.push((initialVision?"/worlds/mosaic":"/worlds/vision")+(suffix?"?"+suffix:""))}}>{initialVision?<LayoutGrid size={21}/>:<Layers size={21}/>}</button></header>
 <form className="ym-filter" role="search" onPointerDown={e=>e.stopPropagation()} onPointerUp={e=>e.stopPropagation()} onTouchStart={e=>e.stopPropagation()} onClick={e=>e.stopPropagation()} onSubmit={e=>{e.preventDefault();resetFilter(category,draft.trim())}}><select aria-label="Category" value={category} onChange={e=>resetFilter(e.target.value,"")}>{categories.filter(([id])=>!categoryMode||id!=="all").map(([id,label])=><option key={id} value={id}>{categoryMode&&id==="home"?"Home & furniture":label}</option>)}</select><input type="search" enterKeyHint="search" aria-label="Search products or colours" placeholder="Find a colour or object" value={draft} onChange={e=>setDraft(e.target.value)}/><button type="submit">Find</button></form>
 {(theme!=="all"||color!=="all"||audience!=="all")&&<div className="ym-active-aesthetic" aria-label="Selected Mosaic aesthetic">{[theme!=="all"?mosaicTheme(theme).label:"",color!=="all"?mosaicColourLabel(color):"",audience!=="all"?audienceLabel(audience):""].filter(Boolean).join(" · ")}</div>}
 {hint&&!vision&&<div className="ym-hint">Drag anywhere to explore</div>}
 <div className="ym-status" role="status">{layout.zones.length>0&&!hint&&!vision&&<select className="ym-area-label ym-section-jump" aria-label="Jump to product section" value={activeArea||layout.zones[0].key} onChange={e=>{const zone=layout.zones.find(g=>g.key===e.target.value);if(zone){stop();focusRounds.current=0;setActiveFocus(zone.key);updateCamera(mosaicSectionJump(layout,zone.key,cam.current,viewport))}}}>{layout.zones.map(g=><option key={g.key} value={g.key}>{g.label} ({g.count})</option>)}</select>}{error?<button onClick={()=>{nextRequestAt.current=0;setError("");setPageTick(v=>v+1)}}><RefreshCw size={13}/> {products.length} found · Retry catalogue</button>:coolingDown?products.length+" objects found · resuming after cooldown":((busy&&!backgroundWorking.current)||discovering)?products.length+" objects found · "+(focusMore?"discovering more in this section…":"discovering more…"):!more&&query&&searchPartial?<button type="button" onClick={()=>{setManualDiscovery(true);setSearchPartial(false);setError("");paging.current={page:0,cursor:"",more:true,version:22};moreRef.current=true;setMore(true);setWanted(v=>Math.max(v,data.current.length+300));setPageTick(v=>v+1)}}><RefreshCw size={13}/> {products.length} found · retry unavailable sources</button>:!more&&!products.length?"No matching objects · try another search":!more?products.length+" matching objects · "+(backgroundMore?"other categories loading":"search complete"):<button type="button" onClick={()=>{setManualDiscovery(true);setWanted(v=>Math.max(v,data.current.length)+300)}} aria-label="Discover more matching products">{products.length} objects discovered · More <Plus size={12}/></button>}</div>
 <div className="ym-controls"><button aria-label="Zoom out" onClick={()=>{stop();zoom(cam.current.z/1.25)}}><Minus size={20}/></button><span>{Math.round(camera.z*100)}%</span><button aria-label="Zoom in" onClick={()=>{stop();zoom(cam.current.z*1.25)}}><Plus size={20}/></button></div>
 {initialVision&&!film&&!captureMode&&<VisionWall products={products} photoFailures={photoFailures} onPhotoFailure={markPhotoFailure} selected={wallFocus?productIndex:null} query={filterKey(category,query,color,theme,audience)} loading={busy} hasMore={more} error={!!error} onSelect={i=>{selectIndex(i);setWallFocus(true)}} onClose={()=>setWallFocus(false)} onStep={d=>selectIndex(productIndex+d)} onDetails={()=>{if(focused){suppress.current=false;open(focused)}}} onMore={()=>setWanted(v=>Math.max(v,products.length+100))} onVisible={indices=>{visionVisible.current=indices}}/>}
 {vision&&!initialVision&&!film&&!captureMode&&<section className="ym-product-view" aria-label="Live product presentation" onPointerDown={e=>{swipeStart.current=e.clientX}} onPointerUp={e=>{const x=swipeStart.current;swipeStart.current=null;if(x!==null&&Math.abs(e.clientX-x)>55)selectIndex(productIndex+(e.clientX<x?1:-1))}} onPointerCancel={()=>{swipeStart.current=null}} onKeyDown={e=>{if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();selectIndex(productIndex+(e.key==="ArrowRight"?1:-1))}}}>
  {focused?<><div className="ym-product-image" key={focused.id}><CatalogueImage p={focused} width={1200}/></div><div className="ym-product-info"><small>{focused.brand}</small><h2>{focused.title}</h2><strong>{new Intl.NumberFormat("en-IE",{style:"currency",currency:"EUR"}).format(focused.price)}</strong><button type="button" onClick={()=>{suppress.current=false;open(focused)}}>View product details</button></div></>:<div className="ym-product-empty" role="status">{error?"Catalogue temporarily unavailable":more?"Finding products…":"No matching products"}</div>}
  <div className="ym-product-nav"><button type="button" aria-label="Previous product" disabled={productIndex<=0} onClick={()=>selectIndex(productIndex-1)}><ChevronLeft size={24}/></button><span>{focused?`${productIndex+1} / ${products.length}${more?"+":""}`:busy?"Searching…":"0 products"}</span><button type="button" aria-label="Next product" disabled={productIndex>=products.length-1} onClick={()=>selectIndex(productIndex+1)}><ChevronRight size={24}/></button></div>
 </section>}
 {!captureMode&&!film&&(!vision||initialVision)&&<MosaicThemes multipleColours={initialVision} instantColour={false} color={color} theme={theme} audience={audience} onApply={(c,t,a)=>resetFilter(category,query,c,t,a)} onFilm={(c,t,a,f)=>{if(c!==color||t!==theme||a!==audience)resetFilter(category,query,c,t,a);chooseFilm(f)}}/>}
 {film&&<MosaicFilm key={film.format+":"+film.take} format={film.format} take={film.take} tiles={filmTiles} viewport={viewport} title={[theme!=="all"?mosaicTheme(theme).label:"",color!=="all"?mosaicColourLabel(color):"",audience!=="all"?audienceLabel(audience):"",query].filter(Boolean).join(" · ")||"A world of objects"} palette={[...new Set([...(color!=="all"?mosaicColourIds(color).map(id=>mosaicColor(id).hex):[]),...mosaicTheme(theme).palette])].slice(0,4)} loading={busy||!ready||products.length<wanted&&more&&!error} hasMore={more} error={error} onPose={filmPose} onExit={exitFilm} onMore={()=>{setError("");setWanted(v=>Math.max(v,data.current.length)+100)}} onRetry={()=>chooseFilm(film.format,(film.take+1)%10000)} onStudio={id=>{const p=data.current.find(x=>x.id===id);if(p){exitFilm();suppress.current=false;open(p)}}}/>}
 </main>
}


