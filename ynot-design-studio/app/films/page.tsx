import {notFound} from "next/navigation";
import {site} from "../../content/config";
import {CollectionHero} from "../../components/CollectionHero";
import {FilmCollection} from "../../components/Films";
import Link from "next/link";
export const metadata={title:"Cinematic films & showreels"};
export default function Films(){if(!site.archiveFilms)notFound();const opening=site.collectionOpenings?.films;return <div className="collection-page film-archive-page">{opening&&<CollectionHero opening={opening}/>}<FilmCollection collection={{...site.archiveFilms,notice:site.archiveFilms.notice??"Architectural visualisations."}} mode="archive" embedded={!!opening} editorial={site.editorialPalettes?.["films"]}/><div className="chapter-links archive-links"><Link href="/showreels">Explore cinematic showreels and credits</Link><Link href="/interactive-villas/index.html">Interactive villas</Link><Link href="/experience">Explore the experience</Link></div></div>}

