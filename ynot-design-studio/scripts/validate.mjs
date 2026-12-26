import fs from 'node:fs';
import path from 'node:path';
import { TemplateSchema } from '../content/schema.mjs';
const config=TemplateSchema.parse(JSON.parse(fs.readFileSync(new URL('../content/site.json',import.meta.url))));
const errors=[];
function walk(x){if(Array.isArray(x))x.forEach(walk);else if(x&&typeof x==='object'){if(x.src&&x.kind){for(const url of [x.src,x.poster].filter(Boolean)){const file=path.resolve('public', '.'+url);if(!file.startsWith(path.resolve('public')+path.sep)||!fs.existsSync(file))errors.push('missing/unsafe asset: '+url);}}Object.values(x).forEach(walk);}}
walk(config);
const internalLinks=[...Object.values(config.editorialPalettes??{}).map(e=>e.detail).filter(d=>d.href),...Object.values(config.collectionOpenings??{}).flatMap(entry=>entry.links??[]),...(config.homeGlassInterludes??[]).flatMap(entry=>entry.links),...(config.homeChapters??[]).flatMap(ch=>[...(ch.links??[]),...(ch.tiles??[])]),...config.nav.links,...config.nav.links.flatMap(l=>l.children||[]),...config.intro.links,...config.categories.filter(c=>c.puzzleAccent).map(c=>c.puzzleAccent),...config.categories.filter(c=>c.puzzleNote?.href).map(c=>({href:c.puzzleNote.href})),config.hero.cta,...config.footer.links,...config.footer.social,...config.journal.items.filter(x=>x.href).map(x=>({href:x.href})),...(config.footer.contact?[config.footer.contact]:[])];
for(const l of internalLinks){if(l.href.startsWith('/projects/')&&!config.projects.some(p=>l.href==='/projects/'+p.slug))errors.push('unknown project link '+l.href);if(l.href.startsWith('/collections/')&&!config.categories.some(p=>l.href==='/collections/'+p.slug))errors.push('unknown collection link '+l.href);}
if(config.villaCommunity&&(!config.villaCommunity.href.startsWith("/")||!fs.existsSync(path.resolve("public","."+config.villaCommunity.href))))errors.push("Missing interactive villa community document");
if(errors.length){console.error(errors.join('\n'));process.exit(1)}
console.log('Verified configuration: '+config.categories.length+' categories, '+config.projects.length+' projects, local media and internal links.');

