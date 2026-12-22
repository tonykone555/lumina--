"use client";

import {useCallback,useEffect,useMemo,useRef,useState} from "react";
import Link from "next/link";
import {createPortal} from "react-dom";
import {ArrowLeft,ArrowUpRight,Bookmark,Check,ChevronDown,ChevronUp,ChevronLeft,ChevronRight,Share2,Search,X,Grid2X2,Square} from "lucide-react";
import "./StudioFeed.css";
import {formatProductDescription} from "@/lib/visual/studio-product-description";
import {excludedStudioProduct} from "@/lib/visual/studio-exclusions";
import StudioTools from "./StudioTools";
import StudioMotion from "./StudioMotion";
import {discoveryTags,selectedTagTerms} from "@/lib/visual/discovery-tags";
import {YNOT_VISUAL_WORLDS} from "@/lib/visual/expanded-world-taxonomy";
import {getCollection} from "@/lib/visual/collections";

function collectionBackHref(params:URLSearchParams):string{
 if(params.get("return")!=="collection")return "";
 const collection=getCollection(params.get("collection")||undefined);if(!collection)return "";
 const q=(params.get("collectionQuery")||"").trim().slice(0,75);
 return "/worlds/collections/"+encodeURIComponent(collection.id)+(q?"?q="+encodeURIComponent(q):"");
}


type Showcase={productId:string;videoUrl:string;title?:string;subtitle?:string;duration?:number;referenceImage?:string;updatedAt?:string;qualityStatus?:string};
function studioCatalogueUrl(params:URLSearchParams){const normalized=new URLSearchParams(params);normalized.set("studioFast","1");normalized.set("catalogVersion","18");for(const key of ["term","cursor","category","page"]){const value=normalized.get(key);if(!value||(key==="page"&&value==="0")||(key==="category"&&value==="all"))normalized.delete(key)}normalized.sort();return "/api/studio/catalog?"+normalized.toString()}
type StudioPage={products?:Product[];hasMore?:boolean;nextPage?:number;nextCursor?:string;retryAfterMs?:number};
const studioDelay=(ms:unknown)=>typeof ms==="number"&&Number.isFinite(ms)&&ms>0?ms:0;
const studioWait=(ms:number,signal:AbortSignal)=>new Promise<void>(resolve=>{if(signal.aborted){resolve();return}const timer=window.setTimeout(done,ms);function done(){window.clearTimeout(timer);signal.removeEventListener("abort",done);resolve()}signal.addEventListener("abort",done,{once:true})});
const studioImage=(src:string,width:number)=>{try{const u=new URL(src);if(u.hostname==="cdn.shopify.com")u.searchParams.set("width",String(width));return u.toString()}catch{return src}};
const photoIdentity=(url:string)=>{try{const u=new URL(url);return u.origin+u.pathname}catch{return ""}};
function GridShowcaseVideo({media,product}:{media:Showcase;product:Product}){
 const ref=useRef<HTMLVideoElement>(null),[visible,setVisible]=useState(false),[started,setStarted]=useState(false),[playing,setPlaying]=useState(false),[failed,setFailed]=useState(false),[ratio,setRatio]=useState("9 / 16");
 useEffect(()=>{const v=ref.current;if(!v||failed)return;const motion=window.matchMedia("(prefers-reduced-motion: reduce)");let inView=false;const sync=()=>{const show=inView&&!document.hidden&&!motion.matches;setVisible(show);if(show)setStarted(true)};const observer=new IntersectionObserver(entries=>{inView=entries[0]?.isIntersecting??false;sync()},{threshold:0.1});observer.observe(v);document.addEventListener("visibilitychange",sync);motion.addEventListener("change",sync);return()=>{observer.disconnect();document.removeEventListener("visibilitychange",sync);motion.removeEventListener("change",sync);v.pause()}},[failed]);
 useEffect(()=>{const v=ref.current;if(!v)return;if(visible&&started){v.muted=true;void v.play().catch(()=>{})}else v.pause()},[visible,started]);
 if(failed)return <img src={product.image} alt="" loading="lazy" decoding="async" draggable={false}/>;
 return <div className="studio-grid-clip" style={{aspectRatio:ratio}}>{!playing&&<img src={product.image} alt="" loading="lazy" decoding="async" draggable={false}/>}<video ref={ref} src={started?media.videoUrl:undefined} muted loop playsInline autoPlay={visible} controls={false} disablePictureInPicture preload="none" aria-hidden="true" onLoadedMetadata={e=>{const v=e.currentTarget;if(v.videoWidth&&v.videoHeight)setRatio(v.videoWidth+" / "+v.videoHeight)}} onPlaying={()=>setPlaying(true)} onError={()=>setFailed(true)} style={{opacity:playing?1:0}}/></div>
}
function MasonryTile({children,onClick,label}:{children:React.ReactNode;onClick:()=>void;label:string}){
 const ref=useRef<HTMLSpanElement>(null),[span,setSpan]=useState(240);
 useEffect(()=>{const el=ref.current;if(!el)return;const measure=()=>setSpan(Math.ceil(el.getBoundingClientRect().height+12));measure();const observer=new ResizeObserver(measure);observer.observe(el);return()=>observer.disconnect()},[]);
 return <button type="button" className="studio-grid-product" aria-label={label} onClick={onClick} style={{gridRowEnd:"span "+span}}><span className="studio-grid-tile-inner" ref={ref}>{children}</span></button>
}
function ShowcaseVideo({media,product,active=true,controls=false}:{media:Showcase;product:Product;active?:boolean;controls?:boolean}){const [failed,setFailed]=useState(false);const ref=useRef<HTMLVideoElement>(null);useEffect(()=>{const v=ref.current;if(!v)return;if(active)void v.play().catch(()=>{});else v.pause()},[active,media.videoUrl]);if(failed)return <img src={product.image} alt={product.title}/>;return <div className="studio-showcase-hero"><video ref={ref} src={active?media.videoUrl:undefined} poster={product.image} muted autoPlay={active} loop playsInline controls={controls} preload={active?"auto":"none"} onError={()=>setFailed(true)}/>{!controls&&<div className="studio-showcase-caption"><small>YNOT {product.category.toUpperCase()}</small><strong>{media.title||product.title}</strong>{media.subtitle&&<span>{media.subtitle}</span>}</div>}</div>}
type Variant={id?:string;label?:string;image?:string;images?:string[]};
type Product={currency?:string;source?:string;variants?:Variant[];id:string;title:string;brand:string;price:number;image:string;sourceUrl:string;category:string;description?:string;images?:string[];score?:number};
type Category="news"|"all"|"featured"|"home"|"fashion"|"beauty"|"tech"|"fitness"|"jewelry"|"kitchen"|"outdoor"|"pets"|"travel"|"kids"|"auto"|"electric"|"sports";
const tabs:{key:Category;label:string}[]=[
 {key:"all",label:"Discover"},{key:"news",label:"NEWS"},{key:"featured",label:"Best finds"},{key:"home",label:"Home"},{key:"fashion",label:"Fashion"},{key:"beauty",label:"Beauty"},{key:"tech",label:"Tech"},{key:"fitness",label:"Fitness"},{key:"jewelry",label:"Jewelry"},{key:"kitchen",label:"Kitchen"},{key:"outdoor",label:"Outdoor"},{key:"pets",label:"Pets"},{key:"travel",label:"Travel"},{key:"kids",label:"Kids"},{key:"auto",label:"Auto"},{key:"electric",label:"Electric"},{key:"sports",label:"Sports"}
];
type NavStep="categories"|"types"|"styles";
type Subtype={key:string;label:string;test:(title:string)=>boolean};
const subtypeGroups:Record<string,Subtype[]>={
 electric:[{key:"e-bikes",label:"E-bikes",test:t=>/ebike|e-bike|electric bicycle/i.test(t)},{key:"scooters",label:"Scooters",test:t=>/scooter/i.test(t)},{key:"electric-ride",label:"Electric ride",test:t=>/dirt bike|motorcycle|board|efoil|surfboard|electric/i.test(t)}],
 sports:[{key:"football",label:"Football",test:t=>/football|soccer/i.test(t)},{key:"basketball",label:"Basketball",test:t=>/basketball/i.test(t)},{key:"tennis",label:"Tennis",test:t=>/tennis|racket/i.test(t)},{key:"equipment",label:"Equipment",test:t=>/sport|training|ball|equipment/i.test(t)}],
 "home":[
  {key:"lighting",label:"Lighting",test:t=>/pendant|lamp|light|chandelier|fixture/i.test(t)},
  {key:"chairs",label:"Chairs",test:t=>/chair|armchair|recliner|stool/i.test(t)},
  {key:"sofas",label:"Sofas",test:t=>/sofa|couch|loveseat|sectional/i.test(t)},
  {key:"tables",label:"Tables",test:t=>/table|console|desk/i.test(t)},
  {key:"d-cor",label:"Décor",test:t=>/rug|mirror|vase|decor|shelf|cabinet|bed|ottoman/i.test(t)},
 ],
 "fashion":[
  {key:"dresses",label:"Dresses",test:t=>/dress|gown|jumpsuit/i.test(t)},
  {key:"tops",label:"Tops",test:t=>/shirt|blouse|tee|sweater|cardigan|hoodie/i.test(t)},
  {key:"trousers",label:"Trousers",test:t=>/trouser|pant|jean|skirt|shorts/i.test(t)},
  {key:"outerwear",label:"Outerwear",test:t=>/coat|jacket|blazer/i.test(t)},
  {key:"shoes",label:"Shoes",test:t=>/shoe|sneaker|boot|sandal/i.test(t)},
  {key:"bags",label:"Bags",test:t=>/handbag|bag|tote|purse/i.test(t)},
 ],
 "beauty":[
  {key:"skincare",label:"Skincare",test:t=>/serum|moisturiz|skincare|face cream|sunscreen/i.test(t)},
  {key:"makeup",label:"Makeup",test:t=>/lipstick|mascara|foundation|concealer|makeup|blush/i.test(t)},
  {key:"hair",label:"Hair",test:t=>/shampoo|conditioner|hair|curler/i.test(t)},
  {key:"fragrance",label:"Fragrance",test:t=>/perfume|fragrance|eau de/i.test(t)},
 ],
 "tech":[
  {key:"audio",label:"Audio",test:t=>/headphone|earbud|speaker|audio/i.test(t)},
  {key:"phones",label:"Phones",test:t=>/phone|smartphone/i.test(t)},
  {key:"wearables",label:"Wearables",test:t=>/smartwatch|smart watch|wearable/i.test(t)},
  {key:"cameras",label:"Cameras",test:t=>/camera|lens/i.test(t)},
  {key:"computing",label:"Computing",test:t=>/laptop|tablet|keyboard|monitor|computer|projector/i.test(t)},
 ],
 "fitness":[
  {key:"training",label:"Training",test:t=>/dumbbell|kettlebell|resistance|training|weight/i.test(t)},
  {key:"yoga",label:"Yoga",test:t=>/yoga|pilates|mat/i.test(t)},
  {key:"running",label:"Running",test:t=>/running|sneaker|shoe/i.test(t)},
  {key:"gym-gear",label:"Gym gear",test:t=>/gym|sport|fitness|exercise/i.test(t)},
 ],
 "jewelry":[
  {key:"necklaces",label:"Necklaces",test:t=>/necklace|pendant/i.test(t)},
  {key:"earrings",label:"Earrings",test:t=>/earring/i.test(t)},
  {key:"rings",label:"Rings",test:t=>/ring/i.test(t)},
  {key:"bracelets",label:"Bracelets",test:t=>/bracelet/i.test(t)},
  {key:"other-jewelry",label:"Other jewelry",test:t=>/jewel|gemstone/i.test(t)},
 ],
 "kitchen":[
  {key:"coffee",label:"Coffee",test:t=>/coffee|espresso/i.test(t)},
  {key:"appliances",label:"Appliances",test:t=>/air fryer|kettle|blender|mixer|toaster/i.test(t)},
  {key:"dinnerware",label:"Dinnerware",test:t=>/plate|cup|dinnerware|mug|ceramic/i.test(t)},
  {key:"cookware",label:"Cookware",test:t=>/pot|pan|cookware|cast iron|cooking/i.test(t)},
 ],
 "outdoor":[
  {key:"outdoor-furniture",label:"Outdoor furniture",test:t=>/patio|outdoor|pergola|lounge/i.test(t)},
  {key:"lighting",label:"Lighting",test:t=>/lamp|lantern|lighting/i.test(t)},
  {key:"camping",label:"Camping",test:t=>/camp|tent/i.test(t)},
  {key:"garden",label:"Garden",test:t=>/garden|lawn|grill/i.test(t)},
 ],
 "pets":[
  {key:"dogs",label:"Dogs",test:t=>/dog|leash|kennel/i.test(t)},
  {key:"cats",label:"Cats",test:t=>/cat|scratcher/i.test(t)},
  {key:"other-pets",label:"Other pets",test:t=>/pet|aquarium/i.test(t)},
 ],
 "travel":[
  {key:"luggage",label:"Luggage",test:t=>/luggage|suitcase/i.test(t)},
  {key:"bags",label:"Bags",test:t=>/backpack|weekender|duffle/i.test(t)},
  {key:"accessories",label:"Accessories",test:t=>/travel|packing/i.test(t)},
 ],
 "kids":[
  {key:"baby",label:"Baby",test:t=>/baby|nursery|stroller/i.test(t)},
  {key:"toys",label:"Toys",test:t=>/toy|playset|educational/i.test(t)},
  {key:"clothing",label:"Clothing",test:t=>/kids|toddler|children/i.test(t)},
 ],
 "auto":[
  {key:"accessories",label:"Accessories",test:t=>/car|auto|vehicle|phone mount/i.test(t)},
  {key:"care",label:"Care",test:t=>/detailing|cleaner|wash/i.test(t)},
  {key:"interior",label:"Interior",test:t=>/organizer|seat|dashboard/i.test(t)},
 ],
};
const normalizeCategory=(cat:string):Category=>cat==="lighting"||cat==="chairs"||cat==="furniture"?"home":tabs.some(t=>t.key===cat)?cat as Category:"home";
const primary=(name:string)=>subtypeGroups[name]||[];
const matchesSubtype=(p:Product,sub:string)=>primary(normalizeCategory(p.category)).some(x=>x.key===sub&&x.test(p.title));
const styles:Subtype[]=[
{key:"modern",label:"Modern",test:t=>/modern|contemporary|minimal/i.test(t)},
{key:"classic",label:"Classic",test:t=>/classic|traditional|vintage|retro/i.test(t)},
{key:"curved",label:"Curved",test:t=>/curved|rounded|organic/i.test(t)},
{key:"modular",label:"Modular",test:t=>/modular|sectional|adjustable/i.test(t)},
{key:"leather",label:"Leather",test:t=>/leather|suede/i.test(t)},
{key:"boucle",label:"Bouclé",test:t=>/boucl[eé]|teddy|sherpa/i.test(t)},
{key:"wood",label:"Wood",test:t=>/wood|oak|walnut|timber/i.test(t)},
{key:"compact",label:"Compact",test:t=>/compact|mini|portable|foldable/i.test(t)},
{key:"premium",label:"Premium",test:t=>/premium|luxury|professional/i.test(t)},
{key:"wireless",label:"Wireless",test:t=>/wireless|bluetooth|cordless/i.test(t)},
{key:"outdoor",label:"Outdoor",test:t=>/outdoor|waterproof|weatherproof/i.test(t)},
{key:"lightweight",label:"Lightweight",test:t=>/lightweight|ultralight/i.test(t)},
{key:"cotton",label:"Cotton",test:t=>/cotton|linen/i.test(t)},
{key:"hydrating",label:"Hydrating",test:t=>/hydrat|moistur/i.test(t)}];
const objectStyles:Record<string,string[]>={
 sofas:["modern","classic","curved","modular","leather","boucle","compact","premium"],
 chairs:["modern","classic","curved","leather","boucle","wood","compact","premium"],
 lighting:["modern","classic","curved","wood","compact","premium","wireless","outdoor"],
 tables:["modern","classic","curved","wood","compact","premium","outdoor"],
 "d-cor":["modern","classic","curved","wood","cotton","premium"],
 dresses:["modern","classic","cotton","premium"],tops:["modern","classic","cotton","lightweight"],trousers:["classic","cotton","lightweight"],outerwear:["classic","leather","cotton","lightweight","outdoor"],shoes:["classic","leather","lightweight","outdoor"],bags:["classic","leather","cotton","compact","premium"],
 audio:["wireless","compact","premium"],phones:["compact","premium"],wearables:["wireless","lightweight","premium"],cameras:["compact","lightweight","premium"],computing:["wireless","compact","premium"],
 skincare:["hydrating","premium"],makeup:["premium"],hair:["hydrating","premium"],fragrance:["classic","premium"],
 "e-bikes":["lightweight","compact","premium"],scooters:["compact","lightweight","premium"]
};
const categoryStyles:Record<string,string[]>={
 home:["modern","classic","curved","modular","leather","boucle","wood","compact","premium"],
 fashion:["modern","classic","leather","cotton","lightweight","premium"],
 tech:["wireless","compact","lightweight","premium"],beauty:["hydrating","premium"],
 fitness:["compact","lightweight","premium","outdoor"],jewelry:["modern","classic","premium"],
 kitchen:["modern","classic","wood","compact","premium"],outdoor:["modern","classic","wood","outdoor","compact","lightweight"],
 pets:["compact","cotton","outdoor"],travel:["compact","lightweight","leather","premium"],kids:["cotton","compact","lightweight"],auto:["wireless","compact","leather"],electric:["wireless","compact","lightweight","premium"],sports:["lightweight","outdoor","premium"]
};
function applicableStyles(category:string,subtype:string){const keys=objectStyles[subtype]||categoryStyles[category];return keys?styles.filter(x=>keys.includes(x.key)):styles}
const productText=(p:Product)=>String(p.title||"").slice(0,400)+" "+(typeof p.description==="string"?p.description.slice(0,1200):"");

