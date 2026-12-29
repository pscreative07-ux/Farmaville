import {isApprovedVoiceReply} from "../../../shared/voice-replies.ts";
export async function dynamicVoiceAvailable(signal:AbortSignal){
 try{const res=await fetch("/api/mascot-voice",{signal,cache:"no-store"});return res.ok&&(await res.json())?.enabled===true}catch{return false}
}
export async function requestVoiceReply(text:string,signal:AbortSignal):Promise<ArrayBuffer|null>{
 if(!isApprovedVoiceReply(text))return null;
 try{
  const response=await fetch("/api/mascot-voice",{method:"POST",signal,headers:{"Content-Type":"application/json"},body:JSON.stringify({text})});
  if(!response.ok||!/^audio\/mpeg(?:;|$)/i.test(response.headers.get("content-type")||""))return null;
  const bytes=await response.arrayBuffer();return bytes.byteLength>100&&bytes.byteLength<=2_000_000?bytes:null;
 }catch{return null}
}
