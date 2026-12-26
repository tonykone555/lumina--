import {site,type Site} from "../content/config";
import {FilmPlayer} from "./FilmPlayer";
import {Reveal} from "./Motion";

type Interlude=NonNullable<Site["homeFilmInterludes"]>[number];
export function HomeFilmInterlude({entry}:{entry:Interlude}){
 return <section className={"home-film-interlude "+(entry.clips.length>1?"home-film-pair":"home-film-single")} aria-label={entry.title}>
  {entry.clips.map((clip,i)=><Reveal key={clip.media.src} kind="card" enabled={site.motion.enabled} className={"home-film-cell "+(i===0?"reveal-from-left":"reveal-from-right")}>
   <FilmPlayer media={clip.media} labels={site.filmLabels} motionEnabled={site.motion.enabled} interactive={false}/>
   <div className="home-film-caption"><p>{clip.label}</p>{clip.title&&<h2>{clip.title}</h2>}<small>{clip.credit}</small></div>
  </Reveal>)}
 </section>
}
