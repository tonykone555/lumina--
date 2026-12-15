"use client";
import {useEffect,useRef,useState} from "react";
import {usePathname,useRouter} from "next/navigation";
export default function LiveWelcome(){
 const path=usePathname(),router=useRouter();
 const [visible,setVisible]=useState(false),[status,setStatus]=useState("idle"),[showGreeting,setShowGreeting]=useState(true);
 const cleanup=useRef<()=>void>(()=>{}),busy=useRef(false);
 useEffect(()=>{if((path==="/"||path==="/worlds")&&!sessionStorage.getItem("ynot-welcome-dismissed"))setVisible(true)},[path]);
 useEffect(()=>()=>cleanup.current(),[]);
 useEffect(()=>{
  if(!visible||sessionStorage.getItem("ynot-welcome-spoken")||!("speechSynthesis" in window))return;
  let done=false;
  const greet=()=>{
   if(done||busy.current||sessionStorage.getItem("ynot-welcome-dismissed"))return;
   const u=new SpeechSynthesisUtterance("Hello, and welcome to YNOT. I'm your personal shopping assistant. Let me take you through our world. From furniture and interiors to fashion, beauty, technology and much more, there's plenty to discover. So, what would you like to explore today?");
   u.lang="en-GB";u.rate=.95;
   const voices=window.speechSynthesis.getVoices();
   const voice=voices.find(v=>v.lang==="en-GB"&&/Daniel|Arthur|George|Ryan|Male/i.test(v.name));
   if(voice)u.voice=voice;
   u.onstart=()=>{done=true;sessionStorage.setItem("ynot-welcome-spoken","1");window.removeEventListener("pointerdown",retry);};
   window.speechSynthesis.speak(u);
  };
  const retry=()=>{if(!done&&!busy.current){window.speechSynthesis.cancel();greet()}};
  window.addEventListener("pointerdown",retry,{once:true});
  greet();
  return ()=>{window.removeEventListener("pointerdown",retry);window.speechSynthesis.cancel()};
 },[visible]);
 async function start(){
 if(busy.current)return;window.speechSynthesis?.cancel();busy.current=true;setStatus("Connecting…");
 let stream:MediaStream|undefined,ctx:AudioContext|undefined,ws:WebSocket|undefined,processor:ScriptProcessorNode|undefined;
 let next=0,ready=false,stopped=false;
 const sources=new Set<AudioBufferSourceNode>();
 const stop=()=>{stopped=true;ready=false;processor?.disconnect();stream?.getTracks().forEach(t=>t.stop());sources.forEach(s=>{try{s.stop()}catch{}});ws?.close();void ctx?.close();busy.current=false};
 cleanup.current=stop;
 try{
 ctx=new AudioContext();await ctx.resume();
 stream=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true,noiseSuppression:true}});
 if(stopped){stream.getTracks().forEach(t=>t.stop());return}
 const res=await fetch("/api/live/token",{method:"POST"});if(!res.ok)throw Error("Session unavailable");
 const {token,model}=await res.json();if(!token)throw Error("Missing session token");
 if(stopped)return;
 ws=new WebSocket("wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1alpha.GenerativeService.BidiGenerateContentConstrained?access_token="+encodeURIComponent(token));
 const send=(v:unknown)=>{if(ws?.readyState===WebSocket.OPEN)ws.send(JSON.stringify(v))};
 ws.onopen=()=>send({setup:{model:"models/"+model.replace(/^models\//,""),generationConfig:{responseModalities:["AUDIO"],speechConfig:{voiceConfig:{prebuiltVoiceConfig:{voiceName:"Charon"}}}},systemInstruction:{parts:[{text:"You are YNOT, a warm, articulate male AI shopping assistant. Default to natural British English with a relaxed, professional delivery; switch languages when the customer requests it. Welcome the visitor briefly and ask what they want to find. Use search_store to open real YNOT search results. Never invent product availability or prices. Do not claim to see the screen."}]},tools:[{functionDeclarations:[{name:"search_store",description:"Open YNOT search for a requested product",parameters:{type:"OBJECT",properties:{query:{type:"STRING"}},required:["query"]}}]}]}});
 ws.onmessage=async e=>{try{
 const m=JSON.parse(typeof e.data==="string"?e.data:await e.data.text());
 if(m.setupComplete){ready=true;setStatus("Listening");send({clientContent:{turns:[{role:"user",parts:[{text:"Welcome me to YNOT in British English and ask what I am shopping for."}]}],turnComplete:true}})}
 if(m.serverContent?.interrupted){sources.forEach(s=>{try{s.stop()}catch{}});next=0}
 for(const p of m.serverContent?.modelTurn?.parts||[]){if(!p.inlineData?.data||!ctx)continue;const bytes=Uint8Array.from(atob(p.inlineData.data),c=>c.charCodeAt(0));const pcm=new Int16Array(bytes.buffer);const rate=Number(p.inlineData.mimeType?.match(/rate=(\d+)/)?.[1]||24000);const b=ctx.createBuffer(1,pcm.length,rate);const ch=b.getChannelData(0);for(let i=0;i<pcm.length;i++)ch[i]=pcm[i]/32768;const s=ctx.createBufferSource();s.buffer=b;s.connect(ctx.destination);sources.add(s);s.onended=()=>sources.delete(s);next=Math.max(next,ctx.currentTime);s.start(next);next+=b.duration}
 for(const f of m.toolCall?.functionCalls||[]){const q=typeof f.args?.query==="string"?f.args.query.trim().slice(0,200):"";if(f.name==="search_store"&&q){router.push("/?q="+encodeURIComponent(q));send({toolResponse:{functionResponses:[{id:f.id,name:f.name,response:{opened:true,query:q}}]}})}}
 }catch{setStatus("Audio error")}};
 ws.onerror=()=>{stop();setStatus("Connection failed — retry")};ws.onclose=()=>{if(!stopped){stop();setStatus("Session ended — retry")}};
 const input=ctx.createMediaStreamSource(stream);processor=ctx.createScriptProcessor(4096,1,1);const mute=ctx.createGain();mute.gain.value=0;input.connect(processor);processor.connect(mute);mute.connect(ctx.destination);
 processor.onaudioprocess=e=>{if(!ready||!ctx)return;const a=e.inputBuffer.getChannelData(0),ratio=ctx.sampleRate/16000,n=Math.floor(a.length/ratio),pcm=new Int16Array(n);for(let i=0;i<n;i++)pcm[i]=Math.max(-1,Math.min(1,a[Math.floor(i*ratio)]))*32767;const bytes=new Uint8Array(pcm.buffer);let raw="";for(const v of bytes)raw+=String.fromCharCode(v);send({realtimeInput:{audio:{mimeType:"audio/pcm;rate=16000",data:btoa(raw)}}})};
 }catch{stop();setStatus("Unable to start — retry")}
 }
 function dismiss(){window.speechSynthesis?.cancel();cleanup.current();sessionStorage.setItem("ynot-welcome-dismissed","1");setVisible(false)}
 if(!visible)return null;
 return <aside aria-label="YNOT Live" style={{position:"fixed",bottom:"calc(96px + env(safe-area-inset-bottom))",right:16,zIndex:1000,display:"flex",alignItems:"center",gap:8}}>
 {showGreeting&&status==="idle"&&<div style={{position:"absolute",right:0,bottom:72,width:"min(280px,calc(100vw - 40px))",padding:"13px 15px",borderRadius:"22px 22px 5px 22px",background:"#202427ee",color:"#fff",boxShadow:"0 6px 24px #0003",fontSize:13,lineHeight:1.45,backdropFilter:"blur(16px)"}}><button aria-label="Hide welcome text" onClick={()=>setShowGreeting(false)} style={{float:"right",border:0,background:"transparent",color:"#ddd",fontSize:18}}>×</button><strong>Welcome to YNOT</strong><p style={{margin:"6px 0 0"}}>Let me take you through our world. From furniture and interiors to fashion, beauty, technology and much more, there's plenty to discover. So, what would you like to explore today?</p></div>}
 <button onClick={()=>{setShowGreeting(false);if(busy.current){cleanup.current();setStatus("idle")}else void start()}} aria-label={busy.current?"End YNOT conversation":"Talk to YNOT"} title={busy.current?"End conversation":"Talk to YNOT"} style={{width:60,height:60,borderRadius:"50%",border:"1px solid #ffffff80",background:"radial-gradient(circle at 30% 22%,#f0fff9 0%,#a9d8ce 24%,#688e9b 50%,#34384e 78%,#171a25 100%)",boxShadow:busy.current?"0 0 24px #8ce8ce, inset 0 0 12px #fff5":"0 5px 22px #0005,inset 0 0 12px #fff5",color:"white",display:"grid",placeItems:"center",cursor:"pointer",fontSize:12,fontWeight:600}}>
 {status==="Connecting…"?"…":status==="Listening"?"Ⅱ":"YNOT"}
 </button>
 <button onClick={dismiss} aria-label="Dismiss YNOT Live" style={{position:"absolute",right:-3,top:-4,width:20,height:20,borderRadius:"50%",border:"1px solid #ffffff60",background:"#333",color:"#fff",fontSize:13,lineHeight:1}}>×</button>
 <span role="status" style={{position:"absolute",width:1,height:1,overflow:"hidden",clipPath:"inset(50%)"}}>{status}</span>
 </aside>
}
