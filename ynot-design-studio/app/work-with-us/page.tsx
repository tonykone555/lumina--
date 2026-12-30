import {AgencyBrief} from "../../components/AgencyBrief";
import {StudioFilm} from "../../components/AgencyStudio";
import Link from "../../components/StudioLink";
export const metadata={title:"Work with YNOT Studio",description:"Collaborate with YNOT Studio on bespoke websites, property tours, visualisations, films and white-label agency production."};
export default function WorkWithUs(){return <article className="agency-page">
 <header className="agency-editorial agency-page-heading" data-header-tone="light"><p className="agency-kicker">Agency & studio collaboration</p><div><h1>Let’s work together.</h1><p>We can support one property, build a new website, improve an existing site or become a digital production partner for your agency. Tell us what would help your team.</p><Link className="agency-link" href="/websites">Explore a working website</Link></div></header>
 <section className="agency-form-wrap" data-header-tone="light"><AgencyBrief/></section>
 <StudioFilm slug="people-in-motion" label="A production partner for your team" title="Your project. Your brand." description="We agree the creative direction, scope, deliverables and integration approach with you before production." href="/process" action="Our process"/>
 </article>}
