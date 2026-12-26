import Link from "next/link";
import {site} from "../content/config";
export default function NotFound(){return <section className="section index-section"><h1>Page not found.</h1><Link className="line-link" href="/projects">{site.labels.back}</Link></section>}
