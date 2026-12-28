import {notFound} from "next/navigation";
import {site} from "../../content/config";
import {ProjectStudio} from "../../components/ProjectStudio";
import "./project-studio.css";
export const metadata={title:"Client Project Studio",description:"Create a project brief, collect plans and references, and request a tailored YNOT Studio proposal."};
export default function ProjectStudioPage(){const config=site.clientProjectStudio;if(!config)notFound();return <ProjectStudio config={config} brand={site.brand.name}/>}
