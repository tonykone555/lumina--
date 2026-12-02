import Link from "next/link";
import {ArrowLeft, ArrowUpRight} from "lucide-react";
import {originalMp4, originalPoster, ynotOriginals} from "@/lib/catalog/ynot-originals";
import styles from "./originals.module.css";

export const metadata = {title: "YNOT Originals | Motion"};

export default function YnotOriginalsPage() {
 return <main className={styles.page}>
  <header className={styles.head}>
   <Link href="/worlds/motion"><ArrowLeft size={16}/> Motion</Link>
   <div><small>PRODUCT FILMS / 01</small><h1>YNOT Originals</h1></div>
   <p>Short films for products you can explore on YNOT.</p>
  </header>
  {ynotOriginals.length ? <section className={styles.grid} aria-label="YNOT product videos">
   {ynotOriginals.map(clip => <article key={clip.id} className={styles.card}>
    <video src={originalMp4(clip.id)} poster={originalPoster(clip.id)}
     playsInline muted controls preload="none" aria-label={clip.title + " product video"}/>
    <div><p>{clip.kind === "flow" ? "AI-generated product film" : "Animated product photo"}</p><h2>{clip.title}</h2><span>{clip.subtitle}</span>
    <Link href={"/shop/home?product=" + encodeURIComponent(clip.productId)}>View product <ArrowUpRight size={15}/></Link></div>
   </article>)}
  </section> : <p className={styles.empty}>No YNOT Originals have been released yet.</p>}
 </main>;
}
