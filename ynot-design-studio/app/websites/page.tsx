import {DigitalServicePage} from "../../components/DigitalServicePage";
import {examples as x,workflow as w} from "../../content/service-examples";
export const metadata={title:"Website design & immersive experiences",description:"Premium websites for real estate, interior design and furniture brands, with visual portfolios, property tours, configurators and client project workspaces."};
export default function Websites(){return <DigitalServicePage eyebrow="DIGITAL EXPERIENCES BUILT FOR YOUR BRAND" title="WEBSITES THAT PEOPLE CAN EXPLORE." description="Full-bleed portfolios and interactive experiences, made around your brand." blocks={[
 {title:"Editorial property websites",eyebrow:"Website design",description:"Immersive galleries and cinematic project pages.",media:w.ui,href:"/",action:"Explore our live website",note:w.ui.credit},
 {title:"Product & material configurators",eyebrow:"Interactive design",description:"Change furniture, lighting and finishes directly in the room.",media:x.configurator,href:"/configurator",action:"Try the configurator"},
 {title:"Interactive 360° room tours",eyebrow:"Virtual tour",description:"Look around the space and explore each room.",media:x.tour,href:"/interactive-villas/panorama.html",action:"Enter the virtual tour"},
 {title:"Client design workspaces",eyebrow:"Project studio",description:"Upload your references and explore new furniture and design ideas.",media:w.team,href:"/room-designer",action:"Explore the room designer",note:w.team.credit}
 ]}/>}
