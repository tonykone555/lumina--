export type ReferenceKind="Photo"|"Floor plan"|"Render"|"Brand asset"|"Other";
export type ProjectReference={id:string;file:File;kind:ReferenceKind};
export type ProjectBrief={title:string;company:string;name:string;email:string;website:string;location:string;type:string;brief:string;timeline:string;budget:string;services:string[];integration:string;rights:boolean};
export const initialBrief:ProjectBrief={title:"",company:"",name:"",email:"",website:"",location:"",type:"",brief:"",timeline:"",budget:"",services:[],integration:"",rights:false};
export const allowedFile=(file:File)=>/\.(jpe?g|png|webp|heic|heif|pdf)$/i.test(file.name)&&file.size>0&&file.size<=20*1024*1024;
export const isImage=(file:File)=>/\.(jpe?g|png|webp|heic|heif)$/i.test(file.name);
export const fileSize=(n:number)=>n===0?"0 KB":n<1024?"<1 KB":n<1024*1024?Math.round(n/1024)+" KB":(n/(1024*1024)).toFixed(1)+" MB";
export const cleanName=(name:string)=>name.normalize("NFKC").replace(/[^a-zA-Z0-9._ -]/g,"_").replace(/^\.+/,"").slice(0,100)||"reference";
export const briefText=(b:ProjectBrief,refs:ProjectReference[],brand:string)=>[
 brand+" | CLIENT PROJECT BRIEF","", "Project: "+b.title,"Company: "+b.company,"Contact: "+b.name,"Email: "+b.email,
 "Website: "+(b.website||"Not supplied"),"Location: "+(b.location||"Not supplied"),"Project type: "+b.type,
 "Desired delivery: "+(b.timeline||"To discuss"),"Budget: "+(b.budget||"To discuss"),"Website integration: "+(b.integration||"To discuss"),"",
 "Services requested:",...b.services.map(v=>"- "+v),"","Project vision:",b.brief,"","Reference files:",
 ...(refs.length?refs.map(r=>"- "+r.kind+": "+r.file.name+" ("+fileSize(r.file.size)+")"):["No reference files selected"]),
 "","The client confirms permission to share the selected material for project evaluation: "+(b.rights?"Yes":"Not confirmed"),"Prepared on "+new Date().toISOString().slice(0,10)+".","This is a request for a tailored proposal, not a confirmed order or quote."
].join("\n");
const enc=new TextEncoder();
const utf8=(value:string):Uint8Array<ArrayBuffer>=>new Uint8Array(enc.encode(value));
const table=Uint32Array.from({length:256},(_,i)=>{let c=i;for(let n=0;n<8;n++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0});
const crc=(data:Uint8Array)=>{let c=0xffffffff;for(const byte of data)c=table[(c^byte)&255]^(c>>>8);return (c^0xffffffff)>>>0};
type Entry={name:string;bytes:Uint8Array<ArrayBuffer>};
export async function makeProjectArchive(brief:ProjectBrief,refs:ProjectReference[],brand:string){
 const entries:Entry[]=[{name:"project-brief.txt",bytes:utf8(briefText(brief,refs,brand))},{name:"project-details.json",bytes:utf8(JSON.stringify({version:1,project:brief,references:refs.map((r,i)=>({name:r.file.name,kind:r.kind,archivePath:"references/"+String(i+1).padStart(2,"0")+"-"+cleanName(r.file.name)}))},null,2))}];
 for(const [i,r] of refs.entries())entries.push({name:"references/"+String(i+1).padStart(2,"0")+"-"+cleanName(r.file.name),bytes:new Uint8Array(await r.file.arrayBuffer())});
 const parts:BlobPart[]=[],central:Uint8Array<ArrayBuffer>[]=[];let offset=0,centralSize=0;
 const date=new Date(),dosTime=(date.getHours()<<11)|(date.getMinutes()<<5)|(date.getSeconds()>>1),dosDate=((date.getFullYear()-1980)<<9)|((date.getMonth()+1)<<5)|date.getDate();
 for(const entry of entries){
  const n=utf8(entry.name),size=entry.bytes.length,sum=crc(entry.bytes);
  const local=new Uint8Array(30+n.length),l=new DataView(local.buffer);
  l.setUint32(0,0x04034b50,true);l.setUint16(4,20,true);l.setUint16(6,0x800,true);l.setUint16(10,dosTime,true);l.setUint16(12,dosDate,true);l.setUint32(14,sum,true);l.setUint32(18,size,true);l.setUint32(22,size,true);l.setUint16(26,n.length,true);local.set(n,30);
  const dir=new Uint8Array(46+n.length),d=new DataView(dir.buffer);d.setUint32(0,0x02014b50,true);d.setUint16(4,20,true);d.setUint16(6,20,true);d.setUint16(8,0x800,true);d.setUint16(12,dosTime,true);d.setUint16(14,dosDate,true);d.setUint32(16,sum,true);d.setUint32(20,size,true);d.setUint32(24,size,true);d.setUint16(28,n.length,true);d.setUint32(42,offset,true);dir.set(n,46);
  parts.push(local,entry.bytes);central.push(dir);offset+=local.length+size;centralSize+=dir.length;
 }
 const end=new Uint8Array(22),e=new DataView(end.buffer);e.setUint32(0,0x06054b50,true);e.setUint16(8,entries.length,true);e.setUint16(10,entries.length,true);e.setUint32(12,centralSize,true);e.setUint32(16,offset,true);
 return new Blob([...parts,...central,end],{type:"application/zip"});
}
export function saveFile(blob:Blob,name:string){const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();window.setTimeout(()=>URL.revokeObjectURL(url),60_000)}
type Draft={brief:ProjectBrief;references:ProjectReference[]};
const DB="ynot-client-project-studio-v1";
function database():Promise<IDBDatabase>{return new Promise((resolve,reject)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>r.result.createObjectStore("project");r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}
export async function loadDraft():Promise<Draft|undefined>{const db=await database();try{return await new Promise((resolve,reject)=>{const r=db.transaction("project","readonly").objectStore("project").get("draft");r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}finally{db.close()}}
export async function saveDraft(draft:Draft|null){const db=await database();try{await new Promise<void>((resolve,reject)=>{const tx=db.transaction("project","readwrite");if(draft)tx.objectStore("project").put(draft,"draft");else tx.objectStore("project").delete("draft");tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error)})}finally{db.close()}}
