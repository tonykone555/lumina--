import type {MetadataRoute} from "next";
export default function robots():MetadataRoute.Robots{
 return {rules:[
 {userAgent:"*",disallow:"/"},
 {userAgent:"OAI-SearchBot",allow:["/shopping/","/ai-shopping","/sitemap.xml","/robots.txt","/_next/static/"],disallow:"/"},
 {userAgent:"GPTBot",disallow:"/"}
 ],sitemap:"https://ynotworld.app/sitemap.xml"};
}
