"use client";
import {useEffect,useRef,useState,type ReactNode} from "react";
import {ArrowLeft,ArrowUpRight,Sparkles,Compass,ShoppingBag,Truck,ShieldCheck,MessageCircle,ChevronDown} from "lucide-react";
import {useRouter} from "next/navigation";
import {discoveryTags} from "@/lib/visual/discovery-tags";
import {YNOT_VISUAL_WORLDS as worlds} from "@/lib/visual/expanded-world-taxonomy";
import {visualCoverFallback} from "@/lib/visual/cover-fallbacks";
function Cover({world,category,subcategory}:{world:string;category:string;subcategory?:string}){
 const [images,setImages]=useState<string[]>([]),[index,setIndex]=useState(0),[failed,setFailed]=useState<string[]>([]);
 const valid=images.filter(u=>!failed.includes(u));
 useEffect(()=>{const controller=new AbortController();setImages([]);setIndex(0);setFailed([]);const params=new URLSearchParams({world,category});if(subcategory)params.set("subcategory",subcategory);fetch("/api/worlds/album-covers/feed?"+params,{signal:controller.signal,cache:"no-cache"}).then(r=>r.json()).then(j=>{if(!controller.signal.aborted&&Array.isArray(j.images))setImages(Array.from(new Set<string>(j.images.filter((u:unknown)=>typeof u==="string"&&u.startsWith("https://")))))}).catch(()=>{});return()=>controller.abort()},[world,category,subcategory]);
 useEffect(()=>{if(valid.length<2||matchMedia("(prefers-reduced-motion: reduce)").matches)return;const timer=setInterval(()=>setIndex(i=>(i+1)%valid.length),4200);return()=>clearInterval(timer)},[valid.length]);
 const src=valid[index%valid.length];
 return src?<img key={src} src={src} alt="" loading="lazy" decoding="async" onError={()=>setFailed(v=>[...v,src])}/>:subcategory?<span className="living-cover-placeholder" aria-hidden="true"/>:<img src={visualCoverFallback(world,category)} alt="" loading="lazy"/>;
}
const infoSections=[
 {title:"Our vision",Icon:Sparkles,body:"YNOT brings visual discovery and shopping together. Explore inspiring objects, practical inventions and unexpected ideas, all in one fluid experience."},
 {title:"How YNOT works",Icon:Compass,body:"Explore Studio in swipe or grid view, combine interests in Tags, discover videos in Motion, or browse by category. NEWS introduces product discoveries as they become available.",href:"/worlds/studio",link:"Explore Studio"},
 {title:"Shopping & payments",Icon:ShoppingBag,body:"Add products to your bag and select your delivery country. Prices, availability and shipping are confirmed at checkout. Stripe checkout and flexible payment options are subject to availability and eligibility.",href:"/bag",link:"Open your bag"},
 {title:"Delivery & returns",Icon:Truck,body:"Delivery options depend on the product and destination. Review the final terms before ordering. For delivery questions, cancellations or returns, contact support with your order details. Your applicable consumer rights remain unaffected.",href:"mailto:tonykone555@gmail.com",link:"Ask about an order"},
 {title:"Trust & transparency",Icon:ShieldCheck,body:"Products are sourced from independent merchants. AI-generated showcases illustrate products; refer to original photos and specifications for exact details. Read our privacy policy to understand how information is handled.",href:"/privacy",link:"Privacy policy"},
 {title:"Contact & support",Icon:MessageCircle,body:"Questions about a product, your account or an order? Contact YNOT support by email. Include your order reference when relevant, but never send payment card details.",href:"mailto:tonykone555@gmail.com",link:"Email YNOT support"}
] as const;
function StudioCover(){
 return <img src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=85" alt="" loading="eager" decoding="async" />;
}
export default function LivingMasonry({renderCover}:{renderCover:(id:string,title:string,index:number)=>ReactNode}){
 const router=useRouter(),[active,setActive]=useState(0),[expanded,setExpanded]=useState<string|null>(null),[category,setCategory]=useState<string|null>(null);
 const [selectedTags,setSelectedTags]=useState<string[]>([]);
 const [openInfo,setOpenInfo]=useState<string|null>(null);
 const track=useRef<HTMLDivElement>(null),gesture=useRef<{x:number;y:number}|null>(null),dragged=useRef(false);
 const world=worlds.find(w=>w.id===expanded),cat=world?.categories.find(c=>c.id===category),count=worlds.length+4;
 function move(index:number){const next=Math.max(0,Math.min(count-1,index));track.current?.children[next]?.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth",block:"nearest",inline:"center"});setActive(next)}
 function back(){if(category){setCategory(null);return}setExpanded(null)}
 useEffect(()=>{if(!expanded)return;const key=(e:KeyboardEvent)=>{if(e.key==="Escape"){if(category)setCategory(null);else setExpanded(null)}};window.addEventListener("keydown",key);return()=>window.removeEventListener("keydown",key)},[expanded,category]);
 const tiles=cat?.subcategories||world?.categories||[];
 return <section className="living-masonry" aria-label="Explore YNOT categories">
 <div className="living-gallery" hidden={!!expanded}>
 {active===0&&<div className="living-studio-intro"><span className="living-studio-wordmark"><b>YNOT</b> Studio</span><div className="living-colour-marks living-studio-marks" aria-hidden="true"><i/><i/><i/><i/></div><h1>Discover beyond the ordinary.</h1><p>Objects that inspire. Ideas that improve everyday life.</p></div>}
 <div className="living-track" ref={track} onScroll={e=>{const el=e.currentTarget,center=el.getBoundingClientRect().left+el.clientWidth/2;let closest=0,dist=Infinity;Array.from(el.children).forEach((child,i)=>{const r=child.getBoundingClientRect(),d=Math.abs(r.left+r.width/2-center);if(d<dist){dist=d;closest=i}});setActive(closest)}} onPointerDown={e=>{gesture.current={x:e.clientX,y:e.clientY};dragged.current=false}} onPointerMove={e=>{if(gesture.current&&Math.abs(e.clientX-gesture.current.x)>10)dragged.current=true}} onPointerUp={()=>{gesture.current=null}} onPointerCancel={()=>{gesture.current=null;dragged.current=true}} onKeyDown={e=>{if(e.key==="ArrowRight"||e.key==="ArrowLeft"){e.preventDefault();move(active+(e.key==="ArrowRight"?1:-1))}}}>
 <button type="button" className="living-panel living-studio-panel" aria-label="Enter YNOT Studio" data-current={active===0} onClick={e=>{if(!dragged.current||e.detail===0)router.push("/worlds/studio")}}><StudioCover/></button>
 <div className="living-panel living-tags-panel" data-current={active===1}><div className="living-tags-body"><header><strong><b>YNOT</b> Tags</strong><h2>Follow your curiosity.</h2><p>Discover a world shaped around your interests.</p></header><div className="living-tags-scroll" onPointerDown={e=>e.stopPropagation()} onPointerMove={e=>e.stopPropagation()} onPointerUp={e=>e.stopPropagation()}>{discoveryTags.map(group=><section key={group.label}><h3>{group.label}</h3><div>{group.tags.map(([id,label])=><button type="button" key={id} aria-pressed={selectedTags.includes(id)} onClick={()=>setSelectedTags(prev=>prev.includes(id)?prev.filter(t=>t!==id):prev.length<6?[...prev,id]:prev)}>{label}</button>)}</div></section>)}</div><button type="button" className="living-tags-explore" disabled={!selectedTags.length} onClick={()=>router.push("/worlds/studio?view=grid&tags="+encodeURIComponent(selectedTags.join(",")))}>Explore {selectedTags.length||""} {selectedTags.length===1?"interest":"interests"} <ArrowUpRight size={17}/></button><small>Choose up to 6 interests</small></div></div>
 <button type="button" className="living-panel living-motion-panel" data-current={active===2} onClick={e=>{if(!dragged.current||e.detail===0)router.push("/worlds/motion")}}><span className="living-motion-art" aria-hidden="true"><svg viewBox="0 0 240 240" fill="none" focusable="false"><defs><linearGradient id="motion-silver" x1="30" y1="24" x2="208" y2="214" gradientUnits="userSpaceOnUse"><stop stopColor="#f4f4f3"/><stop offset=".52" stopColor="#85898e"/><stop offset="1" stopColor="#d0d2d3"/></linearGradient></defs><rect x="76" y="22" width="104" height="174" rx="26" stroke="#96999d" strokeOpacity=".22" transform="rotate(13 128 109)"/><rect x="58" y="32" width="104" height="174" rx="26" fill="#222326" stroke="url(#motion-silver)" strokeWidth="1.5"/><path d="M101 99Q98 97 98 102V138Q98 143 102 140L131 122Q135 119 131 116Z" fill="url(#motion-silver)"/></svg><small>01 / DISCOVER</small></span><span className="living-caption"><strong><b>YNOT</b> Motion</strong></span></button>
 {worlds.map((w,i)=><button type="button" key={w.id} className="living-panel" data-current={active===i+3} onClick={e=>{if(dragged.current&&e.detail!==0)return;setActive(i+3);setExpanded(w.id);setCategory(null)}}>{renderCover(w.id,w.title,i)}<span className="living-caption"><strong>{w.title}</strong></span></button>)}
 <div className="living-panel living-info-panel" data-current={active===worlds.length+3}><div className="living-tags-body living-info-body"><header><strong><b>YNOT</b> Info</strong><div className="living-colour-marks living-info-marks" aria-hidden="true"><i/><i/><i/><i/></div><h2>Curiosity changes everything.</h2><p>Explore differently. Find something extraordinary.</p></header><div className="living-info-scroll">{infoSections.map(({title,Icon,body,...extra})=><section key={title} className="living-info-section" data-open={openInfo===title}><button type="button" aria-expanded={openInfo===title} onClick={()=>setOpenInfo(v=>v===title?null:title)}><span className="living-info-icon"><Icon size={20}/></span><span className="living-info-label">{title}</span><ChevronDown size={16}/></button>{openInfo===title&&<div className="living-info-answer"><p>{body}</p>{"href" in extra&&<a href={extra.href}>{extra.link} <ArrowUpRight size={13}/></a>}</div>}</section>)}</div></div></div>
 </div>{active!==0&&active!==worlds.length+3&&<div className="living-colour-marks" aria-hidden="true"><i/><i/><i/><i/></div>}</div>
 {world&&<div className="living-expanded" key={world.id+"/"+(category||"")} onTouchStart={e=>{gesture.current={x:e.touches[0].clientX,y:e.touches[0].clientY}}} onTouchEnd={e=>{const start=gesture.current,t=e.changedTouches[0];gesture.current=null;if(start&&start.x<45&&t.clientX-start.x>85&&Math.abs(t.clientY-start.y)<65)back()}}>
 <div className="living-expanded-head"><button type="button" onClick={back} aria-label="Go back"><ArrowLeft size={22}/></button><h2>{cat?.title||world.title}</h2><button type="button" className="living-browse-all" onClick={()=>router.push(`/worlds/${world.id}${category?"/"+category:""}`)}>View all <ArrowUpRight size={15}/></button></div>
 <div className="living-tiles">{tiles.map((item,i)=><button type="button" key={item.id} className="living-tile" style={{animationDelay:`${Math.min(i,10)*45}ms`}} onClick={()=>cat?router.push(`/worlds/${world.id}/${cat.id}/${item.id}`):setCategory(item.id)}><Cover world={world.id} category={cat?.id||item.id} subcategory={cat?item.id:undefined}/><span className="living-caption"><strong>{item.title}</strong></span></button>)}</div></div>}
 <div className="living-edge living-edge-top" aria-hidden="true"/><div className="living-edge living-edge-bottom" aria-hidden="true"/>
 <style jsx global>{`
 .living-masonry{position:relative;z-index:1;padding-top:calc(65px + env(safe-area-inset-top,0px));padding-bottom:calc(80px + env(safe-area-inset-bottom,0px));color:#fff;background:transparent}
 .living-edge{position:fixed;left:0;right:0;pointer-events:none;z-index:20}
 .living-edge-top{top:0;height:calc(env(safe-area-inset-top,0px) + 60px);background:linear-gradient(to bottom,#080808 0%,rgba(8,8,8,.68) 35%,transparent 100%)}
 .living-edge-bottom{bottom:0;height:calc(env(safe-area-inset-bottom,0px) + 48px);background:linear-gradient(to top,#080808 0%,rgba(8,8,8,.55) 35%,transparent 100%)}
 .living-gallery[hidden]{display:none!important}
 .living-studio-intro{max-width:680px;margin:0 auto;padding:5px 16px 10px;text-align:center;color:#fff;animation:living-open .5s ease both}
 .living-studio-wordmark{display:block;font-size:clamp(24px,6vw,35px);font-weight:400;line-height:1.04;letter-spacing:-.035em;color:#fff}.living-studio-wordmark b{font-weight:700}
 .living-studio-intro h1{margin:0;font-size:clamp(20px,5.6vw,32px);font-weight:500;line-height:1.16;letter-spacing:-.045em}
 .living-studio-intro p{margin:6px auto 0;color:#ffffffb8;font-size:clamp(10px,2.7vw,13px);line-height:1.4;letter-spacing:.005em}
 @media(prefers-reduced-motion:reduce){.living-studio-intro{animation:none}}

 .living-track{display:flex;align-items:center;gap:12px;overflow-x:auto;overflow-y:hidden;scroll-snap-type:x mandatory;scrollbar-width:none;overscroll-behavior-x:contain;touch-action:pan-x pan-y;padding:10px 8vw 12px;scroll-padding-inline:8vw}
 .living-track::-webkit-scrollbar{display:none}
 .living-panel,.living-tile{position:relative;isolation:isolate;overflow:hidden;padding:0;display:block;border:1px solid #ffffff45;border-radius:32px;background:#28292c;color:white;text-align:left;cursor:pointer;box-shadow:none;transform:translateZ(0)}
 .living-panel{flex:0 0 min(84vw,680px);height:clamp(340px,68dvh,740px);scroll-snap-align:center;scroll-snap-stop:always;transition:scale .28s ease,opacity .28s ease;scale:.96;opacity:.82}
 .living-panel[data-current="true"]{scale:1;opacity:1}
 .living-panel>img,.living-tile>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none}
 .living-panel::after,.living-tile::after{content:"";position:absolute;inset:0;pointer-events:none;border-radius:inherit;border:1px solid #ffffff20;background:linear-gradient(145deg,#ffffff22,transparent 28%,transparent 78%,#ffffff0d)}
 .living-caption{position:absolute;z-index:1;left:12px;right:12px;bottom:12px;display:flex;align-items:center;justify-content:space-between;gap:10px;border:1px solid #ffffff35;border-radius:22px;padding:17px;background:#16171950;backdrop-filter:blur(20px) saturate(1.2);-webkit-backdrop-filter:blur(20px) saturate(1.2);pointer-events:none;color:#fff}
 .living-caption strong{display:block;font-size:clamp(24px,5vw,39px);line-height:1.04;font-weight:600;letter-spacing:-.04em}
 .living-caption small{display:block;font-size:10px;letter-spacing:.07em;margin-bottom:7px;color:#ffffffdc}
 .living-pagination{display:flex;justify-content:center;align-items:center;gap:18px;font-size:12px;letter-spacing:.12em;color:#ffffffaa}
 .living-pagination button,.living-expanded-head button{display:flex;align-items:center;justify-content:center;gap:5px;border:1px solid #ffffff30;background:#ffffff0b;color:#fff;border-radius:999px;min-width:40px;height:40px;cursor:pointer}
 .living-pagination button:disabled{opacity:.25}
 .living-expanded{max-width:1000px;margin:auto;padding:8px 12px;animation:living-open .32s ease both}
 .living-expanded-head{display:flex;align-items:center;gap:12px;margin:0 0 16px}
 .living-expanded-head h2{flex:1;margin:0;font-size:clamp(22px,6vw,34px);line-height:1.1;color:white}
 .living-expanded-head .living-browse-all{padding:0 10px;font-size:11px;white-space:nowrap}
 .living-tiles{columns:2;column-gap:9px;column-fill:balance}.living-tiles:has(> .living-tile:nth-child(2):last-child){display:grid;grid-template-columns:repeat(2,minmax(0,1fr));align-items:start;gap:9px}.living-tiles:has(> .living-tile:nth-child(2):last-child)>.living-tile{margin:0}
 .living-tile{width:100%;height:clamp(180px,61vw,330px);margin-bottom:9px;break-inside:avoid;border-radius:25px;animation:living-emerge .42s cubic-bezier(.2,.8,.2,1) both}
 .living-tile:nth-child(3n+2){height:clamp(220px,74vw,390px)}
 .living-tile:nth-child(3n){height:clamp(160px,54vw,295px)}
 .living-tile .living-caption{left:7px;right:7px;bottom:7px;padding:10px;border-radius:15px}
 .living-tile .living-caption strong{font-size:clamp(15px,4vw,23px)}
 @keyframes living-open{from{opacity:0;transform:scale(.94)}to{opacity:1;transform:none}}
 @keyframes living-emerge{from{opacity:0;transform:translateY(25px) scale(.93)}to{opacity:1;transform:none}}
 @media(min-width:850px){.living-track{padding-inline:max(8vw,calc((100vw - 680px)/2));scroll-padding-inline:max(8vw,calc((100vw - 680px)/2))}.living-tiles{columns:3}}
 @media(prefers-reduced-motion:reduce){.living-panel{transition:none}.living-expanded,.living-tile{animation:none!important}}
 
 .living-panel,.living-tile{background:transparent!important;border:0!important;border-radius:0!important;overflow:visible!important}
 .living-panel>img,.living-tile>img{height:calc(100% - 58px)!important;border-radius:32px;border:1px solid #ffffff45;box-sizing:border-box}
 .living-panel::after,.living-tile::after{inset:0 0 58px;border-radius:32px}
 .living-panel>.living-caption,.living-tile>.living-caption{left:0;right:0;bottom:0;height:50px;padding:0 5px;display:flex;justify-content:center;text-align:center;border:0!important;border-radius:0!important;background:transparent!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;box-shadow:none!important}
 .living-panel>.living-caption strong{font-size:clamp(20px,5vw,30px);font-weight:400;letter-spacing:-.035em}
 .living-panel>.living-caption b{font-weight:700}
 .living-tile>img{height:calc(100% - 38px)!important;border-radius:25px}
 .living-tile::after{inset:0 0 38px;border-radius:25px}
 .living-tile>.living-caption{height:34px}
 .living-tile>.living-caption strong{font-weight:500;font-size:clamp(14px,4vw,20px)}
 .living-panel[data-current="true"]>.living-caption{animation:living-open .3s ease both}
 .living-studio-cover{position:absolute;inset:0 0 58px;overflow:hidden;border-radius:32px;border:1px solid #ffffff45;background:#171717;display:block}.living-studio-cover img,.living-studio-cover video{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;pointer-events:none}.living-studio-cover video{opacity:0}.living-studio-cover video[data-playing="true"]{opacity:1}.living-studio-cover small{position:absolute;bottom:10px;right:12px;padding:4px 7px;background:#0007;color:#fff;font-size:10px;border-radius:6px;pointer-events:none}
 .living-cover-placeholder{position:absolute;inset:0 0 38px;border-radius:25px;background:linear-gradient(145deg,#292a2d,#141516)}
 .living-tile>img{animation:living-cover-in .5s ease both}@keyframes living-cover-in{from{opacity:.45}to{opacity:1}}

 .living-masonry{isolation:isolate}
 .living-atmosphere{position:fixed;inset:0;overflow:hidden;pointer-events:none;z-index:-1;contain:strict}
 .living-orb{position:absolute;display:block;width:var(--size);height:var(--size);left:var(--x);top:var(--y);border-radius:50%;opacity:var(--alpha,.55);background:radial-gradient(ellipse at 29% 19%,rgba(255,255,255,.82) 0%,rgba(255,255,255,.26) 3%,transparent 12%),radial-gradient(ellipse at 76% 82%,rgba(190,205,225,.32),transparent 25%),radial-gradient(circle at 50% 48%,transparent 44%,rgba(108,124,145,.07) 65%,rgba(190,204,225,.28) 88%,rgba(230,239,250,.55) 98%);box-shadow:inset 1px 2px 3px #ffffff38,inset -2px -3px 8px #b8c6df30;animation:living-orb-drift var(--duration,22s) ease-in-out infinite alternate;animation-delay:var(--delay,0s);will-change:transform}
 .living-orb::before{content:"";position:absolute;inset:5%;border-radius:50%;border-top:1px solid #ffffff70;border-left:1px solid #ffffff20;transform:rotate(-32deg)}
 .living-orb-0{--size:118px;--x:-48px;--y:20%;--duration:24s;--delay:-8s}
 .living-orb-1{--size:78px;--x:88%;--y:12%;--duration:19s;--delay:-4s}
 .living-orb-2{--size:145px;--x:78%;--y:70%;--duration:29s;--delay:-12s;--alpha:.45}
 .living-orb-3{--size:92px;--x:3%;--y:77%;--duration:21s;--delay:-9s}
 .living-orb-4{--size:36px;--x:25%;--y:86%;--duration:17s;--delay:-3s;--alpha:.38}
 .living-orb-5{--size:54px;--x:91%;--y:48%;--duration:25s;--delay:-16s}
 .living-orb-6{--size:24px;--x:8%;--y:51%;--duration:18s;--delay:-6s;--alpha:.4}
 .living-orb-7{--size:47px;--x:65%;--y:91%;--duration:26s;--delay:-11s;--alpha:.35}
 @keyframes living-orb-drift{0%{transform:translate3d(-9px,20px,0) rotate(-8deg)}50%{transform:translate3d(12px,-12px,0) rotate(5deg)}100%{transform:translate3d(-5px,-48px,0) rotate(12deg)}}
 .living-motion-art{position:absolute;inset:0 0 58px;border-radius:32px;overflow:hidden;border:1px solid #ffffff45;background:radial-gradient(ellipse at 30% 25%,#606575,#262831 40%,#0d0e12 85%);display:grid;place-items:center;isolation:isolate}.living-motion-art i{position:absolute;width:62%;height:64%;border-radius:24px;border:1px solid #ffffff50;background:linear-gradient(145deg,#ffffff22,#ffffff04);transform:rotate(-18deg) translateX(-24%)}.living-motion-art i:nth-child(2){transform:rotate(18deg) translateX(24%)}.living-motion-art i:nth-child(3){transform:none;background:linear-gradient(145deg,#8b92a560,#20232b90)}.living-motion-art>b{position:relative;font-size:clamp(60px,16vw,120px);color:#e5e9f1;text-shadow:0 12px 40px #0008;font-weight:400}.living-motion-art>small{position:absolute;bottom:7%;font-size:10px;letter-spacing:.18em;color:#e5e9f1}
 .living-unique-art{position:absolute;inset:0 0 58px;overflow:hidden;border:1px solid #ffffff45;border-radius:32px;background:radial-gradient(ellipse at 38% 30%,#474950,#1a1b20 48%,#101114 90%);display:flex;align-items:center;justify-content:center;isolation:isolate}.living-unique-art>span{position:absolute;display:grid;place-items:center;width:38%;aspect-ratio:1;border:1px solid #ffffff32;border-radius:50%;background:linear-gradient(145deg,#ffffff20,#ffffff02);font-size:clamp(24px,8vw,60px);font-weight:300;color:#ffffff76;backdrop-filter:blur(8px)}.living-unique-art>span:nth-child(1){top:12%;left:5%;transform:rotate(-18deg)}.living-unique-art>span:nth-child(2){right:3%;top:32%;transform:rotate(12deg)}.living-unique-art>span:nth-child(3){bottom:8%;left:14%;transform:rotate(-9deg)}.living-unique-art>i{font-style:normal;font-weight:600;font-size:clamp(120px,32vw,240px);line-height:1;letter-spacing:-.12em;padding-right:.12em;color:#e5e5e8;z-index:1;text-shadow:0 12px 40px #0008}.living-unique-art>small{position:absolute;bottom:6%;font-size:10px;letter-spacing:.22em;color:#eee;z-index:2}
 .living-unique-local-cover{position:absolute;inset:0 0 58px;border-radius:32px;overflow:hidden;border:1px solid #ffffff45;background:radial-gradient(ellipse at 40% 30%,#3d3c3a,#111216);display:grid;place-items:center}.living-unique-local-cover img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:1}.living-unique-fallback{font-size:clamp(100px,30vw,240px);font-weight:500;color:#dbd1be}.living-unique-editorial{position:absolute;inset:0 0 58px;display:flex;flex-direction:column;justify-content:flex-end;align-items:flex-start;padding:clamp(20px,5vw,40px);box-sizing:border-box;border-radius:32px;overflow:hidden;background:linear-gradient(180deg,#0002,transparent 25%,#0001 44%,#000b 100%);pointer-events:none;color:#fff}.living-unique-editorial small{font-size:10px;letter-spacing:.18em;margin-bottom:12px}.living-unique-editorial strong{font-size:clamp(30px,7vw,56px);font-weight:450;letter-spacing:-.06em;line-height:1.04}.living-unique-editorial>span{font-size:10px;letter-spacing:.16em;margin-top:18px;border:1px solid #fff6;border-radius:999px;padding:8px 11px;background:#0002;backdrop-filter:blur(8px)}
 
 .living-motion-art,.living-unique-local-cover{border:1px solid #ffffff24;background:radial-gradient(ellipse at 50% 35%,#27282a 0%,#151617 51%,#0d0e0f 100%)}
 .living-motion-art svg{width:63%;max-width:290px;height:auto;transform:translateY(-5%);filter:drop-shadow(0 16px 30px #0005)}
 .living-motion-art>small{bottom:8%;color:#a0a1a1;font-size:10px;font-weight:400;letter-spacing:.24em}
 .living-motion-panel::after,.living-unique-panel::after{background:none;border:0}
 @media(prefers-reduced-motion:reduce){.living-orb{animation:none;will-change:auto}}

 .living-masonry{background:transparent!important;padding-bottom:24px!important}
 .living-edge{display:none!important}
 .living-panel{height:clamp(300px,62dvh,700px)}
 .living-panel>img{object-fit:cover!important;object-position:center!important}
 .living-panel>.living-caption strong{font-size:clamp(24px,6vw,35px)}
 .living-colour-marks{display:flex;justify-content:center;align-items:center;gap:26px;margin:12px auto 20px;pointer-events:none}
 .living-colour-marks i{position:relative;width:19px;height:19px;color:#76a9dc}
 .living-colour-marks i:nth-child(2){color:#86c19a}.living-colour-marks i:nth-child(3){color:#e8c568}.living-colour-marks i:nth-child(4){color:#dd8282}
 .living-colour-marks i::before,.living-colour-marks i::after{content:"";position:absolute;left:8px;top:-2px;width:2px;height:23px;background:currentColor;border-radius:1px;transform:rotate(45deg)}
 .living-colour-marks i::after{transform:rotate(-45deg)}
 .living-colour-marks i::before,.living-colour-marks i::after{box-shadow:0 0 4px currentColor,0 0 9px color-mix(in srgb,currentColor 32%,transparent)}
 .living-studio-intro .living-studio-marks{margin:12px auto 15px;gap:22px}
 .living-studio-panel>img{height:100%!important}
 .living-studio-panel::after{inset:0!important}
 .living-tags-panel{box-sizing:border-box;cursor:default!important}.living-tags-panel::after{display:none!important}.living-tags-body{height:100%;display:flex;flex-direction:column;gap:12px;box-sizing:border-box;padding:clamp(15px,4vw,25px);border:1px solid #ffffff30;border-radius:32px;background:linear-gradient(145deg,#ffffff10,#16161655);overflow:hidden}.living-tags-body header{text-align:center}.living-tags-body header strong{font-size:clamp(22px,6vw,32px);font-weight:400;letter-spacing:-.04em}.living-tags-body h2{font-size:19px;margin:9px 0 4px;font-weight:500;letter-spacing:-.03em}.living-tags-body p{font-size:11px;color:#ffffffb8;margin:0}.living-tags-scroll{flex:1;min-height:0;overflow-y:auto;scrollbar-width:none;touch-action:pan-y}.living-tags-scroll h3{font-size:11px;font-weight:500;color:#ffffff99;margin:12px 0 8px}.living-tags-scroll section>div{display:flex;flex-wrap:wrap;gap:6px}.living-tags-scroll button{border:1px solid #ffffff35;background:#ffffff09;color:#fff;border-radius:999px;padding:8px 11px;font-size:11px;cursor:pointer}.living-tags-scroll button[aria-pressed=true]{background:#eee;color:#222;border-color:#eee}.living-tags-explore{border:0;border-radius:999px;padding:12px;display:flex;align-items:center;justify-content:center;gap:8px;background:#eee;color:#222;font-size:12px;font-weight:600;cursor:pointer}.living-tags-explore:disabled{opacity:.35}.living-tags-body>small{text-align:center;color:#ffffff85;font-size:10px}
 .living-info-panel{cursor:default!important;box-sizing:border-box}.living-info-panel::after{display:none!important}.living-info-body .living-info-marks{margin:12px auto;gap:21px}.living-info-body h2{font-size:clamp(18px,4.7vw,25px)}.living-info-scroll{flex:1;min-height:0;overflow-y:auto;scrollbar-width:none;touch-action:pan-y}.living-info-section{border:1px solid #d5e9ff48;border-radius:18px;margin-bottom:10px;overflow:hidden;background:linear-gradient(145deg,#b8d7f137,#8fb5dc17);box-shadow:inset 0 1px 0 #e4f1ff16;transition:background .22s ease,border-color .22s ease}.living-info-section[data-open=true]{background:linear-gradient(145deg,#b8d7f14d,#8fb5dc27);border-color:#d5e9ff77}.living-info-section>button{display:flex;align-items:center;gap:11px;width:100%;min-height:60px;padding:10px 13px;border:0;color:#f6faff;background:transparent;font:inherit;font-size:13px;font-weight:500;cursor:pointer;text-align:left}.living-info-section>button:focus-visible{outline:2px solid #cce5ff;outline-offset:-3px;border-radius:17px}.living-info-section>button .living-info-icon{width:34px;height:34px;flex:0 0 34px;border-radius:11px;border:1px solid #d9eaff36;background:#d3e8ff19;display:grid;place-items:center;color:#e3f0ff}.living-info-section>button .living-info-label{flex:1}.living-info-section>button>svg:last-child{flex-shrink:0;color:#c5dff9;transition:transform .22s ease}.living-info-section>button[aria-expanded=true]>svg:last-child{transform:rotate(180deg)}.living-info-answer{padding:0 14px 15px 58px}.living-info-answer p{font-size:12px;line-height:1.55;color:#ffffffbb;margin:0 0 8px}.living-info-answer a{display:inline-flex;align-items:center;gap:6px;min-height:36px;padding:6px 10px;box-sizing:border-box;border:1px solid #d5e9ff40;border-radius:10px;background:#d1e6ff16;font-size:11px;color:#edf6ff;text-decoration:none}.living-info-answer a:focus-visible{outline:2px solid #d5e9ff}
`}</style></section>
}
