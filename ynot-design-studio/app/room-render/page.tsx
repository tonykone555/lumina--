import {notFound} from "next/navigation";
import {site} from "../../content/config";
import {RoomDesigner} from "../../components/RoomDesigner";
import {aurelGroups} from "../../components/aurel-catalogue";
import "../../components/MaisonAurel.css";
import "../../components/RoomRender.css";

export const metadata={title:"Room Render — AI-powered Interior Visualisation",description:"Upload your room, describe your desired look, explore matching furniture and lighting, and create a realistic AI room concept with YNOT."};

export default function RoomRenderPage(){
 const groups=aurelGroups(),sample=site.configurator?.compositor?.stoneScene;
 if(!groups.length||!sample)notFound();
 return <div className="aurel-site room-render-site">
  <header className="rr-header"><a href="/" className="rr-brand">YNOT / STUDIO</a><nav aria-label="Room Render navigation"><a href="#design-the-look">Design a room</a><a href="/work-with-us?service=integration">For retailers</a></nav></header>
  <RoomDesigner groups={groups} sample={sample} embedded standalone/>
  <section className="rr-integration" data-header-tone="dark"><div><p className="eyebrow">FOR FURNITURE &amp; LIGHTING BRANDS</p><h2>Bring your catalogue<br/>into their homes.</h2></div><div><p>We can tailor this experience to your brand, product catalogue and website. Preview real pieces in a customer's own room and keep the original product links.</p><a href="/website-demo/maison-aurel">View the store integration</a><a href="/work-with-us?service=integration">Discuss your integration</a></div></section>
  <footer className="rr-footer"><span>YNOT ROOM RENDER</span><span>Studio pilot · AI rendering requires access</span></footer>
 </div>;
}
