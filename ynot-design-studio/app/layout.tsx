import type {Metadata} from "next";
import type {CSSProperties,ReactNode} from "react";
import "./globals.css";
import {site} from "../content/config";
import {GlassMotion} from "../components/GlassMotion";
import {Header} from "../components/Header";
import {Footer} from "../components/Footer";
export const metadata:Metadata={title:{default:site.brand.name,template:"%s | "+site.brand.name},description:site.brand.metaDescription};
export default function RootLayout({children}:{children:ReactNode}){
 const t=site.theme,m=site.motion;
 const headingFonts={classic:"Georgia, 'Times New Roman', serif",modern:"'Times New Roman', Georgia, serif",system:"Arial, Helvetica, sans-serif"};
 const bodyFonts={system:"Arial, Helvetica, sans-serif",humanist:"'Trebuchet MS', Arial, sans-serif"};
 const theme={"--bg":t.background,"--glass-default":t.glassBackdrop?"url("+t.glassBackdrop+")":"none","--ink":t.ink,"--muted":t.muted,"--surface":t.surface,"--accent":t.accent,"--hero-ink":t.heroInk,"--heading":headingFonts[t.headingFont],"--body":bodyFonts[t.bodyFont],"--gutter":t.gutter+"px","--media-gutter":t.mediaGutter+"px","--media-gap":t.mediaGap+"px","--section-space":t.sectionSpace+"px","--max-width":t.maxWidth+"px","--radius":t.imageRadius+"px","--heading-scale":t.headingScale,"--reveal-ms":m.revealMs+"ms","--stagger-ms":m.staggerMs+"ms","--page-fade-ms":m.pageFadeMs+"ms"} as CSSProperties;
 return <html lang={site.locale}><body style={theme} data-presentation={t.presentation} data-text-surface={t.textSurface} data-header-style={t.headerStyle} data-category-heading={t.categoryHeading} data-motion={m.enabled?"on":"off"} data-reveal-style={m.revealStyle} data-title-case={t.titleCase} data-chapter-writing={t.chapterWriting} data-hover={m.hoverZoom?"on":"off"}><Header brand={site.brand} nav={site.nav} skip={site.labels.skip} styleMode={t.headerStyle}/><main id="main">{children}</main><GlassMotion enabled={t.textSurface==="glass"} motionEnabled={m.enabled}/><Footer brand={site.brand} footer={site.footer} nav={site.nav} motionEnabled={site.motion.enabled}/></body></html>
}

