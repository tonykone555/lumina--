import Link from "./StudioLink";
import "./StorefrontFeature.css";

export function DigitalServiceMosaic({locale="en"}:{locale?:"en"|"fr"}){
 const fr=locale==="fr";
 const tiles=fr?[
  {tag:"SITES WEB",tone:"ivory",title:"Un site à votre image.",copy:"Des sites sur mesure, adaptés à chaque écran.",href:"/fr/contact?service=website"},
  {tag:"VISUALISATION",tone:"charcoal",title:"Donnez vie à vos projets.",copy:"Rendus, films et contenus de présentation.",href:"/fr/visualisation"},
  {tag:"IMMERSIF",tone:"stone",title:"Explorez autrement.",copy:"Visites 360°, plans et configurateurs interactifs.",href:"/fr/immersif"},
  {tag:"INTÉGRATION",tone:"olive",title:"Faites évoluer votre site.",copy:"Intégrez ces expériences à votre site existant.",href:"/fr/contact?service=integration"}
 ]:[
  {tag:"WEBSITES",tone:"ivory",title:"Designed around you.",copy:"Bespoke websites for every screen.",href:"/work-with-us?service=website"},
  {tag:"VISUALISATION",tone:"charcoal",title:"Bring projects to life.",copy:"Renders, films and presentation content.",href:"/visualisation"},
  {tag:"IMMERSIVE",tone:"stone",title:"Space, made interactive.",copy:"360° tours, floor plans and configurators.",href:"/immersive-services"},
  {tag:"INTEGRATION",tone:"olive",title:"Make your site evolve.",copy:"Add these experiences to your existing website.",href:"/work-with-us?service=integration"}
 ];
 return <section className="storefront-process-mosaic digital-service-mosaic" aria-label={fr?"Nos services digitaux":"Our digital design services"}>{tiles.map(t=><Link className="storefront-process-tile" key={t.tag} data-tone={t.tone} data-header-tone={t.tone==="charcoal"||t.tone==="olive"?"dark":"light"} href={t.href}><small>{t.tag}</small><h3>{t.title}</h3><p>{t.copy}</p></Link>)}</section>;
}
