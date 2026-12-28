import { visionImages, visionDisclosure } from "@/lib/cinematic-vision";
import { useEffect, useState } from "react";
import { ArrowRight, ArrowUpRight, ShoppingBag, MessageCircle, MapPin, Instagram, Music2, Bike, ChevronLeft, ChevronRight, Heart } from "lucide-react";
import { channelUrl, channelLabels, trackChannel, readChannelCounts, clearChannelCounts, countEvent, type ExternalChannel, type ChannelEvent } from "@/lib/omnichannel";

const external = {
  ifood: { label: "iFood", description: "Peça pelo aplicativo", Icon: Bike },
  instagram: { label: "Instagram", description: "Novidades e bastidores", Icon: Instagram },
  tiktok: { label: "TikTok", description: "Vídeos e momentos da marca", Icon: Music2 },
};
function ExternalLink({ name }: { name: ExternalChannel }) {
  const { label, description, Icon } = external[name];
  const href = channelUrl(name);
  const content = <><Icon size={23} aria-hidden="true"/><span><strong>{label}</strong><small>{href ? description : "Link oficial em breve"}</small></span>{href && <ArrowUpRight size={18}/>}</>;
  return href ? <a className={"omni-external omni-"+name} href={href} target="_blank" rel="noreferrer" onClick={()=>trackChannel(name)}>{content}</a> : <div className={"omni-external omni-"+name+" is-pending"}>{content}</div>;
}
export function OmnichannelHub({ contactUrl, onGuide }: { contactUrl:string; onGuide:()=>void }) {
  return <section id="canais" className="omni-hub" aria-labelledby="omni-title">
    <div className="omni-hub-inner">
      <div className="omni-intro"><span className="omni-kicker">Farmaville · Anápolis</span><h2 id="omni-title">O cuidado<br/>vai <em>até você.</em></h2><p>Escolha como encontrar seus produtos, falar com a equipe ou visitar nossa loja.</p>
        <img className="omni-mascot" src="/farmaville/mascot-v31/official.webp" alt="" loading="lazy"/><button className="omni-guide" onClick={()=>{trackChannel("assistant");onGuide()}}><MessageCircle size={17}/> Posso ajudar? <ArrowRight size={16}/></button>
      </div>
      <div className="omni-routes">
        <a className="omni-primary-route" href="#catalogo" onClick={()=>trackChannel("catalog")}><div><ShoppingBag size={27}/><span>Catálogo Farmaville</span><h3>Monte sua sacola.</h3><p>Explore os produtos e envie seu pedido à equipe para confirmação.</p></div><span className="omni-route-arrow"><ArrowUpRight size={26}/></span></a>
        <div className="omni-route-pair"><a href={contactUrl} target="_blank" rel="noreferrer" onClick={()=>trackChannel("whatsapp")}><MessageCircle size={25}/><strong>WhatsApp</strong><small>Converse e consulte seu pedido</small><ArrowUpRight size={18}/></a><a href="#contato" onClick={()=>trackChannel("store")}><MapPin size={25}/><strong>Loja e retirada</strong><small>Consulte endereço e horários</small><ArrowUpRight size={18}/></a></div>
        <ExternalLink name="ifood"/>
      </div>
    </div>
  </section>;
}
const stories = [
  {title:"Cada fase, um cuidado.", label:"Bebê e família", desc:"Conheça a linha infantil, de fraldas a itens de higiene.", image:visionImages.family, group:"BEBE", category:"Bebê e criança", position:"42% center"},
  {title:"Seu ritual, seu tempo.", label:"Beleza e bem-estar", desc:"Explore a seleção de perfumaria e cuidado pessoal.", image:visionImages.beauty, group:"PERFUMARIA", category:"Beleza e perfumaria", position:"center 43%"},
  {title:"Cuidado de perto.", label:"Nossa farmácia", desc:"Conheça os ambientes e conte com a orientação da equipe.", image:visionImages.arrival, group:null, category:"Visitar showroom", position:"center"},
] as const;
export function SocialCampaigns({onExplore,contactUrl}:{onExplore:(group:string,name:string)=>void;contactUrl:string}) {
 const [active,setActive]=useState(0);
 const story=stories[active];
 return <section id="campanhas" className="omni-editorial">
   <header><div><span className="omni-kicker">Vitrine Farmaville</span><h2>O cotidiano<br/>merece <em>cuidado.</em></h2></div><p>Descubra nossos setores e acompanhe a marca. Uma curadoria editorial inspirada nos setores da Farmaville.</p></header>
   <div className="omni-story-layout">
     <div className="omni-story" key={active}>
       <img src={story.image} alt={"Imagem editorial em IA — "+story.label} style={{objectPosition:story.position}} loading="lazy"/>
       <div className="omni-story-copy"><span>{story.label}</span><h3>{story.title}</h3><p>{story.desc}</p>{story.group?<button onClick={()=>{trackChannel("campaign");onExplore(story.group!,story.category)}}>Explorar seleção <ArrowUpRight size={17}/></button>:<a href="#categorias" onClick={()=>trackChannel("campaign")}>Conhecer a loja <ArrowUpRight size={17}/></a>}</div>
       <span className="vision-story-disclosure">{visionDisclosure}</span><div className="omni-story-progress" aria-hidden="true">{stories.map((_,i)=><span key={i} className={i===active?"active":""}/>)}</div>
     </div>
     <div className="omni-story-side"><div className="omni-story-select" aria-label="Escolher vitrine">{stories.map((s,i)=><button key={s.label} aria-pressed={active===i} onClick={()=>setActive(i)}><img src={s.image} alt="" loading="lazy"/><span>{s.label}<small>{s.title}</small></span><ArrowRight size={18}/></button>)}</div><div className="omni-story-nav"><button aria-label="Vitrine anterior" onClick={()=>setActive((active+stories.length-1)%stories.length)}><ChevronLeft size={21}/></button><span>{active+1} / {stories.length}</span><button aria-label="Próxima vitrine" onClick={()=>setActive((active+1)%stories.length)}><ChevronRight size={21}/></button></div>
       <div className="omni-social"><h3>Acompanhe a Farmaville</h3><ExternalLink name="instagram"/><ExternalLink name="tiktok"/></div>
     </div>
   </div>
   <div className="omni-news"><Heart size={24}/><div><h3>Novidades que fazem parte da sua rotina.</h3><p>Consulte a seleção da loja e saiba mais sobre o programa Farmaville com a equipe.</p></div><a href="#ofertas" onClick={()=>trackChannel("catalog")}>Ver seleção <ArrowRight size={17}/></a><a href={contactUrl} target="_blank" rel="noreferrer" onClick={()=>trackChannel("whatsapp")}>Consultar programa <ArrowUpRight size={17}/></a></div>
 </section>;
}
export function ChannelInsights() {
 const [counts,setCounts]=useState(readChannelCounts);
 useEffect(()=>{const sync=()=>setCounts(readChannelCounts());window.addEventListener(countEvent,sync);window.addEventListener("storage",sync);return()=>{window.removeEventListener(countEvent,sync);window.removeEventListener("storage",sync)}},[]);
 return <details className="omni-insights"><summary>Interações deste dispositivo</summary><p>Contagem local de cliques nos novos atalhos, na vitrine e em links do assistente; não representa vendas ou métricas de outros clientes. Sem registrar mensagens ou dados pessoais.</p><dl>{(Object.keys(channelLabels) as ChannelEvent[]).map(k=><div key={k}><dt>{channelLabels[k]}</dt><dd>{counts[k]||0}</dd></div>)}</dl><button onClick={clearChannelCounts}>Limpar contagem local</button></details>;
}
