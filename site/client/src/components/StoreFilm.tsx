import {useEffect,useRef,useState} from "react";
import {CirclePlay,MessageCircle,Pause,Play,RotateCcw,X} from "lucide-react";
import {realityScenes,realityMedia} from "../lib/cinematic-reality";
import {recordedVoiceEvent} from "./RecordedMascotVoice";

export default function StoreFilm(){
 const dialog=useRef<HTMLDialogElement>(null),video=useRef<HTMLVideoElement>(null);
 const [open,setOpen]=useState(false),[index,setIndex]=useState(0);
 const [progress,setProgress]=useState(0),[playing,setPlaying]=useState(false);
 const [ended,setEnded]=useState(false),[failed,setFailed]=useState(false);
 const scene=realityScenes[index],media=realityMedia(scene);
 useEffect(()=>{
  if(!open)return;
  const hide=()=>{if(document.hidden)video.current?.pause()};
  document.addEventListener("visibilitychange",hide);
  return ()=>document.removeEventListener("visibilitychange",hide);
 },[open]);
 function select(i:number){
  setEnded(false);setFailed(false);setProgress(0);setIndex(i);
  if(i===index&&video.current){video.current.currentTime=0;void video.current.play().catch(()=>setPlaying(false))}
 }
 function show(){
  window.dispatchEvent(new CustomEvent(recordedVoiceEvent));
  select(0);setOpen(true);dialog.current?.showModal();
 }
 function close(){video.current?.pause();dialog.current?.close();setOpen(false)}
 function guide(){close();window.dispatchEvent(new CustomEvent("farmaville:chapter",{detail:scene.id}))}
 return <>
  <button className="fv-launch" onClick={show} aria-haspopup="dialog"><CirclePlay size={18}/> Ver filme da loja <span>19 s</span></button>
  <dialog ref={dialog} className="fv-film" aria-label="Por dentro da Farmaville" onClose={()=>setOpen(false)} onCancel={close}>
   {open&&<>
    <img className="fv-back" src={media.poster} alt=""/>
    {failed?<img className="fv-frame" src={media.poster} alt={scene.label}/>:<video className="fv-frame" ref={video} key={scene.id} muted playsInline autoPlay poster={media.poster} aria-label={scene.description}
     onTimeUpdate={e=>{const v=e.currentTarget;if(v.duration)setProgress(Math.min(1,v.currentTime/v.duration))}}
     onPlaying={()=>setPlaying(true)} onPause={()=>setPlaying(false)}
     onError={()=>{setFailed(true);setPlaying(false)}}
     onEnded={()=>{if(index<realityScenes.length-1)select(index+1);else{setEnded(true);setProgress(1)}}}>
     <source src={media.webm} type="video/webm"/><source src={media.mp4} type="video/mp4"/>
    </video>}
    <div className="fv-film-head"><span>Farmaville · Anápolis</span>
     {!failed&&<button aria-label={ended?"Rever filme":playing?"Pausar filme":"Continuar filme"} onClick={()=>{if(ended)select(0);else if(playing)video.current?.pause();else void video.current?.play().catch(()=>setFailed(true))}}>{ended?<RotateCcw/>:playing?<Pause/>:<Play/>}</button>}
     <button aria-label="Fechar filme" onClick={close}><X/></button>
    </div>
    <div className="fv-caption">
     <small>{failed?"Foto da loja":"Imagens reais"} · 0{index+1} / 03</small>
     <h2 aria-live="polite">{scene.label}</h2>
     <button className="fv-film-guide" onClick={guide}><MessageCircle size={17}/> Explorar com o mascote</button>
     <div className="fv-scenes">{realityScenes.map((r,i)=><button key={r.id} aria-current={i===index?"step":undefined} onClick={()=>select(i)}>
      <span><i style={{transform:"scaleX("+(index>i?1:index<i?0:progress)+")"}}/></span>{["Atendimento","Beleza","Família"][i]}
     </button>)}</div>
    </div>
   </>}
  </dialog>
 </>
}
