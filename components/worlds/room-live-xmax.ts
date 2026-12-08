import type {XmaxRealtimeManaging,RealtimeMediaStream} from "@xmaxai/web-sdk";
export async function connectXmax({apiKey,stream,host,prompt,image,isCurrent,onReady,onError,register}:{apiKey:string;stream:MediaStream;host:HTMLElement;prompt:string;image:File|string;isCurrent:()=>boolean;onReady:()=>void;onError:(message:string)=>void;register:(s:{disconnect:()=>Promise<void>;set:(options:{prompt:string;image:File|string})=>Promise<unknown>})=>void}){
 const sdk=await import("@xmaxai/web-sdk");
 if(!isCurrent())return;
 const client=new sdk.XmaxClient(new sdk.XmaxConfiguration({apiKey,environment:sdk.XmaxEnvironment.global,loggerOptions:sdk.XmaxLoggerOption.none}));
 const rt:XmaxRealtimeManaging=client.createRealtimeManager(new sdk.RealtimeConfiguration({model:sdk.RealtimeModel.x2_1,isAdaptiveQualityEnabled:true}));
 const view=new sdk.XmaxRealtimeVideoView({isInteractionEnabled:false,videoContentMode:sdk.VideoContentMode.fit});
 let closed=false;let local:RealtimeMediaStream|undefined;
 const close=async()=>{if(closed)return;closed=true;view.track=undefined;view.detach();await rt.close()};
 const context=async(p:string,i:File|string)=>{const referencePath=typeof i==="string"?i:(await client.createStorageService().uploadImage({data:i,fileName:i.name,contentType:i.type})).url;if(!isCurrent()||closed)throw Error("Session stopped");return new sdk.RealtimeContext({prompt:p,referencePath})};
 const s={disconnect:close,set:async(o:{prompt:string;image:File|string})=>{if(!local||closed)throw Error("Session not ready");const remote=await rt.startGeneration({localStream:local,context:await context(o.prompt,o.image),restart:false});if(isCurrent()&&!closed&&remote?.videoTrack)view.track=remote.videoTrack;return remote}};
 register(s);
 try{
  const track=stream.getVideoTracks()[0];if(!track)throw Error("Camera track missing");
  const settings=track.getSettings();
  local=await rt.createExternalVideoStream({videoTrack:track,videoFormat:new sdk.RealtimeVideoFormat({width:settings.width||1280,height:settings.height||720,fps:Math.round(settings.frameRate||25)})});
  if(!isCurrent()){await close();return}
  await rt.setStateListener(state=>{if(!isCurrent()||closed)return;if(state.reason?.kind==="failure")onError("Xmax session failed: "+String(state.reason.error.code));else if(state.connectionState===sdk.RealtimeConnectionState.generating)onReady()});
  const remote=await rt.startGeneration({localStream:local,context:await context(prompt,image)});
  if(!isCurrent()){await close();return}
  if(!remote?.videoTrack)throw Error("Xmax returned no remote video track");
  view.attach(host);view.track=remote.videoTrack;
 }catch(e){await close().catch(()=>{});throw e}
}
