import Link from "next/link";
import {SelectedProjectGrid} from "../../components/SelectedProjectGrid";
import "./portfolio.css";
import "../../components/EditorialStudio.css";
export const metadata={title:"Visual portfolio",description:"A curated collection of approved villa, interior and design visual references demonstrating YNOT Studio’s digital production services."};
export default function VisualPortfolio(){return <article className="visual-portfolio portfolio-editorial">
 <header className="studio-portfolio-intro" data-header-tone="light"><p className="journey-kicker">Selected work</p><div><h1>Architecture in focus.</h1><p>Explore a curated archive of residential and interior visual references, alongside our own interactive architectural concept.</p><p className="studio-index-credit">Supplied project visuals are used with permission. Original design and render credits remain with their respective creators.</p></div></header>
 <div className="studio-portfolio-list"><SelectedProjectGrid/></div>
 <section className="studio-portfolio-end" data-header-tone="light"><h2>Your project, digitally experienced.</h2><p>Turn existing imagery, drawings and renders into a cohesive digital presentation.</p><Link className="studio-text-link" href="/project-studio">Discuss a project ↗</Link></section>
 </article>}
