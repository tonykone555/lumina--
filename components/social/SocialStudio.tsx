"use client";
import {useEffect,useRef,useState} from "react";
import {ArrowLeft,Download,Clapperboard,Image as ImageIcon,Shuffle,Sparkles,Play,Copy,ExternalLink,Maximize2,X,RotateCcw} from "lucide-react";
import {MOSAIC_THEMES,MOSAIC_COLORS,mosaicTheme,mosaicColor,mosaicMatchesTheme,mosaicMatchesColor} from "@/lib/visual/mosaic-themes";
import {mosaicLifestyleSuitable,audienceSuitable,type Audience} from "@/lib/visual/mosaic-audience";
import {SOCIAL_STYLES,SOCIAL_DURATION,socialDimensions,socialEdition,socialOrder,socialVideoMime,drawSocial,type SocialProduct,type SocialAsset,type SocialStyle,type SocialDesign} from "@/lib/visual/social-design";
import "./SocialStudio.css";
const categories=[["all","Mixed collection"],["home","Home & furniture"],["tech","Technology"],["kitchen","Kitchen & dining"],["outdoor","Outdoor"],["fashion","Fashion & accessories"],["jewelry","Jewelry"],["beauty","Beauty"],["fitness","Fitness"],["travel","Travel"]];
const layouts:Record<SocialStyle,string>={editorial:"Objects of desire.",collection:"A world of objects.",discovery:"Beyond ordinary."};
function validProduct(p:unknown):p is SocialProduct{if(!p||typeof p!=="object")return false;const v=p as SocialProduct;return typeof v.id==="string"&&typeof v.title==="string"&&typeof v.image==="string"&&v.image.startsWith("https://")&&typeof v.sourceUrl==="string"&&v.sourceUrl.startsWith("https://")&&typeof v.category==="string"&&mosaicLifestyleSuitable(v.title,v.category)}
function loadImage(src:string):Promise<HTMLImageElement>{return new Promise((resolve,reject)=>{
 const img=new Image();img.crossOrigin="anonymous";img.decoding="async";const timer=window.setTimeout(()=>{img.src="";reject(Error("Image timed out"))},8000);
 const fail=()=>{window.clearTimeout(timer);reject(Error("Image unavailable"))};
 img.onload=()=>{window.clearTimeout(timer);if(img.naturalWidth&&img.naturalHeight)resolve(img);else fail()};img.onerror=fail;img.src=src;
})}
async function loadAsset(p:SocialProduct):Promise<SocialAsset|null>{
 try{const u=new URL(p.image);const src=u.hostname==="cdn.shopify.com"&&u.pathname.startsWith("/s/files/")?"/_next/image?url="+encodeURIComponent(u.href)+"&w=1080&q=75":p.image;
 let image:HTMLImageElement;try{image=await loadImage(src)}catch{if(src===p.image)throw Error("Image unavailable");image=await loadImage(p.image)}
 // Reject unreadable or tainted images before they enter the composition.
 const check=document.createElement("canvas");check.width=check.height=1;const ctx=check.getContext("2d");if(!ctx)return null;ctx.drawImage(image,0,0,1,1);ctx.getImageData(0,0,1,1);return {product:p,image}}catch{return null}
}
function saveBlob(blob:Blob,name:string){const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();window.setTimeout(()=>URL.revokeObjectURL(url),60000)}
export default function SocialStudio({seed,initialTheme,initialColor}:{seed:SocialProduct[];initialTheme?:string;initialColor?:string}){
 const [theme,setTheme]=useState(mosaicTheme(initialTheme||"soft-minimalism").id),[color,setColor]=useState(mosaicColor(initialColor).id),[category,setCategory]=useState("home"),[audience,setAudience]=useState<Audience>("all"),[style,setStyle]=useState<SocialStyle>("editorial"),[prompt,setPrompt]=useState(""),[headline,setHeadline]=useState(""),[design,setDesign]=useState<SocialDesign|null>(null),[loading,setLoading]=useState(false),[error,setError]=useState(""),[status,setStatus]=useState(""),[videoMode,setVideoMode]=useState(false),[fullView,setFullView]=useState(false),[recording,setRecording]=useState(false),[progress,setProgress]=useState(0),[take,setTake]=useState(0),[videoUrl,setVideoUrl]=useState(""),[videoExt,setVideoExt]=useState(""),[caption,setCaption]=useState(""),[link,setLink]=useState("https://ynotworld.app/worlds/mosaic");
 const canvas=useRef<HTMLCanvasElement>(null),raf=useRef(0),job=useRef<AbortController|null>(null),recorder=useRef<MediaRecorder|null>(null),stream=useRef<MediaStream|null>(null),videoBlob=useRef<Blob|null>(null),urlRef=useRef(""),active=useRef(true);
 useEffect(()=>{active.current=true;return()=>{active.current=false;job.current?.abort();cancelAnimationFrame(raf.current);if(recorder.current?.state==="recording")recorder.current.stop();stream.current?.getTracks().forEach(t=>t.stop());if(urlRef.current)URL.revokeObjectURL(urlRef.current)}},[]);
 function clearVideo(){if(urlRef.current)URL.revokeObjectURL(urlRef.current);urlRef.current="";videoBlob.current=null;setVideoUrl("");setVideoExt("");setProgress(0)}
 function paint(d:SocialDesign,video:boolean,t=0){const c=canvas.current;if(!c)return;const {width,height}=socialDimensions(video);if(c.width!==width)c.width=width;if(c.height!==height)c.height=height;const ctx=c.getContext("2d");if(ctx)drawSocial(ctx,d,t,video)}
 useEffect(()=>{if(design&&!recording)paint(design,videoMode)},[design,videoMode,recording]);
 useEffect(()=>{if(!fullView)return;const close=(e:KeyboardEvent)=>{if(e.key==="Escape")setFullView(false)};window.addEventListener("keydown",close);return()=>window.removeEventListener("keydown",close)},[fullView]);
 async function generate(daily=false){
  if(loading||recording)return;job.current?.abort();cancelAnimationFrame(raf.current);clearVideo();setDesign(null);setCaption("");setLoading(true);setError("");setStatus("Finding real products…");
  const ctl=new AbortController();job.current=ctl;
  const edition=socialEdition(new Date()),options=MOSAIC_THEMES.filter(t=>t.id!=="all"),nextTheme=daily?options[Math.floor(Math.random()*options.length)].id:theme;
  const nextColor=daily?"all":color,nextCategory=daily?["home","home","tech","kitchen","outdoor"][Math.floor(Math.random()*5)]:category,nextStyle=daily?SOCIAL_STYLES[Math.floor(Math.random()*SOCIAL_STYLES.length)].id:style;
  const nextPrompt=daily?"":prompt.trim();const nextTake=take+1;setTake(nextTake);
  if(daily){setTheme(nextTheme);setColor(nextColor);setCategory(nextCategory);setStyle(nextStyle);setPrompt("");setHeadline("")}
  const key=edition+"|"+nextTheme+"|"+nextColor+"|"+nextCategory+"|"+nextPrompt+"|"+nextTake;
  const matches=(p:SocialProduct)=>validProduct(p)&&audienceSuitable(p.title,p.category,audience)&&mosaicMatchesTheme(p.title,nextTheme)&&mosaicMatchesColor(p.title,nextColor)&&(nextCategory==="all"||p.category===nextCategory||nextCategory==="home"&&["furniture","chairs","lighting"].includes(p.category.toLowerCase()));
  let rows=nextPrompt?[]:seed.filter(matches);
  try{
   let page=0,cursor="";
   // A bounded catalogue search; the existing parallel discovery endpoint
   // handles colour/theme aliases and excludes unwanted items.
   for(let i=0;i<3&&rows.length<24;i++){
    const q=new URLSearchParams({page:String(page),category:nextCategory,mosaic:"1",light:"1",mosaicColor:nextColor,mosaicTheme:nextTheme,audience});
    if(cursor)q.set("cursor",cursor);if(nextPrompt){q.set("term",nextPrompt);q.set("search","1")}
    try{const res=await fetch("/api/studio/catalog?"+q,{signal:ctl.signal});if(!res.ok)break;const data=await res.json();
     const found=Array.isArray(data.products)?data.products.filter((p:SocialProduct)=>validProduct(p)&&audienceSuitable(p.title,p.category,audience)&&(nextCategory==="all"||p.category===nextCategory||nextCategory==="home"&&["furniture","chairs","lighting"].includes(p.category.toLowerCase()))):[];
     rows=[...rows,...found];if(rows.length>=24||!data.hasMore)break;
     const n=Number(data.nextPage),c=String(data.nextCursor||"");if(!Number.isInteger(n)||(n===page&&c===cursor))break;page=n;cursor=c;
    }catch(e){if(ctl.signal.aborted)throw e;break}
   }
   if(ctl.signal.aborted)return;
   const ids=new Set<string>(),imgs=new Set<string>();rows=rows.filter(p=>!ids.has(p.id)&&!imgs.has(p.image)&&(ids.add(p.id),imgs.add(p.image),true));
   if(!rows.length)throw Error("No matching real products. Try a broader category or theme.");
   setStatus("Preparing original product photographs…");
   const ordered=socialOrder(rows,key);const assets:SocialAsset[]=[];
   for(let i=0;i<Math.min(ordered.length,24)&&assets.length<6;i+=6){
    const batch=await Promise.all(ordered.slice(i,i+6).map(loadAsset));if(ctl.signal.aborted)return;
    assets.push(...batch.filter((a):a is SocialAsset=>!!a).slice(0,6-assets.length));
   }
   if(!assets.length)throw Error("No exportable product photos could be loaded. Try another theme.");
   if(nextStyle==="collection"&&assets.length<4)throw Error("This collection needs four matching photographs. Try a broader theme or the Editorial style.");
   if(nextStyle==="discovery"&&assets.length<3)throw Error("This layout needs three matching photographs. Try the Editorial style.");
   const selected=mosaicTheme(nextTheme),palette=[...new Set([...(nextColor!=="all"?[mosaicColor(nextColor).hex]:[]),...selected.palette])].slice(0,4);
   const title=(daily?"":headline.trim())||nextPrompt||(nextTheme==="all"?layouts[nextStyle]:selected.label+".");
   const subtitle=nextColor==="all"?selected.note:mosaicColor(nextColor).label+" · "+selected.label;
   const d:SocialDesign={title:title.slice(0,110),subtitle,theme:nextTheme,palette,style:nextStyle,edition,assets};
   const u=new URL("https://ynotworld.app/worlds/mosaic");if(nextTheme!=="all")u.searchParams.set("theme",nextTheme);if(nextColor!=="all")u.searchParams.set("color",nextColor);if(nextCategory!=="all")u.searchParams.set("category",nextCategory);if(audience!=="all")u.searchParams.set("audience",audience);if(nextPrompt)u.searchParams.set("q",nextPrompt);
   setDesign(d);setLink(u.href);setCaption(title+"\n\n"+(nextStyle==="editorial"?assets[0].product.title+".": "A selection of objects from the "+selected.label.toLowerCase()+" edit.")+"\nDiscover differently with YNOT.\n"+u.href+"\n\n#YNOT #DesignDiscovery #ObjectsOfDesire");
   setStatus(assets.length+" real products ready.");setProgress(0);
  }catch(e){if(!ctl.signal.aborted)setError(e instanceof Error?e.message:"Unable to generate post")}finally{if(job.current===ctl){job.current=null;setLoading(false)}}
 }
 function preview(){if(!design||recording||loading)return;cancelAnimationFrame(raf.current);setVideoMode(true);const start=performance.now();const tick=(now:number)=>{const t=Math.min(SOCIAL_DURATION,(now-start)/1000);paint(design,true,t);setProgress(t/SOCIAL_DURATION);if(t<SOCIAL_DURATION)raf.current=requestAnimationFrame(tick)};raf.current=requestAnimationFrame(tick)}
 function exportPost(){if(!design||recording||loading)return;cancelAnimationFrame(raf.current);setVideoMode(false);paint(design,false);try{canvas.current?.toBlob(b=>{if(b)saveBlob(b,"YNOT-Daily-"+design.edition+"-"+design.theme+"-"+take+".png");else setError("Image export failed.")},"image/png")}catch{setError("Image export failed. Generate a new selection.")}}
 function exportVideo(){
  if(!design||recording||loading)return;const c=canvas.current,mime=socialVideoMime();
  if(!c||!mime||typeof c.captureStream!=="function"){setError("This browser does not support video export. Open Social Studio in a recent desktop Chromium browser.");return}
  cancelAnimationFrame(raf.current);clearVideo();setError("");setVideoMode(true);paint(design,true);setRecording(true);setStatus("Rendering your 15-second film…");
  try{
   const s=c.captureStream(30);stream.current=s;
   const rec=new MediaRecorder(s,{mimeType:mime,videoBitsPerSecond:8000000});recorder.current=rec;
   const chunks:Blob[]=[];let failed=false;
   const hide=()=>{if(document.hidden&&rec.state==="recording"){failed=true;setError("The tab was hidden while recording. Keep it visible and try again.");cancelAnimationFrame(raf.current);rec.stop()}};
   document.addEventListener("visibilitychange",hide);
   rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
   rec.onerror=()=>{failed=true;setError("Video encoding failed.");cancelAnimationFrame(raf.current);if(rec.state==="recording")rec.stop()};
   rec.onstop=()=>{document.removeEventListener("visibilitychange",hide);s.getTracks().forEach(t=>t.stop());stream.current=null;recorder.current=null;
    if(!active.current)return;setRecording(false);if(failed||!chunks.length){setStatus("Video not saved.");return}
    const type=rec.mimeType||mime,ext=type.includes("mp4")?"mp4":"webm",blob=new Blob(chunks,{type});videoBlob.current=blob;urlRef.current=URL.createObjectURL(blob);setVideoUrl(urlRef.current);setVideoExt(ext);setProgress(1);setStatus("Your "+ext.toUpperCase()+" film is ready. Download to review.");
   };
   rec.start(500);const start=performance.now();
   const tick=(now:number)=>{const t=Math.min(SOCIAL_DURATION,(now-start)/1000);paint(design,true,t);setProgress(t/SOCIAL_DURATION);if(t<SOCIAL_DURATION&&rec.state==="recording")raf.current=requestAnimationFrame(tick);else if(rec.state==="recording")rec.stop()};raf.current=requestAnimationFrame(tick);
  }catch(e){stream.current?.getTracks().forEach(t=>t.stop());stream.current=null;setRecording(false);setError(e instanceof Error?e.message:"Video export unavailable")}
 }
 return <main className="ys-shell">
  <header className="ys-header"><a href="/worlds/mosaic" aria-label="Back to Mosaic"><ArrowLeft size={20}/></a><span>Y N O T <small>SOCIAL STUDIO</small></span><i>DAILY</i></header>
  <div className="ys-heading"><span>THE CREATIVE WORKSPACE</span><h1>A world of objects.</h1><p>Create your own editorial, collection or short film using real catalogue discoveries.</p></div>
  <div className="ys-grid"><section className="ys-controls">
   <div className="ys-section-title"><span>01</span><h2>Creative direction</h2></div>
   <fieldset disabled={loading||recording}>
    <label>Theme<select value={theme} onChange={e=>setTheme(e.target.value)}>{MOSAIC_THEMES.map(t=><option key={t.id} value={t.id}>{t.label}</option>)}</select></label>
    <div className="ys-palette">{mosaicTheme(theme).palette.map((p,i)=><i key={i} style={{background:p}}/>)}</div>
    <div className="ys-pair"><label>Colour<select value={color} onChange={e=>setColor(e.target.value)}>{MOSAIC_COLORS.map(c=><option key={c.id} value={c.id}>{c.label}</option>)}</select></label><label>Category<select value={category} onChange={e=>setCategory(e.target.value)}>{categories.map(([id,n])=><option key={id} value={id}>{n}</option>)}</select></label></div>
    <label>Audience<select value={audience} onChange={e=>setAudience(e.target.value as Audience)}><option value="all">Everyone</option><option value="men">Men</option><option value="women">Women</option></select></label>
    <label>Creative search<input value={prompt} onChange={e=>setPrompt(e.target.value)} maxLength={100} placeholder="e.g. sculptural walnut objects"/></label>
    <label>Custom headline<input value={headline} onChange={e=>setHeadline(e.target.value)} maxLength={100} placeholder="Optional · Objects of desire."/></label>
    <div className="ys-section-title"><span>02</span><h2>Choose a layout</h2></div>
    <div className="ys-styles">{SOCIAL_STYLES.map(s=><button type="button" key={s.id} aria-pressed={style===s.id} onClick={()=>setStyle(s.id)}>{s.label}</button>)}</div>
    <button className="ys-primary" onClick={()=>generate()}><Sparkles size={17}/>{loading?"Generating…":"Generate post"}</button>
    <button className="ys-secondary" onClick={()=>generate(true)}><Shuffle size={17}/> Surprise me · Daily edit</button>
   </fieldset>
   <p role="status" className="ys-status">{status}</p>{error&&<p role="alert" className="ys-error">{error}</p>}
  </section>
  <section className="ys-preview">
   <div className="ys-section-title"><span>03</span><h2>Preview & export</h2></div>
   <div className="ys-tabs"><button type="button" disabled={recording} aria-pressed={!videoMode} onClick={()=>{cancelAnimationFrame(raf.current);setVideoMode(false)}}><ImageIcon size={16}/> Post</button><button type="button" disabled={recording} aria-pressed={videoMode} onClick={()=>{cancelAnimationFrame(raf.current);setVideoMode(true)}}><Clapperboard size={16}/> Film</button></div>
   <div className="ys-view-wrap" data-full={fullView?"1":"0"}><div className="ys-canvas-frame" data-video={videoMode?"1":"0"}><canvas ref={canvas} width={1080} height={1350} aria-label="YNOT generated post preview"/>{!design&&<div className="ys-empty"><span>Y N O T</span><strong>Make something worth discovering.</strong><small>Choose a theme and generate your first edit.</small></div>}</div>{fullView&&<div className="ys-full-controls"><button type="button" aria-label="Exit full view" onClick={()=>setFullView(false)}><X size={21}/></button>{videoMode&&<button type="button" aria-label="Replay film" disabled={recording||loading} onClick={preview}><RotateCcw size={19}/></button>}</div>}</div>
   {videoMode&&design&&<div className="ys-progress"><i style={{width:(progress*100)+"%"}}/></div>}
   <div className="ys-export"><button disabled={!design||recording||loading} onClick={exportPost}><Download size={16}/> PNG · 1080 × 1350</button><button disabled={!design||recording||loading} onClick={()=>{setFullView(true);preview()}}><Play size={16}/> Preview film</button><button disabled={!design||loading} onClick={()=>setFullView(true)}><Maximize2 size={16}/> Full view</button><button className="ys-primary" disabled={!design||recording||loading} onClick={exportVideo}><Clapperboard size={16}/>{recording?"Rendering "+Math.round(progress*100)+"%":"Make video · 15s"}</button></div>
   {videoUrl&&<div className="ys-result"><video src={videoUrl} controls playsInline preload="metadata"/><button className="ys-primary" onClick={()=>{if(videoBlob.current&&design)saveBlob(videoBlob.current,"YNOT-Daily-"+design.edition+"-"+design.theme+"-"+take+"."+videoExt)}}><Download size={16}/> Download {videoExt.toUpperCase()}</button></div>}
   <p className="ys-note">Full-view portrait video 1080 × 1920, silent. MP4 when supported by the browser; otherwise WebM. Keep the tab visible during export.</p>
  </section></div>
  {design&&<section className="ys-caption"><div className="ys-section-title"><span>04</span><h2>Publish-ready caption</h2></div><textarea aria-label="Social caption" value={caption} onChange={e=>setCaption(e.target.value)} rows={5}/><div className="ys-export"><button onClick={async()=>{try{await navigator.clipboard.writeText(caption);setStatus("Caption copied.")}catch{setError("Select the caption and copy it manually.")}}}><Copy size={16}/> Copy caption</button><a href={link+(link.includes("?")?"&":"?")+"film="+(design.style==="editorial"?"aesthetic":design.style)} target="_blank" rel="noreferrer"><ExternalLink size={16}/> Open real Mosaic film</a></div><small>Review the products and caption before publishing. Nothing is posted automatically.</small></section>}
 </main>
}
