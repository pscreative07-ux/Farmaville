import ShowroomFilm from "./ShowroomFilm";
import { visionImages, visionDisclosure } from "@/lib/cinematic-vision";
import { OmnichannelHub } from "./OmnichannelExperience";
import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowRight, ArrowUpRight, MapPin, Search, MessageCircle, Play, Pause, Plus, ChevronLeft, ChevronRight, Camera } from "lucide-react";
import { catalog } from "@/data/catalog";
import LivingMascot from "./LivingMascot";
import { matchesDepartment } from "@/lib/signature-catalog";

const departments = [
 {name:"Medicamentos",group:"MEDICAMENTOS"},
 {name:"Vitaminas e suplementos",group:"VITAMINAS_SUPLEMENTOS"},
 {name:"Beleza e perfumaria",group:"PERFUMARIA"},
 {name:"Bebê e criança",group:"BEBE"},
 {name:"Limpeza",group:"LIMPEZA"},
] as const;
type Department = typeof departments[number];
const count = (dept:Department) => catalog.filter(p=>matchesDepartment(p.group,dept.group)).length;
const scenes = [
 {title:"O cuidado começa aqui.",label:"Medicamentos e suplementos",description:"Na loja, você encontra a equipe Farmaville e pode consultar os medicamentos e suplementos cadastrados no catálogo.",image:"/farmaville/real/medicamentos.webp",alt:"Prateleiras reais de medicamentos da Farmaville, com a marca na parede e produtos em primeiro plano.",portrait:false,hotspots:[{dept:0,x:37,y:38},{dept:1,x:64,y:79}]},
 {title:"Cuidado em cada fase.",label:"Bebê, beleza e bem-estar",description:"Da rotina dos pequenos ao cuidado pessoal, conheça os setores da loja e encontre o que procura no catálogo.",image:"/farmaville/real/bebe-beleza.webp",alt:"Setor real de fraldas, linha bebê, protetores solares e produtos de higiene da Farmaville.",portrait:false,hotspots:[{dept:3,x:61,y:26},{dept:2,x:39,y:67}]},
 {title:"Mais perto de você.",label:"Conheça nosso espaço",description:"A Farmaville de Anápolis, em um registro real do interior. Converse com nossa equipe ou encontre o caminho até a loja.",image:"/farmaville/real/interior.webp",alt:"Fotografia vertical do interior real da Farmaville, com a marca na parede e gôndolas de produtos.",portrait:true,hotspots:[]},
] as const;
type Scene = typeof scenes[number];
type Props={onGuide:()=>void;onExplore:(group:string,name:string)=>void;contactUrl:string;whatsappUrl:string};
const editorialScenes = [visionImages.arrival,visionImages.family,visionImages.mobile] as const;
const scrollTo=(id:string)=>document.getElementById(id)?.scrollIntoView({behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth",block:"start"});

function ScenePhoto({scene,index,editorial,onExplore,interactive=true}:{scene:Scene;index:number;editorial:boolean;onExplore:Props["onExplore"];interactive?:boolean}){
 return <div className={"real-frame"+(editorial?" vision-scene":scene.portrait?" is-portrait":"")}>
   <img alt={editorial?"Interpretação editorial em IA — "+scene.label:scene.alt} src={editorial?editorialScenes[index]:scene.image} loading="lazy" className="real-scene-photo" />
   {interactive&&!editorial&&scene.hotspots.map(point=>{const d=departments[point.dept];return <button key={d.group} className="real-hotspot" style={{left:point.x+"%",top:point.y+"%"}} type="button" aria-label={"Explorar "+d.name.toLowerCase()+" na foto"} onClick={()=>onExplore(d.group,d.name)}><span className="real-pin"><Plus size={17}/></span><span className="real-pin-label">{d.name}</span></button>})}
   <span className="real-photo-label"><Camera size={13}/> {editorial?visionDisclosure:"Foto real da Farmaville"}</span>
 </div>
}

export default function RealExperience({onGuide,onExplore,contactUrl,whatsappUrl}:Props){
 const [active,setActive]=useState(0),[paused,setPaused]=useState(false),[reduced,setReduced]=useState(false),[editorial,setEditorial]=useState(false);
 const hero=useRef<HTMLElement>(null),chapters=useRef<(HTMLElement|null)[]>([]);
 useEffect(()=>{const m=window.matchMedia("(prefers-reduced-motion: reduce)");const sync=()=>setReduced(m.matches);sync();m.addEventListener("change",sync);return()=>m.removeEventListener("change",sync)},[]);
 useEffect(()=>{
  let queued=0;let previous=-1;
  const update=()=>{queued=0;const el=hero.current;if(el){const b=el.getBoundingClientRect();el.style.setProperty("--cine-progress",String(paused||reduced?0:Math.min(1,Math.max(0,-b.top/Math.max(b.height,1)))))}
   let nearest=0,distance=Infinity;const target=window.innerHeight*.52;
   chapters.current.forEach((n,i)=>{if(n){const b=n.getBoundingClientRect();const d=Math.abs((b.top+b.bottom)/2-target);if(d<distance){nearest=i;distance=d}}});if(nearest!==previous){previous=nearest;setActive(nearest)}
  };
  const request=()=>{if(!queued)queued=requestAnimationFrame(update)};request();window.addEventListener("scroll",request,{passive:true});window.addEventListener("resize",request);return()=>{window.removeEventListener("scroll",request);window.removeEventListener("resize",request);cancelAnimationFrame(queued)};
 },[paused,reduced]);
 const jump=(i:number)=>{setActive(i);scrollTo("real-stop-"+i)};
 return <div className={"cinematic-experience real-experience vision-experience"+(paused||reduced?" motion-off":"")}>
  <section ref={hero} className="cine-hero real-hero" id="inicio">
   <div className="real-hero-image" aria-hidden="true"><picture><source media="(max-width:760px)" srcSet={visionImages.mobile}/><img className="cine-arrival" src={visionImages.arrival} alt="" fetchPriority="high"/></picture></div>
   <div className="real-hero-shade"/>
   <div className="cine-hero-content real-hero-content">
    <div className="cine-local"><MapPin size={16}/> Anápolis · Goiás</div>
    <h1>Cuidado que<br/>faz parte<br/><em>da vida.</em></h1>
    <p>Sua farmácia em Anápolis, com a atenção de quem conhece você. Explore produtos, serviços e atendimento.</p>
    <div className="cine-hero-actions"><a className="cine-primary" href="#experiencia" onClick={e=>{e.preventDefault();scrollTo("experiencia")}}>Entrar no showroom <ArrowDown size={19}/></a><a className="cine-secondary" href="#canais"><ArrowRight size={18}/> Como comprar</a></div>
    <button className="cine-motion" type="button" disabled={reduced} aria-pressed={paused||reduced} aria-label={paused?"Retomar movimento cinematográfico":"Pausar movimento cinematográfico"} onClick={()=>setPaused(v=>!v)}>{paused||reduced?<Play size={16}/>:<Pause size={16}/>} {reduced?"Movimento reduzido":paused?"Retomar movimento":"Pausar movimento"}</button>
   </div>
   <div className="real-hero-note"><Camera size={15}/> {visionDisclosure} · Inspirada na loja</div>
  </section>
  <ShowroomFilm paused={paused} reduced={reduced} onToggle={()=>setPaused(v=>!v)} onExplore={onExplore} onGuide={onGuide}/>
  <div className="cine-concierge real-concierge">
   <div className="cine-concierge-person"><img src="/farmaville/lucas.webp" alt="Lucas Antônio"/><div><strong>Lucas Antônio</strong><small>Farmacêutico da Farmaville</small></div></div>
   <div className="cine-concierge-actions"><a href={contactUrl} target="_blank" rel="noreferrer">Falar com a equipe <ArrowUpRight size={17}/></a><a href={whatsappUrl} target="_blank" rel="noreferrer">Enviar receita <ArrowUpRight size={17}/></a><a href="#contato">Encontrar loja <MapPin size={17}/></a></div>
  </div>
  <OmnichannelHub contactUrl={contactUrl} onGuide={onGuide}/>
  <section id="categorias" className="real-tour">
   <header className="real-tour-heading"><div><span className="cine-overline">Conheça a loja</span><h2>Por dentro da<br/><em>Farmaville.</em></h2></div><div><p>Explore os departamentos por imagens editoriais inspiradas na Farmaville ou consulte os registros reais da loja.</p><button className="cine-inline" onClick={()=>onExplore("TODOS","Catálogo")}>Ver catálogo completo <ArrowUpRight size={18}/></button></div></header>
   <div className="vision-view-controls" aria-label="Tipo de imagem"><div className="vision-view-switch"><button type="button" aria-pressed={editorial} onClick={()=>setEditorial(true)}>Experiência editorial</button><button type="button" aria-pressed={!editorial} onClick={()=>setEditorial(false)}>Fotos reais da loja</button></div><p>{editorial?"Interpretações visuais em IA, não fotografias documentais nem imagens de estoque.":"Registros originais da Farmaville. Toque nos pontos de interesse para explorar o catálogo."}</p></div>
   <nav className="real-tour-nav" aria-label="Vistas da farmácia">{scenes.map((s,i)=><button key={s.label} aria-current={i===active?"true":undefined} onClick={()=>jump(i)}>{s.label} <ArrowRight size={16}/></button>)}</nav>
   <div className="real-tour-story">
    <div className="real-tour-screen" data-active={active}>
     <div className="real-stage" key={active+"-"+editorial}><ScenePhoto scene={scenes[active]} index={active} editorial={editorial} onExplore={onExplore}/></div>
     <div className="real-screen-controls"><button aria-label="Vista anterior" disabled={active===0} onClick={()=>jump(Math.max(0,active-1))}><ChevronLeft size={20}/></button><div><span>{scenes[active].label}</span><div className="real-meter" aria-hidden="true">{scenes.map((s,i)=><i key={s.label} className={i===active?"active":""}/>)}</div></div><button aria-label="Próxima vista" disabled={active===scenes.length-1} onClick={()=>jump(Math.min(scenes.length-1,active+1))}><ChevronRight size={20}/></button></div>
    </div>
    <div className="real-chapters">{scenes.map((scene,i)=><article ref={n=>{chapters.current[i]=n}} key={scene.label} id={"real-stop-"+i} className={"real-chapter"+(active===i?" is-active":"")}>
      <div className="real-mobile-photo"><ScenePhoto scene={scene} index={i} editorial={editorial} onExplore={onExplore}/></div>
      <span className="cine-overline">{scene.label}</span><h3>{scene.title}</h3><p>{editorial&&i===2?"Uma interpretação editorial do espaço de atendimento. Acesse a opção de fotos reais para conhecer o interior original.":scene.description}</p>
      {scene.hotspots.length>0?<div className="real-dept-links">{scene.hotspots.map(({dept})=>{const d=departments[dept];return <button key={d.group} onClick={()=>onExplore(d.group,d.name)}><span>{d.name}<small>{count(d).toLocaleString("pt-BR")} itens cadastrados</small></span><ArrowUpRight size={19}/></button>})}</div>:<div className="real-dept-links"><button onClick={onGuide}><span>Conversar com o guia</span><MessageCircle size={19}/></button><a href="#contato"><span>Localização e horários</span><MapPin size={19}/></a></div>}
    </article>)}</div>
   </div>
   <div className="real-all-depts"><span>Outros departamentos do catálogo</span><button onClick={()=>onExplore(departments[4].group,departments[4].name)}>Limpeza <ArrowUpRight size={16}/></button><button onClick={()=>onExplore("TODOS","Catálogo")}>Ver todos os produtos <ArrowUpRight size={16}/></button></div>
  </section>
  <section className="real-guide" id="assistente" aria-label="Conheça o assistente virtual">
   <div className="real-guide-copy"><span className="cine-overline">Seu guia virtual</span><h2>Vamos<br/><em>juntos?</em></h2><p>Eu posso ajudar você a encontrar produtos, navegar pelo catálogo e conversar com a equipe da Farmaville.</p><button className="cine-primary" onClick={onGuide}><MessageCircle size={18}/> Conversar com o mascote <ArrowRight size={18}/></button><small>Assistente virtual · Orientações sobre medicamentos: fale com o farmacêutico.</small></div>
   <div className="real-guide-frame"><img className="real-guide-bg" src={visionImages.arrival} alt="Ambiente editorial inspirado na Farmaville" loading="lazy"/><div className="real-guide-overlay"/><div className="real-guide-mascot"><LivingMascot mode="body" motion={!paused&&!reduced} label="Mascote oficial da Farmaville"/></div><span className="real-photo-label">Imagem editorial · IA · Mascote oficial</span></div>
  </section>
 </div>
}
