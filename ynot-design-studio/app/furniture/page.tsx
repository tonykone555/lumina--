import {notFound} from "next/navigation";
import {site} from "../../content/config";
import {FilmCollection} from "../../components/Films";
export const metadata={title:site.furniture?.title??"Furniture",description:site.furniture?.description};
export default function FurniturePage(){if(!site.furniture)notFound();return <FilmCollection collection={site.furniture} mode="furniture"/>}
