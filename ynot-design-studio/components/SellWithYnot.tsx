import {catalogueReferenceCount,storefrontBuilder} from "./StorefrontWindow";
import {site} from "../content/config";
import StoreThemesPreview from "./StoreThemesPreview";
import "./StorefrontFeature.css";
import "./SellWithYnot.css";
export function SellWithYnot({locale="en"}:{locale?:"en"|"fr"}={}){
 const fr=locale==="fr";
 const furniture=site.furniture?.items.map(x=>({title:x.title,category:x.description,src:x.media.poster||x.media.src}))||[];
 const casa=site.projects.find(p=>p.slug==="casa-pinar");
 const rooms=casa?[casa.cover,...casa.chapters.flatMap(x=>x.media)].map(x=>({title:x.caption||x.alt,category:"Concept",src:x.src})):[];
 const stages=fr?[
  {label:"CATALOGUE",title:"Choisissez votre univers.",body:"Après approbation de votre compte, explorez le catalogue et sélectionnez vos produits.",href:storefrontBuilder+"#store-editor"},
  {label:"DESIGN",title:"Créez votre marque.",body:"Choisissez le nom, les couleurs et le thème de votre boutique.",href:storefrontBuilder+"#store-themes"},
  {label:"PRIX & PRODUITS",title:"Préparez vos produits.",body:"Vérifiez les droits, le stock, les coûts, la livraison et les retours. Fixez vos prix.",href:storefrontBuilder+"#store-preview"},
  {label:"PUBLICATION",title:"Partagez votre boutique.",body:"Publiez un aperçu partageable. Paiement et livraison restent à connecter.",href:storefrontBuilder}
 ]:[
  {label:"CATALOGUE",title:"Choose your collection.",body:"Approved accounts can explore the catalogue and select products.",href:storefrontBuilder+"#store-editor"},
  {label:"DESIGN",title:"Build your brand.",body:"Choose your store name, colours and theme.",href:storefrontBuilder+"#store-themes"},
  {label:"PRICING & PRODUCTS",title:"Prepare your products.",body:"Confirm resale and image rights, stock, costs, delivery and returns. Set your prices.",href:storefrontBuilder+"#store-preview"},
  {label:"PUBLISHING",title:"Share your store.",body:"Publish a shareable preview. Payments and supplier fulfilment still need connecting.",href:storefrontBuilder}
 ];
 return <article className="sell-chapter" data-header-tone="light" aria-labelledby="sell-chapter-title"><header className="sell-hero">
 <div className="sell-hero-copy"><span className="sell-kicker">YNOT BUSINESS / {fr?"VENTE EN LIGNE":"SELL ONLINE"}</span><h2 id="sell-chapter-title">{fr?"Vos produits. Votre boutique.":"Your products. Your store."}</h2><p>{fr?"Transformez une sélection de produits en une boutique qui vous ressemble. Commencez gratuitement par un projet de boutique.":"Turn a curated product collection into a storefront that feels like your own brand. Start with a free private design preview."}</p><strong className="sell-count">{new Intl.NumberFormat(fr?"fr-FR":"en-GB").format(catalogueReferenceCount)}</strong><small>{fr?"Références produits indexées · France/EUR · 1er janv. 2027. Disponibilité et conditions de revente à vérifier.":"Indexed product references · France/EUR · 1 Jan 2027. Availability and resale terms must be verified."}</small><a className="sell-action" href={storefrontBuilder}>{fr?"Créer ma boutique":"Create my store"}</a></div><div className="sell-hero-visual"><StoreThemesPreview locale={locale} products={furniture} rooms={rooms} id="sell-store-themes-preview"/></div></header>
 <section className="sell-stages" aria-label={fr?"Votre parcours":"Your journey"}><div className="storefront-process-mosaic sell-stage-mosaic">{stages.map((s,i)=><a key={s.title} className="storefront-process-tile" data-tone={["ivory","charcoal","stone","olive"][i]} data-header-tone={i===1||i===3?"dark":"light"} href={s.href}><small>{s.label}</small><h3>{s.title}</h3><p>{s.body}</p></a>)}</div></section>
 <section className="sell-overview" data-header-tone="dark"><div><p className="sell-kicker">{fr?"LE MODÈLE":"THE MODEL"}</p><h3>{fr?"Vendre sans gérer un stock physique.":"Sell without holding physical inventory."}</h3><p>{fr?"Vous créez la marque. Un fournisseur autorisé expédie au client ; vous gérez le service client et les retours. Le paiement n’est pas encore actif.":"You build the brand. An authorised supplier ships to your customer; you manage customer support and returns. This is the intended model, not an active checkout."}</p></div><div className="sell-order-path" aria-label={fr?"Parcours conceptuel d’une commande":"Illustrative order flow"}>{(fr?["Client","Votre boutique","Fournisseur autorisé","Livraison"]:["Customer","Your store","Authorised supplier","Delivery"]).map(label=><div key={label}><strong>{label}</strong></div>)}</div></section>
 <section className="sell-final" data-header-tone="light"><div><p className="sell-kicker">{fr?"COMMENCER":"GET STARTED"}</p><h3>{fr?"Créez votre première boutique.":"Build your first store."}</h3><p>{fr?"Créez et publiez un aperçu après approbation de votre compte. Le paiement, la livraison et Shopify seront proposés ultérieurement.":"Create and publish a store preview after account approval. Live payments, supplier fulfilment and Shopify integration are planned for later."}</p></div><a className="sell-action" href={storefrontBuilder}>{fr?"Commencer avec YNOT":"Start with YNOT"}</a></section></article>
}
