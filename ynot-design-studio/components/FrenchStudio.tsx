import Link from "./StudioLink";
import {site} from "../content/config";
import {examples as images} from "../content/service-examples";
import {frenchConfigurator} from "../content/french-configurator";
import {HomepageProductReveal} from "./HomepageProductReveal";
import {CinematicOpening} from "./CinematicOpening";
import {StudioDeck} from "./StudioDeck";
import {StudioFilm} from "./AgencyStudio";
import {WebsiteWindow} from "./WebsiteWindow";
import {DigitalServiceMosaic} from "./DigitalServiceMosaic";
import {RoomIntegrationShowcase} from "./RoomIntegrationShowcase";
import {JourneyImmersive} from "./JourneyImmersive";
import {StorefrontFeature} from "./StorefrontFeature";
import {SellWithYnot} from "./SellWithYnot";
import {HomeConfigurator} from "./HomeConfigurator";
import {SelectedProjectGrid} from "./SelectedProjectGrid";
import {AgencyBrief} from "./AgencyBrief";
import type {ReactNode} from "react";
import "./AgencyStudio.css";
import "./CuratedStudioJourney.css";
import "./EditorialStudio.css";
import "./FrenchStudio.css";

const demo="/website-demo/casa-luma-fr.html";
const contact="/fr/contact";
const hero={...site.hero,eyebrow:"YNOT / STUDIO D’EXPÉRIENCES DIGITALES",title:"AU-DELÀ\nDU RENDU.",subtitle:"Sites web, visualisations et expériences immersives pour l’immobilier et l’architecture.",cta:{label:"Découvrir nos réalisations",href:"#website-showcase"}};
function Heading({kicker,title,copy,children,page=false}:{kicker:string;title:string;copy?:string;children?:ReactNode;page?:boolean}){
return <header className={"agency-editorial"+(page?" agency-page-heading":"")} data-header-tone="light">{kicker&&<p className="agency-kicker">{kicker}</p>}<div>{page?<h1>{title}</h1>:<h2>{title}</h2>}{copy&&<p>{copy}</p>}{children}</div></header>
}
function WebsiteShowcase({id="website-showcase",title="Un site web qui donne vie à vos biens.",compact=false}:{id?:string;title?:string;compact?:boolean}){
return <section className="agency-web-showcase" id={id} data-header-tone="light"><Heading kicker={compact?"":"01 / Sites web & création digitale"} title={title} copy={compact?"Sites sur mesure et fonctionnalités interactives à votre image.":"Nous créons des sites immobiliers et des portfolios sur mesure pour les mandataires, agences, architectes et promoteurs. Vous avez déjà un site ? Nous y intégrons nos expériences interactives, à votre image."}><div className="agency-actions">{!compact&&<a className="agency-link" href={demo} target="_blank" rel="noopener noreferrer">Ouvrir le site de démonstration</a>}<Link className="agency-primary" href={contact+"?service=website"}>Parlons de votre site</Link></div></Heading><WebsiteWindow locale="fr"/><div className="agency-demo-footer"><span>{compact?"Concept de site YNOT":"Concept original YNOT Studio · site de démonstration, non commandé par un client."}</span><a href={demo} target="_blank" rel="noopener noreferrer">Ouvrir Casa Luma</a></div>{!compact&&<><RoomIntegrationShowcase locale="fr" id="website-room-visualiser"/><DigitalServiceMosaic locale="fr"/></>}</section>
}
function Collaboration({compact=false}:{compact?:boolean}={}){
return <section className="agency-partner" data-header-tone="light"><Heading kicker={compact?"":"Pour les professionnels de l’immobilier"} title={compact?"Votre vision commence ici.":"Votre partenaire digital."} copy={compact?"Un bien ou tout votre portefeuille. Une expérience digitale à votre image.":"Ensemble, développons un projet ou tout votre portefeuille immobilier. Nous intervenons à vos côtés, sous votre identité visuelle, sur la création de sites, les rendus et le contenu de vos annonces."}><div className="agency-actions"><Link href={contact} className="agency-primary">Travaillons ensemble</Link><Link href="/fr/processus" className="agency-link">Notre méthode</Link></div></Heading>{!compact&&<div className="agency-partner-steps"><div><p className="agency-kicker">01 / Échanger</p><h3>Parlez-nous de vos besoins.</h3><p>Partagez vos annonces, photos, plans ou votre site actuel.</p></div><div><p className="agency-kicker">02 / Créer</p><h3>Commençons par un projet.</h3><p>Validons ensemble la direction, les livrables et le périmètre.</p></div><div><p className="agency-kicker">03 / Intégrer</p><h3>À votre image.</h3><p>Recevez vos contenus ou intégrez les fonctionnalités à votre site.</p></div></div>}</section>
}
const services=[
{title:"Sites web immobiliers",copy:"Sites vitrines, espaces dédiés aux biens, filtres de recherche, formulaires de contact et demandes de visite.",href:"/fr/sites-web"},
{title:"Visualisation et rendus",copy:"Rendus d’intérieurs et d’extérieurs, plans illustrés, brochures et supports de présentation.",href:"/fr/visualisation"},
{title:"Expériences immersives",copy:"Visites à 360°, plans interactifs, vues aériennes et configurateurs de mobilier.",href:"/fr/immersif"},
{title:"Médias et films",copy:"Films architecturaux, animations et visuels marketing à partir de vos photos et rendus autorisés.",href:"/fr/films"}];
function Services({compact=false}:{compact?:boolean}={}){
return <section className="agency-services" data-header-tone="light"><Heading kicker={compact?"":"Nos services"} title={compact?"Notre savoir-faire.":"Tout pour mettre vos biens en valeur."} copy={compact?undefined:"Une production digitale cohérente, de la première présentation à la mise en ligne."}/><div className="agency-service-list">{services.map(s=><Link key={s.href} href={s.href}><h3>{s.title}</h3><p>{compact?["Sites sur mesure et intégration","Rendus, plans et présentations","Visites 360°, plans et configurateurs","Films et contenus marketing"][services.indexOf(s)]:s.copy}</p>{!compact&&<span>Découvrir</span>}</Link>)}</div><div className="agency-service-more"><Link className="agency-link" href="/fr/processus">Notre méthode</Link><Link className="agency-link" href={contact}>Nous contacter</Link></div></section>
}
function Configurator({compact=false}:{compact?:boolean}={}){
return <section className="journey-config journey-split" aria-labelledby="fr-config-title"><div className="journey-panel journey-stone" data-header-tone="light"><p className="journey-kicker">Mobilier et matériaux</p><h2 className="journey-title" id="fr-config-title">Un espace à votre image.</h2><p>{compact?"Changez le mobilier, l’éclairage et les finitions.":"Permettez aux visiteurs de comparer les formes de mobilier, les luminaires et les finitions sur votre propre site."}</p><div className="journey-actions"><Link className="journey-link" href="/fr/configurateur">Configurateur complet</Link><Link className="journey-link" href="/room-designer">Aménager une pièce (EN)</Link></div><small>Démonstration conceptuelle interactive.</small></div><div className="journey-config-view" data-header-tone="light"><HomeConfigurator data={frenchConfigurator} editorial locale="fr"/></div></section>
}
function LumaFilm({compact=false}:{compact?:boolean}={}){
return <StudioFilm locale="fr" slug="casa-luma" label={compact?"Casa Luma · Résidence conceptuelle":"03 / Expériences immersives"} title="De l’extérieur à l’intérieur." description={compact?"Explorez chaque étage et pièce.":"Casa Luma : un concept original réunissant étages, pièces connectées et séquences cinématographiques."} href="/interactive-villas/cutaway.html" action="Explorer Casa Luma (EN)"/>
}
function VisualFilm({compact=false}:{compact?:boolean}={}){
return <StudioFilm locale="fr" slug="interior-visions" label="Visualisation et film" title={compact?"L’architecture en mouvement.":"Donnez forme à votre vision."} description={compact?"Des plans aux visuels cinématographiques.":"Rendus d’architecture, intérieurs et présentations cinématographiques. Vos plans ou vos visuels deviennent un récit prêt à partager."} href="/fr/visualisation" action="Découvrir nos visualisations"/>
}
function PeopleFilm({compact=false}:{compact?:boolean}={}){
return <StudioFilm locale="fr" slug="people-in-motion" label="Du concept à la livraison" title={compact?"Créons ensemble.":"Une collaboration, au-delà d’un livrable."} description={compact?"De votre brief à la mise en ligne.":"Confiez-nous vos documents ou une nouvelle idée. Nous les transformons en une présentation digitale cohérente."} href={contact} action="Démarrer un projet"/>
}
function Projects({featured=false}:{featured?:boolean}){
return <section className="studio-selected-work agency-selected" data-header-tone="light"><header className="studio-index-heading"><h2>Références visuelles</h2>{featured&&<Link href="/fr/projets">Tous les projets</Link>}</header><SelectedProjectGrid featured={featured} limit={featured?3:undefined} locale="fr"/><p className="studio-index-credit">Casa Luma est un concept YNOT Studio. Les autres projets sont présentés avec autorisation ; la paternité de la conception et des visuels appartient à leurs créateurs. Les fiches détaillées originales sont en anglais.</p></section>
}
function FooterFr(){
return <footer className="french-footer" data-header-tone="dark"><div><p className="agency-kicker">YNOT STUDIO</p><h2>Votre vision commence ici.</h2><Link href={contact}>Nous contacter</Link><a href="mailto:tonykone555@gmail.com">tonykone555@gmail.com</a></div><nav aria-label="Navigation de pied de page"><Link href="/fr">Studio</Link><Link href="/fr/sites-web">Sites web</Link><Link href="/fr/visualisation">Visualisation</Link><Link href="/fr/immersif">Expériences immersives</Link><Link href="/fr/projets">Projets</Link><Link href="/fr/processus">Notre méthode</Link><Link href="/fr/contact">Contact</Link><a href="https://www.instagram.com/ynotworlds/" target="_blank" rel="noopener noreferrer">Instagram</a><Link href="/" lang="en" hrefLang="en">English</Link></nav><small>© YNOT Design Studio · Concepts et références visuelles, crédits conservés.</small></footer>
}
type Tile={title:string;copy:string;image:string;alt:string;href:string;action:string;credit?:string};
function Tiles({tiles}:{tiles:Tile[]}){
return <div className="agency-service-visuals" data-header-tone="light">{tiles.map(t=><article key={t.href+t.title}><Link href={t.href}><img src={t.image} alt={t.alt} title={t.credit} loading="lazy" decoding="async"/></Link><h2>{t.title}</h2><p>{t.copy}</p><Link className="agency-link" href={t.href}>{t.action}</Link></article>)}</div>
}
const interiors:Tile[]=[{title:"Espaces de vie",copy:"Lumière, mobilier et ambiance d’un intérieur.",image:images.interior.src,alt:"Référence d’intérieur Villa Amaya",href:"/portfolio/villa-amaya",action:"Voir le projet (EN)",credit:images.interior.credit},{title:"Matières et finitions",copy:"Salles de bains, cuisines et matériaux mis en contexte.",image:images.bath.src,alt:"Référence Villa Albinoni",href:"/portfolio/villa-albinoni-sierra-blanca",action:"Voir le projet (EN)",credit:images.bath.credit},{title:"Aménagement virtuel",copy:"Comparez des formes de mobilier et des finitions.",image:images.configurator.src,alt:"Concept de salon méditerranéen",href:"/fr/configurateur",action:"Essayer le configurateur",credit:images.configurator.credit}];
const exteriors:Tile[]=[{title:"Villas et espaces extérieurs",copy:"Mettez en scène le jardin, les terrasses et les détails de l’architecture.",image:images.villa.src,alt:"Référence extérieure Curved Villa",href:"/portfolio/curved-villa",action:"Voir le projet (EN)",credit:images.villa.credit},{title:"Plans interactifs",copy:"Explorez la distribution des pièces et des étages.",image:images.floor.src,alt:"Plan en coupe Casa Luma",href:"/interactive-villas/cutaway.html",action:"Essayer le plan (EN)",credit:images.floor.credit},{title:"Projets immobiliers",copy:"Présentez les biens existants ou les futurs projets sur une page dédiée.",image:images.site.src,alt:"Référence de présentation extérieure",href:"/fr/projets",action:"Voir les références",credit:images.site.credit}];
function MainOpening(){
return <><CinematicOpening locale="fr" hero={hero} motion={site.motion} media={hero.walkthrough?.media??hero.slides[0]}/><HomepageProductReveal locale="fr"/><div className="curated-studio-journey studio-editorial-arrangement agency-home"><Heading kicker="" title="Espaces. Récits. Expériences digitales." copy="Sites, visualisations et expériences immersives pour l’architecture, les intérieurs et le commerce."/><div className="home-visual-chapter" aria-label="Design digital et commerce"><WebsiteShowcase compact title="Des sites web immersifs."/><StorefrontFeature locale="fr" compact/></div><div className="home-visual-chapter" aria-label="Expériences immobilières immersives"><JourneyImmersive locale="fr" compact/><Configurator compact/><RoomIntegrationShowcase locale="fr"/><LumaFilm compact/></div><div className="home-visual-chapter" aria-label="Visualisations et projets"><Projects featured/><VisualFilm compact/></div><Services compact/><PeopleFilm compact/><Collaboration compact/></div></>
}
function ServiceTeaser({kicker,title,copy,tiles,href}:{kicker:string;title:string;copy:string;tiles:Tile[];href:string}){
return <article className="agency-page"><Heading page kicker={kicker} title={title} copy={copy}><Link className="agency-primary" href={href}>En savoir plus</Link></Heading><Tiles tiles={tiles}/><Collaboration/></article>
}
export function FrenchHome(){
return <div className="french-studio" lang="fr"><StudioDeck panels={[
{id:"opening",title:"Accueil",content:<MainOpening/>},
{id:"sell-with-ynot",title:"Vendre avec YNOT",content:<SellWithYnot locale="fr"/>},
{id:"digital-design",title:"Sites web & digital",content:<article className="agency-page"><Heading page kicker="Création digitale" title="Un site conçu pour votre activité." copy="Une présence indépendante, adaptée à votre marque et à votre clientèle."><Link className="agency-primary" href="/fr/sites-web">Découvrir nos sites web</Link></Heading><WebsiteShowcase id="website-showcase-chapter"/><Collaboration/></article>},
{id:"interior-renders",title:"Rendus intérieurs",content:<ServiceTeaser kicker="Visualisation intérieure" title="Révélez l’âme de vos espaces." copy="Rendus, matériaux, mise en scène virtuelle et détails." tiles={interiors} href="/fr/visualisation"/>},
{id:"property-renders",title:"Rendus immobiliers",content:<ServiceTeaser kicker="Visualisation immobilière" title="Présentez des biens inspirants." copy="Les vues extérieures, plans et détails nécessaires à votre présentation." tiles={exteriors} href="/fr/visualisation"/>},
{id:"immersive-experiences",title:"Expériences immersives",content:<article className="agency-page"><Heading page kicker="Visites et plans" title="Faites découvrir chaque pièce." copy="Des expériences interactives et des films intégrés à votre propre site."><Link className="agency-primary" href="/fr/immersif">Essayer les expériences</Link></Heading><LumaFilm/><Collaboration/></article>},
{id:"what-we-do",title:"Nos services",content:<article className="agency-page"><Services/><Collaboration/><FooterFr/></article>}
]}/></div>
}
export function FrenchPage({section}:{section:string}){
let content:ReactNode;
switch(section){
case "sites-web":
content=<><Heading page kicker="YNOT Studio / Sites web" title="Créez un site immobilier à votre image." copy="Une vitrine indépendante pour vos annonces, vos services et votre expertise. Nous concevons des sites modernes, adaptés au téléphone et à l’ordinateur, avec des expériences interactives."><Link className="agency-primary" href={contact+"?service=website"}>Créer mon site</Link></Heading><WebsiteShowcase title="Un vrai site web, à essayer dès maintenant."/><section className="agency-services"><Heading kicker="Nos solutions" title="Un nouveau site. Ou un site enrichi." copy="Nous créons le projet complet ou intégrons uniquement les fonctionnalités dont vous avez besoin."/><div className="agency-service-list">{[{s:"website",t:"Site immobilier sur mesure",d:"Catalogue de biens, recherche, pages d’annonces et demandes de visite."},{s:"integration",t:"Intégration à votre site",d:"Visites 360°, plans interactifs et films, sans refonte complète."},{s:"ongoing",t:"Un partenaire de production",d:"Accompagnement régulier pour vos contenus, sous votre propre marque."}].map(s=><Link href={contact+"?service="+s.s} key={s.s}><h3>{s.t}</h3><p>{s.d}</p><span>Parlons-en</span></Link>)}</div></section><PeopleFilm/><Collaboration/></>;break;
case "visualisation":content=<><Heading page kicker="Rendus et visualisation" title="Donnez forme à vos idées." copy="Des visuels photoréalistes, à partir de vos plans, photos ou références."><Link className="agency-primary" href={contact+"?service=visualisation"}>Discuter d’un projet</Link></Heading><VisualFilm/><Tiles tiles={[...interiors,...exteriors]}/><p className="french-credit">Références de projets fournies avec autorisation. La paternité de la conception et des visuels reste à leurs créateurs.</p><Collaboration/></>;break;
case "immersif":content=<><Heading page kicker="Architecture immersive" title="Laissez vos visiteurs explorer." copy="Visites panoramiques, plans, programmes immobiliers et configurateurs intégrés à votre site existant. Nos expériences sont fonctionnelles ; certaines interfaces originales sont en anglais."><Link className="agency-primary" href={contact+"?service=immersive"}>Intégrer une expérience</Link></Heading><div className="agency-home"><JourneyImmersive locale="fr"/><Configurator/></div><LumaFilm/><Collaboration/></>;break;
case "projets":content=<><Heading page kicker="Portfolio" title="Une sélection de références." copy="Des concepts interactifs originaux et des visuels de projets autorisés, présentés avec leurs crédits."><Link className="agency-primary" href={contact}>Présenter votre projet</Link></Heading><Projects/><Collaboration/></>;break;
case "processus":content=<><Heading page kicker="Notre méthode" title="Du brief à la mise en ligne." copy="Une production digitale pensée pour s’intégrer à votre activité, à votre équipe et à vos supports."/><PeopleFilm/><Collaboration/><Services/></>;break;
case "films":content=<><Heading page kicker="Médias et films" title="L’architecture en mouvement." copy="Films et visuels cinématographiques, à partir de documents et images autorisés."><Link className="agency-primary" href={contact+"?service=film"}>Créer un film</Link></Heading><VisualFilm/><LumaFilm/><PeopleFilm/><Collaboration/></>;break;
case "configurateur":content=<><Heading page kicker="Démonstration interactive" title="Imaginez votre espace." copy="Changez les formes de mobilier, les luminaires et les matériaux en direct. Une visualisation conceptuelle à intégrer à votre propre site."><Link className="agency-primary" href={contact+"?service=immersive"}>Intégrer un configurateur</Link></Heading><div className="agency-home"><Configurator/></div><Collaboration/></>;break;
default:content=<><Heading page kicker="Collaboration professionnelle" title="Travaillons ensemble." copy="Mandataire indépendant, agence immobilière, professionnel de la location ou studio : dites-nous comment nous pouvons vous accompagner."><Link className="agency-link" href="/fr/sites-web">Explorer le site de démonstration</Link></Heading><section className="agency-form-wrap" data-header-tone="light"><AgencyBrief locale="fr"/></section><PeopleFilm/></>;
}
return <article className="agency-page french-studio" lang="fr">{content}<FooterFr/></article>
}
