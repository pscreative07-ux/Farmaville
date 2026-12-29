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
const hits=new Map<string,{until:number,count:number}>();
let global={until:0,count:0};
function quota(ip:string,now=Date.now()){
 if(now>=global.until)global={until:now+60000,count:0};
 for(const [key,value] of Array.from(hits))if(value.until<=now)hits.delete(key);
 const hit=hits.get(ip)??{until:now+60000,count:0};
 if(hit.count>=3||global.count>=30)return false;
 hit.count++;global.count++;hits.set(ip,hit);return true;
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
export default async function handler(req:IncomingMessage&{body?:unknown},res:ServerResponse){
 const config=voiceConfig();
 const send=(status:number,data:unknown)=>{res.statusCode=status;res.setHeader("Content-Type","application/json");res.setHeader("Cache-Control","no-store");res.end(JSON.stringify(data))};
 if(req.method==="GET")return send(200,{enabled:!!config});
 if(req.method!=="POST")return send(405,{error:"method"});
 if(!config)return send(503,{error:"disabled"});
 if(!req.headers.origin||!req.headers.host||!["https://"+req.headers.host,"http://"+req.headers.host].includes(req.headers.origin))return send(403,{error:"origin"});
 if(!String(req.headers["content-type"]).startsWith("application/json"))return send(415,{error:"content_type"});
 if(Number(req.headers["content-length"]||0)>2048)return send(413,{error:"size"});
 try{
  let body=req.body;
  if(!body){let raw="";for await(const chunk of req){raw+=String(chunk);if(raw.length>2048)return send(413,{error:"size"})}body=JSON.parse(raw)}
  if(typeof body==="string")body=JSON.parse(body);
  const text=(body as {text?:unknown})?.text;
  if(!isApprovedVoiceReply(text))return send(400,{error:"reply_not_approved"});
  if(!quota(String(req.socket.remoteAddress||"unknown").slice(0,100)))return send(429,{error:"limit"});
  const bytes=await synthesizeApproved(text,config);
  if(!bytes)return send(502,{error:"unavailable"});
  res.statusCode=200;res.setHeader("Cache-Control","no-store");res.setHeader("Content-Type","audio/mpeg");res.setHeader("Content-Length",bytes.length);res.end(bytes);
 }catch{return send(502,{error:"unavailable"})}
}
