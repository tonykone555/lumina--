import type {Metadata,Viewport} from "next";
import type {CSSProperties,ReactNode} from "react";
import "./globals.css";
import "../components/ResponsiveFraming.css";
import "../components/VisualBalance.css";
import {site,type Site} from "../content/config";
import {portfolio} from "../content/portfolio";
import {RouteSignal} from "../components/CinematicLink";
import {GlassMotion} from "../components/GlassMotion";
import {ImageMotion} from "../components/ImageMotion";
import {MosaicMotion} from "../components/MosaicMotion";
import {ScrollTileMotion} from "../components/ScrollTileMotion";
import {Header} from "../components/Header";
import {Footer} from "../components/Footer";
import {LayoutFooter} from "../components/LayoutFooter";
export const viewport:Viewport={width:"device-width",initialScale:1,viewportFit:"cover"};
export const metadata:Metadata={title:{default:site.brand.name,template:"%s | "+site.brand.name},description:site.brand.metaDescription};
export default function RootLayout({children}:{children:ReactNode}){
 const t=site.theme,m=site.motion;
 const headingFonts={classic:"Georgia, 'Times New Roman', serif",modern:"'Times New Roman', Georgia, serif",system:"'Helvetica Neue', Helvetica, Arial, system-ui, sans-serif"};
 const bodyFonts={system:"Arial, Helvetica, sans-serif",humanist:"'Trebuchet MS', Arial, sans-serif"};
 const theme={"--bg":t.background,"--glass-default":t.glassBackdrop?"url("+t.glassBackdrop+")":"none","--ink":t.ink,"--muted":t.muted,"--surface":t.surface,"--accent":t.accent,"--hero-ink":t.heroInk,"--heading":headingFonts[t.headingFont],"--body":bodyFonts[t.bodyFont],"--gutter":t.gutter+"px","--media-gutter":t.mediaGutter+"px","--media-gap":t.mediaGap+"px","--section-space":t.sectionSpace+"px","--max-width":t.maxWidth+"px","--radius":t.imageRadius+"px","--heading-scale":t.headingScale,"--reveal-ms":m.revealMs+"ms","--stagger-ms":m.staggerMs+"ms","--page-fade-ms":m.pageFadeMs+"ms"} as CSSProperties;
 const menuPreviews:Record<string,Site["projects"][number]["cover"]>=Object.fromEntries(site.categories.map(c=>["/collections/"+c.slug,site.projects.find(p=>p.slug===c.leadProject)?.cover]).filter((entry): entry is [string,NonNullable<Site["projects"][number]["cover"]>] => !!entry[1]));
 if(portfolio[0])menuPreviews["/portfolio"]=portfolio[0].cover;
 if(site.nav.feature)menuPreviews[site.nav.feature.href]=site.nav.feature.media;
 if(site.configurator){menuPreviews["/configurator"]=site.configurator.media;menuPreviews["/room-designer"]=site.configurator.media;}
 if(site.clientProjectStudio){menuPreviews["/project-studio"]=site.clientProjectStudio.cover;menuPreviews["/#project-inquiry"]=site.clientProjectStudio.cover;}
 const menuNav=site.homeServices&&site.clientProjectStudio&&site.studioPages?{...site.nav,links:site.nav.links.map(l=>l.href==="/contact"?{...l,href:"/#project-inquiry"}:l)}:site.nav;
 if(site.villaCommunity)menuPreviews[site.villaCommunity.href]=site.villaCommunity.preview;
 return <html lang={site.locale}><body style={theme} data-presentation={t.presentation} data-text-surface={t.textSurface} data-text-layout={t.textLayout} data-header-style={t.headerStyle} data-category-heading={t.categoryHeading} data-link-underline={t.linkUnderline?"on":"off"} data-motion={m.enabled?"on":"off"} data-reveal-style={m.revealStyle} data-title-case={t.titleCase} data-title-treatment={t.titleTreatment} data-chapter-writing={t.chapterWriting} data-hover={m.hoverZoom?"on":"off"}><Header brand={site.brand} nav={menuNav} skip={site.labels.skip} styleMode={t.headerStyle} previews={menuPreviews} defaultPreview={site.projects[0]?.cover}/><main id="main">{children}</main><RouteSignal/><ImageMotion enabled={m.enabled}/><MosaicMotion enabled={m.enabled}/><ScrollTileMotion/><GlassMotion enabled={t.textSurface!=="plain"} motionEnabled={m.enabled}/><LayoutFooter horizontal={site.homeNavigation==="horizontal"&&!!site.homeChapters}><Footer brand={site.brand} footer={site.footer} nav={site.nav} motionEnabled={site.motion.enabled}/></LayoutFooter></body></html>
}

