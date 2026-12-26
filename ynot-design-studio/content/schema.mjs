import { z } from "zod";
const nonEmpty = z.string().trim().min(1);
const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const internalMedia = z.string().regex(/^\/(?!\/)(?:[\w.-]+\/)*[\w.-]+\.(?:webp|jpg|jpeg|png|avif|mp4|webm)$/i);
const safeLink = z.string().regex(/^(?:\/(?!\/)[a-zA-Z0-9/#?&=._%-]*|#[a-zA-Z0-9-]+|https:\/\/[^\s]+|mailto:[^\s]+|tel:\+?[0-9 -]+)$/);
const hex = z.string().regex(/^#[0-9a-f]{6}$/i);
const media = z.object({src:internalMedia,alt:nonEmpty,caption:nonEmpty.optional(),kind:z.enum(["image","video"]),poster:internalMedia.optional(),credit:nonEmpty,focus:z.enum(["center","top","bottom","left","right"]).default("center")}).strict().superRefine((m,ctx)=>{if(m.kind==="video"&&(!m.poster||!(/\.(mp4|webm)$/i.test(m.src))))ctx.addIssue({code:"custom",message:"Video requires a local MP4/WebM and poster"});if(m.kind==="image"&&!/\.(webp|jpg|jpeg|png|avif)$/i.test(m.src))ctx.addIssue({code:"custom",message:"Image source must be an image"});});
const link = z.object({label:nonEmpty,href:safeLink}).strict();
const navLink=link.extend({children:z.array(link).min(1).optional()}).strict();
const chapter=z.object({eyebrow:nonEmpty,title:nonEmpty,body:nonEmpty,expandedBody:nonEmpty.optional(),layout:z.enum(["wide","pair","trio","offset","slide","mosaic"]),align:z.enum(["left","center","right"]),media:z.array(media).min(1).max(12)}).strict();
const project=z.object({slug,title:nonEmpty,location:nonEmpty,category:slug,summary:nonEmpty,cover:media,previewMedia:z.array(media).max(2).optional(),film:media.optional(),heroTitle:nonEmpty.optional(),year:nonEmpty.optional(),chapters:z.array(chapter).min(1),next:slug.optional()}).strict();
const filmItem=z.object({title:nonEmpty,description:nonEmpty,media,afterCategory:slug.optional()}).strict();
const filmCollection=z.object({title:nonEmpty,eyebrow:nonEmpty,description:nonEmpty,notice:nonEmpty,afterCategory:slug.optional(),items:z.array(filmItem).min(1),linkLabel:nonEmpty.optional(),linkHref:safeLink.optional()}).strict();
const category=z.object({slug,title:nonEmpty,eyebrow:nonEmpty,description:nonEmpty,layout:z.enum(["editorial","equal","masonry","puzzle"]),leadProject:slug}).strict();
export const TemplateSchema=z.object({
  version:z.literal(1),locale:z.string().regex(/^[a-z]{2}(?:-[A-Z]{2})?$/),
  brand:z.object({name:nonEmpty,wordmark:nonEmpty,descriptor:nonEmpty,conceptNotice:nonEmpty,metaDescription:nonEmpty}).strict(),
  theme:z.object({background:hex,ink:hex,muted:hex,surface:hex,accent:hex,heroInk:hex,headingFont:z.enum(["classic","modern","system"]),bodyFont:z.enum(["system","humanist"]),gutter:z.number().min(18).max(140),presentation:z.enum(["cinematic","editorial"]).default("cinematic"),textSurface:z.enum(["plain","glass"]).default("plain"),glassBackdrop:internalMedia.optional(),headerStyle:z.enum(["transparent","adaptive-solid"]).default("transparent"),categoryHeading:z.enum(["interlude","overlay"]).default("interlude"),projectPreview:z.enum(["mosaic","single"]).default("mosaic"),galleryNavigation:z.enum(["thumbnails","counter"]).default("thumbnails"),mediaGutter:z.number().min(0).max(40).default(12),mediaGap:z.number().min(0).max(30).default(8),sectionSpace:z.number().min(48).max(180),maxWidth:z.number().min(900).max(1800),imageRadius:z.number().min(0).max(18),headingScale:z.number().min(.8).max(1.25),projectOverview:z.enum(["mosaic","none"]).default("none"),chapterWriting:z.enum(["stacked","split"]).default("split"),titleCase:z.enum(["uppercase","original"]).default("uppercase")}).strict(),
  motion:z.object({enabled:z.boolean(),revealMs:z.number().int().min(150).max(3500),staggerMs:z.number().int().min(0).max(220).default(95),revealStyle:z.enum(["cinematic","simple","soft"]).default("cinematic"),heroIntervalMs:z.number().int().min(3500).max(15000),heroTransitionMs:z.number().int().min(200).max(2000),pageFadeMs:z.number().int().min(150).max(1600).default(450),hoverZoom:z.boolean()}).strict(),
  nav:z.object({links:z.array(navLink).min(1),menuLabel:nonEmpty,closeLabel:nonEmpty,homeLabel:nonEmpty,contactLabel:nonEmpty,ariaLabel:nonEmpty.default("Primary navigation")}).strict(),
  hero:z.object({eyebrow:nonEmpty,title:nonEmpty,subtitle:nonEmpty,alignment:z.enum(["left","center","right"]),height:z.enum(["viewport","short"]),slides:z.array(media).min(1).max(8),cta:link,pauseLabel:nonEmpty,playLabel:nonEmpty,previousLabel:nonEmpty,nextLabel:nonEmpty}).strict(),
  intro:z.object({eyebrow:nonEmpty,title:nonEmpty,text:nonEmpty,links:z.array(link)}).strict(),
  categories:z.array(category).min(1),projects:z.array(project).min(1),
  archiveFilms:filmCollection.optional(),furniture:filmCollection.optional(),filmLabels:z.object({play:nonEmpty,pause:nonEmpty,fullscreen:nonEmpty,heading:nonEmpty,projectNote:nonEmpty,error:nonEmpty}).default({play:"Play film",pause:"Pause film",fullscreen:"Full screen",heading:"In motion",projectNote:"Animated architectural visualisation",error:"Film unavailable"}),
  journal:z.object({enabled:z.boolean(),eyebrow:nonEmpty,title:nonEmpty,items:z.array(z.object({title:nonEmpty,description:nonEmpty,media,href:safeLink.optional()}).strict())}).strict(),
  footer:z.object({eyebrow:nonEmpty,title:nonEmpty,description:nonEmpty,links:z.array(link),social:z.array(link),contact:link.optional(),note:nonEmpty,backgroundFilms:z.array(z.object({media,paths:z.array(nonEmpty).optional()}).strict()).max(4).optional(),groupLabels:z.tuple([nonEmpty,nonEmpty]).default(["Explore","Studio"])}).strict(),
  labels:z.object({allProjects:nonEmpty,viewProject:nonEmpty,viewCollection:nonEmpty,projectLocation:nonEmpty,openGallery:nonEmpty,closeGallery:nonEmpty,previous:nonEmpty,next:nonEmpty,nextProject:nonEmpty,readMore:nonEmpty,readLess:nonEmpty,skip:nonEmpty,contact:nonEmpty,back:nonEmpty,exploreProject:nonEmpty.default("Explore project"),imagePreviews:nonEmpty.default("Image previews")}).strict()
}).strict().superRefine((c,ctx)=>{
  const ids=new Set(c.projects.map(p=>p.slug)),cats=new Set(c.categories.map(p=>p.slug));
  const issue=message=>ctx.addIssue({code:"custom",message});
  if(ids.size!==c.projects.length)issue("Duplicate project slug");if(cats.size!==c.categories.length)issue("Duplicate category slug");
  for(const p of c.projects){if(!cats.has(p.category))issue("Unknown category: "+p.category);if(p.next&&(!ids.has(p.next)||p.next===p.slug))issue("Invalid next project: "+p.slug);}
  for(const cat of c.categories){if(!c.projects.some(p=>p.slug===cat.leadProject&&p.category===cat.slug))issue("Invalid lead project: "+cat.slug);}
});

