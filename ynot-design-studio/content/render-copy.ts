/* Editorial captions describe what each visual communicates. */
const titles:Record<string,string[]>={
 "Arrival & living spaces":["A sense of arrival","Living, seen differently","The atmosphere of a room","A place to slow down","Where light meets space","A moment of stillness","Spaces made to be explored","A different point of view","The shape of everyday living","An interior in balance","Depth, light and perspective","A story told through space","The art of visual storytelling","An invitation to stay"],
 "Dining & kitchens":["A space to gather","The heart of the home","Every surface considered","The detail in everyday life","A composition of light and form","A room brought to life","A familiar space, reimagined","Interior detail in focus","Materials in conversation","The art of gathering"],
 "Private interiors & bathrooms":["A quieter moment","A private retreat","Textures that tell a story","The luxury of simplicity","A softer perspective","Light, shadow and detail","An intimate point of view","The space between moments","A room with a rhythm","The smallest details matter","Calm by design","A sense of sanctuary"],
 "Exterior & terraces":["Living with the landscape","The exterior in perspective","A seamless indoor-outdoor story","An invitation to explore","The setting shapes the experience","Space beyond the walls","A new way to see the exterior","The architecture of light","A moment outdoors","A sense of place","A wider perspective","From the outside in"],
 "Entertainment & wellness":["A space for experience","Wellness, seen differently","An atmosphere to explore","The art of leisure","A new dimension of living","Visualising the experience","A moment away","A space with character","An experience worth exploring","Room to unwind"],
 "Details & other views":["Every detail, considered","Material, light and texture","The details make the difference","A closer perspective","The visual language of design","The art of the finish"]
};
export function editorialTitle(label:string,index:number){
 const choices=titles[label]??["The visual story","A different point of view","Space and atmosphere","From vision to visual","Every detail considered"];
 return choices[((index%choices.length)+choices.length)%choices.length];
}
