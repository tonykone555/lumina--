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

// Licensed photography illustrates the production process; it does not depict YNOT employees or clients.
export const workflow: Record<"cad"|"review"|"ui"|"model"|"draft"|"team"|"living"|"lifestyle"|"plan",Media> = {
  "cad": {
    "src": "/studio-workflow/cad-work.webp",
    "kind": "image",
    "alt": "A designer reviewing an architectural elevation and building visualisation on dual computer monitors",
    "credit": "Grove Brands / Pexels — licensed illustrative stock photography, not a photograph of YNOT staff, clients or commissioned work. https://www.pexels.com/photo/architect-working-on-a-computer-15764116/",
    "focus": "center"
  },
  "review": {
    "src": "/studio-workflow/project-review.webp",
    "kind": "image",
    "alt": "Two people reviewing a digital house model on a laptop",
    "credit": "Grove Brands / Pexels — licensed illustrative stock photography, not a photograph of YNOT staff, clients or commissioned work. https://www.pexels.com/photo/men-sitting-at-a-table-and-looking-at-a-laptop-displaying-a-3d-project-of-a-house-15764095/",
    "focus": "center"
  },
  "ui": {
    "src": "/studio-workflow/website-work.webp",
    "kind": "image",
    "alt": "A designer creating a digital interface on a desktop computer",
    "credit": "Zayed Hossain / Pexels — licensed illustrative stock photography, not a photograph of YNOT staff, clients or commissioned work. https://www.pexels.com/photo/young-designer-at-work-creating-ui-on-desktop-36747234/",
    "focus": "center"
  },
  "model": {
    "src": "/studio-workflow/model-work.webp",
    "kind": "image",
    "alt": "A designer adjusting a 3D furniture model on a workstation",
    "credit": "cottonbro studio / Pexels — licensed illustrative stock photography, not a photograph of YNOT staff, clients or commissioned work. https://www.pexels.com/photo/a-man-using-a-computer-in-designing-7504746/",
    "focus": "center"
  },
  "draft": {
    "src": "/studio-workflow/plan-work.webp",
    "kind": "image",
    "alt": "An overhead view of someone developing plans with drawings, materials and a tablet",
    "credit": "Tima Miroshnichenko / Pexels — licensed illustrative stock photography, not a photograph of YNOT staff, clients or commissioned work. https://www.pexels.com/photo/an-architect-making-designs-and-layouts-6614757/",
    "focus": "center"
  },
  "team": {
    "src": "/studio-workflow/team-work.webp",
    "kind": "image",
    "alt": "Two people collaborating at a computer in a bright design workspace",
    "credit": "Mizuno K / Pexels — licensed illustrative stock photography, not a photograph of YNOT staff, clients or commissioned work. https://www.pexels.com/photo/two-office-colleagues-discussing-in-front-of-computer-screen-12903270/",
    "focus": "center"
  },
  "living": {
    "src": "/studio-workflow/living-warm.webp",
    "kind": "image",
    "alt": "People relaxing in an elegantly furnished living room, with a fireplace and dining area",
    "credit": "cottonbro studio / Pexels — licensed illustrative stock photography, not a photograph of YNOT staff, clients or commissioned work. https://www.pexels.com/photo/elegant-couple-sitting-in-a-luxury-living-room-6270009/",
    "focus": "center"
  },
  "lifestyle": {
    "src": "/studio-workflow/living-minimal.webp",
    "kind": "image",
    "alt": "Two people interacting in a light minimalist living room with modern furnishings",
    "credit": "Pavel Danilyuk / Pexels — licensed illustrative stock photography, not a photograph of YNOT staff, clients or commissioned work. https://www.pexels.com/photo/couple-in-the-living-room-6753145/",
    "focus": "center"
  },
  "plan": {
    "src": "/studio-workflow/casa-luma-plan.webp",
    "kind": "image",
    "alt": "Ground floor plan of the Casa Luma interactive concept with living, dining, kitchen, bedroom, entrance and terrace",
    "credit": "Original YNOT Studio Casa Luma concept plan, reproduced from the existing interactive demo's room geometry; illustrative layout, not a construction drawing.",
    "focus": "center"
  }
};
