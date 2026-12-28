import {z} from "zod";
import raw from "./portfolio.json";
import type {Media} from "./config";
const photoSchema=z.object({src:z.string().regex(/^\/portfolio\/[a-z0-9-]+\/[a-z0-9-]+\.webp$/),alt:z.string().min(1),kind:z.literal("image"),credit:z.string().min(1),focus:z.enum(["center","top","bottom","left","right"]),caption:z.string().optional()}).strict();
const projectSchema=z.object({slug:z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),title:z.string().min(1),category:z.string().min(1),description:z.string().min(1),credit:z.string().min(1),cover:photoSchema,groups:z.array(z.object({title:z.string().min(1),media:z.array(photoSchema).min(1)}).strict()).min(1)}).strict();
export const portfolio=z.array(projectSchema).parse(raw);
export type PortfolioProject=z.infer<typeof projectSchema>;
export const portfolioProject=(slug:string)=>portfolio.find(p=>p.slug===slug);
export const portfolioMedia=(p:PortfolioProject):Media[]=>p.groups.flatMap(group=>group.media);
