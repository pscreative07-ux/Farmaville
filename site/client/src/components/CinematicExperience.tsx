import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowRight, ArrowUpRight, MapPin, Search, MessageCircle, Play, Pause } from "lucide-react";
import { catalog } from "@/data/catalog";
import { matchesDepartment, displayProductName } from "@/lib/signature-catalog";

const rooms = [
  {name:"Medicamentos",group:"MEDICAMENTOS",tone:"medicine",line:"O cuidado começa aqui.",description:"Encontre medicamentos pelo nome, código ou laboratório e consulte as condições de atendimento com a equipe."},
  {name:"Vitaminas e suplementos",group:"VITAMINAS_SUPLEMENTOS",tone:"nutrition",line:"Sua rotina, com atenção.",description:"Explore o catálogo de vitaminas e suplementos. Tire suas dúvidas com a equipe farmacêutica."},
  {name:"Beleza e perfumaria",group:"PERFUMARIA",tone:"beauty",line:"Pequenos rituais, todos os dias.",description:"Descubra produtos cadastrados de higiene, beleza e cuidado pessoal."},
  {name:"Bebê e criança",group:"BEBE",tone:"baby",line:"Cuidado em cada fase.",description:"Encontre fraldas, leites e outros itens cadastrados para a rotina da família."},
  {name:"Limpeza",group:"LIMPEZA",tone:"home",line:"A atenção chega em casa.",description:"Explore os produtos cadastrados para o ambiente que você chama de lar."},
] as const;
const groups=rooms.map(room=>catalog.filter(item=>matchesDepartment(item.group,room.group)));
type Props={onGuide:()=>void;onExplore:(group:string,name:string)=>void;onProduct:(product:(typeof catalog)[number])=>void;contactUrl:string;whatsappUrl:string};
const scrollTo=(id:string)=>document.getElementById(id)?.scrollIntoView({behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth",block:"start"});

export default function CinematicExperience({onGuide,onExplore,onProduct,contactUrl,whatsappUrl}:Props){
 const [active,setActive]=useState(0),[paused,setPaused]=useState(false),[reduced,setReduced]=useState(false);
 const hero=useRef<HTMLElement>(null),chapters=useRef<(HTMLElement|null)[]>([]);
 const current=rooms[active];
 useEffect(()=>{
  const media=window.matchMedia("(prefers-reduced-motion: reduce)");const sync=()=>setReduced(media.matches);sync();media.addEventListener("change",sync);return()=>media.removeEventListener("change",sync);
 },[]);
 useEffect(()=>{
  let queued=0;let previous=-1;
  const update=()=>{
   queued=0;
   const el=hero.current;if(el){const rect=el.getBoundingClientRect();const p=Math.min(1,Math.max(0,-rect.top/Math.max(rect.height,1)));el.style.setProperty("--cine-progress",String(paused||reduced?0:p));}
   const target=window.innerHeight*.52;
   let nearest=0,distance=Infinity;
   for(let i=0;i<chapters.current.length;i++){const n=chapters.current[i];if(!n)continue;const b=n.getBoundingClientRect();const d=Math.abs((b.top+b.bottom)/2-target);if(d<distance){nearest=i;distance=d}}
   if(nearest!==previous){previous=nearest;setActive(nearest)}
  };
  const request=()=>{if(!queued)queued=requestAnimationFrame(update)};request();
  window.addEventListener("scroll",request,{passive:true});window.addEventListener("resize",request);
  return()=>{window.removeEventListener("scroll",request);window.removeEventListener("resize",request);cancelAnimationFrame(queued)};
 },[paused,reduced]);
 const jump=(index:number)=>{setActive(index);scrollTo("cine-room-"+index)};
 return <div className={paused||reduced?"cinematic-experience motion-off":"cinematic-experience"}>
  <section ref={hero} id="inicio" className="cine-hero">
   <div className="cine-hero-frame" aria-hidden="true"><img src="/farmaville/cinematic/arrival.webp" alt="" fetchPriority="high" className="cine-arrival"/></div>
   <div className="cine-hero-shade"/>
   <div className="cine-hero-content">
    <div className="cine-local"><MapPin size={15}/> Anápolis · Goiás</div>
    <h1>Cuidar é estar<br/><em>por perto.</em></h1>
    <p>Da nossa farmácia para a sua rotina. Encontre o que precisa, com gente de verdade para ajudar.</p>
    <div className="cine-hero-actions"><a href="#categorias" onClick={e=>{e.preventDefault();scrollTo("categorias")}} className="cine-primary">Entrar no showroom <ArrowDown size={19}/></a><button className="cine-secondary" type="button" onClick={()=>onExplore("TODOS","Catálogo")}><Search size={18}/> Buscar produto</button></div>
    <button type="button" className="cine-motion" onClick={()=>setPaused(v=>!v)} aria-pressed={paused||reduced} disabled={reduced} aria-label={paused?"Retomar movimento cinematográfico":"Pausar movimento cinematográfico"}>{paused||reduced?<Play size={15}/>:<Pause size={15}/>} <span>{reduced?"Movimento reduzido":paused?"Retomar":"Pausar"}</span></button>
   </div>
   <div className="cine-hero-bottom"><a href="#categorias" className="cine-scroll" onClick={e=>{e.preventDefault();scrollTo("categorias")}}><span className="cine-scroll-track"><span/></span> Role para explorar</a><span className="cine-concept-label">Conceito visual do showroom</span></div>
  </section>
  <div className="cine-concierge">
   <div className="cine-concierge-person"><img src="/farmaville/lucas.webp" alt="Lucas Antônio"/><div><strong>Lucas Antônio</strong><small>Farmacêutico da Farmaville</small></div></div>
   <div className="cine-concierge-actions"><a href={contactUrl} target="_blank" rel="noreferrer">Falar com a equipe <ArrowUpRight size={17}/></a><a href={whatsappUrl} target="_blank" rel="noreferrer">Enviar receita <ArrowUpRight size={17}/></a><a href="#contato">Encontrar loja <MapPin size={17}/></a></div>
  </div>
  <section id="categorias" className="cine-room-section">
   <header className="cine-room-heading"><div><span className="cine-overline">O showroom</span><h2>Seu cuidado.<br/><em>Seu caminho.</em></h2></div><div><p>Explore cinco departamentos do nosso catálogo, em ambientes conceituais.</p><button type="button" className="cine-inline" onClick={()=>onExplore("TODOS","Catálogo")}>Ir direto ao catálogo <ArrowUpRight size={18}/></button></div></header>
   <nav className="cine-room-nav" aria-label="Navegar pelos ambientes">{rooms.map((r,i)=><button key={r.group} type="button" aria-current={active===i?"true":undefined} onClick={()=>jump(i)}><span>{r.name}</span><ArrowRight size={14}/></button>)}</nav>
   <div className="cine-room-story">
    <div className="cine-room-screen" aria-hidden="true" data-active={active}>
     {rooms.map((r,i)=><div key={r.group} className={"cine-room-image room-art-"+r.tone+(active===i?" is-active":"")}/>)}
     <div className="cine-room-screen-shade"/>
     <div className="cine-screen-top"><span>Farmaville</span><span>Conceito visual</span></div>
     <div className="cine-screen-bottom"><div><span>Ambiente {String(active+1).padStart(2,"0")} / {String(rooms.length).padStart(2,"0")}</span><strong>{current.name}</strong></div><div className="cine-room-meter">{rooms.map((r,i)=><i key={r.group} className={active>=i?"filled":""}/>)}</div></div>
    </div>
    <div className="cine-chapters">
     {rooms.map((r,i)=><article ref={el=>{chapters.current[i]=el}} key={r.group} id={"cine-room-"+i} className={"cine-chapter"+(active===i?" is-active":"")}>
      <div className={"cine-mobile-room room-art-"+r.tone} role="img" aria-label={"Conceito artístico para "+r.name}/>
      <div className="cine-chapter-copy"><span className="cine-room-name">{r.name} · {groups[i].length.toLocaleString("pt-BR")} itens</span><h3>{r.line}</h3><p>{r.description}</p>
      <button className="cine-room-action" type="button" onClick={()=>onExplore(r.group,r.name)}>Explorar {r.name.toLowerCase()} <ArrowRight size={18}/></button>
      <div className="cine-references">{groups[i].slice(0,2).map(p=><button key={p.code} type="button" onClick={()=>onProduct(p)}>{displayProductName(p.name)} <ArrowUpRight size={14}/></button>)}</div></div>
     </article>)}
    </div>
   </div>
  </section>
  <section className="cine-encounter" aria-label="Conheça o assistente virtual" id="assistente">
   <img src="/farmaville/cinematic/consultation.webp" alt="Conceito visual de um balcão de atendimento acolhedor" loading="lazy" className="cine-encounter-photo"/>
   <div className="cine-encounter-shade"/>
   <div className="cine-encounter-copy"><span className="cine-overline">Seu guia virtual</span><h2>Por onde<br/><em>vamos juntos?</em></h2><p>Encontre produtos, explore os ambientes e saiba como falar com nossa equipe.</p><button type="button" className="cine-primary" onClick={onGuide}><MessageCircle size={18}/> Conversar com o mascote <ArrowRight size={18}/></button></div>
   <div className="cine-mascot-stage"><img src="/farmaville/mascot-v2/saudacao.webp" alt="Mascote oficial da Farmaville" loading="lazy"/></div>
   <span className="cine-concept-label">Cenário conceitual · Mascote oficial</span>
  </section>
 </div>;
}
