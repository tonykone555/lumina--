import {site} from "../content/config";
import {StorefrontShopPreview} from "./StorefrontShopPreview";
import {StorefrontWindow,catalogueReferenceCount,storefrontBuilder} from "./StorefrontWindow";
import "./StorefrontFeature.css";

const builder=storefrontBuilder;
const groupNames:Record<string,[string,string]>={sofa:["Seating","Assises"],table:["Coffee tables","Tables basses"],light:["Pendants","Suspensions"],"floor-lamp":["Floor lamps","Lampadaires"],"accent-table":["Side tables","Tables d’appoint"]};

export function StorefrontFeature({locale="en"}:{locale?:"en"|"fr"}){
 const fr=locale==="fr";
 const items=Array.from(new Map((site.configurator?.groups??[]).flatMap(group=>groupNames[group.id]?group.options.flatMap(option=>option.product?[{
  id:option.product.href,category:group.id,name:option.label.split(" · ")[0],title:option.product.title,image:option.product.image
 }]:[]):[]).map(item=>[item.id,item])).values());
 const groups=Object.entries(groupNames).filter(([id])=>items.some(item=>item.category===id)).map(([id,labels])=>({id,label:labels[fr?1:0]}));
 return <section className="storefront-feature" id="storefront-builder" aria-labelledby="storefront-title" data-header-tone="light">
  <header className="storefront-heading"><div><p className="storefront-kicker">YNOT Studio / Business</p><h2 id="storefront-title">{fr?"Créez votre propre boutique.":"Build a store of your own."}</h2></div>
  <div className="storefront-intro"><p>{fr?"Notre direction artistique devient un modèle e-commerce : une boutique immersive, pensée pour votre marque et vos collections.":"Our editorial design becomes your e-commerce template: immersive visuals, curated collections and a storefront built around your brand."}</p><a className="storefront-primary" href={builder}>{fr?"Créer ma boutique":"Create my store"}</a></div></header>
  <div className="storefront-split"><div className="storefront-stat" data-header-tone="dark"><p className="storefront-kicker">{fr?"Le catalogue YNOT":"The YNOT catalogue"}</p><strong className="storefront-number">{new Intl.NumberFormat(fr?"fr-FR":"en-GB").format(catalogueReferenceCount)}</strong><h3>{fr?"Références produits indexées.":"Indexed product references."}</h3><p>{fr?"Un point de départ pour constituer votre sélection e-commerce, puis découvrir le catalogue dans YNOT Business.":"A starting point for curating your own e-commerce collection. Explore the searchable catalogue in YNOT Business."}</p><StorefrontWindow locale={locale} small/><a href={builder} className="storefront-textlink">{fr?"Explorer et créer":"Explore & build"}</a><small>{fr?"Instantané des index France/EUR · 1er janv. 2027. Disponibilité, droits d’image, revente et modalités de livraison à vérifier. La recherche de produits se poursuit après connexion.":"France/EUR catalogue index snapshot · 1 Jan 2027. Supplier availability, image rights, resale and fulfilment terms must be verified. Live discovery continues after sign-in."}</small></div>
  <StorefrontShopPreview items={items} groups={groups} locale={locale}/></div>
  <div className="storefront-process"><header><p className="storefront-kicker">{fr?"Comment ça marche":"How it works"}</p><h3>{fr?"Du catalogue à votre marque.":"From catalogue to brand."}</h3></header><div className="storefront-cta"><p>{fr?"Découvrez comment préparer votre collection et votre boutique, puis passer à la vente.":"Discover the full process of building your collection, designing your shop and preparing to sell."}</p><a href="#sell-with-ynot" className="storefront-primary">{fr?"Comment vendre avec YNOT":"How to sell with YNOT"}</a></div></div>
 </section>;
}
