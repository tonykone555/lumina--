import type {MetadataRoute} from "next";
export default function robots():MetadataRoute.Robots{
 const publicPaths=["/shopping$", "/shopping?", "/shopping/","/ai-shopping","/sitemap.xml","/robots.txt","/_next/static/"];
 return {rules:[
 {userAgent:"*",allow:publicPaths,disallow:"/"},
 {userAgent:"OAI-SearchBot",allow:publicPaths,disallow:"/"},
 {userAgent:"GPTBot",disallow:"/"}
 ],sitemap:"https://ynotworld.app/sitemap.xml"};
}
