import {EditorialBand} from "../../components/MaterialEditorial";
import {notFound} from "next/navigation";
import {site} from "../../content/config";
import {CollectionHero} from "../../components/CollectionHero";
import {HomeBathrooms,HomeReferences} from "../../components/HomeEditorial";
export const metadata={title:"Interior studies"};
export default function InteriorStudies(){
 const editorial=site.homeEditorial;if(!editorial?.references&&!editorial?.bathrooms)notFound();
 const opening=site.collectionOpenings?.["interior-studies"];return <div className="collection-page interior-studies">{opening&&<CollectionHero opening={opening}/>}{editorial.bathrooms&&<HomeBathrooms content={editorial.bathrooms}/>} <EditorialBand entry={site.editorialPalettes?.["interior-studies"]}/> {editorial.references&&<HomeReferences content={editorial.references}/>}</div>
}
