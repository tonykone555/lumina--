import type {Metadata,Viewport} from "next";
import LiveWelcome from "@/components/lumina/LiveWelcome";
import LegacyShoppingScripts from "./LegacyShoppingScripts";
import DailyInvite from "@/components/worlds/DailyInvite";
import MasonryProductScan from "@/components/lumina/MasonryProductScan";
import PriceMasonrySlider from "@/components/lumina/PriceMasonrySlider";
import SeamlessPageEdges from "@/components/lumina/SeamlessPageEdges";
import "./globals.css";
import "./earn-entry.css";
import "./styles/world-foundation.css";
import "./styles/world-ui-patches.css";
import "./styles/product-commerce-patches.css";
import "./styles/responsive-theme-patches.css";
import "./styles/legacy-product-card-reference.css";
import "./styles/product-image-scan.css";
import "./styles/masonry-product-scan.css";
import "./styles/masonry-card-scan-dot.css";
import "./bubble-product-reference-restore.css";
import "./viewport-layer-cleanup.css";

export const viewport:Viewport={width:"device-width",initialScale:1,viewportFit:"cover"};

const SITE_URL="https://ynotworld.app",SITE_TITLE="YNOT World — AI Shopping, Visual Product Search & Discovery",SITE_DESCRIPTION="YNOT World is an AI shopping and visual product discovery platform for finding products across fashion, home, beauty, fitness, tech and independent stores at ynotworld.app.",SOCIAL_PREVIEW="/social-preview?v=2";
export const metadata:Metadata={appleWebApp:{capable:true,title:"YNOT World",statusBarStyle:"black-translucent"},manifest:"/manifest.webmanifest",metadataBase:new URL(SITE_URL),title:{default:SITE_TITLE,template:"%s | YNOT World"},description:SITE_DESCRIPTION,applicationName:"YNOT World",category:"shopping",keywords:["YNOT","YNOT World","YNOT shop","YNOT shopping","ynotworld.app","AI shopping","AI shopping app","AI shopping platform","AI product search","AI product discovery","AI shopping search","AI shopping assistant","shopping assistant","conversational shopping","visual shopping","visual product search","visual product discovery","spatial shopping","shopping discovery engine","product discovery engine","generative AI shopping","online shopping","independent stores","YNOT products","fashion shopping","furniture shopping","home decor shopping","beauty products","fitness gear","tech products"],alternates:{canonical:"/"},robots:{index:true,follow:true,googleBot:{index:true,follow:true,"max-image-preview":"large","max-snippet":-1,"max-video-preview":-1}},openGraph:{type:"website",url:SITE_URL,siteName:"YNOT World",title:SITE_TITLE,description:SITE_DESCRIPTION,images:[{url:SOCIAL_PREVIEW,width:1200,height:630,alt:"YNOT World"}]},twitter:{card:"summary_large_image",title:SITE_TITLE,description:SITE_DESCRIPTION,images:[SOCIAL_PREVIEW]},verification:{google:"-GQTuojAnMn-0J1mgsbr0j_zasvkZYoFrakODO8skNA"},other:{"theme-color":"#f1f1ee"}};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en" data-ynot-theme="light" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{__html:`(function(){var root=document.documentElement;try{var explicit=localStorage.getItem('ynot-theme-explicit');var stored=localStorage.getItem('ynot-theme')||localStorage.getItem('ynotTheme');var selected=explicit==='1'&&stored==='dark'?'dark':'light';root.setAttribute('data-ynot-theme',selected);var save=function(){var value=root.getAttribute('data-ynot-theme');if(value==='dark'||value==='light'){try{localStorage.setItem('ynot-theme',value);localStorage.setItem('ynotTheme',value)}catch(e){}}};new MutationObserver(save).observe(root,{attributes:true,attributeFilter:['data-ynot-theme']});window.addEventListener('ynot:theme-changed',save)}catch(e){root.setAttribute('data-ynot-theme','light')}})();`}}/></head><body>{children}{process.env.YNOT_DAILY_SIGNUP_READY==="true"&&<DailyInvite/>}<SeamlessPageEdges/><MasonryProductScan/><PriceMasonrySlider/><LegacyShoppingScripts/><LiveWelcome/></body></html>}
