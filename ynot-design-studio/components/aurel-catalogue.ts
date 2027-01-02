import {site} from "../content/config";
import type {Group} from "./room-designer-engine";
export const aurelGroups=():Group[]=>["sofa","table","light","floor-lamp","accent-table"].flatMap(id=>{
 const g=site.configurator?.groups.find(g=>g.id===id);if(!g)return[];
 const options=g.options.filter(o=>!!o.sprite&&!!o.product);return options.length?[{id:g.id,label:g.label,options}]:[];
});
export const aurelProductHref=(group:string,choice:string)=>"/website-demo/maison-aurel/product/"+encodeURIComponent(group)+"/"+encodeURIComponent(choice);
