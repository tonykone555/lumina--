import Link from "next/link";
import {site,type Site} from "../content/config";
import {MediaView} from "./MediaView";
import {Reveal} from "./Motion";

export function HomeIntroduction({intro}:{intro:Site["intro"]}){
 const links=intro.links.filter(link=>link.href!=="#work");
 return <section className="home-introduction" aria-labelledby="home-intro-title" data-header-tone="light">
  <div className="home-introduction-copy">
   <Reveal kind="text" enabled={site.motion.enabled}>
    <p className="eyebrow">{intro.eyebrow}</p>
    <h2 id="home-intro-title">{intro.title}</h2>
    <p className="home-introduction-body">{intro.text}</p>
    {links.length>0&&<nav className="home-introduction-links" aria-label="About the studio">{links.map(link=><Link key={link.href} href={link.href}>{link.label}</Link>)}</nav>}
   </Reveal>
  </div>
  {intro.media&&<Reveal enabled={site.motion.enabled} kind="card" className="home-introduction-image reveal-from-right"><MediaView media={intro.media}/></Reveal>}
 </section>
}
