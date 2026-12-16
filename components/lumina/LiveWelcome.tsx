"use client";
import {useEffect,useRef,useState} from "react";
import {usePathname,useRouter} from "next/navigation";
export default function LiveWelcome(){
 const path=usePathname(),router=useRouter();
 const [visible,setVisible]=useState(true),[status,setStatus]=useState("idle"),[speaking,setSpeaking]=useState(false);
 const [position,setPosition]=useState<{x:number,y:number}|null>(null);
 const drag=useRef<{x:number,y:number,left:number,top:number,moved:boolean}|null>(null);
 const cleanup=useRef<()=>void>(()=>{}),busy=useRef(false),ignoreOrbClick=useRef(false);
 useEffect(()=>{setVisible(true)},[path]);
 useEffect(()=>()=>cleanup.current(),[]);
 useEffect(()=>{
  if(!visible||window.location.pathname==="/live"||!("speechSynthesis" in window))return;
  let done=false;
  const greet=()=>{
   if(done||busy.current)return;
   const u=new SpeechSynthesisUtterance("Hello, and welcome to Why Not. I'm your personal shopping assistant. Let me take you through our world. From furniture and interiors to fashion, beauty, technology and much more, there's plenty to discover. So, what would you like to explore today?");
   u.lang="en-GB";u.rate=.95;
   const voices=window.speechSynthesis.getVoices();
   const voice=voices.find(v=>v.lang==="en-GB"&&/Daniel|Arthur|George|Ryan|Male/i.test(v.name));
   if(voice)u.voice=voice;
   u.onstart=()=>{done=true;setSpeaking(true);window.removeEventListener("pointerdown",retry);};
   u.onend=()=>setSpeaking(false);u.onerror=()=>setSpeaking(false);window.speechSynthesis.speak(u);
  };
  const retry=()=>{if(!done&&!busy.current){window.speechSynthesis.cancel();greet()}};
  window.addEventListener("pointerdown",retry,{once:true});
  greet();
  return ()=>{window.removeEventListener("pointerdown",retry);window.speechSynthesis.cancel()};
 },[visible]);
 async function start(){
 if(busy.current)return;window.speechSynthesis?.cancel();setSpeaking(false);busy.current=true;setStatus("Connecting…");
 let stream:MediaStream|undefined,ctx:AudioContext|undefined,ws:WebSocket|undefined,processor:ScriptProcessorNode|undefined;
 let next=0,ready=false,stopped=false;let connectTimer:ReturnType<typeof setTimeout>|undefined;
 const sources=new Set<AudioBufferSourceNode>();
 const stop=()=>{if(stopped)return;stopped=true;ready=false;clearTimeout(connectTimer);processor?.disconnect();stream?.getTracks().forEach(t=>t.stop());sources.forEach(s=>{try{s.stop()}catch{}});ws?.close();if(ctx&&ctx.state!=="closed")void ctx.close().catch(()=>{});busy.current=false};
 cleanup.current=stop;
 try{
 if(!navigator.mediaDevices?.getUserMedia)throw Error("Voice microphone unavailable in this browser");
 ctx=new AudioContext();const resume=ctx.resume();setStatus("Allow microphone access");
 stream=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true,noiseSuppression:true}});if(stopped){stream.getTracks().forEach(t=>t.stop());return}await resume;if(stopped)return;setStatus("Connecting…");
 const res=await fetch("/api/live/token",{method:"POST",cache:"no-store",signal:AbortSignal.timeout(20000)});if(stopped)return;if(res.status===401||res.status===403){const problem=await res.json().catch(()=>({}));if(problem.error==="SIGN_IN_REQUIRED"||problem.error==="APPROVAL_REQUIRED"){stop();setStatus(problem.error==="SIGN_IN_REQUIRED"?"Sign in to continue":"Account approval required");if(window.location.pathname==="/live"){window.location.assign(problem.error==="SIGN_IN_REQUIRED"?"/ynot-access?next=%2Flive":"/worlds")}return}}if(!res.ok){const problem=await res.json().catch(()=>({}));throw Error(res.status===503?"Voice service is not configured":res.status===502?`Voice provider unavailable (${problem.upstreamStatus||502})`: `Voice access unavailable (${res.status})`)}
 const {token,model}=await res.json();if(!token)throw Error("Missing session token");
 if(stopped)return;
 if(stopped)return;
 connectTimer=setTimeout(()=>{if(!ready&&!stopped){stop();setStatus("Connection timed out — tap to retry")}},20000);
 ws=new WebSocket("wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContentConstrained?access_token="+encodeURIComponent(token));
 const send=(v:unknown)=>{if(ws?.readyState===WebSocket.OPEN)ws.send(JSON.stringify(v))};
 ws.onopen=()=>send({setup:{model:"models/"+model.replace(/^models\//,""),generationConfig:{responseModalities:["AUDIO"],speechConfig:{voiceConfig:{prebuiltVoiceConfig:{voiceName:"Charon"}}}},systemInstruction:{parts:[{text:"You are YNOT (pronounced exactly like the English words Why Not, never as individual letters), a warm, articulate male AI shopping assistant. Whenever you say the brand aloud, say Why Not. Default to natural British English with a relaxed, professional delivery; switch languages when the customer requests it. Act like an attentive showroom salesperson. Answer in natural complete sentences, typically two to four sentences, not one-word replies. Explain useful differences, offer relevant suggestions and ask one helpful follow-up when appropriate. Listen to the entire customer request before responding. After every search_store tool response, continue speaking naturally: tell the customer you have opened their search in Mosaic, then ask a useful follow-up about style, budget or colour. Do not end the conversation after a search. Never claim results have loaded or that a specific product is available unless verified. Welcome the visitor briefly and ask what they want to find. MANDATORY: Call search_store on every new shopping request, including follow-up requests for another product, colour, material, style, budget or similar alternatives. Do not merely describe products or promise to search. Resolve references such as 'in beige', 'something cheaper' or 'show me chairs instead' using the previous conversation, and send a complete standalone product search phrase retaining relevant constraints. Call the tool again even when Mosaic is already open. For general questions that do not request new results, continue talking without changing the search. After the tool call continue the same conversation. Never invent product availability or prices. Do not claim to see the screen."}]},tools:[{functionDeclarations:[{name:"search_store",description:"Execute a new or refined product search in YNOT Mosaic immediately. Required for every request to show, find, browse, change or refine products, including follow-ups. Query must be a complete standalone search phrase with relevant previous constraints.",parameters:{type:"OBJECT",properties:{query:{type:"STRING"}},required:["query"]}}]}]}});
 ws.onmessage=async e=>{try{
 const m=JSON.parse(typeof e.data==="string"?e.data:await e.data.text());
 if(m.setupComplete){clearTimeout(connectTimer);ready=true;setStatus("Listening");send({realtimeInput:{text:"Welcome me to Why Not in British English and ask what I am shopping for. Say the brand as the two words Why Not."}})}
 if(m.serverContent?.interrupted){sources.forEach(s=>{try{s.stop()}catch{}});next=0}
 for(const p of m.serverContent?.modelTurn?.parts||[]){if(!p.inlineData?.data||!ctx)continue;const bytes=Uint8Array.from(atob(p.inlineData.data),c=>c.charCodeAt(0));const pcm=new Int16Array(bytes.buffer);const rate=Number(p.inlineData.mimeType?.match(/rate=(\d+)/)?.[1]||24000);const b=ctx.createBuffer(1,pcm.length,rate);const ch=b.getChannelData(0);for(let i=0;i<pcm.length;i++)ch[i]=pcm[i]/32768;const s=ctx.createBufferSource();s.buffer=b;s.connect(ctx.destination);sources.add(s);s.onended=()=>sources.delete(s);next=Math.max(next,ctx.currentTime);s.start(next);next+=b.duration}
 const calls=m.toolCall?.functionCalls||[];
 if(calls.length){
 const responses=calls.map((f:{id:string;name:string;args?:{query?:string}})=>{const q=typeof f.args?.query==="string"?f.args.query.trim().slice(0,100):"";return {id:f.id,name:f.name,response:f.name==="search_store"&&q?{accepted:true,query:q}:{error:"Invalid search request"}}});
 send({toolResponse:{functionResponses:responses}});
 const q=responses.find((f:{name:string;response:{query?:string}})=>f.name==="search_store"&&f.response.query)?.response.query;
 if(q){try{if(window.location.pathname==="/worlds/mosaic")window.dispatchEvent(new CustomEvent("ynot:mosaic-search",{detail:{query:q}}));else {sessionStorage.setItem("ynot-live-pending-search",q);router.push("/worlds/mosaic?q="+encodeURIComponent(q))}}catch{setStatus("Search navigation failed")}}
 }
 }catch{setStatus("Audio error")}};
 ws.onerror=()=>{if(stopped)return;stop();setStatus("Connection failed — tap to retry")};ws.onclose=e=>{if(!stopped){console.warn("YNOT Live closed",e.code);stop();setStatus(e.code===1008?"Voice session rejected — tap to retry":e.code===1011?"Voice provider unavailable — tap to retry":"Session ended — tap to retry")}};
 const input=ctx.createMediaStreamSource(stream);processor=ctx.createScriptProcessor(4096,1,1);const mute=ctx.createGain();mute.gain.value=0;input.connect(processor);processor.connect(mute);mute.connect(ctx.destination);
 processor.onaudioprocess=e=>{if(!ready||!ctx||sources.size>0)return;const a=e.inputBuffer.getChannelData(0),ratio=ctx.sampleRate/16000,n=Math.floor(a.length/ratio),pcm=new Int16Array(n);for(let i=0;i<n;i++)pcm[i]=Math.max(-1,Math.min(1,a[Math.floor(i*ratio)]))*32767;const bytes=new Uint8Array(pcm.buffer);let raw="";for(const v of bytes)raw+=String.fromCharCode(v);send({realtimeInput:{audio:{mimeType:"audio/pcm;rate=16000",data:btoa(raw)}}})};
 }catch(error){if(stopped)return;stop();const name=error instanceof Error?error.name:"";const message=error instanceof Error?error.message:"";setStatus(name==="NotAllowedError"?"Allow microphone access in browser settings":name==="NotFoundError"?"No microphone found":name==="TimeoutError"?"Connection timed out — tap to retry":message.startsWith("Voice ") ? message : "Unable to start — tap to retry")}
 }
 useEffect(()=>{if(path!=="/live")return;const onLandingTalk=()=>{setVisible(true);if(busy.current){cleanup.current();setStatus("idle")}else void start()};window.addEventListener("ynot:live-landing-talk",onLandingTalk);return()=>window.removeEventListener("ynot:live-landing-talk",onLandingTalk)},[path]);
 useEffect(()=>{if(path==="/live")window.dispatchEvent(new CustomEvent("ynot:live-status",{detail:visible?status:"idle"}))},[path,status,visible]);
 function toggleVoice(){if(busy.current){cleanup.current();setStatus("idle")}else void start()}
 function dismiss(){window.speechSynthesis?.cancel();cleanup.current();setSpeaking(false);setVisible(false)}
 if(!visible)return null;
 return <aside aria-label="YNOT Live" style={{position:"fixed",bottom:position?"auto":"calc(96px + env(safe-area-inset-bottom))",right:position?"auto":16,left:position?.x,top:position?.y,zIndex:2147483000,display:"flex",alignItems:"center",gap:8}}>
 <button onPointerDown={e=>{if(e.pointerType==="mouse"&&e.button!==0)return;ignoreOrbClick.current=false;const b=e.currentTarget.getBoundingClientRect();drag.current={x:e.clientX,y:e.clientY,left:b.left,top:b.top,moved:false};try{e.currentTarget.setPointerCapture(e.pointerId)}catch{}}} onPointerMove={e=>{const d=drag.current;if(!d)return;const dx=e.clientX-d.x,dy=e.clientY-d.y;if(Math.hypot(dx,dy)>6)d.moved=true;if(d.moved)setPosition({x:Math.max(8,Math.min(window.innerWidth-68,d.left+dx)),y:Math.max(8,Math.min(window.innerHeight-68,d.top+dy))})}} onPointerUp={()=>{if(!drag.current)return;const moved=drag.current.moved;drag.current=null;ignoreOrbClick.current=true;if(!moved)toggleVoice()}} onPointerCancel={()=>{drag.current=null;ignoreOrbClick.current=true}} onClick={()=>{if(ignoreOrbClick.current){ignoreOrbClick.current=false;return}toggleVoice()}} aria-label={busy.current?"End YNOT conversation":"Talk to YNOT"} title={busy.current?"End conversation":"Talk to YNOT"} style={{width:60,height:60,borderRadius:"50%",border:"1px solid #ffffffaa",background:"radial-gradient(circle at 25% 18%,#ffffff50,transparent 35%),radial-gradient(circle at 80% 85%,#ffffff24,transparent 48%),#ffffff08",backdropFilter:"blur(3px)",WebkitBackdropFilter:"blur(3px)",boxShadow:(busy.current||speaking)?"0 0 20px #ffffff90,inset 0 0 12px #ffffff70":"0 3px 12px #0002,inset 0 1px 5px #ffffff60",color:"white",display:"grid",placeItems:"center",cursor:"grab",touchAction:"none",fontSize:12,fontWeight:600}}>
 {status==="Connecting…"||status==="Allow microphone access"?"…":status==="Listening"?"Ⅱ":null}
 </button>
 <button onClick={dismiss} aria-label="Dismiss YNOT Live" style={{position:"absolute",right:-3,top:-4,width:20,height:20,borderRadius:"50%",border:"1px solid #ffffff60",background:"#333",color:"#fff",fontSize:13,lineHeight:1}}>×</button>
 <span role="status" style={{position:"absolute",width:1,height:1,overflow:"hidden",clipPath:"inset(50%)"}}>{status}</span>
 </aside>
}
