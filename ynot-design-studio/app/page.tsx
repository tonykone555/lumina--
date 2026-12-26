import {Fragment} from "react";
import {site,categoryProjects} from "../content/config";
import {ScrollWalkthroughHero} from "../components/ScrollWalkthroughHero";
import {Hero} from "../components/Hero";
import {CategorySection,StudioIntro,EditorialInterlude} from "../components/Editorial";
import {FilmCollection,ArchiveFeature} from "../components/Films";
import {Journal} from "../components/Journal";
export default function Home(){
 const archive=site.archiveFilms,furniture=site.furniture,categoryIds=new Set(site.categories.map(c=>c.slug));
 return <>{site.hero.walkthrough?<ScrollWalkthroughHero hero={site.hero} motion={site.motion}/>:<Hero hero={site.hero} motion={site.motion} navigation={site.theme.galleryNavigation} previewLabel={site.labels.imagePreviews}/>}<StudioIntro intro={site.intro} motion={site.motion}/><div id="work">{site.categories.map((cat,i)=><Fragment key={cat.slug}><CategorySection category={cat} projects={categoryProjects(cat.slug)} labels={site.labels} motion={site.motion} index={i}/>{archive&&archive.items.filter(item=>item.afterCategory===cat.slug).map(item=><ArchiveFeature key={item.media.src} item={item} collection={archive}/>)}{furniture?.afterCategory===cat.slug&&<FilmCollection collection={furniture} mode="furniture" preview/>}{site.interludes.filter(entry=>entry.afterCategory===cat.slug).map(entry=><EditorialInterlude key={entry.title} entry={entry} motion={site.motion}/>)}</Fragment>)}</div>{archive&&archive.items.filter(item=>!item.afterCategory||!categoryIds.has(item.afterCategory)).map(item=><ArchiveFeature key={item.media.src} item={item} collection={archive}/>)}{furniture&&(!furniture.afterCategory||!categoryIds.has(furniture.afterCategory))&&<FilmCollection collection={furniture} mode="furniture" preview/>}<Journal journal={site.journal} labels={site.labels} motion={site.motion}/></>
}
