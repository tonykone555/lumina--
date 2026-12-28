import {portfolioProject} from "./portfolio";
import type {Media} from "./config";
export function projectImage(slug:string,category?:string):Media{
 const project=portfolioProject(slug)!;
 return (category?project.groups.find(g=>g.title===category)?.media[0]:undefined)??project.cover;
}
export function webImage(filename:string,alt:string):Media{return {src:"/websites/"+filename+".webp",kind:"image",alt,credit:"Actual YNOT Studio demonstration; own website screenshot.",focus:"center"}}
export const examples={
 interior:projectImage("villa-amaya","Arrival & living spaces"),
 villa:projectImage("curved-villa","Exterior & terraces"),
 bath:projectImage("villa-albinoni-sierra-blanca","Private interiors & bathrooms"),
 living:projectImage("zagaleta-a-14","Arrival & living spaces"),
 kitchen:projectImage("curved-villa","Dining & kitchens"),
 wellness:projectImage("oasis-villa-riyadh","Entertainment & wellness"),
 site:webImage("studio-site","YNOT Studio website demonstration"),
 tour:webImage("360-tour","YNOT Studio immersive panorama demonstration"),
 configurator:webImage("configurator","YNOT Studio interactive furniture and materials configurator"),
 room:webImage("room-designer","YNOT Studio room design demonstration"),
 floor:{src:"/interactive-villas/cutaway/ground.webp",kind:"image",alt:"Casa Luma concept ground-floor cutaway with interior room divisions",credit:"Original YNOT Studio concept visualisation.",focus:"center"} as Media,
 film:{src:"/films/real-villa-walkthrough.webp",kind:"image",alt:"A frame from real licensed luxury villa walkthrough footage",credit:"Rene Strgar · Pexels stock footage, still frame.",focus:"center"} as Media
};
