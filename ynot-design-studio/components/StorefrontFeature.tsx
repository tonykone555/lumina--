import {site} from "../content/config";
import StoreThemesPreview from "./StoreThemesPreview";
import {StorefrontShopPreview} from "./StorefrontShopPreview";
import {StorefrontWindow,catalogueReferenceCount,storefrontBuilder} from "./StorefrontWindow";
import "./StorefrontFeature.css";

const builder=storefrontBuilder;
const groupNames:Record<string,[string,string]>={sofa:["Seating","Assises"],table:["Coffee tables","Tables basses"],light:["Pendants","Suspensions"],"floor-lamp":["Floor lamps","Lampadaires"],"accent-table":["Side tables","Tables d’appoint"]};

export function StorefrontFeature({locale="en",compact=false}:{locale?:"en"|"fr";compact?:boolean}){
 const fr=locale==="fr";
 const furniture=site.furniture?.items.map(x=>({title:x.title,category:x.description,src:x.media.poster||x.media.src}))||[];
 const casa=site.projects.find(p=>p.slug==="casa-pinar");
 const rooms=casa?[casa.cover,...casa.chapters.flatMap(x=>x.media)].map(x=>({title:x.caption||x.alt,category:"Concept",src:x.src})):[];
 const items=Array.from(new Map((site.configurator?.groups??[]).flatMap(group=>groupNames[group.id]?group.options.flatMap(option=>option.product?[{
  id:option.product.href,category:group.id,name:option.label.split(" · ")[0],title:option.product.title,image:option.product.image
 }]:[]):[]).map(item=>[item.id,item])).values());
 const groups=Object.entries(groupNames).filter(([id])=>items.some(item=>item.category===id)).map(([id,labels])=>({id,label:labels[fr?1:0]}));
 return <section className="storefront-feature" id="storefront-builder" aria-labelledby="storefront-title" data-header-tone="light">
  <header className="storefront-heading"><div>{!compact&&<p className="storefront-kicker">YNOT Studio / Business</p>}<h2 id="storefront-title">{fr?"Créez votre propre boutique.":"Build a store of your own."}</h2></div>
  <div className="storefront-intro">{!compact&&<p>{fr?"Des boutiques immersives, à l’image de votre marque.":"Immersive storefronts designed around your brand."}</p>}<a className="storefront-primary" href={builder}>{fr?"Créer ma boutique":"Create my store"}</a></div></header>
  <div className="storefront-split"><div className="storefront-stat" data-header-tone="dark"><p className="storefront-kicker">{fr?"Le catalogue YNOT":"The YNOT catalogue"}</p><strong className="storefront-number">{new Intl.NumberFormat(fr?"fr-FR":"en-GB").format(catalogueReferenceCount)}</strong><h3>{fr?"Références produits indexées.":"Indexed product references."}</h3><StorefrontWindow locale={locale} small/><small>{fr?"Index France/EUR · Visuels de démonstration ; disponibilité et droits d’image/revente à vérifier auprès des fournisseurs.":"France/EUR index · Demo visuals; confirm product availability and image/resale rights with suppliers."}</small></div>
  <StoreThemesPreview locale={locale} products={furniture} rooms={rooms}/></div>{compact?<details className="studio-more-catalogue"><summary>{fr?"Autres références":"More furniture references"}</summary><StorefrontShopPreview items={items} groups={groups} locale={locale}/></details>:<StorefrontShopPreview items={items} groups={groups} locale={locale}/>}
  <div className="storefront-process">{!compact&&<header><h3>{fr?"Du catalogue à votre marque.":"From catalogue to brand."}</h3></header>}<div className="storefront-cta"><a href="#sell-with-ynot" className="storefront-primary">{fr?"Comment vendre avec YNOT":"How to sell with YNOT"}</a></div></div>
 </section>;
}
