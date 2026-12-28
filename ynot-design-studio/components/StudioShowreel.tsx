import Link from "next/link";
import {site,type Site} from "../content/config";
import {FilmPlayer} from "./FilmPlayer";
import "./StudioShowreel.css";
export function StudioShowreel({content,archive=false}:{content:NonNullable<Site["studioShowreel"]>;archive?:boolean}){
 return <section className="studio-showreel-panel" id={archive?"studio-showreel":"home-studio-showreel"} aria-label="Complete Studio showreel">
 <header className="studio-showreel-header" data-header-tone="dark"><div><p className="eyebrow">{content.eyebrow}</p><h2>{content.title}</h2></div><div><p>{content.description}</p></div></header>
 <div className="studio-showreel-film" data-header-tone="dark"><FilmPlayer media={content.media} labels={site.filmLabels} automatic motionEnabled={site.motion.enabled} interactive={false}/></div>
 <div className="studio-showreel-footer" data-header-tone="dark"><p>49 views · continuous silent loop</p>{!archive&&<Link href={content.href}>{content.linkLabel}</Link>}</div>
 </section>
}
