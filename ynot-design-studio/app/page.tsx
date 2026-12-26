import {site,categoryProjects} from "../content/config";
import {Hero} from "../components/Hero";
import {CategorySection,StudioIntro} from "../components/Editorial";
import {FilmCollection} from "../components/Films";
import {Journal} from "../components/Journal";
export default function Home(){return <><Hero hero={site.hero} motion={site.motion} navigation={site.theme.galleryNavigation} previewLabel={site.labels.imagePreviews}/><StudioIntro intro={site.intro} motion={site.motion}/><div id="work">{site.categories.map((cat,i)=><CategorySection key={cat.slug} category={cat} projects={categoryProjects(cat.slug)} labels={site.labels} motion={site.motion} index={i}/>)}</div>{site.archiveFilms&&<FilmCollection collection={site.archiveFilms} mode="archive"/>}{site.furniture&&<FilmCollection collection={site.furniture} mode="furniture" preview/>}<Journal journal={site.journal} labels={site.labels} motionEnabled={site.motion.enabled}/></>}

