import {notFound} from "next/navigation";
import {site} from "../../content/config";
import {FilmCollection} from "../../components/Films";
import Link from "next/link";
export const metadata={title:"Architecture in motion"};
export default function Films(){if(!site.archiveFilms)notFound();return <div className="film-archive-page"><FilmCollection collection={{...site.archiveFilms,notice:site.archiveFilms.notice??"Architectural visualisations."}} mode="archive"/><div className="chapter-links archive-links"><Link href="/interactive-villas/index.html">Interactive villas</Link><Link href="/experience">Explore the experience</Link></div></div>}
