import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Camera, Pause, Play } from "lucide-react";
import { filmScenes, filmPosition, sceneOpacity } from "@/lib/showroom-film";
import { visionDisclosure } from "@/lib/cinematic-vision";
type Props={paused:boolean;reduced:boolean;onToggle:()=>void;onExplore:(group:string,name:string)=>void};
export default function ShowroomFilm({paused,reduced,onToggle,onExplore}:Props){
 const root=useRef<HTMLElement>(null),stage=useRef<HTMLDivElement>(null);
 const [active,setActive]=useState(0);
 const [compact,setCompact]=useState(()=>typeof window!=="undefined"&&window.matchMedia("(max-height: 620px)").matches);
 useEffect(()=>{const m=window.matchMedia("(max-height: 620px)");const sync=()=>setCompact(m.matches);sync();m.addEventListener("change",sync);return()=>m.removeEventListener("change",sync)},[]);
 const inactive=reduced||compact;
 const activeRef=useRef(0);
 useEffect(()=>{
  if(inactive)return;
  let frame=0;const shots=Array.from(stage.current?.querySelectorAll<HTMLElement>(".film-shot")??[]);
  const update=()=>{
   frame=0;const el=root.current,screen=stage.current;if(!el||!screen)return;
   const box=el.getBoundingClientRect(),height=screen.getBoundingClientRect().height;
   const travel=Math.max(1,box.height-height);
   const p=filmPosition(-box.top/travel);
   const position=paused?p.active:p.position;
   screen.style.setProperty("--film-position",String(position));
   screen.style.setProperty("--film-progress",String(p.progress));
   shots.forEach((shot,i)=>{
    shot.style.setProperty("--shot-opacity",String(sceneOpacity(position,i)));
    shot.style.setProperty("--shot-scale",String(paused?1:1.015+Math.min(1,Math.abs(position-i))*.10));
    shot.style.setProperty("--shot-shift",paused?"0%":String((position-i)*2)+"%");
   });
   if(activeRef.current!==p.active){activeRef.current=p.active;setActive(p.active)}
  };
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(update)};
  schedule();window.addEventListener("scroll",schedule,{passive:true});window.addEventListener("resize",schedule,{passive:true});
  return()=>{window.removeEventListener("scroll",schedule);window.removeEventListener("resize",schedule);cancelAnimationFrame(frame)};
 },[inactive,paused]);
 const select=(i:number)=>{
  const el=root.current,screen=stage.current;if(!el||!screen)return;
  const travel=Math.max(1,el.getBoundingClientRect().height-screen.getBoundingClientRect().height);
  window.scrollTo({top:window.scrollY+el.getBoundingClientRect().top+travel*i/(filmScenes.length-1),behavior:paused?"instant":"smooth"});
 };
 return <section id="experiencia" ref={root} className={"film-showroom"+(inactive?" film-static":paused?" film-paused":"")} aria-label="Showroom cinematográfico Farmaville">
  {inactive ? <div className="film-static-grid">
   {filmScenes.map((scene,i)=><article className="film-static-card" key={scene.id}>
    <picture><source media="(max-width:760px)" srcSet={scene.mobile}/><img src={scene.image} alt="" loading="lazy"/></picture>
    <div className="film-static-copy"><span className="film-scene-label">{scene.label}</span><h2>{scene.heading}</h2><p>{scene.body}</p><button className="film-action" onClick={()=>onExplore(scene.group,scene.category)}>{scene.action}<ArrowUpRight size={17}/></button></div><span className="film-disclosure"><Camera size={13}/> {visionDisclosure}</span>
   </article>)}
   <div className="film-static-footer"><a href="#canais">Como comprar <ArrowDown size={16}/></a><a href="#categorias">Ver fotos reais <ArrowRight size={16}/></a></div>
  </div>:<div className="film-screen" ref={stage} data-scene={active}>
   <div className="film-visuals" aria-hidden="true">{filmScenes.map((scene,i)=><picture className="film-shot" style={{"--shot-opacity":i===0?1:0,"--shot-scale":1.015,"--shot-shift":"0%"} as React.CSSProperties} key={scene.id}><source media="(max-width:760px)" srcSet={scene.mobile}/><img src={scene.image} alt="" loading="lazy" decoding="async"/></picture>)}</div>
   <div className="film-shade" aria-hidden="true"/>
   <div className="film-top"><a href="#inicio" className="film-brand"><span className="film-brand-dot"/> Farmaville <span>· Showroom</span></a><div className="film-top-actions"><button onClick={onToggle} aria-pressed={paused} aria-label={paused?"Retomar animação do showroom":"Pausar animação do showroom"}>{paused?<Play size={16}/>:<Pause size={16}/>} <span>{paused?"Retomar":"Pausar"}</span></button><a href="#canais">Ir às compras <ArrowUpRight size={16}/></a></div></div>
   <div className="film-content" key={filmScenes[active].id}>
    <div className="film-scene-label">{filmScenes[active].label}</div><h2>{filmScenes[active].heading}</h2><p>{filmScenes[active].body}</p><button className="film-action" onClick={()=>onExplore(filmScenes[active].group,filmScenes[active].category)}>{filmScenes[active].action}<ArrowUpRight size={19}/></button>
   </div>
   <span className="film-disclosure"><Camera size={13}/> {visionDisclosure}</span>
   <div className="film-bottom"><nav aria-label="Capítulos do showroom" className="film-chapters">
    {filmScenes.map((s,i)=><button key={s.id} type="button" aria-current={active===i?"step":undefined} onClick={()=>select(i)}><span className="film-line"/><span>{s.label}</span></button>)}
   </nav><div className="film-buttons"><button aria-label="Capítulo anterior" disabled={active===0} onClick={()=>select(active-1)}><ArrowLeft size={17}/></button><button aria-label="Próximo capítulo" disabled={active===filmScenes.length-1} onClick={()=>select(active+1)}><ArrowRight size={17}/></button><a href="#categorias" className="film-real-link">Fotos reais <ArrowUpRight size={14}/></a></div></div>
  </div>}
 </section>
}
