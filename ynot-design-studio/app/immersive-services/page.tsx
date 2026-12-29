import {DigitalServicePage} from "../../components/DigitalServicePage";
import {examples as x} from "../../content/service-examples";
export const metadata={title:"Interactive & immersive design services",description:"360° virtual tours, interactive property masterplans, floor plans, visual configurators and digital showroom experiences for websites."};
export default function ImmersiveServices(){return <DigitalServicePage eyebrow="IMMERSIVE DIGITAL DESIGN" title="LET PEOPLE EXPLORE." description="Interactive experiences, integrated into your existing website." blocks={[
 {eyebrow:"VIRTUAL PROPERTY TOURS",title:"360° interiors",description:"Explore rooms with panoramic views and interactive hotspots.",media:x.tour,href:"/interactive-villas/panorama.html",action:"Walk through the live demonstration",note:"Image: supplied Oasis Villa Riyadh project reference. The linked YNOT concept tour is an interactive demonstration, not a scan of a completed property."},
 {eyebrow:"PROPERTY PRESENTATION",title:"Interactive floor plans & masterplans",description:"Choose a residence, view its floor plan and enter rooms.",media:x.floor,href:"/interactive-villas/cutaway.html",action:"Explore Casa Luma"},
 {eyebrow:"CUSTOMISATION",title:"Furniture and material configurators",description:"Change furniture, lighting and finishes directly in the scene.",media:x.configurator,href:"/configurator",action:"Try the live configurator"},
 {eyebrow:"WEB INTEGRATION",title:"Under your own brand",description:"Integrate immersive modules under your own brand.",media:x.site,href:"/websites",action:"Explore website production"}
 ]}/>}
