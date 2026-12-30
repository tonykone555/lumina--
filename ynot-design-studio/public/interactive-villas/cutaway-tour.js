// Original conceptual panoramas, stored locally; reusable room manifest.
const rooms=[{"id":"ground-living","name":"Living room","image":"cutaway/panos/ground-living.webp","level":"ground"},{"id":"ground-dining","name":"Dining room","image":"cutaway/panos/ground-dining.webp","level":"ground"},{"id":"ground-kitchen","name":"Kitchen","image":"cutaway/panos/ground-kitchen.webp","level":"ground"},{"id":"ground-entry","name":"Entrance","image":"cutaway/panos/ground-entry.webp","level":"ground"},{"id":"ground-guest","name":"Guest bedroom","image":"cutaway/panos/ground-guest.webp","level":"ground"},{"id":"ground-bath","name":"Bathroom","image":"cutaway/panos/ground-bath.webp","level":"ground"},{"id":"upper-primary","name":"Primary suite","image":"cutaway/panos/upper-primary.webp","level":"upper"},{"id":"upper-lounge","name":"Private lounge","image":"cutaway/panos/upper-lounge.webp","level":"upper"},{"id":"upper-terrace","name":"Upper terrace","image":"cutaway/panos/upper-terrace.webp","level":"upper"},{"id":"upper-landing","name":"Landing","image":"cutaway/panos/upper-landing.webp","level":"upper"},{"id":"upper-bedroom","name":"Bedroom","image":"cutaway/panos/upper-bedroom.webp","level":"upper"},{"id":"upper-en-suite","name":"En suite","image":"cutaway/panos/upper-en-suite.webp","level":"upper"}];
const query=new URLSearchParams(location.search);
if(query.get("embed")==="1")document.body.classList.add("embedded");
const canvas=document.getElementById("pano"),fallback=document.getElementById("fallback"),nav=document.getElementById("room-nav"),door=document.getElementById("door"),loading=document.getElementById("loading"),hint=document.getElementById("hint");
const reduce=matchMedia('(prefers-reduced-motion: reduce)'),previousCanvas=document.getElementById('previous-room'),previousFallback=document.getElementById('previous-fallback');
let sweep=360,centerYaw=0,fadeId=0;
const PI=Math.PI,clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),wrap=n=>((n+PI)%(2*PI)+2*PI)%(2*PI)-PI;
let yaw=0,pitch=0,fov=64,index=0,token=0,gl=null,program=null,texture=null,uniforms={},frame=0,active=false,loaded=false;
const cache=new Map();
function readImage(room){if(!cache.has(room.id)){const img=new Image();cache.set(room.id,new Promise((resolve,reject)=>{img.onload=()=>resolve(img);img.onerror=()=>{cache.delete(room.id);reject(new Error("Room image failed"))};img.src=room.image}));}return cache.get(room.id)}
function init(){
 try{
  gl=canvas.getContext("webgl",{alpha:false,antialias:false,powerPreference:"low-power"});
  if(!gl) return false;
  function shader(type,source){const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s}
  const v=shader(gl.VERTEX_SHADER,"attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}");
  const f=shader(gl.FRAGMENT_SHADER,`
  precision highp float;uniform sampler2D pano;uniform vec2 size;uniform float yaw,pitch,tanV;
  const float PI=3.141592653589793;
  void main(){
   vec2 st=(gl_FragCoord.xy/size)*2.0-1.0;st.x*=size.x/size.y;
   vec3 d=normalize(vec3(st*tanV,1.0));
   float cp=cos(pitch),sp=sin(pitch);
   d=vec3(d.x,d.y*cp+d.z*sp,d.z*cp-d.y*sp);
   float lon=atan(d.x,d.z)+yaw,lat=asin(clamp(d.y,-1.0,1.0));
   vec2 uv=vec2(fract(lon/(2.0*PI)+0.5),0.5-lat/PI);
   gl_FragColor=texture2D(pano,uv);
  }`);
  program=gl.createProgram();gl.attachShader(program,v);gl.attachShader(program,f);gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  const a=gl.getAttribLocation(program,"p");gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
  for(const name of ["size","yaw","pitch","tanV","pano"])uniforms[name]=gl.getUniformLocation(program,name);
  texture=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,texture);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.uniform1i(uniforms.pano,0);
  return true;
 }catch(e){console.warn("Panoramic WebGL unavailable",e);gl=null;return false}
}
function optics(){const w=canvas.clientWidth||innerWidth,h=canvas.clientHeight||innerHeight,a=w/h;return {w,h,a,tanV:Math.min(Math.tan(fov*PI/360)/Math.min(1,a),Math.tan(105*PI/360))}}
function boundedYaw(n){if(sweep===360)return wrap(n);const {a,tanV}=optics();const safe=Math.max(0,PI/2-Math.atan(tanV*a));return centerYaw+clamp(n-centerYaw,-safe,safe)}
function draw(){
 frame=0;const {w,h,a,tanV}=optics();yaw=boundedYaw(yaw);
 if(active&&loaded){
  const ratio=Math.min(devicePixelRatio||1,2),cw=Math.round(w*ratio),ch=Math.round(h*ratio);
  if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch;gl.viewport(0,0,cw,ch)}
  gl.uniform2f(uniforms.size,cw,ch);gl.uniform1f(uniforms.yaw,yaw);gl.uniform1f(uniforms.pitch,pitch);gl.uniform1f(uniforms.tanV,tanV);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
 }else if(loaded){fallback.style.backgroundPosition=((yaw/(2*PI)+.5)*100)+"% 50%";fallback.style.backgroundSize="auto "+(100*64/fov)+"%"}
 door.hidden=true;
 canvas.dataset.yaw=yaw.toFixed(3);canvas.dataset.pitch=pitch.toFixed(3);canvas.dataset.fov=fov.toFixed(1);
 canvas.dataset.sweep=String(sweep);document.getElementById("minus").disabled=fov>=85;document.getElementById("plus").disabled=fov<=32;
}
function requestDraw(){if(!frame)frame=requestAnimationFrame(draw)}
function rememberRoom(){
 if(!loaded||reduce.matches||!previousCanvas.animate)return null;
 const id=++fadeId;let layer;
 if(active){try{if(frame)cancelAnimationFrame(frame);draw();previousCanvas.width=canvas.width;previousCanvas.height=canvas.height;previousCanvas.getContext('2d').drawImage(canvas,0,0);layer=previousCanvas}catch{return null}}
 else {for(const property of ['backgroundImage','backgroundPosition','backgroundSize'])previousFallback.style[property]=fallback.style[property];layer=previousFallback;}
 layer.getAnimations().forEach(a=>a.cancel());layer.hidden=false;layer.style.opacity='1';
 return {id,layer};
}
function releaseRoom(previous){if(!previous)return;const {id,layer}=previous;layer.animate([{opacity:1},{opacity:0}],{duration:480,easing:'ease-out',fill:'forwards'}).finished.then(()=>{if(id===fadeId){layer.hidden=true;layer.style.opacity='';layer.getAnimations().forEach(a=>a.cancel())}}).catch(()=>{})}
async function openRoom(i){
 if(i<0||i>=rooms.length)return;const id=++token;loading.hidden=false;loading.textContent="Entering "+rooms[i].name.toLowerCase()+"…";
 try{
  const image=await readImage(rooms[i]);if(id!==token)return;const previous=rememberRoom();
  if(active){gl.bindTexture(gl.TEXTURE_2D,texture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);}
  else fallback.style.backgroundImage='url("'+rooms[i].image+'")';
  index=i;yaw=(['ground-living','ground-kitchen','ground-dining','upper-primary','upper-lounge','upper-terrace'].includes(rooms[i].id)? .65 : 0);centerYaw=yaw;pitch=-.10;fov=80;loaded=true;document.getElementById('tour').classList.add('room-loaded');document.getElementById("room-name").textContent=rooms[i].name;
  
  [...nav.children].forEach((b,k)=>b.setAttribute("aria-pressed",String(k===i)));
  const selectedTab=nav.children[i];if(selectedTab){const pos=selectedTab.offsetLeft;nav.scrollTo({left:Math.max(0,pos-(nav.clientWidth-selectedTab.offsetWidth)/2),behavior:"instant"})}
  document.getElementById("tour").dataset.room=rooms[i].id;loading.hidden=true;hint.textContent=sweep===180?"180° interior study · Drag to explore":active?"360° · Drag to look around":"Panorama preview · Drag sideways to explore";
  if(frame)cancelAnimationFrame(frame);draw();releaseRoom(previous);const next=rooms[(i+1)%rooms.length];if(next)readImage(next).catch(()=>{});if(query.get("embed")==="1")parent.postMessage({type:"luma-room",room:rooms[i].id},location.origin);
 }catch(e){if(id===token){loading.textContent="Room image unavailable. Choose a room to retry.";hint.textContent="Choose a room below."}}
}
rooms.forEach((room,i)=>{const b=document.createElement("button");b.type="button";b.textContent=room.name;b.setAttribute("aria-pressed","false");b.onclick=()=>openRoom(i);nav.append(b)});
door.hidden=true;
function zoom(delta){fov=clamp(fov+delta,32,85);requestDraw()}
const modeButton=document.getElementById("view-mode");modeButton.onclick=()=>{sweep=sweep===360?180:360;modeButton.setAttribute("aria-pressed",String(sweep===180));modeButton.setAttribute("aria-label",sweep===180?"Switch to 360 degree exploration":"Switch to 180 degree exploration");modeButton.textContent=sweep+"°";yaw=boundedYaw(yaw);hint.textContent=sweep===180?"180° interior study · Drag to explore":active?"360° · Drag to look around":"Panorama preview · Drag sideways to explore";requestDraw()};
document.getElementById("minus").onclick=()=>zoom(9);document.getElementById("plus").onclick=()=>zoom(-9);document.getElementById("reset").onclick=()=>{yaw=(['ground-living','ground-kitchen','ground-dining','upper-primary','upper-lounge','upper-terrace'].includes(rooms[index].id)? .65 : 0);pitch=-.10;fov=80;requestDraw()};
const pointers=new Map();let distance=0;
function dist(){const [a,b]=[...pointers.values()];return Math.hypot(a.x-b.x,a.y-b.y)}
for(const surface of [canvas,fallback]){
 surface.addEventListener("pointerdown",e=>{if(e.pointerType==="mouse"&&e.button!==0)return;surface.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointers.size===2)distance=dist()});
 surface.addEventListener("pointermove",e=>{const prev=pointers.get(e.pointerId);if(!prev)return;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pointers.size>1){let next=dist();if(distance>0)fov=clamp(fov*distance/Math.max(1,next),32,85);distance=next}
  else {const {w,h}=optics(),s=(fov*PI/180)/Math.min(w,h);yaw=boundedYaw(yaw-(e.clientX-prev.x)*s);pitch=clamp(pitch+(e.clientY-prev.y)*s,-PI*.43,PI*.43)}requestDraw();
 });
 for(const event of ["pointerup","pointercancel","lostpointercapture"])surface.addEventListener(event,e=>{pointers.delete(e.pointerId);distance=0});
 surface.addEventListener("wheel",e=>{e.preventDefault();zoom(e.deltaY*.04)},{passive:false});
 surface.addEventListener("keydown",e=>{if(!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","+","=","-","_","Home"].includes(e.key))return;e.preventDefault();
  if(e.key==="ArrowLeft")yaw=boundedYaw(yaw-.15);if(e.key==="ArrowRight")yaw=boundedYaw(yaw+.15);if(e.key==="ArrowUp")pitch=clamp(pitch+.12,-PI*.43,PI*.43);if(e.key==="ArrowDown")pitch=clamp(pitch-.12,-PI*.43,PI*.43);if(e.key==="+"||e.key==="=")zoom(-5);if(e.key==="-"||e.key==="_")zoom(5);if(e.key==="Home"){yaw=(['ground-living','ground-kitchen','ground-dining','upper-primary','upper-lounge','upper-terrace'].includes(rooms[index].id)? .65 : 0);pitch=-.10;fov=80}requestDraw();
 });
}
active=init();canvas.hidden=!active;fallback.hidden=active;if(!active)fallback.tabIndex=0;
canvas.addEventListener("webglcontextlost",e=>{e.preventDefault();active=false;canvas.hidden=true;fallback.hidden=false;fallback.tabIndex=0;openRoom(index)});
addEventListener("resize",requestDraw);if(window.visualViewport)visualViewport.addEventListener("resize",requestDraw);
if(query.get("embed")==="1"){addEventListener("keydown",e=>{if(e.key==="Escape")parent.postMessage({type:"ynot-panorama-exit"},location.origin)})}
const initial=rooms.findIndex(r=>r.id===query.get("room"));openRoom(initial>=0?initial:0);
