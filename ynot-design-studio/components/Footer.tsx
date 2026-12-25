import Link from "next/link";
import {Icon} from "./Icon";
import type {Site} from "../content/config";
export function Footer({brand,footer,nav}:{brand:Site["brand"];footer:Site["footer"];nav:Site["nav"]}){
 return <footer className="footer section" id="contact"><div className="footer-top"><p className="eyebrow">{footer.eyebrow}</p><h2>{footer.title}</h2><p>{footer.description}</p>{footer.contact&&<Link className="line-link" href={footer.contact.href}>{footer.contact.label}<Icon name="up-right"/></Link>}</div><div className="footer-links"><Link href="/" className="wordmark">{brand.wordmark}</Link><div><span className="eyebrow">{footer.groupLabels[0]}</span>{nav.links.map(l=><Link key={l.href} href={l.href}>{l.label}</Link>)}</div><div><span className="eyebrow">{footer.groupLabels[1]}</span>{footer.links.map(l=><Link key={l.href} href={l.href}>{l.label}</Link>)}{footer.social.map(l=><Link key={l.href} href={l.href}>{l.label}</Link>)}</div></div><div className="footer-end"><span>{footer.note}</span><span>{brand.conceptNotice}</span></div></footer>
}
