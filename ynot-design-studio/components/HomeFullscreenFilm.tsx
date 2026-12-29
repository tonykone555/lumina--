import {site,type Site} from "../content/config";
import {FilmPlayer} from "./FilmPlayer";
export function HomeFullscreenFilm({content}:{content:NonNullable<Site["studioShowreel"]>}){
 return <section className="home-full-view-film" data-header-tone="dark" aria-label="Details in motion">
  <FilmPlayer media={content.media} labels={site.filmLabels} automatic motionEnabled={site.motion.enabled} interactive={false}/>
  <div className="home-full-view-caption">Details in motion.</div>
 </section>
}
