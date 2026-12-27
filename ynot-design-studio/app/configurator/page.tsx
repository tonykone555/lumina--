import {notFound} from "next/navigation";
import {site} from "../../content/config";
import {VillaConfigurator} from "../../components/VillaConfigurator";
export const metadata={title:"Villa design configurator",description:"Explore and customise a luxury villa interior with matching catalogue references and an indicative design brief."};
export default function ConfiguratorPage(){if(!site.configurator)notFound();return <VillaConfigurator data={site.configurator}/>}
