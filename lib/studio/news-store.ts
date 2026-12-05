import {list,put} from "@vercel/blob";
import seed from "@/data/merchant/studio-news-titles.json";
export type NewsEdition={date:string;titles:string[]};
const prefix="studio-news/editions/";
export const newsDay=()=>new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Madrid",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
export const titleKey=(s:string)=>s.toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
export async function readNewsEditions():Promise<NewsEdition[]>{
 const editions:NewsEdition[]=[...(seed.editions as NewsEdition[])];
 if(!process.env.BLOB_READ_WRITE_TOKEN)return editions;
 let cursor:string|undefined;
 do{
 const page=await list({prefix,limit:1000,cursor});
 const rows=await Promise.all(page.blobs.filter(b=>/^studio-news\/editions\/\d{4}-\d{2}-\d{2}\.json$/.test(b.pathname)).map(async b=>{
 const r=await fetch(b.url,{cache:"no-store",signal:AbortSignal.timeout(10000)});if(!r.ok)throw Error("NEWS_STORAGE_READ_FAILED");return await r.json() as NewsEdition;
 }));
 for(const row of rows)if(typeof row.date==="string"&&Array.isArray(row.titles))editions.push(row);
 cursor=page.hasMore?page.cursor:undefined;
 }while(cursor);
 return editions.sort((a,b)=>b.date.localeCompare(a.date));
}
export async function saveNewsEdition(edition:NewsEdition){
 return put(prefix+edition.date+".json",JSON.stringify(edition),{access:"public",addRandomSuffix:false,allowOverwrite:false,contentType:"application/json",cacheControlMaxAge:60});
}
export async function newsTitles(){const editions=await readNewsEditions();const seen=new Set<string>();return [...editions.flatMap(e=>e.titles),...seed.starterTitles].filter(t=>typeof t==="string"&&titleKey(t)&&!seen.has(titleKey(t))&&(seen.add(titleKey(t)),true))}
