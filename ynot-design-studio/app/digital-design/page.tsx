import {ProductionProcess} from "../../components/ProductionProcess";
import {DigitalServicePage} from "../../components/DigitalServicePage";
import {examples as x} from "../../content/service-examples";
export const metadata={title:"Digital design & production",description:"Digital production for your brand: visual renders, websites, immersive tours, cinematic content and interactive design."};
export default function DigitalDesign(){return <DigitalServicePage eyebrow="YNOT STUDIO · DIGITAL PRODUCTION" title="WE DESIGN THE DIGITAL EXPERIENCE." description="From a single reference to a complete digital presentation." introContent={<ProductionProcess compact/>} blocks={[
 {eyebrow:"VISUAL DESIGN",title:"Interior renders & visualisation",description:"Photorealistic interiors, exteriors and material studies.",media:x.interior,href:"/visualisation",action:"Explore our rendering services",note:"Portfolio reference: Villa Amaya, supplied project imagery; original concept credit UDesign."},
 {eyebrow:"WEBSITE DESIGN",title:"Premium websites",description:"Create a new site or add immersive features to your own.",media:x.site,href:"/websites",action:"Explore website services"},
 {eyebrow:"INTERACTIVE DESIGN",title:"Immersive experiences",description:"360° tours, floor plans and interactive showrooms.",media:x.configurator,href:"/immersive-services",action:"Explore immersive services"},
 {eyebrow:"CINEMATIC CONTENT",title:"Video & visual storytelling",description:"Cinematic edits from approved photography and renders.",media:x.film,href:"/showreels",action:"Explore cinematic showreels",note:"Licensed villa footage shown as a motion-content example."}
 ]}/>}
