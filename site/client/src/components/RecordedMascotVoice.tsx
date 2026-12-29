import {useEffect,useRef,useState} from "react";
import {Volume2,VolumeX} from "lucide-react";

export const recordingPubliclyApproved = false;

/** Real supplied campaign recording; never represents synthesized replies. */
export default function RecordedMascotVoice({onSpeaking}:{onSpeaking?:(playing:boolean)=>void}){
 const audio=useRef<HTMLAudioElement>(null);
 const [playing,setPlaying]=useState(false),[error,setError]=useState(false);
 const display=(value:boolean)=>{setPlaying(value);onSpeaking?.(value)};
 useEffect(()=>{const current=audio.current;const stop=()=>{if(document.hidden)current?.pause()};const exclusive=(e:Event)=>{if((e as CustomEvent).detail!==current)current?.pause()};document.addEventListener("visibilitychange",stop);window.addEventListener("farmaville:voice-exclusive",exclusive);return()=>{document.removeEventListener("visibilitychange",stop);window.removeEventListener("farmaville:voice-exclusive",exclusive);current?.pause()}},[]);
 const toggle=async()=>{const player=audio.current;if(!player)return;if(!player.paused){player.pause();return}try{window.dispatchEvent(new CustomEvent("farmaville:voice-exclusive",{detail:player}));window.speechSynthesis?.cancel();setError(false);await player.play()}catch{setError(true);display(false)}};
 return <div className="recorded-voice">
  <audio ref={audio} src="/farmaville/audio/voz-campanha.mp3" preload="none" onPlay={()=>display(true)} onPause={()=>display(false)} onEnded={()=>display(false)} onError={()=>{setError(true);display(false)}}/>
  <button type="button" aria-pressed={playing} onClick={toggle}>{playing?<VolumeX size={16}/>:<Volume2 size={16}/>} {playing?"Pausar gravação":"Ouvir voz original"}</button>
  <small>{error?"Áudio indisponível. Tente novamente.":"Trecho da campanha de Dia dos Pais · gravação original"}</small>
 </div>
}
