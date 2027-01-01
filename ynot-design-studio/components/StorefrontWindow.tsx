import "./StorefrontWindow.css";
import {site} from "../content/config";
export const storefrontBuilder="https://ynotworld.app/business/dropshipping";
export const catalogueReferenceCount=2361;
export function StorefrontWindow({locale="en",small=false}:{locale?:"en"|"fr";small?:boolean}){
 const fr=locale==="fr";const samples=(site.configurator?.groups??[]).filter(g=>["table","light","floor-lamp"].includes(g.id)).flatMap(g=>g.options.filter(o=>o.product?.image).slice(0,1).map(o=>o.product!)).slice(0,3);
 return <a className={"storefront-window"+(small?" storefront-window-small":"")} href={storefrontBuilder+"#store-preview"} aria-label={fr?"Prévisualiser votre boutique dans YNOT Business":"Preview your store in YNOT Business"}>
  <div className="storefront-window-top" aria-hidden="true"><span>YNOT / BUSINESS</span><span>{fr?"VITRINE CONCEPTUELLE":"STOREFRONT CONCEPT"}</span></div>
  <div className="storefront-window-image"><img src="/experience-previews/storefront-window.jpg" alt={fr?"Exemple de boutique personnalisée FORMA, créé avec YNOT Business":"Example FORMA storefront created in the YNOT Business preview"} width={844} height={900} loading="lazy" decoding="async"/></div>
  <div className="storefront-window-products" aria-hidden="true">{samples.map(p=><img key={p.href} src={p.image} alt="" loading="lazy" decoding="async"/>)}</div>
  <div className="storefront-window-caption"><strong>{fr?"Prévisualiser votre boutique":"Preview your store"}</strong><small>{fr?"Personnalisez le modèle":"Make the template yours"}</small></div>
 </a>
}
