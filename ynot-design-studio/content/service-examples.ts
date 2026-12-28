import {portfolioProject} from "./portfolio";
import type {Media} from "./config";
export function projectImage(slug:string,category?:string):Media{
 const project=portfolioProject(slug)!;
 return (category?project.groups.find(g=>g.title===category)?.media[0]:undefined)??project.cover;
}

export const examples={
 interior:projectImage("villa-amaya","Arrival & living spaces"),
 villa:projectImage("curved-villa","Exterior & terraces"),
 bath:projectImage("villa-albinoni-sierra-blanca","Private interiors & bathrooms"),
 living:projectImage("zagaleta-a-14","Arrival & living spaces"),
 kitchen:projectImage("curved-villa","Dining & kitchens"),
 wellness:projectImage("oasis-villa-riyadh","Entertainment & wellness"),
 site:{"src":"/portfolio/selected-visuals/exterior-and-terraces-f689ea57eff4.webp","alt":"Selected visual studies — exterior & terraces, view 3","kind":"image","credit":"Project imagery supplied by Jason and cleared for portfolio display; original design and visualisation authorship is retained by its creators.","focus":"center"} as Media,
 tour:{"src":"/portfolio/oasis-villa-riyadh/arrival-and-living-spaces-d8d6c3b8f411.webp","alt":"Oasis Villa Riyadh — arrival & living spaces, view 11","kind":"image","credit":"Project imagery supplied by Jason and cleared for portfolio display; original design and visualisation authorship is retained by its creators.","focus":"center"} as Media,
 configurator:{"src":"/configurator/villa-base.webp","kind":"image","alt":"Original concept of a Mediterranean villa living room with selectable sofa, coffee table, pendant light, optional floor lamp and side table","credit":"Original AI-generated fictional villa concept by YNOT Design Studio. Furnishings are illustrative, not exact catalogue product photographs.","focus":"center"} as Media,
 room:{"src":"/portfolio/curved-villa/details-and-other-views-217316515670.webp","alt":"Curved Villa — arrival & living spaces, view 6","kind":"image","credit":"Project imagery supplied by Jason and cleared for portfolio display; original design and visualisation authorship is retained by its creators.","focus":"center"} as Media,
 floor:{src:"/interactive-villas/cutaway/ground.webp",kind:"image",alt:"Casa Luma concept ground-floor cutaway with interior room divisions",credit:"Original YNOT Studio concept visualisation.",focus:"center"} as Media,
 film:{src:"/films/real-villa-walkthrough.webp",kind:"image",alt:"A frame from real licensed luxury villa walkthrough footage",credit:"Rene Strgar · Pexels stock footage, still frame.",focus:"center"} as Media
};
