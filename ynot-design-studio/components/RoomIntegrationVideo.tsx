"use client";
import {useEffect,useRef} from "react";
export function RoomIntegrationVideo({locale="en"}:{locale?:"en"|"fr"}){
 const ref=useRef<HTMLVideoElement>(null);
 useEffect(()=>{const video=ref.current;if(!video)return;const reduced=window.matchMedia("(prefers-reduced-motion: reduce)");if(reduced.matches||typeof IntersectionObserver==="undefined")return;const observer=new IntersectionObserver(([entry])=>{if(entry.isIntersecting&&entry.intersectionRatio>.3){void video.play().catch(()=>{})}else video.pause()},{threshold:[0,.3,.5]});observer.observe(video);return()=>observer.disconnect()},[]);
 return <video ref={ref} controls muted playsInline loop preload="metadata" poster="/films/showreels/maison-aurel-visualiser.webp" src="/films/showreels/maison-aurel-visualiser.mp4" aria-label={locale==="fr"?"Film de démonstration du visualiseur de pièce intégré (anglais)":"Working demonstration of a furniture website with room photo upload and live catalogue swaps"}/>;
}
