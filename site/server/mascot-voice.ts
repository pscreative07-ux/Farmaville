import type {IncomingMessage,ServerResponse} from "node:http";
import {isApprovedVoiceReply} from "../shared/voice-replies.ts";

/** Private, owner-configured voice gateway. Default OFF; never chooses a substitute model. */
export function voiceConfig(env:NodeJS.ProcessEnv=process.env){
 try{
  if(env.FARMAVILLE_VOICE_ENABLED!=="true"||!env.FARMAVILLE_VOICE_URL||!env.FARMAVILLE_VOICE_TOKEN||!env.FARMAVILLE_VOICE_ID)return null;
  const url=new URL(env.FARMAVILLE_VOICE_URL);
  if(url.protocol!=="https:"||url.username||url.password||url.hash||url.search)return null;
  return {url:url.href,token:env.FARMAVILLE_VOICE_TOKEN,voice:env.FARMAVILLE_VOICE_ID};
 }catch{return null}
}
export async function synthesizeApproved(text:unknown,config:NonNullable<ReturnType<typeof voiceConfig>>,fetcher:typeof fetch=fetch){
 if(!isApprovedVoiceReply(text))return null;
 const response=await fetcher(config.url,{
  method:"POST",redirect:"error",signal:AbortSignal.timeout(12000),
  headers:{"Content-Type":"application/json",Authorization:"Bearer "+config.token},
  body:JSON.stringify({text,voice_id:config.voice,locale:"pt-BR",format:"mp3"})
 });
 if(!response.ok||!/^audio\/mpeg(?:;|$)/i.test(response.headers.get("content-type")||""))return null;
 if(Number(response.headers.get("content-length")||0)>2_000_000)return null;
 const reader=response.body?.getReader();if(!reader)return null;
 const chunks:Uint8Array[]=[];let size=0;
 try{while(true){const {done,value}=await reader.read();if(done)break;if(value){size+=value.length;if(size>2_000_000){await reader.cancel();return null}chunks.push(value)}}}
 finally{reader.releaseLock()}
 if(size<100)return null;
 return Buffer.concat(chunks,size);
}
/** RC26 intentionally disables the legacy provider even when inherited environment keys exist. */
export default async function handler(req:IncomingMessage&{body?:unknown},res:ServerResponse){
 res.setHeader("Content-Type","application/json");
 res.setHeader("Cache-Control","no-store");
 res.statusCode=req.method==="GET"?200:req.method==="POST"?503:405;
 res.end(JSON.stringify(req.method==="GET"?{enabled:false}:{error:"disabled_static_voice_bank"}));
}
