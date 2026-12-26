"use client";
import {usePathname} from "next/navigation";
import type {Site} from "../content/config";
import {FilmPlayer} from "./FilmPlayer";
export function FooterBackground({films,labels,motionEnabled}:{films:NonNullable<Site["footer"]["backgroundFilms"]>;labels:Site["filmLabels"];motionEnabled:boolean}){
 const route=usePathname();
 const current=films.find(f=>f.paths?.some(p=>route===p||route.startsWith(p+"/")))??films[0];if(!current)return null;
 return <div className="footer-background" aria-hidden="true"><FilmPlayer key={current.media.src} media={current.media} labels={labels} interactive={false} motionEnabled={motionEnabled}/><div className="footer-film-shade"/></div>
}
