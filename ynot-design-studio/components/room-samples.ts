import type {Box,Group,Region} from "./room-designer-engine";
export type RoomSample={id:string;name:string;type:string;src:string;placements:{group:string;choice:string;box:Box}[]};
export const roomSamples:RoomSample[]=[
 {id:"stone",name:"Sunlit living room",type:"Empty room · furniture & lights",src:"/configurator/empty-stone.webp",placements:[
  {group:"sofa",choice:"ivory",box:{x:.13,y:.55,w:.47,h:.30}},{group:"table",choice:"limestone",box:{x:.48,y:.65,w:.31,h:.22}},
  {group:"light",choice:"opal",box:{x:.45,y:0,w:.22,h:.37}}]},
 {id:"walnut",name:"Walnut lounge",type:"Empty room · furniture & lights",src:"/configurator/empty-walnut.webp",placements:[
  {group:"sofa",choice:"joe-chaise",box:{x:.13,y:.54,w:.47,h:.31}},{group:"table",choice:"kessler-round",box:{x:.49,y:.64,w:.29,h:.22}},
  {group:"light",choice:"lenox-globe",box:{x:.45,y:0,w:.22,h:.36}}]},
 {id:"dining",name:"Casa Luma dining",type:"Dining · pendant lighting",src:"/journey-casa-luma/ground-dining.webp",placements:[
  {group:"light",choice:"liorvane",box:{x:.14,y:0,w:.43,h:.38}}]},
 {id:"pine",name:"Garden-facing lounge",type:"Living room · pendant lighting",src:"/architecture/pine-interior-03.webp",placements:[
  {group:"light",choice:"rattan",box:{x:.34,y:0,w:.23,h:.35}}]},
 {id:"suite",name:"Private bedroom",type:"Bedroom · accent lighting",src:"/journey-casa-luma/upper-bedroom.webp",placements:[
  {group:"light",choice:"verona",box:{x:.42,y:0,w:.24,h:.31}}]},
];
export function sampleRegions(room:RoomSample,groups:Group[]):Region[]{
 return room.placements.flatMap((p,i)=>{
  const g=groups.find(g=>g.id===p.group);if(!g)return[];
  const option=g.options.find(o=>o.id===p.choice)??g.options[0];if(!option)return[];
  return [{id:"preset-"+room.id+"-"+i,group:p.group,label:g.label,box:p.box,choice:option.id,cutout:false}];
 })
}
