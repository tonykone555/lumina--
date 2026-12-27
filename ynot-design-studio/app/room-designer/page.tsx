import {notFound} from "next/navigation";
import {site} from "../../content/config";
import {RoomDesigner} from "../../components/RoomDesigner";
export const metadata={title:"Room Designer",description:"Upload your own room and try different YNOT catalogue furniture shapes with instant local previews."};
export default function RoomDesignerPage(){
 const config=site.configurator;if(!config?.compositor)notFound();
 const ids=["sofa","table","light","floor-lamp","accent-table"];
 const groups=ids.flatMap(id=>{const g=config.groups.find(g=>g.id===id);if(!g)return[];const options=g.options.filter(o=>!!o.sprite&&!!o.product);return options.length?[{id:g.id,label:g.label,options}]:[]});
 if(!groups.length)notFound();
 return <RoomDesigner groups={groups} sample={config.compositor.stoneScene}/>;
}
