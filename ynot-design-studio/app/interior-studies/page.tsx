import {notFound} from "next/navigation";
import {site} from "../../content/config";
import {HomeBathrooms,HomeReferences} from "../../components/HomeEditorial";
export const metadata={title:"Interior studies"};
export default function InteriorStudies(){
 const editorial=site.homeEditorial;if(!editorial?.references&&!editorial?.bathrooms)notFound();
 return <div className="interior-studies">{editorial.bathrooms&&<HomeBathrooms content={editorial.bathrooms}/>} {editorial.references&&<HomeReferences content={editorial.references}/>}</div>
}
