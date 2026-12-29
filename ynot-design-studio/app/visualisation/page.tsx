import {DigitalServicePage} from "../../components/DigitalServicePage";
import {examples as x} from "../../content/service-examples";
export const metadata={title:"Interior renders & digital visualisation",description:"Interior and exterior rendering, concept visuals, visual staging, material and furniture studies for design and real estate brands."};
export default function Visualisation(){return <DigitalServicePage eyebrow="DIGITAL VISUALISATION · RENDERS" title="MAKE YOUR IDEAS VISIBLE." description="Photorealistic visualisations from your plans, photography and references." blocks={[
 {eyebrow:"INTERIOR VISUALISATION",title:"Living spaces, rooms and details",description:"Furniture, light, finishes and the atmosphere of a room.",media:x.interior,href:"/portfolio/villa-amaya",action:"Explore interior references",note:"Villa Amaya · UDesign concept references supplied for display."},
 {eyebrow:"MATERIAL & PRODUCT DESIGN",title:"Kitchens, bathrooms and finishes",description:"Material palettes and product options in context.",media:x.bath,href:"/portfolio/villa-albinoni-sierra-blanca",action:"Explore material and interior references",note:"Supplied project visuals; original authorship belongs to the project creators."},
 {eyebrow:"PROPERTY VISUALISATION",title:"Exterior and villa presentations",description:"Exteriors, gardens, terraces and property details.",media:x.villa,href:"/portfolio/curved-villa",action:"Explore villa references",note:"Curved Villa project visuals supplied for portfolio display."},
 {eyebrow:"VIRTUAL STAGING",title:"Furniture and visual alternatives",description:"Explore furniture alternatives from approved imagery.",media:x.room,href:"/room-designer",action:"Try the room designer"}
 ]}/>}
