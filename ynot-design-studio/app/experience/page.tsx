import {EditorialBand} from "../../components/MaterialEditorial";
import {notFound} from "next/navigation";
import {site} from "../../content/config";
import {Experience} from "../../components/Experience";
export const metadata={title:"Interactive experience",description:site.experience?.description};
export default function Explore(){const data=site.experience;if(!data)notFound();const furniture=(site.furniture?.items??[]).filter(f=>data.furnitureItems.includes(f.title));return <><Experience data={data} furniture={furniture} labels={site.filmLabels} motionEnabled={site.motion.enabled}/><EditorialBand entry={site.editorialPalettes?.experience}/></>}
