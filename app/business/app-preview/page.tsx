import RentalStoreApp from "../../rent/RentalStoreApp";
const business={name:"YNOT Clean",city:"London",category:"Clean",description:"Professional cleaning equipment for your next project.",colour:"#426b61"};
const products=[{id:"extractor",name:"Carpet extractor",description:"Deep cleaning equipment · example",image_url:null,daily_cents:3500},{id:"steam",name:"Steam cleaner",description:"Multi-surface cleaning · example",image_url:null,daily_cents:2500},{id:"washer",name:"Pressure washer",description:"Outdoor cleaning · example",image_url:null,daily_cents:4000}];
export default function AppPreview(){return <RentalStoreApp business={business} products={products} demo/>}
