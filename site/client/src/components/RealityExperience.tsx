import {useEffect,useRef,useState} from "react";
import {ArrowDown,ArrowLeft,ArrowRight,ArrowUpRight,Camera,MapPin,MessageCircle,Pause,Play} from "lucide-react";
import {realityScenes,realityMedia,nearestRealityChapter,type RealityScene} from "@/lib/cinematic-reality";
import LivingMascot from "./LivingMascot";

type Motion={paused:boolean;reduced:boolean;onToggle:()=>void};
type TourProps=Motion & {onExplore:(group:string,name:string)=>void;onGuide:()=>void};
function useVisible(ref:React.RefObject<HTMLElement|null>){
 const [visible,setVisible]=useState(false);
 useEffect(()=>{const el=ref.current;if(!el)return;const observer=new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting&&entry.intersectionRatio>=.25),{threshold:[0,.25]});observer.observe(el);return()=>observer.disconnect()},[ref]);
 return visible;
}
export function RealityVideo({scene,paused,reduced,hero=false}:{scene:RealityScene;paused:boolean;reduced:boolean;hero?:boolean}){
 const frame=useRef<HTMLDivElement>(null),video=useRef<HTMLVideoElement>(null);
 const visible=useVisible(frame);
 const [manual,setManual]=useState(false),[userPaused,setUserPaused]=useState(false),[playing,setPlaying]=useState(false),[failed,setFailed]=useState(false),[loaded,setLoaded]=useState(false),[pageVisible,setPageVisible]=useState(()=>!document.hidden);
 const media=realityMedia(scene);
 useEffect(()=>{const sync=()=>setPageVisible(!document.hidden);document.addEventListener("visibilitychange",sync);return()=>document.removeEventListener("visibilitychange",sync)},[]);
 useEffect(()=>{if(visible&&pageVisible&&!paused&&!userPaused&&(!reduced||manual))setLoaded(true)},[visible,pageVisible,paused,reduced,manual,userPaused]);
 useEffect(()=>{const v=video.current;if(!v)return;if(visible&&pageVisible&&!paused&&!userPaused&&(!reduced||manual)&&!failed){v.play().catch(()=>setPlaying(false))}else v.pause()},[visible,pageVisible,paused,reduced,manual,userPaused,failed,loaded]);
 const toggle=()=>{const v=video.current;if(playing){v?.pause();setUserPaused(true);setManual(false);return}setUserPaused(false);setManual(true);setLoaded(true);if(v)v.play().catch(()=>setPlaying(false))};
 return <div className={"reality-video"+(hero?" reality-video-hero":"")} ref={frame}>
   <img className="reality-poster" src={media.poster} alt={scene.label+" — registro real da Farmaville"} loading={hero?"eager":"lazy"} decoding="async"/>
   {loaded&&!failed&&<video ref={video} poster={media.poster} muted loop playsInline preload="metadata" aria-label={"Vídeo real: "+scene.label} onPlaying={()=>setPlaying(true)} onPause={()=>setPlaying(false)} onError={()=>{setFailed(true);setPlaying(false)}}><source src={media.webm} type="video/webm"/><source src={media.mp4} type="video/mp4"/></video>}
   <span className="reality-footage"><Camera size={13}/> Imagens reais</span>
   {!failed&&!paused&&<button type="button" className="reality-video-toggle" aria-label={playing?"Pausar vídeo":"Reproduzir vídeo"} onClick={toggle}>{playing?<Pause size={17}/>:<Play size={17}/>}</button>}
   {failed&&<span className="reality-video-status">Vídeo indisponível · foto real</span>}
 </div>;
}
export function RealityEntry({paused,reduced,onToggle,onEnter}:Motion&{onEnter:()=>void}){
 return <section id="inicio" className="reality-entry" aria-label="Bem-vindo à Farmaville">
  <div className="reality-entry-copy">
   <div className="reality-location"><MapPin size={14}/> Anápolis, Goiás</div>
   <h1>O cuidado<br/>tem <em>um lugar.</em></h1>
   <p>Conheça a Farmaville por dentro. A farmácia de verdade, seus ambientes e a atenção de quem está perto.</p>
   <div className="reality-entry-actions"><a href="#experiencia" onClick={e=>{e.preventDefault();onEnter()}}>Entrar no showroom <ArrowDown size={19}/></a><a href="#ofertas">Explorar vitrine <ArrowUpRight size={19}/></a></div>
   <div className="reality-entry-footer"><button disabled={reduced} aria-pressed={paused||reduced} aria-label={paused?"Retomar movimento cinematográfico":"Pausar movimento cinematográfico"} onClick={onToggle}>{paused||reduced?<Play size={15}/>:<Pause size={15}/>} {reduced?"Movimento reduzido":paused?"Retomar movimento":"Pausar movimento"}</button><a href="#canais">Como comprar <ArrowRight size={15}/></a></div>
  </div>
  <div className="reality-entry-art">
   <img className="reality-entry-back" src="/farmaville/real/medicamentos.webp" alt="Interior real da Farmaville" loading="eager"/>
   <div className="reality-entry-shade"/>
   <div className="reality-entry-frame"><RealityVideo scene={realityScenes[0]} paused={paused} reduced={reduced} hero/></div>
   <div className="reality-entry-aside"><span>Farmaville</span><strong>De perto.</strong><span>Conheça nossa loja</span></div>
  </div>
 </section>;
}
export default function RealityExperience({paused,reduced,onToggle,onExplore,onGuide}:TourProps){
 const [active,setActive]=useState(0),[compact,setCompact]=useState(()=>window.matchMedia("(max-width: 760px), (max-height: 620px)").matches);
 const chapters=useRef<(HTMLElement|null)[]>([]);
 const selected=realityScenes[active];
 useEffect(()=>{const m=window.matchMedia("(max-width: 760px), (max-height: 620px)");const sync=()=>setCompact(m.matches);sync();m.addEventListener("change",sync);return()=>m.removeEventListener("change",sync)},[]);
 useEffect(()=>{if(compact||reduced)return;let queued=0;const update=()=>{queued=0;const nodes=chapters.current.filter((n):n is HTMLElement=>!!n);if(nodes.length!==realityScenes.length)return;const rects=nodes.map(n=>n.getBoundingClientRect());if(rects[0].top>innerHeight||rects[rects.length-1].bottom<0)return;setActive(nearestRealityChapter(rects.map(r=>(r.top+r.bottom)/2),innerHeight*.53))};const schedule=()=>{if(!queued)queued=requestAnimationFrame(update)};schedule();window.addEventListener("scroll",schedule,{passive:true});window.addEventListener("resize",schedule,{passive:true});return()=>{cancelAnimationFrame(queued);window.removeEventListener("scroll",schedule);window.removeEventListener("resize",schedule)}},[compact,reduced]);
 const choose=(index:number)=>{setActive(index);if(!compact&&!reduced)chapters.current[index]?.scrollIntoView({behavior:paused?"instant":"smooth",block:"center"})};
 const renderChapter=(scene:RealityScene,index:number)=><article ref={n=>{chapters.current[index]=n}} key={scene.id} className={"reality-chapter"+(index===active?" is-active":"")}>
  <span className="reality-label">{scene.label}</span><h3>{scene.title}</h3><p>{scene.description}</p><button className="reality-action" onClick={()=>onExplore(scene.group,scene.category)}>{scene.action}<ArrowUpRight size={19}/></button>
 </article>;
 return <section id="experiencia" className="reality-tour" aria-label="Tour real da Farmaville">
  <header className="reality-tour-header"><div><span className="reality-label"><Camera size={15}/> Tour pela loja real</span><h2>Entre. Sinta-se<br/><em>em casa.</em></h2></div><p>Três olhares sobre a Farmaville. Explore os ambientes e encontre o que precisa, sem sair de casa.</p></header>
  <div className="reality-tour-grid">
   <div className="reality-screen" data-scene={selected.id}>
    <div className="reality-screen-top"><span>Farmaville · Anápolis</span><button type="button" disabled={reduced} onClick={onToggle} aria-pressed={paused||reduced}>{paused||reduced?<Play size={15}/>:<Pause size={15}/>} {reduced?"Movimento reduzido":paused?"Retomar":"Pausar"}</button></div>
    <div className="reality-screen-art">
     <img src={realityMedia(selected).poster} className="reality-screen-echo" alt="" aria-hidden="true"/>
     <div className="reality-screen-caption"><span>Conheça<br/>a loja</span><strong>{selected.label}</strong></div>
     <RealityVideo key={selected.id} scene={selected} paused={paused} reduced={reduced}/>
    </div>
    <div className="reality-controls"><button aria-label="Capítulo anterior" disabled={active===0} onClick={()=>choose(active-1)}><ArrowLeft size={18}/></button><nav aria-label="Capítulos do tour">{realityScenes.map((scene,i)=><button key={scene.id} aria-current={i===active?"step":undefined} onClick={()=>choose(i)} aria-label={scene.label}><i/><span>{["Loja","Beleza","Família"][i]}</span></button>)}</nav><button aria-label="Próximo capítulo" disabled={active===realityScenes.length-1} onClick={()=>choose(active+1)}><ArrowRight size={18}/></button></div>
   </div>
   <div className="reality-chapters" aria-live={compact||reduced?"polite":"off"}>{compact||reduced?renderChapter(selected,active):realityScenes.map(renderChapter)}</div>
  </div>
  <div className="reality-host">
   <div className="reality-host-portrait"><LivingMascot mode="body" motion={!paused&&!reduced} label="Mascote oficial da Farmaville"/></div>
   <div><span className="reality-label">Seu guia virtual</span><h3>Vamos juntos?</h3><p>Eu posso ajudar você a explorar a loja, encontrar produtos ou falar com a equipe.</p></div>
   <button className="reality-action" onClick={onGuide}><MessageCircle size={18}/> Conversar com o mascote <ArrowUpRight size={18}/></button>
  </div>
  <div className="reality-tour-footer"><span>Vídeos reais da Farmaville · tratamento de cor e estabilização · sem áudio</span><a href="#categorias">Ver fotos da loja <ArrowUpRight size={16}/></a></div>
 </section>;
}
