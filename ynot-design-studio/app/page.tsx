import {Footer} from "../components/Footer";
import {HomeIntroduction} from "../components/HomeIntroduction";
import {HomeChapters} from "../components/HomeChapters";
import {HomeServices} from "../components/HomeServices";
import {Fragment} from "react";
import {site,categoryProjects} from "../content/config";
import {ScrollWalkthroughHero} from "../components/ScrollWalkthroughHero";
import {Hero} from "../components/Hero";
import {CinematicOpening} from "../components/CinematicOpening";
import {HomeRenderCatalogue} from "../components/HomeRenderCatalogue";
import {HomeDigitalCapabilities} from "../components/HomeDigitalCapabilities";
import {HomeFullscreenFilm} from "../components/HomeFullscreenFilm";
import {ProductionProcess} from "../components/ProductionProcess";
import {CategorySection,StudioIntro,EditorialInterlude} from "../components/Editorial";
import {FilmCollection,ArchiveFeature} from "../components/Films";
import {Journal} from "../components/Journal";
import {HomeMaterials,HomeBathrooms,HomeReferences} from "../components/HomeEditorial";
export default function Home(){
 const hero=site.hero.walkthrough?.playback==="normal"?<CinematicOpening hero={site.hero} motion={site.motion} media={site.hero.walkthrough.media}/>:site.hero.walkthrough?<ScrollWalkthroughHero hero={site.hero} motion={site.motion}/>:<Hero hero={site.hero} motion={site.motion} navigation={site.theme.galleryNavigation} previewLabel={site.labels.imagePreviews}/>;
 const opening=<>{hero}<HomeDigitalCapabilities/><HomeRenderCatalogue/>{site.studioShowreel&&<HomeFullscreenFilm content={site.studioShowreel}/>} {site.homeNavigation==="horizontal"&&<ProductionProcess compact shortPreview/>}</>;
 if(site.homeChapters&&site.homeNavigation==="horizontal"){const closing=<>{site.homeServices&&<HomeServices content={site.homeServices}/>}<Footer brand={site.brand} footer={site.footer} nav={site.nav} motionEnabled={site.motion.enabled}/></>;return <HomeChapters chapters={site.homeChapters} opening={opening} closing={closing}/>;}
 if(site.homeChapters)return <>{opening}{!site.homeServices&&<HomeIntroduction intro={site.intro}/>}<HomeChapters chapters={site.homeChapters}/>{site.homeServices&&<HomeServices content={site.homeServices}/>}</>;
 const archive=site.archiveFilms,furniture=site.furniture,editorial=site.homeEditorial,categoryIds=new Set(site.categories.map(c=>c.slug));
 return <>{opening}<StudioIntro intro={site.intro} motion={site.motion}/><div id="work">{site.categories.map((cat,i)=><Fragment key={cat.slug}><CategorySection category={cat} projects={categoryProjects(cat.slug)} labels={site.labels} motion={site.motion} index={i}/>{archive&&archive.items.filter(item=>item.afterCategory===cat.slug).map(item=><ArchiveFeature key={item.media.src} item={item} collection={archive}/>)}{furniture?.afterCategory===cat.slug&&<FilmCollection collection={furniture} mode="furniture" preview/>}{site.interludes.filter(entry=>entry.afterCategory===cat.slug).map(entry=><EditorialInterlude key={entry.title} entry={entry} motion={site.motion}/>)}{cat.slug==="residences"&&editorial&&<HomeMaterials content={editorial.materials}/>} {cat.slug==="interiors"&&editorial?.bathrooms&&<HomeBathrooms content={editorial.bathrooms}/>} {cat.slug==="interiors"&&editorial?.references&&<HomeReferences content={editorial.references}/>}</Fragment>)}</div>{archive&&archive.items.filter(item=>!item.afterCategory||!categoryIds.has(item.afterCategory)).map(item=><ArchiveFeature key={item.media.src} item={item} collection={archive}/>)}{furniture&&(!furniture.afterCategory||!categoryIds.has(furniture.afterCategory))&&<FilmCollection collection={furniture} mode="furniture" preview/>}{editorial&&!categoryIds.has("residences")&&<HomeMaterials content={editorial.materials}/>} {editorial?.bathrooms&&!categoryIds.has("interiors")&&<HomeBathrooms content={editorial.bathrooms}/>} {editorial?.references&&!categoryIds.has("interiors")&&<HomeReferences content={editorial.references}/>}<Journal journal={site.journal} labels={site.labels} motion={site.motion}/></>
}
