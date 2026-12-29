/** Bounded, time-indexed jaw envelope measured from real PCM; never a phonetic/viseme claim. */
export const FRAME_SECONDS = .04;
export const clampJaw=(value:number)=>Number.isFinite(value)?Math.min(1,Math.max(0,value)):0;
export function sampleJaw(track:readonly number[],time:number){
 if(!Number.isFinite(time)||time<0||!track.length)return 0;
 const index=time/FRAME_SECONDS, i=Math.floor(index);
 if(i>=track.length)return 0;
 const a=clampJaw(track[i]),b=clampJaw(track[i+1]??0);
 return a+(b-a)*(index-i);
}
export function envelopeFromPCM(samples:Float32Array,rate:number):number[]{
 if(!Number.isFinite(rate)||rate<1000||!samples.length)return [];
 const width=Math.max(1,Math.round(rate*FRAME_SECONDS)), rms:number[]=[];
 for(let i=0;i<samples.length;i+=width){
  let energy=0; const end=Math.min(samples.length,i+width);
  for(let j=i;j<end;j++)energy+=samples[j]*samples[j];
  rms.push(Math.sqrt(energy/(end-i)));
 }
 const sorted=rms.slice().sort((a,b)=>a-b);
 const peak=Math.max(.025,sorted[Math.floor((sorted.length-1)*.93)]||0);
 const floor=Math.max(.007,Math.min(.04,(sorted[Math.floor((sorted.length-1)*.15)]||0)*1.6));
 return rms.map(v=>Math.round(clampJaw((v-floor)/Math.max(.019,peak-floor))**.68*100)/100);
}
/** Runs only while audio plays, and returns to neutral on pause/end/unmount. */
export function followAudio(audio:HTMLAudioElement,track:readonly number[],onJaw:(jaw:number)=>void){
 let frame=0,previous=-1,last=0;
 const tick=(now:number)=>{
  frame=0;if(audio.paused||audio.ended||document.hidden){onJaw(0);return}
  if(now-last>=33){last=now;
    const target=sampleJaw(track,audio.currentTime+.025);
    const jaw=previous<0?target:previous+(target-previous)*(target>previous?.8:.58);if(Math.abs(jaw-previous)>.025){previous=jaw;onJaw(jaw)}}
  frame=requestAnimationFrame(tick);
 };
 const halt=()=>{cancelAnimationFrame(frame);frame=0;previous=-1;onJaw(0)};
 const start=()=>{if(!frame&&!audio.paused&&!audio.ended&&!document.hidden)frame=requestAnimationFrame(tick)};
 const visible=()=>document.hidden?halt():start();
 audio.addEventListener("playing",start);audio.addEventListener("pause",halt);audio.addEventListener("ended",halt);audio.addEventListener("error",halt);
 document.addEventListener("visibilitychange",visible);start();
 return()=>{halt();audio.removeEventListener("playing",start);audio.removeEventListener("pause",halt);audio.removeEventListener("ended",halt);audio.removeEventListener("error",halt);document.removeEventListener("visibilitychange",visible)};
}
export async function decodeJaw(bytes:ArrayBuffer):Promise<number[]>{
 const C=globalThis.AudioContext;
 if(!C)return [];
 let ctx:AudioContext;
 try { ctx=new C() }catch{return []}
 try{const buffer=await ctx.decodeAudioData(bytes.slice(0));return envelopeFromPCM(buffer.getChannelData(0),buffer.sampleRate)}
 catch{return []}
 finally{void ctx.close().catch(()=>{})}
}
