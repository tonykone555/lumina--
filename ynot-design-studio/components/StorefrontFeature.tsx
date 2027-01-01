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
 const steps=fr?[
  {tone:"ivory",title:"Votre collection.",copy:"Sélectionnez les objets du catalogue.",href:builder+"#store-editor",tag:"CATALOGUE"},
  {tone:"charcoal",title:"Votre identité.",copy:"Choisissez un thème et personnalisez votre marque.",href:builder+"#store-themes",tag:"DESIGN"},
  {tone:"stone",title:"Chaque détail.",copy:"Explorez les fiches produits immersives.",href:"https://ynotworld.app/storefront/ynot-editions?theme=Mosaic&product=catalogue-1",tag:"PRODUIT"},
  {tone:"olive",title:"Comment vendre.",copy:"Préparez votre boutique et partagez son aperçu.",href:"#sell-with-ynot",tag:"PROCESSUS"}
 ]:[
  {tone:"ivory",title:"Your collection.",copy:"Curate objects from the YNOT catalogue.",href:builder+"#store-editor",tag:"CATALOGUE"},
  {tone:"charcoal",title:"Your identity.",copy:"Choose a theme and make the brand yours.",href:builder+"#store-themes",tag:"DESIGN"},
  {tone:"stone",title:"Every detail.",copy:"Explore immersive product pages.",href:"https://ynotworld.app/storefront/ynot-editions?theme=Mosaic&product=catalogue-1",tag:"PRODUCT"},
  {tone:"olive",title:"How to sell.",copy:"Prepare your store and share its preview.",href:"#sell-with-ynot",tag:"PROCESS"}
 ];
 const groups=Object.entries(groupNames).filter(([id])=>items.some(item=>item.category===id)).map(([id,labels])=>({id,label:labels[fr?1:0]}));
 return <section className="storefront-feature" id="storefront-builder" aria-labelledby="storefront-title" data-header-tone="light">
  <header className="storefront-heading"><div>{!compact&&<p className="storefront-kicker">YNOT Studio / Business</p>}<h2 id="storefront-title">{fr?"Créez votre propre boutique.":"Build a store of your own."}</h2></div>
  <div className="storefront-intro">{!compact&&<p>{fr?"Des boutiques immersives, à l’image de votre marque.":"Immersive storefronts designed around your brand."}</p>}<a className="storefront-primary" href={builder}>{fr?"Créer ma boutique":"Create my store"}</a></div></header>
  <div className="storefront-split"><div className="storefront-stat" data-header-tone="dark"><p className="storefront-kicker">{fr?"Le catalogue YNOT":"The YNOT catalogue"}</p><strong className="storefront-number">{new Intl.NumberFormat(fr?"fr-FR":"en-GB").format(catalogueReferenceCount)}</strong><h3>{fr?"Références produits indexées.":"Indexed product references."}</h3><StorefrontWindow locale={locale} small/><small>{fr?"Index France/EUR · Visuels de démonstration ; disponibilité et droits d’image/revente à vérifier auprès des fournisseurs.":"France/EUR index · Demo visuals; confirm product availability and image/resale rights with suppliers."}</small></div>
  <StoreThemesPreview locale={locale} products={furniture} rooms={rooms}/></div>
  <div className="storefront-process-mosaic" aria-label={fr?"Créez votre boutique":"Build your store, step by step"}>{steps.map(step=><a key={step.tag} data-tone={step.tone} data-header-tone={step.tone==="charcoal"||step.tone==="olive"?"dark":"light"} href={step.href} className="storefront-process-tile"><small>{step.tag}</small><h3>{step.title}</h3><p>{step.copy}</p></a>)}</div>
  {compact?<details className="studio-more-catalogue"><summary>{fr?"Autres références":"More furniture references"}</summary><StorefrontShopPreview items={items} groups={groups} locale={locale}/></details>:<StorefrontShopPreview items={items} groups={groups} locale={locale}/>}
 </section>;
}