const money=(n:number,currency="EUR")=>{if(!Number.isFinite(n))return"Price unavailable";try{return new Intl.NumberFormat("en-GB",{style:"currency",currency,maximumFractionDigits:2}).format(n)}catch{return n+" "+currency}};
const storageKey="ynot-saved-items";
const valid=(p:Product)=>Boolean(p&&!excludedStudioProduct(p)&&typeof p.id==="string"&&typeof p.title==="string"&&typeof p.image==="string"&&Number.isFinite(p.price)&&p.price>0&&typeof p.category==="string");
export default function StudioFeed({products,showcaseProducts}:{products:Product[];showcaseProducts:Product[]}){
 const [showcases,setShowcases]=useState<Record<string,Showcase>>({});
 const [videoZoom,setVideoZoom]=useState(false);
 useEffect(()=>{let alive=true;fetch("/api/studio/showcases").then(r=>r.json()).then(d=>{if(alive&&Array.isArray(d.showcases))setShowcases(Object.fromEntries(d.showcases.filter((v:Showcase)=>v&&typeof v.productId==="string"&&typeof v.videoUrl==="string"&&v.videoUrl.startsWith("https://")).map((v:Showcase)=>[v.productId,v])))}).catch(()=>{});return()=>{alive=false}},[]);
 // The global UnifiedBag owns cart state, checkout and payment options.
 useEffect(()=>{try{const old=JSON.parse(localStorage.getItem("ynot-studio-bag")||"[]"),cart=JSON.parse(localStorage.getItem("ynot-cart")||"[]");if(!Array.isArray(old)||!old.length||!Array.isArray(cart))return;const next=[...cart];for(const p of old){if(!p?.id||!p.title||!p.sourceUrl)continue;const key=p.id+":default";if(!next.some(x=>x.key===key))next.push({key,productId:p.id,title:p.title,brand:p.brand,image:p.image,quantity:Math.max(1,Math.min(10,Number(p.quantity)||1)),price:p.price,currency:"EUR",source:"shopify-global-catalog",url:p.sourceUrl,category:p.category})}localStorage.setItem("ynot-cart",JSON.stringify(next));localStorage.removeItem("ynot-studio-bag");window.dispatchEvent(new CustomEvent("ynot:bag-changed",{detail:next}))}catch{}},[]);
 const [category,setCategory]=useState<Category>("all");
 const [searchOpen,setSearchOpen]=useState(false);
 const [searchDraft,setSearchDraft]=useState("");
 const [searchQuery,setSearchQuery]=useState("");
 const [searchScope,setSearchScope]=useState<Category>("all");
 const [searchResults,setSearchResults]=useState<Product[]>([]);
 const [searchBusy,setSearchBusy]=useState(false);
 const [searchError,setSearchError]=useState("");
 const [searchMore,setSearchMore]=useState(false);
 const searchJob=useRef<{query:string;scope:Category;page:number;cursor:string;more:boolean;busy:boolean;controller:AbortController;tags?:string;readyAt?:number;failures?:number;restarted?:boolean}|null>(null);
 const searchInput=useRef<HTMLInputElement>(null);
 const loadSearch=useCallback(async()=>{
  const job=searchJob.current;if(!job||job.busy||!job.more)return;
  job.busy=true;setSearchBusy(true);setSearchError("");
  if(job.readyAt&&job.readyAt>Date.now())await studioWait(job.readyAt-Date.now(),job.controller.signal);
  if(job.controller.signal.aborted||searchJob.current!==job){job.busy=false;return}
  try{
   const params=new URLSearchParams({search:"1",term:job.query,category:job.scope,page:String(job.page),cursor:job.cursor});
   if(job.tags)params.set("tags",job.tags);
   const response=await fetch(studioCatalogueUrl(params),{signal:job.controller.signal});
   if(response.status===400&&job.cursor&&!job.restarted){job.page=0;job.cursor="";job.restarted=true;job.readyAt=Date.now()+1000;return}
   if(!response.ok){job.failures=(job.failures||0)+1;job.readyAt=Date.now()+Math.max(2000,Number(response.headers.get("Retry-After"))*1000||Math.min(60000,2000*2**Math.min(job.failures,5)));if(response.status===429||job.failures<3)return;throw Error("Search unavailable")}
   const data=await response.json() as StudioPage;job.failures=0;
   job.readyAt=Date.now()+studioDelay(data.retryAfterMs);
   if(searchJob.current!==job||job.controller.signal.aborted)return;
   const incoming=(Array.isArray(data.products)?data.products:[]).filter(valid);
   setSearchResults(prev=>{const ids=new Set(prev.map(p=>p.id));return [...prev,...incoming.filter(p=>!ids.has(p.id)&&(ids.add(p.id),true))]});
   const cursor=data.nextCursor||"",page=data.nextPage??job.page;job.more=Boolean(data.hasMore&&(page!==job.page||cursor!==job.cursor));job.page=page;job.cursor=cursor;setSearchMore(job.more);
  }catch{if(searchJob.current===job&&!job.controller.signal.aborted)setSearchError("Search interrupted. Tap retry to continue.")}
  finally{job.busy=false;if(searchJob.current===job&&!job.controller.signal.aborted)setSearchBusy(false)}
 },[]);
 const clearSearch=()=>{searchJob.current?.controller.abort();searchJob.current=null;setSearchQuery("");setSearchDraft("");setSearchResults([]);setSearchMore(false);setSearchBusy(false);setSearchError("");setSearchOpen(false);};
 useEffect(()=>()=>searchJob.current?.controller.abort(),[]);
 useEffect(()=>{if(searchOpen)searchInput.current?.focus()},[searchOpen]);
 const [index,setIndex]=useState(0);
 const [gridView,setGridView]=useState(false);
 const [gridLimit,setGridLimit]=useState(48);
 const gridScroll=useRef<HTMLDivElement>(null);
 const gridPositions=useRef(new Map<string,number>());
 const categoryPositions=useRef(new Map<Category,string>());
 const restorePosition=useRef<{category:Category;id:string}|null>(null);
 const [slideDirection,setSlideDirection]=useState<"left"|"right"|null>(null);
 const [slideSerial,setSlideSerial]=useState(0);
 const neighbourCache=useRef(new Set<Category>());
 const [flipped,setFlipped]=useState(false);
 useEffect(()=>setFlipped(false),[index,category]);
 const [navOpen,setNavOpen]=useState(false);
 const navRef=useRef<HTMLElement>(null);
 useEffect(()=>{if(!navOpen)return;const close=(e:PointerEvent)=>{if(e.target instanceof Node&&!navRef.current?.contains(e.target))setNavOpen(false)};const key=(e:KeyboardEvent)=>{if(e.key==="Escape")setNavOpen(false)};document.addEventListener("pointerdown",close);document.addEventListener("keydown",key);return()=>{document.removeEventListener("pointerdown",close);document.removeEventListener("keydown",key)}},[navOpen]);
 const [navStep,setNavStep]=useState<NavStep>("styles");
 const [subtype,setSubtype]=useState("");
 const [style,setStyle]=useState("");
 const [sliderMode,setSliderMode]=useState<"Browse"|"Price"|"Colour"|"Style">("Browse");
 const [motionOpen,setMotionOpen]=useState(false);
 const [priceLimit,setPriceLimit]=useState(12000);
 const [colour,setColour]=useState(0);
 const [draftColour,setDraftColour]=useState(0);
 const [colourNotice,setColourNotice]=useState("");
 const colourDragging=useRef(false);
 const colourTimer=useRef<ReturnType<typeof setTimeout>|null>(null);
 const [filterProducts,setFilterProducts]=useState<Product[]>([]);
 const filterCache=useRef(new Map<string,Product[]>());
 useEffect(()=>()=>{if(colourTimer.current)clearTimeout(colourTimer.current)},[]);
 useEffect(()=>{if(sliderMode!=="Colour"){colourDragging.current=false;if(colourTimer.current)clearTimeout(colourTimer.current);setDraftColour(colour)}},[sliderMode,colour]);
 const applyColour=()=>{if(colourTimer.current)clearTimeout(colourTimer.current);const chosen=colours[draftColour];if(!chosen)return;const matches=typedItems.filter(p=>p.price<=priceLimit&&(!style||styles.some(x=>x.key===style&&x.test(productText(p))))&&chosen.test.test(productText(p)));if(!matches.length){setColourNotice("No loaded products in "+chosen.label+". Choose another colour.");return}setColourNotice("");setNavOpen(false);chooseIndex(0);setFlipped(false);setZoom(null);setPreview("");setDetail(null);setDetailLoading(false);setColour(draftColour)};
 const colours=[{label:"All colours",test:/.*/},{label:"White / cream",test:/\b(white|cream|ivory|off-white)\b/i},{label:"Beige / taupe",test:/\b(beige|taupe|sand|oatmeal)\b/i},{label:"Brown",test:/\b(brown|tan|cognac|walnut)\b/i},{label:"Grey",test:/\b(gr[ae]y|charcoal|graphite)\b/i},{label:"Black",test:/\b(black|ebony)\b/i},{label:"Green",test:/\b(green|olive|sage)\b/i},{label:"Blue",test:/\b(blue|navy|teal)\b/i},{label:"Warm colours",test:/\b(red|pink|orange|yellow|burgundy|terracotta)\b/i}];
 const [saved,setSaved]=useState<string[]>([]);
 const [newsProducts,setNewsProducts]=useState<Product[]>([]);
 const [catalog,setCatalog]=useState<Product[]>(()=>products.filter(valid));
 const [nextPage,setNextPage]=useState(0);
 const [loadingMore,setLoadingMore]=useState(false);
 const [loadError,setLoadError]=useState(false);
 const loadingRef=useRef(false);
 const nextRef=useRef(0);
 const cursorRef=useRef("");
 const browseReadyAt=useRef(0);
 const moreRef=useRef(true);
 const [hasMore,setHasMore]=useState(true);
 const [toast,setToast]=useState("");
 const [scrubbing,setScrubbing]=useState(false);
 const zipper=useRef<HTMLDivElement>(null);
 const swipe=useRef<{x:number;y:number;at:number}|null>(null);
 const lastWheel=useRef(0);
 const [linkedProduct,setLinkedProduct]=useState("");
 const [linkReady,setLinkReady]=useState(false);
 const [returnToMosaic,setReturnToMosaic]=useState(false);
 const [returnToSaves,setReturnToSaves]=useState(false);
 const [returnToCollection,setReturnToCollection]=useState("");
 const backHref=returnToCollection||(returnToSaves?"/worlds?openSaves=1":returnToMosaic?"/worlds/mosaic":"/worlds");
 const filterIdentity=useRef(JSON.stringify([category,subtype,style,priceLimit,colour]));
 const [directProduct,setDirectProduct]=useState<Product|null>(null);
 useEffect(()=>{
  const params=new URLSearchParams(location.search),id=params.get("product")||"";
  setReturnToMosaic(params.get("return")==="mosaic");setReturnToSaves(params.get("return")==="saves");setLinkedProduct(id);
  setReturnToCollection(collectionBackHref(params));
  if(id){
   const candidates:unknown[]=[];
   try{candidates.push(JSON.parse(sessionStorage.getItem("ynot-find-product")||"null"))}catch{}
   try{const saved=JSON.parse(localStorage.getItem("ynot-mosaic-selected-product-v1")||"null");if(saved?.expires>Date.now())candidates.push(saved.product)}catch{}
   try{const saved=JSON.parse(sessionStorage.getItem("ynot-mosaic-return-v1")||"null");if(Array.isArray(saved?.products))candidates.push(saved.products.find((p:Product)=>p.id===id))}catch{}
   candidates.push(products.find(p=>p.id===id),showcaseProducts.find(p=>p.id===id));
   const p=candidates.find((value):value is Product=>{const x=value as Product;return !!x&&x.id===id&&valid(x)&&typeof x.sourceUrl==="string"&&x.sourceUrl.startsWith("https://")&&x.image.startsWith("https://")});
   // Saves contains complete snapshots, including products outside the loaded feed.
   let stored:Product|undefined;
   try{const rows=JSON.parse(localStorage.getItem(storageKey)||"[]"),s=Array.isArray(rows)?rows.find(x=>x&&typeof x==="object"&&String(x.id)===id):null;if(s&&typeof s.title==="string"&&s.title&&typeof s.image==="string"&&/^https?:\/\//i.test(s.image)&&!excludedStudioProduct(s)){
    const sourceUrl=typeof s.sourceUrl==="string"?s.sourceUrl:typeof s.url==="string"?s.url:"";
    const price=s.price==null||s.price===""?NaN:Number(s.price);
    stored={id,title:s.title,brand:typeof s.brand==="string"?s.brand:"Independent store",price:Number.isFinite(price)&&price>0?price:NaN,image:s.image,sourceUrl:/^https?:\/\//i.test(sourceUrl)?sourceUrl:"",category:typeof s.category==="string"&&s.category?s.category:p?.category||"all",currency:typeof s.currency==="string"?s.currency:undefined,source:typeof s.source==="string"?s.source:undefined,description:typeof s.description==="string"?s.description:undefined,images:Array.isArray(s.images)?s.images.filter((u:unknown):u is string=>typeof u==="string"&&/^https?:\/\//i.test(u)):undefined,variants:Array.isArray(s.variants)?s.variants:undefined};
   }}catch{}
   const selected=params.get("return")==="saves"&&stored?{...p,...stored,sourceUrl:stored.sourceUrl||p?.sourceUrl||"",category:stored.category==="all"?p?.category||"all":stored.category,price:Number.isFinite(stored.price)?stored.price:p?.price??NaN,description:stored.description||p?.description,images:stored.images?.length?stored.images:p?.images,variants:stored.variants?.length?stored.variants:p?.variants}:p||stored;
   if(selected){setDirectProduct(selected);if(valid(selected))setCatalog(old=>[selected,...old.filter(x=>x.id!==id)]);}

  }
  setLinkReady(true);
 },[]);

 const chooseIndex=(n:number|((previous:number)=>number))=>{setLinkedProduct("");setIndex(n)};

 const publishedCatalog=useMemo(()=>{
  const ids=new Set(catalog.map(p=>p.id));
  const published=showcaseProducts.filter(p=>valid(p)&&!ids.has(p.id)&&showcases[p.id]?.qualityStatus==="verified"&&photoIdentity(showcases[p.id]?.referenceImage||"")===photoIdentity(p.image));
  return [...catalog,...published];
 },[catalog,showcaseProducts,showcases]);
 const categoryItems=useMemo(()=>category==="news"?newsProducts:category==="all"?publishedCatalog:category==="featured"?publishedCatalog.filter(p=>Number(p.score||0)>=63).sort((a,b)=>Number(b.score||0)-Number(a.score||0)):publishedCatalog.filter(p=>normalizeCategory(p.category)===category),[category,publishedCatalog,newsProducts]);
 const typedItems=useMemo(()=>!subtype?categoryItems:categoryItems.filter(p=>matchesSubtype(p,subtype)),[categoryItems,subtype]);
 const sliderStyles=useMemo(()=>applicableStyles(category,subtype),[category,subtype]);
 const items=useMemo(()=>{const seen=new Set<string>();return (searchQuery?searchResults:[...typedItems,...filterProducts.filter(p=>(category==="all"||category==="featured"||normalizeCategory(p.category)===category)&&(!subtype||matchesSubtype(p,subtype)))]).filter(p=>valid(p)&&!seen.has(p.id)&&(seen.add(p.id),true)).filter(p=>(!style||styles.some(x=>x.key===style&&x.test(productText(p))))&&(priceLimit===12000||p.price<=priceLimit)&&(!colour||(colours[colour]?.test.test(productText(p))??true))).sort((a,b)=>{if(searchQuery||category==="news")return 0;const eligible=(p:Product)=>{const v=showcases[p.id];return v&&v.qualityStatus!=="rejected"&&(!v.referenceImage||photoIdentity(v.referenceImage)===photoIdentity(p.image))?v:undefined};const av=eligible(a),bv=eligible(b);return Number(!!bv)-Number(!!av)||(av&&bv?(Date.parse(bv.updatedAt||"")||0)-(Date.parse(av.updatedAt||"")||0):0)})},[showcases,typedItems,filterProducts,category,subtype,style,priceLimit,colour,searchQuery,searchResults]);
 const subOptions=useMemo(()=>primary(category).map(option=>({key:option.key,label:option.label,products:categoryItems.filter(p=>option.test(p.title))})).filter(x=>x.products.length>0),[category,categoryItems]);
 const styleOptions=useMemo(()=>[{key:"",label:"All styles",products:typedItems},...sliderStyles.map(x=>({key:x.key,label:x.label,products:typedItems.filter(p=>x.test(productText(p)))})).filter(x=>x.key===""||x.products.length>0)],[typedItems,sliderStyles]);
 const displayBubbles=useMemo(()=>{
  if(navStep==="categories")return tabs.map(tab=>({key:tab.key,label:tab.label,products:tab.key==="news"?newsProducts:tab.key==="all"?catalog:tab.key==="featured"?catalog.filter(p=>Number(p.score||0)>=63):catalog.filter(p=>normalizeCategory(p.category)===tab.key)}));
  if(navStep==="types")return subOptions;
  return styleOptions;
 },[navStep,catalog,subOptions,styleOptions,newsProducts]);
 const categoryScroll=useRef<HTMLDivElement>(null);
 useEffect(()=>{if(!navOpen)return;const el=categoryScroll.current;if(!el||displayBubbles.length<2||matchMedia("(prefers-reduced-motion: reduce)").matches)return;let frame=0,last=0,position=0,pausedUntil=0;const pause=()=>{pausedUntil=performance.now()+2200};const tick=(now:number)=>{const dt=last?Math.min(now-last,50):0;last=now;const second=el.children[displayBubbles.length] as HTMLElement|undefined;const first=el.children[0] as HTMLElement|undefined;const cycle=second&&first?second.offsetLeft-first.offsetLeft:0;if(now<pausedUntil||el.matches(":hover")||el.contains(document.activeElement)){position=el.scrollLeft}else if(cycle>0&&el.scrollWidth>el.clientWidth){position=(position+dt*.025)%cycle;el.scrollLeft=position}frame=requestAnimationFrame(tick)};el.addEventListener("pointerdown",pause);el.addEventListener("pointerup",pause);el.addEventListener("touchend",pause);el.addEventListener("wheel",pause);frame=requestAnimationFrame(tick);return()=>{cancelAnimationFrame(frame);el.removeEventListener("pointerdown",pause);el.removeEventListener("pointerup",pause);el.removeEventListener("touchend",pause);el.removeEventListener("wheel",pause)}},[navOpen,navStep,category,subtype,displayBubbles.length]);
 const linkedIndex=linkedProduct?items.findIndex(p=>p.id===linkedProduct):-1;
 const current=linkedProduct?(directProduct?.id===linkedProduct?directProduct:items[linkedIndex]):items[Math.max(0,Math.min(Number.isFinite(index)?index:0,items.length-1))];
 const candidate=current&&showcases[current.id]?.qualityStatus!=="rejected"?showcases[current.id]:undefined;
 const showcase=candidate?.referenceImage&&current&&photoIdentity(candidate.referenceImage)!==photoIdentity(current.image)?undefined:candidate;
 const [preview,setPreview]=useState("");
 const [zoom,setZoom]=useState<string|null>(null);
 const zoomTouch=useRef<number|null>(null);
 useEffect(()=>{if(!zoom)return;const close=(e:KeyboardEvent)=>{if(e.key==="Escape"){e.stopPropagation();setZoom(null)}};document.addEventListener("keydown",close);return()=>document.removeEventListener("keydown",close)},[zoom]);
 const [detail,setDetail]=useState<{id:string;description?:string;images?:string[];variants?:Variant[]}|null>(null);
 const [detailLoading,setDetailLoading]=useState(false);
 const detailCache=useRef(new Map<string,{id:string;description?:string;images?:string[];variants?:Variant[]}>());
 useEffect(()=>{
  if((!flipped&&!zoom)||!current)return;
  const id=current.id;const cached=detailCache.current.get(id);if(cached){setDetail(cached);setDetailLoading(false);return}
  const controller=new AbortController();let enrichedSuccessfully=false;
  const collect=(...values:unknown[]):string[]=>Array.from(new Set(values.flat(Infinity).filter((x):x is string=>typeof x==="string"&&/^https?:\/\//i.test(x))));
  const base={...current,url:current.sourceUrl,currency:current.currency||"EUR",source:current.source||"shopify"};
  let enriched:any=base;
  const publish=()=>{if(controller.signal.aborted)return;const images=collect(current.image,current.images,enriched.image,enriched.images,current.variants?.map(v=>[v.image,v.images]),Array.isArray(enriched.variants)?enriched.variants.map((v:any)=>[v.image,v.images]):[]);const result={id,description:enriched.description||current.description,images,variants:Array.isArray(enriched.variants)&&enriched.variants.length?enriched.variants:current.variants};setDetail(result);if(enrichedSuccessfully){detailCache.current.set(id,result);if(detailCache.current.size>50){const oldest=detailCache.current.keys().next().value;if(oldest!==undefined)detailCache.current.delete(oldest)}}};
  setDetailLoading(true);
  void (async()=>{
   try{
    const response=await fetch("/api/commerce/product/"+encodeURIComponent(id),{cache:"no-store",signal:controller.signal});
    const data=await response.json();
    if(response.ok&&data.product){enrichedSuccessfully=true;enriched={...base,...data.product,id,images:collect(base.image,base.images,data.product.image,data.product.images),price:base.price,currency:base.currency};publish()}
   }catch{}
   if(controller.signal.aborted)return;
   try{
    const response=await fetch("/api/commerce/product-link",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(enriched),cache:"no-store",signal:controller.signal});
    const data=await response.json();
    if(response.ok&&data.product){enrichedSuccessfully=true;const previous=enriched;enriched={...previous,...data.product,id,images:collect(previous.image,previous.images,data.product.image,data.product.images),price:base.price,currency:base.currency};}
   }catch{}
   publish();
   if(!controller.signal.aborted)setDetailLoading(false);
  })();
  return()=>controller.abort();
 },[flipped,current?.id,Boolean(zoom)]);
 const rawDescription=(detail?.id===current?.id?detail?.description:undefined)||current?.description;const description=typeof rawDescription==="string"?rawDescription:"";
 const structuredDescription=useMemo(()=>formatProductDescription(description,current?.title||"",current?.category||""),[description,current?.title,current?.category]);
 useEffect(()=>{setPreview("");setVideoZoom(false)},[current?.id]);
 const rawVariants=(detail?.id===current?.id?detail?.variants:undefined)||current?.variants||[];
 const variants=flipped&&Array.isArray(rawVariants)?rawVariants.filter(v=>v&&typeof v==="object").slice(0,12):[];
 const gallery=Array.from(new Set([current?.image,...(flipped&&Array.isArray(current?.images)?current.images.slice(0,12):[]),...(flipped&&detail?.id===current?.id&&Array.isArray(detail?.images)?detail.images.slice(0,12):[]),...variants.flatMap(v=>[v.image,...(Array.isArray(v.images)?v.images.slice(0,4):[])])].filter((u):u is string=>typeof u==="string"&&/^https:\/\//.test(u)))).slice(0,30);
 const pendingAlternative=useRef<string|null>(null);
 const currentIndex=linkedIndex>=0?linkedIndex:Math.min(index,Math.max(0,items.length-1));
 const gridKey=JSON.stringify([category,subtype,style,priceLimit,colour,searchQuery,searchScope]);
 useEffect(()=>{if(!gridView)return;setGridLimit(n=>Math.max(n,Math.ceil((currentIndex+1)/48)*48));const frame=requestAnimationFrame(()=>{if(gridScroll.current)gridScroll.current.scrollTop=gridPositions.current.get(gridKey)||0});return()=>cancelAnimationFrame(frame)},[gridView,gridKey]);
 const toggleGrid=()=>{setFlipped(false);setNavOpen(false);setSearchOpen(false);if(gridView&&gridScroll.current)gridPositions.current.set(gridKey,gridScroll.current.scrollTop);setGridView(v=>!v)};
 const setSafeIndex=useCallback((next:number)=>{setLinkedProduct("");setIndex(Math.max(0,Math.min(items.length-1,Math.round(next))))},[items.length]);
 useEffect(()=>{const refresh=()=>{try{const value=JSON.parse(localStorage.getItem(storageKey)||"[]");if(Array.isArray(value))setSaved(value.map(x=>typeof x==="string"?x:x&&typeof x.id==="string"?x.id:"").filter(Boolean))}catch{}};refresh();window.addEventListener("ynot:saves-changed",refresh);window.addEventListener("storage",refresh);return()=>{window.removeEventListener("ynot:saves-changed",refresh);window.removeEventListener("storage",refresh)}},[]);
 // Only reset on an actual filter change, never during initial hydration.
 useEffect(()=>{const key=JSON.stringify([category,subtype,style,priceLimit,colour]);if(key===filterIdentity.current)return;filterIdentity.current=key;if(restorePosition.current?.category!==category)chooseIndex(0)},[category,subtype,style,priceLimit,colour]);
 useEffect(()=>{const target=restorePosition.current;if(!target||target.category!==category)return;const found=items.findIndex(p=>p.id===target.id);if(found>=0){chooseIndex(found);restorePosition.current=null}},[category,items]);
 useEffect(()=>{if(!pendingAlternative.current)return;const found=items.findIndex(p=>p.id===pendingAlternative.current);if(found>=0){pendingAlternative.current=null;setLinkedProduct(items[found].id);setIndex(found)}},[items]);

 const browseFailures=useRef(0),browseRestarted=useRef(false);
 const loadMore=useCallback(async()=>{
  if(loadingRef.current||!moreRef.current||browseReadyAt.current>Date.now())return;
  loadingRef.current=true;setLoadingMore(true);setLoadError(false);
  const page=nextRef.current;
  try{
   const response=await fetch(studioCatalogueUrl(new URLSearchParams({page:String(page),cursor:cursorRef.current})),{signal:AbortSignal.timeout(35000)});
   if(response.status===400&&cursorRef.current&&!browseRestarted.current){browseRestarted.current=true;nextRef.current=0;cursorRef.current="";browseReadyAt.current=Date.now()+1000;setNextPage(n=>n+1);return}
   if(!response.ok){browseFailures.current++;browseReadyAt.current=Date.now()+Math.max(2000,Number(response.headers.get("Retry-After"))*1000||Math.min(60000,2000*2**Math.min(browseFailures.current,5)));if(response.status===429||browseFailures.current<3){setNextPage(n=>n+1);return}throw new Error("CATALOG_UNAVAILABLE")}
   const data=await response.json() as StudioPage;browseFailures.current=0;
   browseReadyAt.current=Date.now()+studioDelay(data.retryAfterMs);
   const incoming=(Array.isArray(data.products)?data.products:[]).filter(valid);
   setCatalog(previous=>{const keys=new Set(previous.map(p=>p.id));const titles=new Set(previous.map(p=>(p.title+"|"+p.brand).toLowerCase().replace(/[^a-z0-9]/g,"")));const fresh=incoming.filter(p=>{const key=(p.title+"|"+p.brand).toLowerCase().replace(/[^a-z0-9]/g,"");if(keys.has(p.id)||titles.has(key))return false;keys.add(p.id);titles.add(key);return true});return [...previous,...fresh]});
   nextRef.current=data.nextPage??page+1;cursorRef.current=data.nextCursor||"";moreRef.current=Boolean(data.hasMore);setNextPage(n=>n+1);setHasMore(moreRef.current);
  }catch{setLoadError(true)}
  finally{loadingRef.current=false;setLoadingMore(false)}
 },[]);
 useEffect(()=>{const timer=window.setTimeout(()=>void loadMore(),80);return()=>clearTimeout(timer)},[loadMore]);
 useEffect(()=>{if(searchQuery||motionOpen||flipped||!hasMore||loadingMore||loadError||category!=="all"&&category!=="featured")return;if((gridView?items.length-gridLimit:items.length-currentIndex)>96&&catalog.length>=180)return;const timer=window.setTimeout(()=>void loadMore(),Math.max(browseReadyAt.current-Date.now(),items.length-currentIndex<24?100:800));return()=>clearTimeout(timer)},[items.length,catalog.length,currentIndex,category,hasMore,loadingMore,loadError,loadMore,nextPage,motionOpen,searchQuery,gridView,gridLimit,flipped]);
 useEffect(()=>{if(!toast)return;const t=window.setTimeout(()=>setToast(""),2500);return()=>clearTimeout(t)},[toast]);
 const upcoming=items[currentIndex+1];const upcomingImage=upcoming?.image||"";
 const upcomingShowcase=upcoming?showcases[upcoming.id]:undefined;
 const upcomingVideo=upcomingShowcase&&upcomingShowcase.qualityStatus!=="rejected"&&(!upcomingShowcase.referenceImage||photoIdentity(upcomingShowcase.referenceImage)===photoIdentity(upcomingImage))?upcomingShowcase.videoUrl:"";
 const lookaheadImages=JSON.stringify(items.slice(Math.max(0,currentIndex-1),currentIndex+5).filter(p=>p.id!==current?.id).map(p=>p.image));
 useEffect(()=>{
  if(motionOpen||gridView||flipped||navOpen)return;
  const urls=JSON.parse(lookaheadImages) as string[];
  // Warm the next four cards and the previous card immediately, not after a swipe.
  const images=urls.filter(u=>/^https:\/\//.test(u)).map((url,i)=>{const image=new Image();image.decoding="async";image.fetchPriority=i<2?"auto":"low";image.src=studioImage(url,1200);return image});
  let video:HTMLVideoElement|undefined;
  const timer=window.setTimeout(()=>{if(upcomingVideo){video=document.createElement("video");video.preload="metadata";video.muted=true;video.src=upcomingVideo;video.load()}},250);
  return()=>{clearTimeout(timer);void images;if(video){video.removeAttribute("src");video.load()}};
 },[lookaheadImages,upcomingVideo,motionOpen,gridView,flipped,navOpen]);
 const save=()=>{
  if(!current)return;
  let list:Array<Record<string,unknown>>=[];
  try{const stored=JSON.parse(localStorage.getItem(storageKey)||"[]");if(Array.isArray(stored))list=stored.filter(x=>x&&typeof x==="object")}catch{}
  const exists=list.some(p=>String(p.id)===current.id);
  const item={id:current.id,title:current.title,brand:current.brand,price:Number.isFinite(current.price)?current.price:null,currency:current.currency||"EUR",image:current.image,images:gallery,url:current.sourceUrl,source:current.source||"shopify-global-catalog",category:current.category,description,variants:rawVariants,section:"Studio",sections:["Studio"],badge:"Saved from Studio",note:"Saved from YNOT Studio interior catalogue"};
  const next=exists?list.filter(p=>String(p.id)!==current.id):[item,...list];
  try{localStorage.setItem(storageKey,JSON.stringify(next));localStorage.setItem("ynot-saved-products",JSON.stringify(next.map(p=>p.id)))}catch{}
  setSaved(next.map(p=>String(p.id)));window.dispatchEvent(new Event("ynot:saves-changed"));
  setToast(exists?"Removed from Saves":"Saved");
 };
 const share=async()=>{if(!current)return;const url=window.location.origin+"/worlds/studio?product="+encodeURIComponent(current.id);try{if(navigator.share)await navigator.share({title:current.title,url});else{await navigator.clipboard.writeText(url);setToast("Link copied")}}catch{}};
 // The selected ID remains authoritative while catalogue/showcase data reorders the feed.
 const selectionRef=useRef<AbortController|null>(null);
 const expandSelection=async(cat:Category,sub:string,variation:string)=>{
 selectionRef.current?.abort();
 if(cat==="all"||cat==="featured")return;
 const controller=new AbortController();selectionRef.current=controller;
 const label=primary(cat).find(x=>x.key===sub)?.label||"";
 const extra=styles.find(x=>x.key===variation)?.label||"";
 const term=[extra,label].filter(Boolean).join(" ");
 let page=0,cursor="";
 setFilterLoading(true);setFilterError("");
 try{
  while(!controller.signal.aborted){
   const params=new URLSearchParams({category:cat,term,page:String(page),cursor});
   const res=await fetch(studioCatalogueUrl(params),{signal:controller.signal});if(!res.ok)throw Error("Catalogue unavailable");
   const data=await res.json() as StudioPage;
   if(controller.signal.aborted)return;
   const append=cat==="news"?setNewsProducts:setCatalog;append(prev=>{const ids=new Set(prev.map(p=>p.id));return [...prev,...(Array.isArray(data.products)?data.products:[]).filter(p=>valid(p)&&!ids.has(p.id)&&(ids.add(p.id),true))]});
   if(!data.hasMore)break;
   const next=data.nextPage??page+1,nextCursor=data.nextCursor||"";if(next===page&&nextCursor===cursor)break;page=next;cursor=nextCursor;
   await studioWait(Math.max(650,studioDelay(data.retryAfterMs)),controller.signal);
  }
 }catch{if(!controller.signal.aborted)setFilterError("Catalogue loading interrupted. Re-select the category to retry.")}
 finally{if(!controller.signal.aborted)setFilterLoading(false)}
 };
 useEffect(()=>()=>selectionRef.current?.abort(),[]);
 useEffect(()=>{const selected=new URLSearchParams(window.location.search).get("product");if(selected){setCategory("all");setSubtype("");setNavStep("categories")}else void 0},[]);
 const onBubbleSelect=(key:string)=>{
  if(searchQuery)clearSearch();
  if(navStep==="categories"){
   const next=key as Category;
   restorePosition.current=null;setSlideDirection(null);setCategory(next);setSubtype("");setStyle("");
   setNavStep(next==="all"||next==="featured"||next==="news"?"categories":"types");if(next==="all"||next==="featured"||next==="news")setNavOpen(false);void expandSelection(next,"","");
  }else if(navStep==="types"){
   setSubtype(key);setStyle("");setNavStep("styles");void expandSelection(category,key,"");
  }else{
   setStyle(key);setNavOpen(false);void expandSelection(category,subtype,key);
  }
  chooseIndex(0);
 };
 const backLevel=()=>{
  if(navStep==="styles"){setStyle("");setSubtype("");setNavStep("types")}
  else if(navStep==="types"){setCategory("all");setSubtype("");setStyle("");setPriceLimit(12000);if(colourTimer.current)clearTimeout(colourTimer.current);colourDragging.current=false;setColour(0);setDraftColour(0);setNavStep("categories")}
  chooseIndex(0);
 };
 const selectFromPoint=(clientY:number)=>{const el=zipper.current;if(!el)return;const b=el.getBoundingClientRect();const percent=Math.min(1,Math.max(0,(clientY-b.top)/b.height));setSafeIndex(percent*(items.length-1))};
 const onZipperDown=(e:React.PointerEvent<HTMLDivElement>)=>{e.preventDefault();e.stopPropagation();setScrubbing(true);e.currentTarget.setPointerCapture(e.pointerId);selectFromPoint(e.clientY)};
 const onZipperMove=(e:React.PointerEvent<HTMLDivElement>)=>{if(scrubbing)selectFromPoint(e.clientY)};
 const onZipperUp=(e:React.PointerEvent<HTMLDivElement>)=>{setScrubbing(false);if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId)};
 const categoryOrder=tabs.map(t=>t.key);
 const adjacent=(cat:Category,step:number)=>categoryOrder[(Math.max(0,categoryOrder.indexOf(cat))+step+categoryOrder.length)%categoryOrder.length];
 useEffect(()=>{
  if(searchQuery||flipped||motionOpen||gridView||loadingMore||filterLoading||browseReadyAt.current>Date.now())return;
  const controller=new AbortController();
  const timer=window.setTimeout(()=>{for(const cat of [adjacent(category,-1),adjacent(category,1)]){
   if(cat==="all"||cat==="featured"||cat==="news"||neighbourCache.current.has(cat))continue;
   void fetch(studioCatalogueUrl(new URLSearchParams({category:cat,light:"1"})),{signal:controller.signal}).then(async r=>{if(!r.ok)throw Error("Preload failed");const d=await r.json();if(controller.signal.aborted)return;const incoming:Product[]=(Array.isArray(d.products)?d.products:[]).filter(valid);setCatalog(prev=>{const ids=new Set(prev.map(p=>p.id));return [...prev,...incoming.filter(p=>!ids.has(p.id)&&(ids.add(p.id),true))]});for(const p of incoming.slice(0,2)){const im=new Image();im.decoding="async";im.fetchPriority="low";im.src=p.image}neighbourCache.current.add(cat)}).catch(()=>{});
  }},2000);
  return()=>{clearTimeout(timer);controller.abort()};
 },[category,searchQuery,flipped,motionOpen,gridView,loadingMore]);
 const selectCategory=(next:Category,step:number)=>{
  if(searchQuery){clearSearch();}
  if(current)categoryPositions.current.set(category,current.id);
  const remembered=categoryPositions.current.get(next);
  restorePosition.current=remembered?{category:next,id:remembered}:null;
  setSlideDirection(step>0?"left":"right");setSlideSerial(n=>n+1);setCategory(next);setSubtype("");setStyle("");setColour(0);setDraftColour(0);setPriceLimit(12000);setSliderMode("Browse");setNavStep("categories");setNavOpen(false);setFlipped(false);chooseIndex(0);void expandSelection(next,"","");
 };
 const slideCategory=(step:number)=>selectCategory(adjacent(category,step),step);
 const onStageDown=(e:React.PointerEvent<HTMLElement>)=>{if(gridView||flipped||(e.target as HTMLElement).closest("button,a,input,.studio-glass-nav,.studio-smart-slider,.studio-tools-panel"))return;swipe.current={x:e.clientX,y:e.clientY,at:Date.now()}};
 const onStageUp=(e:React.PointerEvent<HTMLElement>)=>{const start=swipe.current;swipe.current=null;if(!start)return;const dy=e.clientY-start.y;const dx=e.clientX-start.x;if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.25){slideCategory(dx<0?1:-1)}else if(Math.abs(dy)>52&&Math.abs(dy)>Math.abs(dx)){setNavOpen(false);setFlipped(false);setSafeIndex(currentIndex+(dy<0?1:-1))}else if(Math.hypot(dx,dy)<12&&(e.target as HTMLElement).closest(".studio-glass-card"))setFlipped(v=>!v)};
 const onWheel=(e:React.WheelEvent<HTMLElement>)=>{if(gridView||(e.target as HTMLElement).closest(".studio-project-panel,.studio-zip,.studio-bubble-browser,.studio-desktop-category,.studio-glass-nav,.studio-smart-slider,.studio-side-search,.studio-reverse-sections"))return;const horizontal=Math.abs(e.deltaX)>Math.abs(e.deltaY)*1.15||e.shiftKey;const delta=horizontal?(Math.abs(e.deltaX)>8?e.deltaX:e.deltaY):e.deltaY;if(Math.abs(delta)<12)return;const now=Date.now();if(now-lastWheel.current<360)return;lastWheel.current=now;if(horizontal){if(!flipped)slideCategory(delta>0?1:-1);return}setNavOpen(false);setSafeIndex(currentIndex+(delta>0?1:-1))};
 const [filterLoading,setFilterLoading]=useState(false);
 const [filterError,setFilterError]=useState("");
 useEffect(()=>{
  setFilterProducts([]);
   if(!style||colour){setFilterLoading(false);setFilterError("");return}
  const controller=new AbortController();
  setFilterLoading(true);setFilterError("");
  const colourTerms=["","cream white","beige taupe","brown","grey","black","green","blue","terracotta red"];
  const styleTerm=styles.find(x=>x.key===style)?.label||"";
  const cat=category==="all"||category==="featured"?"home":category;
  const base=primary(cat).find(x=>x.key===subtype)?.label||cat;
  const term=[colourTerms[colour],styleTerm,base].filter(Boolean).join(" ");
   const cacheKey=cat+"|"+term;const cached=filterCache.current.get(cacheKey);if(cached){setFilterProducts(cached);setFilterLoading(false);return}
  const timer=window.setTimeout(async()=>{try{
   const response=await fetch(studioCatalogueUrl(new URLSearchParams({category:cat,term,light:"1"})),{signal:controller.signal});
   if(!response.ok)throw Error("Catalogue search unavailable");
   const data=await response.json();
   if(controller.signal.aborted)return;
   const fresh=(Array.isArray(data.products)?data.products:[]).filter(valid);
   const limited=fresh;filterCache.current.set(cacheKey,limited);if(filterCache.current.size>12){const oldest=filterCache.current.keys().next().value;if(oldest!==undefined)filterCache.current.delete(oldest)}setFilterProducts(limited);
  }catch{if(!controller.signal.aborted)setFilterError("Could not load additional matches. Change the filter to retry.")}
  finally{if(!controller.signal.aborted)setFilterLoading(false)}},450);
  return()=>{clearTimeout(timer);controller.abort()}
 },[category,subtype,style,colour]);
 const submitSearch=(e:React.FormEvent)=>{e.preventDefault();const query=searchDraft.trim();if(!query)return;selectionRef.current?.abort();setFilterLoading(false);searchJob.current?.controller.abort();searchJob.current={query,scope:searchScope,page:0,cursor:"",more:true,busy:false,controller:new AbortController()};setSearchQuery(query);setSearchResults([]);setSearchMore(true);setSearchOpen(false);setNavOpen(false);setFlipped(false);setStyle("");setColour(0);setDraftColour(0);setPriceLimit(12000);setSliderMode("Browse");chooseIndex(0);void loadSearch()};
 useEffect(()=>{const params=new URLSearchParams(window.location.search);if(params.get("view")==="grid")setGridView(true);const ids=(params.get("tags")||"").split(",").slice(0,6);if(!selectedTagTerms(ids).length)return;const labels=discoveryTags.flatMap(g=>g.tags.filter(t=>ids.includes(t[0])).map(t=>t[1]));const query=labels.join(" + ");searchJob.current?.controller.abort();searchJob.current={query,scope:"all",page:0,cursor:"",more:true,busy:false,controller:new AbortController(),tags:ids.join(",")};setCategory("all");setSubtype("");setNavStep("categories");setSearchQuery(query);setSearchResults([]);setSearchMore(true);chooseIndex(0);void loadSearch()},[loadSearch]);
 useEffect(()=>{if(!searchQuery||!searchMore||searchBusy||searchError||motionOpen)return;const timer=window.setTimeout(()=>void loadSearch(),items.length-currentIndex<36?100:800);return()=>clearTimeout(timer)},[searchQuery,searchMore,searchBusy,searchError,items.length,currentIndex,loadSearch,motionOpen]);
 const searchHeader=<button type="button" className="studio-glass-nav-toggle" aria-expanded={navOpen} onClick={()=>{setSearchOpen(false);setNavOpen(v=>!v);setFlipped(false)}}>{searchQuery||(subtype?primary(category).find(x=>x.key===subtype)?.label||subtype:category==="all"?"YNOT STUDIO":tabs.find(t=>t.key===category)?.label||"YNOT STUDIO")}</button>;
 const searchControls=<div className="studio-side-search" onPointerDown={e=>e.stopPropagation()} onPointerUp={e=>e.stopPropagation()} onWheel={e=>e.stopPropagation()}><button type="button" className="studio-side-search-trigger" aria-label="Search products" aria-expanded={searchOpen} onClick={()=>{setNavOpen(false);setSearchScope(category==="featured"||category==="news"?"all":category);setSearchOpen(v=>!v)}}>{searchOpen?<X size={20}/>:<Search size={20}/>}</button>{searchQuery&&!searchOpen&&<button type="button" className="studio-side-clear" aria-label="Clear search" onClick={()=>{clearSearch();chooseIndex(0)}}><X size={13}/></button>}{searchOpen&&<form className="studio-search-form" onSubmit={submitSearch}><div><Search size={17}/><input ref={searchInput} value={searchDraft} onChange={e=>setSearchDraft(e.target.value)} placeholder="Discover anything..." aria-label="Search Shopify products"/><button type="submit">Find</button></div><div className="studio-search-scopes"><button type="button" aria-pressed={searchScope==="all"} onClick={()=>setSearchScope("all")}>All products</button>{category!=="all"&&category!=="featured"&&category!=="news"&&<button type="button" aria-pressed={searchScope===category} onClick={()=>setSearchScope(category)}>{tabs.find(t=>t.key===category)?.label}</button>}</div></form>}</div>;
 const productGrid=<div ref={gridScroll} className="studio-product-grid-scroll" onPointerDown={e=>e.stopPropagation()} onPointerUp={e=>e.stopPropagation()} onWheel={e=>e.stopPropagation()} onScroll={e=>{const el=e.currentTarget;gridPositions.current.set(gridKey,el.scrollTop);if(el.scrollHeight-el.scrollTop-el.clientHeight<700){setGridLimit(n=>Math.min(items.length+48,n+48));if(searchQuery)void loadSearch();else if(category==="all"||category==="featured")void loadMore()}}}>
 <div className="studio-product-grid">{items.slice(0,gridLimit).map((p,i)=><MasonryTile key={p.id} label={p.title+" "+money(p.price)} onClick={()=>{if(gridScroll.current)gridPositions.current.set(gridKey,gridScroll.current.scrollTop);chooseIndex(i);setFlipped(false);setGridView(false)}}><div className="studio-grid-photo">{showcases[p.id]?.qualityStatus==="verified"&&photoIdentity(showcases[p.id]?.referenceImage||"")===photoIdentity(p.image)?<GridShowcaseVideo key={showcases[p.id].videoUrl} media={showcases[p.id]} product={p}/>:<img src={studioImage(p.image,640)} alt="" loading={i<6?"eager":"lazy"} fetchPriority={i<4?"high":"auto"} decoding="async" draggable={false}/>}</div><span className="studio-grid-product-name">{p.title}</span><strong>{p.source==="ynot-saved-catalogue"?"~ ":""}{money(p.price)}</strong></MasonryTile>)}</div>
 {items.length>gridLimit&&<button type="button" className="studio-grid-more" onClick={()=>setGridLimit(n=>n+48)}>Show more products</button>}
 {(searchBusy||filterLoading||loadingMore)&&<p className="studio-grid-status" role="status">Finding more products…</p>}
 {searchError&&<button type="button" className="studio-grid-more" onClick={()=>void loadSearch()}>Retry search</button>}
 {loadError&&!searchQuery&&(category==="all"||category==="featured")&&<button type="button" className="studio-grid-more" onClick={()=>void loadMore()}>Retry loading products</button>}
 </div>;
 const smartSlider=(<div className="studio-catalog-scrub studio-smart-slider" onPointerDown={e=>e.stopPropagation()} onPointerUp={e=>e.stopPropagation()} onWheel={e=>e.stopPropagation()}><div className="studio-slider-modes">{(["Browse","Price","Colour","Style"] as const).map(m=><button type="button" key={m} aria-pressed={sliderMode===m} onClick={()=>setSliderMode(m)}>{m}</button>)}<button type="button" onClick={()=>setMotionOpen(true)}>Motion</button></div><div className="studio-browse-value-row"><span className="studio-slider-value">{sliderMode==="Browse"?`${items.length?currentIndex+1:0} / ${items.length}`:sliderMode==="Price"?priceLimit===12000?"Any price":"Under "+money(priceLimit):sliderMode==="Colour"?(colours[draftColour]?.label||"All colours"):styles.find(x=>x.key===style)?.label||"All styles"}</span><button type="button" className="studio-grid-toggle" aria-label={gridView?"Switch to swipe view":"Switch to grid view"} aria-pressed={gridView} onClick={toggleGrid}>{gridView?<Square size={19}/>:<Grid2X2 size={19}/>}</button></div><input onPointerDown={e=>{e.stopPropagation()}} onPointerUp={e=>{e.stopPropagation()}} aria-label={sliderMode+" slider"} type="range" min={sliderMode==="Price"?50:0} max={sliderMode==="Browse"?Math.max(1,items.length-1):sliderMode==="Price"?12000:sliderMode==="Colour"?colours.length-1:sliderStyles.length} step={sliderMode==="Price"?50:1} value={sliderMode==="Browse"?currentIndex:sliderMode==="Price"?priceLimit:sliderMode==="Colour"?draftColour:Math.max(0,sliderStyles.findIndex(x=>x.key===style)+1)} onChange={e=>{const n=Number(e.target.value);if(sliderMode==="Browse")setSafeIndex(n);else if(sliderMode==="Price")setPriceLimit(n);else if(sliderMode==="Colour"){const safe=Number.isFinite(n)?Math.max(0,Math.min(colours.length-1,Math.round(n))):0;setDraftColour(safe);setColourNotice("");}else setStyle(sliderStyles[n-1]?.key||"")}}/>{sliderMode==="Colour"&&draftColour!==colour&&<button type="button" className="studio-slider-reset" onClick={applyColour}>Apply colour</button>}{sliderMode==="Colour"&&colourNotice&&<small role="status" style={{fontSize:11,color:"#fff",textAlign:"center"}}>{colourNotice}</small>}<button className="studio-slider-reset" onClick={()=>{setPriceLimit(12000);if(colourTimer.current)clearTimeout(colourTimer.current);colourDragging.current=false;setColour(0);setDraftColour(0);setStyle("");setSliderMode("Browse")}}>Reset filters</button></div>);
 // The adjacent categories are always available on a desktop, not just
 // when the top navigation pill is expanded. Photos come from real loaded
 // catalogue products; an empty category retains its labelled arrow.
 const desktopCategories=<div className="studio-desktop-category-navigation" aria-label="Switch Studio category">
 {([-1,1] as const).map(step=>{const key=adjacent(category,step),label=tabs.find(t=>t.key===key)?.label||key,itemsForCategory=key==="news"?newsProducts:key==="all"?catalog:key==="featured"?catalog.filter(p=>Number(p.score||0)>=63):catalog.filter(p=>normalizeCategory(p.category)===key);const remembered=categoryPositions.current.get(key);const preview=itemsForCategory.find(p=>p.id===remembered)||itemsForCategory[0];return <button key={key} type="button" className={"studio-desktop-category "+(step<0?"studio-category-prev":"studio-category-next")} aria-label={(step<0?"Previous category: ":"Next category: ")+label} onPointerDown={e=>e.stopPropagation()} onPointerUp={e=>e.stopPropagation()} onWheel={e=>e.stopPropagation()} onClick={()=>slideCategory(step)}>{preview?.image&&<img src={studioImage(preview.image,420)} alt="" loading="lazy" decoding="async" draggable={false} onError={e=>{e.currentTarget.style.visibility="hidden"}}/>}<span className="studio-desktop-category-label">{step<0?<ChevronLeft size={22}/>:<ChevronRight size={22}/>}<span>{label}</span></span></button>})}
 </div>;
 if(!linkReady||(linkedProduct&&!current))return <main className="studio-stage studio-glass-stage studio-filter-empty"><header className="studio-glass-header"><Link href={backHref} replace={Boolean(returnToCollection)} aria-label="Back"><ArrowLeft size={22}/></Link></header><div className="studio-empty-filter-message"><p role="status">{linkReady&&(returnToCollection||returnToMosaic||returnToSaves||loadError||!hasMore)?"The selected product could not be restored. Return to "+(returnToCollection?"your collection":returnToSaves?"Saves":returnToMosaic?"Mosaic":"Worlds")+" and select it again.":"Opening your selected product…"}</p>{linkReady&&loadError&&<button type="button" onClick={()=>void loadMore()}>Retry</button>}{linkReady&&<button type="button" onClick={()=>chooseIndex(0)}>Browse Studio</button>}</div></main>;
 if(motionOpen)return <StudioMotion category={category} subtype={subtype} products={items.slice(0,4)} onClose={()=>setMotionOpen(false)} onSelect={id=>{const i=items.findIndex(p=>p.id===id);if(i>=0){setLinkedProduct(items[i].id);setIndex(i)}setFlipped(false);setMotionOpen(false)}}/>;
 if(!current)return <main className="studio-stage studio-glass-stage studio-filter-empty"><nav ref={navRef} className="studio-glass-nav" data-open={navOpen} aria-label="Studio categories and search" onPointerDown={e=>e.stopPropagation()} onPointerUp={e=>e.stopPropagation()} onWheel={e=>e.stopPropagation()}>
 {searchHeader}
 {navOpen&&<div className="studio-glass-nav-panel">
 {navStep!=="categories"&&<div className="studio-glass-nav-level"><button type="button" onClick={backLevel} aria-label="Previous category level"><ArrowLeft size={16}/></button><span>{navStep==="types"?tabs.find(t=>t.key===category)?.label:subtype.replaceAll("-"," ")}</span><button type="button" onClick={()=>{setCategory("all");setSubtype("");setStyle("");setNavStep("categories");chooseIndex(0);setFlipped(false);setNavOpen(false)}}>All</button></div>}
 <div className="studio-glass-nav-scroll" ref={categoryScroll} key={navStep+category+subtype}>{(displayBubbles.length>1?[...displayBubbles,...displayBubbles,...displayBubbles]:displayBubbles).map((option,i)=><button type="button" className="studio-glass-nav-choice" key={option.key+"-"+i} tabIndex={i>=displayBubbles.length?-1:0} onClick={()=>{setFlipped(false);onBubbleSelect(option.key)}}><span>{option.products[0]?.image?<img src={option.products[0].image} alt="" loading="lazy"/>:option.label.slice(0,1)}</span><small>{option.label}</small></button>)}</div>
 {navStep==="types"&&<button type="button" className="studio-glass-nav-all" onClick={()=>setNavOpen(false)}>View all {tabs.find(t=>t.key===category)?.label} products</button>}
 </div>}
 </nav>{searchControls}{desktopCategories}<header className="studio-glass-header"><Link href={backHref} replace={Boolean(returnToCollection)} aria-label="Back"><ArrowLeft size={22}/></Link></header><div className="studio-empty-filter-message"><p>{searchBusy||filterLoading||loadingMore?"Finding matching products…":category==="news"?"Discovering new products…":searchQuery?"No matching products found.":"No loaded products match these filters."}</p>{(searchError||filterError)&&<small>{searchError||filterError}</small>}{searchError&&<button onClick={()=>void loadSearch()}>Retry search</button>}{searchQuery&&<button onClick={clearSearch}>Clear search</button>}<button onClick={()=>{setPriceLimit(12000);if(colourTimer.current)clearTimeout(colourTimer.current);colourDragging.current=false;setColour(0);setDraftColour(0);setStyle("");setSliderMode("Browse")}}>Reset filters</button><button onClick={()=>{setCategory("all");setSubtype("");setStyle("");setPriceLimit(12000);if(colourTimer.current)clearTimeout(colourTimer.current);colourDragging.current=false;setColour(0);setDraftColour(0);setNavStep("categories")}}>All products</button></div>{smartSlider}</main>;
 const matchingWorld=normalizeCategory(current.category);
 const worldIds:Record<string,string>={home:"home-interiors",fashion:"fashion",beauty:"beauty",tech:"tech",fitness:"fitness",jewelry:"jewelry",kitchen:"kitchen",outdoor:"outdoor",pets:"pets",travel:"travel",kids:"baby-kids",auto:"automotive",electric:"electric",sports:"sports"};
 const selectedWorld=worldIds[matchingWorld]||"home-interiors";
 const taxonomyWorld=YNOT_VISUAL_WORLDS.find(w=>w.id===selectedWorld);
 const productWords=(current.title||"").toLowerCase();
 const taxonomyCandidates=matchingWorld==="home"?[]:taxonomyWorld?.categories.flatMap(c=>c.subcategories.map(s=>({category:c.id,subcategory:s.id,term:String(s.queries?.[0]||s.title||"")})))||[];
 const bestPath=taxonomyCandidates.map(p=>({...p,hit:p.term.toLowerCase().split(/\s+/).filter(w=>w.length>3&&productWords.includes(w)).length})).sort((a,b)=>b.hit-a.hit)[0];
 const categoryPath=matchingWorld==="home"?(current.category==="lighting"||/chandelier|lamp|light/i.test(current.title)?"lighting/chandeliers":current.category==="chairs"||/chair/i.test(current.title)?"living/armchairs":/sofa|couch|loveseat/i.test(current.title)?"living/sofas":"living/coffee-tables"):(bestPath?bestPath.category+"/"+bestPath.subcategory:null);
 const masonryParams=new URLSearchParams({studio:"1",product:current.id,title:current.title,brand:current.brand||"",image:current.image,price:String(current.price),url:current.sourceUrl||"",description:typeof current.description==="string"?current.description.slice(0,600):"",origin:"studio"});
 const masonryHref=categoryPath?"/worlds/"+selectedWorld+"/"+categoryPath+"?"+masonryParams.toString():"/worlds/studio?product="+encodeURIComponent(current.id);
 const progress=items.length>1?currentIndex/(items.length-1):0;
 return <main className="studio-stage studio-glass-stage" tabIndex={0} aria-label="YNOT Studio product gallery" onPointerDown={onStageDown} onPointerUp={onStageUp} onPointerCancel={()=>{swipe.current=null}} onWheel={onWheel} onKeyDown={e=>{if(gridView||(e.target as HTMLElement).closest("button,a,input"))return;if(e.key==="ArrowDown"){e.preventDefault();setSafeIndex(currentIndex+1)}else if(e.key==="ArrowUp"){e.preventDefault();setSafeIndex(currentIndex-1)}else if(e.key==="ArrowLeft"){e.preventDefault();slideCategory(-1)}else if(e.key==="ArrowRight"){e.preventDefault();slideCategory(1)}else if(e.key==="Escape")setFlipped(false)}}>
 {searchControls}
 
 <header className="studio-glass-header"><Link href={backHref} replace={Boolean(returnToCollection)} aria-label={returnToCollection?"Back to Collection":returnToSaves?"Back to Saves":returnToMosaic?"Back to Mosaic":"Back to Worlds"}><ArrowLeft size={22}/></Link><i/></header>
 <nav ref={navRef} className="studio-glass-nav" data-open={navOpen} aria-label="Studio categories and search" onPointerDown={e=>e.stopPropagation()} onPointerUp={e=>e.stopPropagation()} onWheel={e=>e.stopPropagation()}>
 {searchHeader}
 {navOpen&&<div className="studio-glass-nav-panel">
 {navStep!=="categories"&&<div className="studio-glass-nav-level"><button type="button" onClick={backLevel} aria-label="Previous category level"><ArrowLeft size={16}/></button><span>{navStep==="types"?tabs.find(t=>t.key===category)?.label:subtype.replaceAll("-"," ")}</span><button type="button" onClick={()=>{setCategory("all");setSubtype("");setStyle("");setNavStep("categories");chooseIndex(0);setFlipped(false);setNavOpen(false)}}>All</button></div>}
 <div className="studio-glass-nav-scroll" ref={categoryScroll} key={navStep+category+subtype}>{(displayBubbles.length>1?[...displayBubbles,...displayBubbles,...displayBubbles]:displayBubbles).map((option,i)=><button type="button" className="studio-glass-nav-choice" key={option.key+"-"+i} tabIndex={i>=displayBubbles.length?-1:0} onClick={()=>{setFlipped(false);onBubbleSelect(option.key)}}><span>{option.products[0]?.image?<img src={option.products[0].image} alt="" loading="lazy"/>:option.label.slice(0,1)}</span><small>{option.label}</small></button>)}</div>
 {navStep==="types"&&<button type="button" className="studio-glass-nav-all" onClick={()=>setNavOpen(false)}>View all {tabs.find(t=>t.key===category)?.label} products</button>}
 </div>}
 </nav>
 {desktopCategories}
 {gridView?productGrid:<div className="studio-glass-viewport" data-category-slide={slideDirection||undefined} key={slideSerial}>
 <div key={current.id} className="studio-glass-card" data-flipped={flipped}>
 <div className="studio-glass-inner">
 <div className="studio-glass-face studio-glass-front" aria-hidden={flipped}>
 <div className="studio-glass-media">{showcase?<ShowcaseVideo key={showcase.videoUrl} media={showcase} product={current} active={!flipped&&!navOpen}/>:<img src={studioImage(current.image,1200)} alt={current.title} fetchPriority="high" decoding="async" draggable={false} onLoad={e=>{e.currentTarget.style.visibility="visible"}} onError={e=>{const img=e.currentTarget,alternates=[...new Set((current.images||[]).filter(u=>photoIdentity(u)!==photoIdentity(current.image)))],attempt=Number(img.dataset.fallbackAttempt||0);if(attempt<alternates.length){img.dataset.fallbackAttempt=String(attempt+1);img.src=studioImage(alternates[attempt],1200)}else if(attempt===alternates.length){img.dataset.fallbackAttempt=String(attempt+1);img.src=current.image}else{img.style.visibility="hidden"}}}/>}</div>
 <button type="button" className="studio-glass-flip studio-glass-title-bubble" tabIndex={flipped?-1:0} onClick={()=>setFlipped(true)} aria-label="Show product price and description"><span>{current.title}</span><ArrowUpRight size={20}/></button>
 {sliderMode!=="Colour"&&<StudioTools key={current.id} product={current} category={category} subtype={subtype} searchTerm={[colours[colour]?.label==="All colours"?"":colours[colour]?.label,styles.find(x=>x.key===style)?.label,subtype?primary(category).find(x=>x.key===subtype)?.label:""].filter(Boolean).join(" ")||undefined} onSelect={p=>{if(excludedStudioProduct(p))return;pendingAlternative.current=p.id;setCatalog(prev=>prev.some(x=>x.id===p.id)?prev:[...prev,{...p,brand:(p as Product).brand||"Independent store"}]);setCategory("all");setSubtype("");setStyle("");if(colourTimer.current)clearTimeout(colourTimer.current);colourDragging.current=false;setColour(0);setDraftColour(0);setPriceLimit(12000);setNavStep("categories");setFlipped(false);setSliderMode("Browse")}}/>}
 </div>
 {flipped&&<div className="studio-glass-face studio-glass-reverse" aria-hidden={!flipped}>
 <button type="button" className="studio-glass-return" tabIndex={flipped?0:-1} onClick={()=>setFlipped(false)} aria-label="Return to product image"><ArrowLeft size={21}/></button>
 <div className="studio-glass-details studio-reverse-sections" onPointerDown={e=>e.stopPropagation()} onPointerUp={e=>e.stopPropagation()} onWheel={e=>e.stopPropagation()}>
 <div className="studio-reverse-photo" role="button" tabIndex={flipped?0:-1} aria-label="Enlarge product photo" onClick={()=>{if(showcase&&!preview)setVideoZoom(true);else setZoom(preview||current.image)}} onKeyDown={e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();if(showcase&&!preview)setVideoZoom(true);else setZoom(preview||current.image)}}}>{showcase&&!preview?<ShowcaseVideo key={showcase.videoUrl} media={showcase} product={current} active={!videoZoom}/>:<img src={preview||current.image} alt={current.title} draggable={false}/>}</div>

 {detailLoading&&gallery.length<2&&<small style={{textAlign:"center",color:"#aaa"}}>Loading product photos…</small>}
 {(gallery.length>1||showcase)&&<div className="studio-reverse-gallery" aria-label="Product videos and photos">{showcase&&<button type="button" aria-label="View product showcase video" aria-pressed={!preview} onClick={()=>setPreview("")} className="studio-showcase-thumb"><img src={current.image} alt=""/><span>▶</span></button>}{gallery.map((url,i)=><button key={url} tabIndex={flipped?0:-1} type="button" aria-label={"View product image "+(i+1)} aria-pressed={(!showcase||!!preview)&&(preview||current.image)===url} onClick={()=>setPreview(url)}><img src={url} alt="" loading="lazy"/></button>)}</div>}
 <div className="studio-reverse-heading"><small>{current.brand||"YNOT Studio"}</small><h1>{current.title}</h1><strong className="studio-glass-price">{money(current.price,current.currency)}</strong>{current.source==="ynot-saved-catalogue"&&<small>Saved discovery · confirm current price and availability with the merchant.</small>}</div>
 <section className="studio-reverse-description studio-structured-description" aria-label="Product information">
  <small>Product information</small>
  {structuredDescription.overview.length>0&&<div className="studio-description-overview">{structuredDescription.overview.map((line,i)=><p key={i}>{line}</p>)}</div>}
  {structuredDescription.sections.map(section=><details className="studio-info-section" key={current.id+":"+section.key}>
   <summary><span>{section.label}</span><ChevronDown size={17} aria-hidden="true"/></summary>
   <ul>{section.items.map((line,i)=><li key={i}>{line}</li>)}</ul>
  </details>)}
  {!structuredDescription.overview.length&&!structuredDescription.sections.length&&<p>{detailLoading?"Loading product information…":"Detailed specifications have not been provided by the supplier."}</p>}
  {detailLoading&&description&&<span className="studio-info-status" role="status">Checking for additional specifications…</span>}
 </section>
 </div>
 {showcase&&<small style={{display:"block",fontSize:10,opacity:.75,textAlign:"center",padding:"4px 8px"}}>AI-generated product video. See original photos for exact product details.</small>}<div className="studio-shop-footer"><div className="studio-glass-actions"><button type="button" className="studio-shop-button" disabled={!Number.isFinite(current.price)||current.price<=0||!current.sourceUrl} tabIndex={flipped?0:-1} onClick={()=>{if(current.source==="ynot-saved-catalogue"){window.location.assign(current.sourceUrl);return}try{const rows=JSON.parse(localStorage.getItem("ynot-cart")||"[]"),cart=Array.isArray(rows)?rows:[],key=current.id+":default",item={key,productId:current.id,title:current.title,brand:current.brand,image:current.image,images:gallery,price:current.price,currency:current.currency||"EUR",quantity:1,source:current.source||"shopify-global-catalog",url:current.sourceUrl,category:current.category};const next=cart.some(p=>p.key===key)?cart.map(p=>p.key===key?{...p,quantity:Math.min(10,Number(p.quantity||1)+1)}:p):[...cart,item];localStorage.setItem("ynot-cart",JSON.stringify(next));window.location.assign("/bag?product="+encodeURIComponent(current.id))}catch{setToast("Unable to save product to bag")}}}>{current.source==="ynot-saved-catalogue"?"VIEW AT STORE":"SHOP"}</button><button type="button" tabIndex={flipped?0:-1} onClick={save} aria-label={saved.includes(current.id)?"Remove from Saves":"Save product"}><Bookmark size={20} fill={saved.includes(current.id)?"currentColor":"none"}/></button><button type="button" tabIndex={flipped?0:-1} onClick={share} aria-label="Share product"><Share2 size={20}/></button></div>{current.source!=="ynot-saved-catalogue"&&<div className="studio-klarna-note"><strong>Klarna.</strong> Flexible payments, subject to eligibility</div>}</div>
 </div>}</div></div></div>}
 {!flipped&&smartSlider}

 {filterLoading&&!flipped&&!gridView&&<span className="studio-filter-loading" role="status">Finding more matches…</span>}
 {searchQuery&&searchBusy&&!gridView&&<span className="studio-filter-loading" role="status">Loading more matches…</span>}{searchError&&!gridView&&<button className="studio-glass-retry" onClick={()=>void loadSearch()}>Retry search</button>}{loadError&&!searchQuery&&!gridView&&<button className="studio-glass-retry" onClick={()=>void loadMore()}>Retry loading products</button>}
 {videoZoom&&showcase&&typeof document!=="undefined"&&createPortal(<div role="dialog" aria-modal="true" aria-label="Product showcase video" className="studio-showcase-full" onPointerDown={e=>e.stopPropagation()} onPointerUp={e=>e.stopPropagation()}><button autoFocus onClick={()=>setVideoZoom(false)} aria-label="Close showcase"><ArrowLeft size={24}/></button><ShowcaseVideo media={showcase} product={current} controls/><strong>{current.title}</strong><small>AI-generated product showcase</small><div className="studio-showcase-full-strip">{gallery.map(u=><button key={u} onClick={()=>{setVideoZoom(false);setZoom(u)}}><img src={u} alt="View product photo"/></button>)}</div></div>,document.body)}
 {zoom&&typeof document!=="undefined"&&createPortal(<div role="dialog" aria-modal="true" aria-label="Full screen product photos" style={{position:"fixed",inset:0,zIndex:2147483647,background:"#101010",color:"#fff",display:"flex",flexDirection:"column",padding:"env(safe-area-inset-top) 12px env(safe-area-inset-bottom)",boxSizing:"border-box",touchAction:"pan-y"}} onPointerDown={e=>e.stopPropagation()} onPointerUp={e=>e.stopPropagation()} onWheel={e=>e.stopPropagation()} onKeyDown={e=>{e.stopPropagation();if(e.key==="Escape")setZoom(null);if(e.key==="ArrowLeft"||e.key==="ArrowRight"){const i=gallery.indexOf(zoom);if(gallery.length)setZoom(gallery[(i+(e.key==="ArrowRight"?1:-1)+gallery.length)%gallery.length])}}}><header style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"12px 0"}}><button autoFocus aria-label="Close enlarged photo" onClick={()=>setZoom(null)} style={{background:"#ffffff18",color:"#fff",border:0,borderRadius:30,padding:"12px"}}><ArrowLeft size={22}/></button><span style={{fontSize:12}}>{Math.max(1,gallery.indexOf(zoom)+1)} / {Math.max(1,gallery.length)}</span><span style={{width:44}}/></header><div style={{flex:1,minHeight:0,display:"flex",alignItems:"center",justifyContent:"center",overflow:"auto",touchAction:"pan-y pinch-zoom"}} onTouchStart={e=>{zoomTouch.current=e.touches.length===1?e.touches[0].clientX:null}} onTouchEnd={e=>{const x=zoomTouch.current;zoomTouch.current=null;if(x===null||!gallery.length)return;const dx=e.changedTouches[0].clientX-x;if(Math.abs(dx)>60)setZoom(gallery[(Math.max(0,gallery.indexOf(zoom))+(dx<0?1:-1)+gallery.length)%gallery.length])}}><img src={zoom} alt={current.title} draggable={false} style={{width:"100%",height:"100%",objectFit:"contain"}}/></div>{gallery.length>1&&<div style={{display:"flex",gap:8,overflowX:"auto",padding:"12px 0",flexShrink:0}}>{gallery.map((u,i)=><button key={u} aria-label={"Show photo "+(i+1)} onClick={()=>setZoom(u)} style={{flex:"0 0 64px",height:64,border:u===zoom?"2px solid #fff":"1px solid #555",borderRadius:10,overflow:"hidden",padding:0,background:"#222"}}><img src={u} alt="" style={{width:"100%",height:"100%",objectFit:"cover"}}/></button>)}</div>}</div>,document.body)}
 {toast&&<div className="studio-toast" role="status"><Check size={16}/>{toast}</div>}
 </main>
}