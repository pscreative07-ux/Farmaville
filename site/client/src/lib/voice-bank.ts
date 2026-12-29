import {isApprovedVoiceReply} from "../../../shared/voice-replies.ts";
import manifest from "./voice-bank-manifest.json" with {type:"json"};
export type VoiceEntry = { id:string; text:string; path:string; approved:true; sha256:string; seconds:number; profile?:"acolhedora-03"; validation?:"owner-audition"|"local-asr-preview" };
export function validatedVoiceBank(raw:unknown): Map<string,VoiceEntry>{
 const entries=new Map<string,VoiceEntry>();
 if(!Array.isArray(raw))return entries;
 for(const v of raw){
  if(!v||v.approved!==true||!isApprovedVoiceReply(v.text)||typeof v.id!=="string"||!/^[a-f0-9]{16}$/.test(v.id)||v.path!==`/farmaville/audio/voice-bank/${v.id}.mp3`||typeof v.sha256!=="string"||!/^[a-f0-9]{64}$/.test(v.sha256)||!Number.isFinite(v.seconds)||v.seconds<=0||v.seconds>60)continue;
  entries.set(v.text,v);
 }
 return entries;
}
const bank=validatedVoiceBank(manifest);
export const voiceBankAvailable=bank.size>0;
export const voiceBankEntry=(text:string)=>bank.get(text);
export async function requestBankAudio(entry:VoiceEntry,signal:AbortSignal):Promise<ArrayBuffer|null>{
 try{
  const response=await fetch(entry.path,{signal,credentials:"same-origin"});
  if(!response.ok||!/^audio\/(mpeg|mp3)(?:;|$)/i.test(response.headers.get("content-type")||""))return null;
  const bytes=await response.arrayBuffer();
  if(bytes.byteLength<=100||bytes.byteLength>2_000_000)return null;
  const digest=await crypto.subtle.digest("SHA-256",bytes);
  const hash=Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,"0")).join("");
  return hash===entry.sha256?bytes:null;
 }catch{return null}
}
