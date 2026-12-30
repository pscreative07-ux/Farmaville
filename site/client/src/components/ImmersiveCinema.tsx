import StoreFilm from "./StoreFilm";
import {useEffect,useRef,useState,type ReactNode} from "react";
import {ArrowDown,ArrowLeft,ArrowRight,ArrowUpRight,Camera,Film,Image as Photo,MapPin,MessageCircle,Pause,Play,ShoppingBag,Instagram,Music2,Bike} from "lucide-react";
import LivingMascot from "./LivingMascot";
import RecordedMascotVoice,{recordingPubliclyApproved} from "./RecordedMascotVoice";
import {RealityVideo} from "./RealityExperience";
import {cinemaChapters,cinemaIndex} from "@/lib/immersive-cinema";
import {channelUrl,trackChannel,type ExternalChannel} from "@/lib/omnichannel";

type Props={onGuide:()=>void;onExplore:(group:string,name:string)=>void;contactUrl:string;whatsappUrl:string;showcase:ReactNode;care:ReactNode};
const scrollTo=(id:string)=>document.getElementById(id)?.scrollIntoView({block:"start",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"});
const channelRequest=(url:string,label:string)=>{const link=new URL(url);link.searchParams.set("text","Olá, Farmaville! Poderiam me enviar o link oficial do "+label+"?");return link.href};
// Link oficial em breve: when unconfirmed, direct visitors to the verified team instead.
const social=[{id:"ifood",label:"iFood",Icon:Bike},{id:"instagram",label:"Instagram",Icon:Instagram},{id:"tiktok",label:"TikTok",Icon:Music2}] as const;

export default function ImmersiveCinema({onGuide,onExplore,contactUrl,whatsappUrl,showcase,care}:Props){
 const [hostRecording,setHostRecording]=useState(false),[hostJaw,setHostJaw]=useState(0);
 const [paused,setPaused]=useState(false),[reduced,setReduced]=useState(()=>matchMedia("(prefers-reduced-motion: reduce)").matches),[compact,setCompact]=useState(()=>matchMedia("(max-width: 760px), (max-height: 620px)").matches);
 const [active,setActive]=useState(0),[view,setView]=useState<"film"|"photo">("film"),[fullFrame,setFullFrame]=useState(true);
 const hero=useRef<HTMLElement>(null),tour=useRef<HTMLElement>(null),stage=useRef<HTMLDivElement>(null);
 const chapter=cinemaChapters[active];
 const motion=!paused&&!reduced;
 useEffect(()=>{
  const el=hero.current;
  if(!el)return;
  const observer=new IntersectionObserver(([entry])=>document.body.classList.toggle("fv-in-hero",entry.intersectionRatio>.55),{threshold:[0,.55]});
  observer.observe(el);
  return ()=>{observer.disconnect();document.body.classList.remove("fv-in-hero")};
 },[]);
 useEffect(()=>{const m=matchMedia("(prefers-reduced-motion: reduce)"),c=matchMedia("(max-width: 760px), (max-height: 620px)");const sync=()=>{setReduced(m.matches);setCompact(c.matches)};sync();m.addEventListener("change",sync);c.addEventListener("change",sync);return()=>{m.removeEventListener("change",sync);c.removeEventListener("change",sync)}},[]);
 useEffect(()=>{let frame=0;const update=()=>{frame=0;const h=hero.current;if(h){const b=h.getBoundingClientRect(),p=Math.min(1,Math.max(0,-b.top/Math.max(1,b.height)));h.style.setProperty("--cinema-drift",motion?String(p*5):"0")}
 if(!compact&&!reduced&&!paused){const t=tour.current,s=stage.current;if(t&&s){const b=t.getBoundingClientRect();if(b.top>innerHeight||b.bottom<0)return;const travel=Math.max(1,b.height-s.offsetHeight),p=Math.min(1,Math.max(0,-b.top/travel));setActive(cinemaIndex(p));s.style.setProperty("--cinema-progress",String(p));}}};
 const schedule=()=>{if(!frame)frame=requestAnimationFrame(update)};schedule();addEventListener("scroll",schedule,{passive:true});addEventListener("resize",schedule,{passive:true});return()=>{cancelAnimationFrame(frame);removeEventListener("scroll",schedule);removeEventListener("resize",schedule)}},[compact,reduced,motion,paused]);
 const choose=(i:number)=>{setActive(i);if(!compact&&!reduced&&tour.current&&stage.current){const t=tour.current,b=t.getBoundingClientRect(),travel=Math.max(1,b.height-stage.current.offsetHeight);const target=i/(cinemaChapters.length-1);scrollToPosition(scrollY+b.top+travel*target,false)}};
 function scrollToPosition(y:number,animate:boolean){window.scrollTo({top:y,behavior:animate?"smooth":"instant"})}
 const toggle=()=>setPaused(v=>!v);
 return <div className={"cinematic-experience atlas-experience cinema-experience"+(!motion?" motion-off":"")}>
  <section id="inicio" className="cinema-opening" ref={hero} aria-label="Bem-vindo à Farmaville">
   <div className="cinema-opening-picture"><picture><source media="(max-width: 760px)" srcSet="/farmaville/vision/arrival-mobile.webp"/><img src="/farmaville/vision/atlas-entry.webp" alt="" fetchPriority="high" decoding="async"/></picture></div><div className="cinema-opening-shade"/>
   <div className="cinema-opening-content"><div className="fv-intro"><span className="cinema-loc"><MapPin size={14}/> Anápolis, Goiás</span><StoreFilm/></div><h1>O cuidado<br/>abre <em>portas.</em></h1><p>Conheça nossa loja em Anápolis, explore a vitrine e conte com quem cuida de você.</p>
    <div className="cinema-opening-actions"><a href="#experiencia" onClick={e=>{e.preventDefault();scrollTo("experiencia")}}>Entrar no showroom <ArrowDown size={18}/></a><a href="#catalogo">Buscar produtos <ArrowUpRight size={18}/></a></div>
   </div>
   <button className="cinema-host-opening" onClick={onGuide} aria-label="Conversar com o mascote da Farmaville"><span className="cinema-host-ground" aria-hidden="true"/><LivingMascot mode="body" state="idle" motion={motion&&!compact} label="Mascote oficial Farmaville" className="cinema-opening-body" priority/><LivingMascot mode="face" state="idle" motion={motion} label="" className="cinema-opening-avatar"/><span className="cinema-host-greeting"><span><small>Seu guia virtual</small><strong>Olá! Entre comigo.</strong></span><MessageCircle size={20}/></span></button>
   <div className="cinema-opening-bottom"><span><Camera size={13}/> Cenário editorial · IA</span><button onClick={toggle} disabled={reduced} aria-pressed={!motion}>{motion?<Pause size={15}/>:<Play size={15}/>} {reduced?"Movimento reduzido":paused?"Retomar movimento":"Pausar movimento"}</button></div>
  </section>
  <section id="experiencia" ref={tour} className={"cinema-tour"+(compact||reduced?" cinema-static":"")} aria-label="Tour real pela Farmaville">
   <span id="categorias" className="cinema-tour-anchor" aria-hidden="true"/><div className="cinema-stage" ref={stage} data-chapter={active} data-view={view}>
    <div className="cinema-tour-top"><div><span className="cinema-kicker"><Camera size={14}/> Filmagens e fotos reais · Farmaville</span><h2>Por dentro da <em>loja.</em></h2></div><div className="cinema-mode" aria-label="Formato do tour"><button aria-pressed={view==="film"} onClick={()=>setView("film")}><Film size={16}/> Vídeo</button><button aria-pressed={view==="photo"} onClick={()=>setView("photo")}><Photo size={16}/> Foto</button></div></div>
    <div className="cinema-chapter-layout">
     <div className={"cinema-chapter-media"+(fullFrame?" cinema-full-frame":"")} key={chapter.scene.id+"-"+view}>
      {view==="film"?<><div className="cinema-tour-still"><img alt={chapter.alt} src={chapter.photo} loading="lazy"/><span><Camera size={13}/> Foto real da loja</span></div><RealityVideo scene={chapter.scene} paused={paused} reduced={reduced}/><button className="cinema-frame-control" aria-pressed={fullFrame} onClick={()=>setFullFrame(f=>!f)}>{fullFrame?"Aproximar vídeo":"Quadro completo"}</button></>:<><img className="cinema-photo" src={chapter.photo} alt={chapter.alt} loading="lazy"/><span className="cinema-photo-note"><Camera size={13}/> Foto real da loja</span></>}
     </div>
     <div className="cinema-chapter-copy" key={chapter.name} aria-live="polite"><span className="cinema-kicker">{chapter.name}</span><h3>{chapter.title}</h3><p>{chapter.body}</p>
      <div className="cinema-chapter-links">{chapter.links.map(([group,name])=><button key={group} onClick={()=>onExplore(group,name)}>{name}<ArrowUpRight size={17}/></button>)}</div>
      <div className="cinema-guide-context"><LivingMascot mode="face" face="avatar" state="idle" motion={false} label=""/><div><strong>Seu guia virtual</strong><span>{["Horários e atendimento","Vamos explorar a perfumaria?","Vamos explorar a linha infantil?"][active]}</span></div><button onClick={()=>window.dispatchEvent(new CustomEvent("farmaville:chapter",{detail:chapter.scene.id}))} aria-label="Abrir guia virtual"><MessageCircle size={19}/></button></div>
     </div>
    </div>
    <div className="cinema-chapter-nav"><button aria-label="Capítulo anterior" disabled={active===0} onClick={()=>choose(active-1)}><ArrowLeft size={19}/></button><nav aria-label="Capítulos do tour">{cinemaChapters.map((c,i)=><button key={c.name} aria-current={active===i?"step":undefined} onClick={()=>choose(i)}><span>{c.name}</span><i/></button>)}</nav><button aria-label="Próximo capítulo" disabled={active===cinemaChapters.length-1} onClick={()=>choose(active+1)}><ArrowRight size={19}/></button></div>
    <div className="cinema-tour-footer"><a href="#ofertas">Continuar para a vitrine <ArrowDown size={15}/></a><button disabled={reduced} aria-pressed={!motion} onClick={toggle}>{motion?<Pause size={15}/>:<Play size={15}/>} {reduced?"Movimento reduzido":paused?"Retomar":"Pausar"}</button></div>
   </div>
  </section>
  {showcase}
  {care}
  <section id="assistente" className="cinema-host"><div className="cinema-host-art"><LivingMascot mode="body" motion={motion} state={hostRecording?"speaking":"idle"} mouth={hostJaw} label="Mascote oficial da Farmaville"/></div><div><span className="cinema-kicker">Seu guia virtual</span><h2>Com você,<br/><em>em cada passo.</em></h2><p>Encontre produtos, navegue pelo catálogo ou converse com a equipe. Para orientações sobre medicamentos, fale com o farmacêutico.</p><button onClick={onGuide}><MessageCircle size={18}/> Conversar com o mascote <ArrowUpRight size={18}/></button>{recordingPubliclyApproved&&<RecordedMascotVoice onSpeaking={setHostRecording} onJaw={setHostJaw}/>}</div></section>
  <section id="canais" className="cinema-channels"><div><span className="cinema-kicker">Farmaville · Anápolis</span><h2>Do nosso balcão<br/><em>até você.</em></h2></div><div className="cinema-channel-list"><a href="#catalogo" onClick={()=>trackChannel("catalog")}><ShoppingBag/> Monte sua sacola <ArrowUpRight size={18}/></a><a href={contactUrl} target="_blank" rel="noreferrer" onClick={()=>trackChannel("whatsapp")}><MessageCircle/> WhatsApp <ArrowUpRight size={18}/></a><a href="#contato" onClick={()=>trackChannel("store")}><MapPin/> Loja e retirada <ArrowUpRight size={18}/></a><a href={whatsappUrl} target="_blank" rel="noreferrer">Falar com o farmacêutico <ArrowUpRight size={18}/></a></div><div id="campanhas" className="cinema-social">{social.map(({id,label,Icon})=>{const href=channelUrl(id as ExternalChannel);return href?<a key={id} href={href} target="_blank" rel="noreferrer" onClick={()=>trackChannel(id)}><Icon size={17}/>{label}<ArrowUpRight size={14}/></a>:<a key={id} className="cinema-channel-request" href={channelRequest(contactUrl,label)} target="_blank" rel="noreferrer"><Icon size={17}/>{label}<small>Solicitar link à equipe</small><ArrowUpRight size={14}/></a>})}</div></section>
 </div>
}
