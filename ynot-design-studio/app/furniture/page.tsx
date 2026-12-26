import {notFound} from "next/navigation";
import {site} from "../../content/config";
import {CollectionHero} from "../../components/CollectionHero";
import {FilmCollection} from "../../components/Films";
export const metadata={title:site.furniture?.title??"Furniture",description:site.furniture?.description};
export default function FurniturePage(){if(!site.furniture)notFound();const opening=site.collectionOpenings?.furniture;return <div className="collection-page">{opening&&<CollectionHero opening={opening}/>}<FilmCollection collection={site.furniture} mode="furniture" embedded={!!opening} editorial={site.editorialPalettes?.["furniture"]}/></div>}
