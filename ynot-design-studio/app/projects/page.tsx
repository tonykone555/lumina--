import {site} from "../../content/config";
import {ProjectIndex} from "../../components/Editorial";
export default function Projects(){return <ProjectIndex title={site.labels.allProjects} description={site.intro.text} projects={site.projects} labels={site.labels} motion={site.motion} opening={site.collectionOpenings?.projects} editorial={site.editorialPalettes?.projects}/>}

