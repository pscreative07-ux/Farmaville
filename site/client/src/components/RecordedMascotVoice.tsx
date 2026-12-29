import {useEffect,useRef,useState} from "react";
import {Volume2,Pause,RotateCcw} from "lucide-react";
import {followAudio} from "@/lib/speech-articulation";
import {campaignJaw} from "@/lib/campaign-jaw";

export const recordingPubliclyApproved = true;
export const recordedVoiceEvent = "farmaville:voice-exclusive";
const timeLabel=(seconds:number)=>`${Math.floor(seconds/60)}:${String(Math.floor(seconds%60)).padStart(2,"0")}`;

/** Owner-authorized campaign recording; never represents synthesized replies. */
export default function RecordedMascotVoice({onSpeaking,onJaw}:{onSpeaking?:(playing:boolean)=>void;onJaw?:(jaw:number)=>void}){
 const audio=useRef<HTMLAudioElement>(null);
 const jawCallback=useRef(onJaw);jawCallback.current=onJaw;
 useEffect(()=>{const node=audio.current;if(!node)return;return followAudio(node,campaignJaw,v=>jawCallback.current?.(v))},[]);
 const [playing,setPlaying]=useState(false),[error,setError]=useState(false),[ended,setEnded]=useState(false);
 const [position,setPosition]=useState(0),[duration,setDuration]=useState(0);
 const display=(value:boolean)=>{setPlaying(value);onSpeaking?.(value)};
 useEffect(()=>{
  const current=audio.current;
  const stop=()=>{if(document.hidden)current?.pause()};
  const exclusive=(e:Event)=>{if((e as CustomEvent).detail!==current)current?.pause()};
  document.addEventListener("visibilitychange",stop);window.addEventListener(recordedVoiceEvent,exclusive);
  return()=>{document.removeEventListener("visibilitychange",stop);window.removeEventListener(recordedVoiceEvent,exclusive);current?.pause()};
 },[]);
 const toggle=async()=>{
  const player=audio.current;if(!player)return;
  if(!player.paused){player.pause();return}
  try{
   window.dispatchEvent(new CustomEvent(recordedVoiceEvent,{detail:player}));
   window.speechSynthesis?.cancel();
   if(ended){player.currentTime=0;setEnded(false)}
   setError(false);await player.play();
  }catch{setError(true);display(false)}
 };
 return <div className="recorded-voice">
  <audio ref={audio} src="/farmaville/audio/voz-campanha.mp3" preload="none"
   onLoadedMetadata={e=>setDuration(Number.isFinite(e.currentTarget.duration)?e.currentTarget.duration:0)}
   onTimeUpdate={e=>setPosition(e.currentTarget.currentTime)}
   onPlay={()=>{setEnded(false);display(true)}} onPause={()=>display(false)}
   onEnded={()=>{setEnded(true);display(false)}} onError={()=>{setError(true);display(false)}}/>
  <button type="button" aria-pressed={playing} onClick={toggle}>
   {playing?<Pause size={16}/>:ended?<RotateCcw size={16}/>:<Volume2 size={16}/>}
   {playing?"Pausar gravação":ended?"Ouvir novamente":position>0?"Continuar gravação":"Ouvir voz original"}
  </button>
  {duration>0&&<div className="recorded-voice-progress"><progress aria-label="Progresso da gravação" value={position} max={duration}/><span>{timeLabel(position)} / {timeLabel(duration)}</span></div>}
  <small role={error?"status":undefined}>{error?"Áudio indisponível. Tente novamente.":"Trecho da campanha de Dia dos Pais · gravação original"}</small>
 </div>
}
