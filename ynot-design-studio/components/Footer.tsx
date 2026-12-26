import Link from "next/link";
import {site} from "../content/config";
import {FooterBackground} from "./FooterBackground";
import type {Site} from "../content/config";
import {Reveal} from "./Motion";
export function Footer({brand,footer,nav,motionEnabled=true}:{brand:Site["brand"];footer:Site["footer"];nav:Site["nav"];motionEnabled?:boolean}){
 return <footer className={"footer section"+(footer.backgroundFilms?.length?" footer-with-film":"")} id="contact">{footer.backgroundFilms?.length?<FooterBackground films={footer.backgroundFilms} labels={site.filmLabels} motionEnabled={motionEnabled}/>:null}<Reveal className="footer-top" enabled={motionEnabled} kind="text"><p className="eyebrow">{footer.eyebrow}</p><h2>{footer.title}</h2><p>{footer.description}</p>{footer.contact&&<Link className="line-link" href={footer.contact.href}>{footer.contact.label}</Link>}</Reveal><Reveal className="footer-links" enabled={motionEnabled} kind="section"><Link href="/" className="wordmark">{brand.wordmark}</Link><div><span className="eyebrow">{footer.groupLabels[0]}</span>{nav.links.map(l=>l.href.endsWith(".html")?<a key={l.href} href={l.href}>{l.label}</a>:<Link key={l.href} href={l.href}>{l.label}</Link>)}</div><div><span className="eyebrow">{footer.groupLabels[1]}</span>{footer.links.map(l=><Link key={l.href} href={l.href}>{l.label}</Link>)}{footer.social.map(l=><Link key={l.href} href={l.href}>{l.label}</Link>)}</div></Reveal><div className="footer-end"><span>{footer.note}</span><span>{brand.conceptNotice}</span></div></footer>
}

