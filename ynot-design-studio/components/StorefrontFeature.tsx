import {site} from "../content/config";
import {StorefrontShopPreview} from "./StorefrontShopPreview";
import "./StorefrontFeature.css";

const builder="https://ynotworld.app/business/dropshipping";
const groupNames:Record<string,[string,string]>={sofa:["Seating","Assises"],table:["Coffee tables","Tables basses"],light:["Pendants","Suspensions"],"floor-lamp":["Floor lamps","Lampadaires"],"accent-table":["Side tables","Tables d’appoint"]};

export function StorefrontFeature({locale="en"}:{locale?:"en"|"fr"}){
 const fr=locale==="fr";
 const items=Array.from(new Map((site.configurator?.groups??[]).flatMap(group=>groupNames[group.id]?group.options.flatMap(option=>option.product?[{
  id:option.product.href,category:group.id,name:option.label.split(" · ")[0],title:option.product.title,image:option.product.image
 }]:[]):[]).map(item=>[item.id,item])).values());
 const groups=Object.entries(groupNames).filter(([id])=>items.some(item=>item.category===id)).map(([id,labels])=>({id,label:labels[fr?1:0]}));
 const steps=fr?[
  ["Choisissez votre univers.","Sélectionnez une niche et les produits que vous souhaitez examiner dans le catalogue YNOT."],
  ["Créez votre identité.","Personnalisez le nom, les couleurs et la composition visuelle de votre boutique."],
  ["Prévisualisez votre boutique.","Composez une vitrine à votre image dans YNOT Business, avant de valider vos fournisseurs."]
 ]:[
  ["Curate your collection.","Choose a niche and discover the products you want to review in the YNOT catalogue."],
  ["Make it your own.","Choose a brand name, palette and editorial storefront layout."],
  ["Preview your store.","Compose a branded shop in YNOT Business before confirming supplier terms."]
 ];
 return <section className="storefront-feature" id="storefront-builder" aria-labelledby="storefront-title" data-header-tone="light">
  <header className="storefront-heading"><div><p className="storefront-kicker">YNOT Studio / Business</p><h2 id="storefront-title">{fr?"Créez votre propre boutique.":"Build a store of your own."}</h2></div>
  <div className="storefront-intro"><p>{fr?"Notre direction artistique devient un modèle e-commerce : une boutique immersive, pensée pour votre marque et vos collections.":"Our editorial design becomes your e-commerce template: immersive visuals, curated collections and a storefront built around your brand."}</p><a className="storefront-primary" href={builder}>{fr?"Créer ma boutique":"Create my store"} <span aria-hidden="true">↗</span></a></div></header>
  <div className="storefront-split"><div className="storefront-stat" data-header-tone="dark"><p className="storefront-kicker">{fr?"Le catalogue YNOT":"The YNOT catalogue"}</p><strong className="storefront-number">{fr?"2 300+":"2,300+"}</strong><h3>{fr?"Références produits indexées.":"Indexed product references."}</h3><p>{fr?"Un point de départ pour constituer votre sélection e-commerce, puis découvrir le catalogue dans YNOT Business.":"A starting point for curating your own e-commerce collection. Explore the searchable catalogue in YNOT Business."}</p><a href={builder} className="storefront-textlink">{fr?"Explorer et créer":"Explore & build"} <span aria-hidden="true">↗</span></a><small>{fr?"Instantané des index France/EUR · 1er janv. 2027. Disponibilité, droits d’image, revente et modalités de livraison à vérifier. La recherche de produits se poursuit après connexion.":"France/EUR catalogue index snapshot · 1 Jan 2027. Supplier availability, image rights, resale and fulfilment terms must be verified. Live discovery continues after sign-in."}</small></div>
  <StorefrontShopPreview items={items} groups={groups} locale={locale}/></div>
  <div className="storefront-process"><header><p className="storefront-kicker">{fr?"Comment ça marche":"How it works"}</p><h3>{fr?"Du catalogue à votre marque.":"From catalogue to brand."}</h3></header>
   <div className="storefront-steps">{steps.map(([title,copy],index)=><article key={title}><span className="storefront-step-index">0{index+1}</span><h4>{title}</h4><p>{copy}</p></article>)}</div>
   <div className="storefront-cta"><p>{fr?"Commencez par une vitrine personnalisée. Intégration Shopify à venir.":"Start with a customised storefront preview. Shopify integration is planned for later."}</p><a href={builder} className="storefront-primary">{fr?"Démarrer sur YNOT Business":"Start in YNOT Business"} <span aria-hidden="true">↗</span></a></div>
  </div>
 </section>;
}
