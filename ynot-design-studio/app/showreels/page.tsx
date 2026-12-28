import Link from "next/link";
import {site,type Media} from "../../content/config";
import {FilmPlayer} from "../../components/FilmPlayer";
import {StudioShowreel} from "../../components/StudioShowreel";
import reels from "../../content/showreels.json";
import "./showreels.css";
export const metadata={title:"Cinematic showreels | YNOT Studio",description:"Editorial films created from approved interior and exterior render references and authentic Marbella location photography."};
export default function Showreels(){return <article className="studio-showreels" data-header-tone="light">
 <header className="showreel-intro"><p className="eyebrow">YNOT STUDIO · MOTION DESIGN</p><h1>STILL IMAGES.<br/>IN MOTION.</h1><p>We turn your project imagery into cinematic edits. A sequence of different views creates an immediate sense of place, texture and atmosphere, ready to loop on a website or to adapt for campaigns.</p><div className="showreel-links"><Link href="/process">Explore our process</Link><Link href="/project-studio">Start your project</Link></div></header>
 {site.studioShowreel&&<StudioShowreel content={site.studioShowreel} archive/>}
 {reels.map((reel,i)=><section id={reel.slug} className="showreel-feature" key={reel.slug} aria-labelledby={reel.slug+"-title"}>
  <div className="showreel-screen" data-header-tone="dark"><FilmPlayer media={reel.media as Media} labels={site.filmLabels} automatic priority={i===0} motionEnabled={site.motion.enabled} interactive={false}/></div>
  <div className="showreel-caption" data-header-tone="light"><div><p className="eyebrow">VISUAL EDIT · {reel.seconds} SECONDS · SEAMLESS LOOP</p><h2 id={reel.slug+"-title"}>{reel.title}</h2></div><div><p>{reel.description}</p><p className="reel-note">{reel.slug==="casa-luma"?"Original Casa Luma concept film, made from the matching cutaway and panoramic room views.":"Silent editorial montage. The source stills are shown with their original authorship; location photos are contextual references."}</p><details className="reel-credits"><summary>Image and project credits</summary><ol>{reel.shots.map((shot,n)=><li key={n}><a href={shot.link} rel={shot.link.startsWith("http")?"noopener noreferrer":undefined} target={shot.link.startsWith("http")?"_blank":undefined}>{shot.label}</a><span>{shot.credit}</span></li>)}</ol></details></div></div>
 </section>)}
 <section className="showreel-end"><p className="eyebrow">YOUR IMAGES · YOUR STORY</p><h2>LET'S PUT YOUR PROJECT IN MOTION.</h2><p>Send your render set or approved property images. We can produce editorial films for your site, social campaigns and project presentations, with your own branding and an agreed visual direction.</p><Link href="/project-studio">Prepare your brief</Link></section>
 </article>}
