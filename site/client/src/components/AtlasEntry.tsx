import {useEffect,useRef} from "react";
import {ArrowDown,ArrowRight,ArrowUpRight,Camera,MapPin,Pause,Play} from "lucide-react";
import {cameraFrame} from "@/lib/cinematic-atlas";
import {visionDisclosure} from "@/lib/cinematic-vision";
type Props={paused:boolean;reduced:boolean;onToggle:()=>void;onEnter:()=>void};
export default function AtlasEntry({paused,reduced,onToggle,onEnter}:Props){
 const root=useRef<HTMLElement>(null);
 useEffect(()=>{
  const el=root.current;if(!el)return;
  let frame=0,x=0,y=0;
  const update=()=>{frame=0;const b=el.getBoundingClientRect();
   const p=Math.max(0,-b.top/Math.max(1,b.height));const f=cameraFrame(p,x,y,paused||reduced);
   el.style.setProperty("--cine-progress",String(paused||reduced?0:Math.min(1,p)));
   el.style.setProperty("--atlas-scale",String(f.scale));el.style.setProperty("--atlas-x",f.x+"%");el.style.setProperty("--atlas-y",f.y+"%");
  };
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(update)};
  const move=(e:PointerEvent)=>{if(e.pointerType==="touch")return;const r=el.getBoundingClientRect();x=(e.clientX-r.left)/Math.max(1,r.width)*2-1;y=(e.clientY-r.top)/Math.max(1,r.height)*2-1;schedule()};
  const leave=()=>{x=0;y=0;schedule()};
  schedule();window.addEventListener("scroll",schedule,{passive:true});window.addEventListener("resize",schedule,{passive:true});
  if(!paused&&!reduced){el.addEventListener("pointermove",move,{passive:true});el.addEventListener("pointerleave",leave)}
  return()=>{cancelAnimationFrame(frame);window.removeEventListener("scroll",schedule);window.removeEventListener("resize",schedule);el.removeEventListener("pointermove",move);el.removeEventListener("pointerleave",leave)};
 },[paused,reduced]);
 return <section ref={root} className="cine-hero atlas-entry" id="inicio" aria-label="Bem-vindo à Farmaville">
   <div className="atlas-entry-art"><picture><img className="cine-arrival" src="/farmaville/vision/atlas-entry.webp" alt="" fetchPriority="high" decoding="async"/></picture><div className="atlas-entry-light"/><span className="atlas-image-note"><Camera size={13}/> {visionDisclosure} · Inspirada na loja</span></div>
   <div className="atlas-entry-content">
    <div className="atlas-location"><MapPin size={14}/> Anápolis, Goiás</div>
    <h1>O cuidado<br/>tem <em>um lugar.</em></h1>
    <p>Entre na Farmaville. Descubra nossos ambientes, encontre o que precisa e conte com a gente em cada etapa.</p>
    <div className="atlas-entry-actions"><a href="#experiencia" onClick={e=>{e.preventDefault();onEnter()}}>Entrar no showroom <ArrowDown size={19}/></a><a href="#ofertas">Explorar vitrine <ArrowUpRight size={19}/></a></div>
    <div className="atlas-entry-bottom"><a href="#canais">Como comprar <ArrowRight size={15}/></a><button type="button" disabled={reduced} aria-pressed={paused||reduced} aria-label={paused?"Retomar movimento cinematográfico":"Pausar movimento cinematográfico"} onClick={onToggle}>{paused||reduced?<Play size={15}/>:<Pause size={15}/>} {reduced?"Movimento reduzido":paused?"Retomar movimento":"Pausar movimento"}</button></div>
   </div>
 </section>
}
