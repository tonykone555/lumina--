import type {Box,Group,Region} from "./room-designer-engine";
export type RoomSample={id:string;name:string;type:string;src:string;author:string;source:string;placements:{group:string;choice:string;box:Box}[]};
// Licensed Pexels interior photographs, not client properties or YNOT-built rooms.
// Product placement remains an editable concept preview, not measured staging.
export const roomSamples:RoomSample[]=[
 {id:"family",name:"Family living room",type:"Empty home · furniture & floor lights",src:"/room-samples/family-living.webp",author:"Peter Vang",source:"https://www.pexels.com/photo/spacious-and-bright-empty-living-room-interior-35493917/",placements:[
  {group:"sofa",choice:"joe-chaise",box:{x:.47,y:.50,w:.40,h:.26}},{group:"table",choice:"kessler-round",box:{x:.51,y:.67,w:.24,h:.20}},
  {group:"floor-lamp",choice:"walnut-arc",box:{x:.83,y:.37,w:.10,h:.34}}]},
 {id:"apartment",name:"City apartment",type:"Empty apartment · furniture & lights",src:"/room-samples/city-apartment.webp",author:"Gustavo Galeano Maz",source:"https://www.pexels.com/photo/empty-room-with-wooden-flooring-9826456/",placements:[
  {group:"sofa",choice:"ivory",box:{x:.50,y:.53,w:.33,h:.25}},{group:"table",choice:"limestone",box:{x:.56,y:.70,w:.24,h:.17}},
  {group:"floor-lamp",choice:"washi-tripod",box:{x:.78,y:.34,w:.09,h:.38}}]},
 {id:"compact",name:"Compact modern room",type:"Empty interior · small-space furniture",src:"/room-samples/compact-room.webp",author:"Max Vakhtbovych",source:"https://www.pexels.com/photo/empty-room-of-modern-apartment-7031599/",placements:[
  {group:"sofa",choice:"lennon",box:{x:.30,y:.53,w:.39,h:.24}},{group:"table",choice:"kessler-round",box:{x:.42,y:.70,w:.23,h:.18}},
  {group:"floor-lamp",choice:"sharom",box:{x:.71,y:.42,w:.10,h:.32}}]},
 {id:"dining",name:"Traditional dining room",type:"Furnished home · pendant lighting",src:"/room-samples/traditional-dining.webp",author:"Max Vakhtbovych",source:"https://www.pexels.com/photo/empty-dining-table-inside-the-house-8143700/",placements:[
  {group:"light",choice:"liorvane",box:{x:.24,y:.065,w:.28,h:.36}}]},
 {id:"bedroom",name:"Bedroom in daylight",type:"Furnished home · floor lighting",src:"/room-samples/real-bedroom.webp",author:"Max Vakhtbovych",source:"https://www.pexels.com/photo/light-bedroom-interior-with-bed-7031869/",placements:[
  {group:"floor-lamp",choice:"walnut-arc",box:{x:.80,y:.40,w:.13,h:.43}}]},
];
export function sampleRegions(room:RoomSample,groups:Group[]):Region[]{
 return room.placements.flatMap((p,i)=>{
  const g=groups.find(g=>g.id===p.group);if(!g)return[];
  const option=g.options.find(o=>o.id===p.choice)??g.options[0];if(!option)return[];
  return [{id:"preset-"+room.id+"-"+i,group:p.group,label:g.label,box:p.box,choice:option.id,cutout:false}];
 })
}
