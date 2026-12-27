import { useEffect, useRef, useState, type FormEvent, type PointerEvent } from "react";
import { useLocation, Link } from "wouter";
import { ArrowUpRight, ChevronDown, Clock3, MapPin, MessageCircle, Move, Search, Send, ShoppingBag, X, Sparkles } from "lucide-react";
import Character from "@/components/Character";
import { catalog } from "@/data/catalog";
import { useShop } from "@/contexts/ShopContext";
import { companionReply, type CompanionReply } from "@/lib/companion-reply";
import { displayProductName } from "@/lib/signature-catalog";
const contact="https://wa.me/5562991089398?text="+encodeURIComponent("Olá, Farmaville! Gostaria de falar com a equipe.");
const map="https://www.google.com/maps/search/?api=1&query=Av.+Goiás,+2641,+Vila+Brasil,+Anápolis,+GO,+75144-355";
const assets="/farmaville/mascot-v2/";
const KEY="farmaville-companion-v1";
type Position={x:number;y:number};
type Turn={question:string;reply:CompanionReply};
const readPrefs=()=>{try{const p=JSON.parse(localStorage.getItem(KEY)||"{}");return {minimized:p.minimized===true,position:p.position&&Number.isFinite(p.position.x)&&Number.isFinite(p.position.y)?p.position as Position:null,motion:p.motion!==false}}catch{return {minimized:false,position:null,motion:true}}};
const clamp=(v:number,min:number,max:number)=>Math.max(min,Math.min(max,v));
function constrain(pos:Position):Position {return {x:clamp(pos.x,4,Math.max(4,window.innerWidth-94)),y:clamp(pos.y,8,Math.max(8,window.innerHeight-180))}}
export default function FarmavilleCompanion(){
 const [location,navigate]=useLocation();
 const {cartCount}=useShop();
 const [prefs]=useState(readPrefs);
 const [position,setPosition]=useState<Position|null>(()=>prefs.position?constrain(prefs.position):null);
 const [minimized,setMinimized]=useState(prefs.minimized);
 const [motion,setMotion]=useState(prefs.motion);
 const [open,setOpen]=useState(false);
 const [input,setInput]=useState("");
 const [turns,setTurns]=useState<Turn[]>([]);
 const [celebrate,setCelebrate]=useState(false);
 const [hint,setHint]=useState(false);
 const drag=useRef<{id:number;startX:number;startY:number;left:number;top:number;moved:boolean}|null>(null);
 const dragged=useRef(false);
 const lastCount=useRef(cartCount);
 const timer=useRef<number|undefined>(undefined);
 const scroller=useRef<HTMLDivElement>(null);
 const launch=useRef<HTMLButtonElement>(null);
 const pendingSection=useRef<string|null>(null);
 const currentMood=turns.at(-1)?.reply.mood || "sorriso";
 useEffect(()=>{try{localStorage.setItem(KEY,JSON.stringify({position,minimized,motion}))}catch{}},[position,minimized,motion]);
 useEffect(()=>{const resize=()=>setPosition(p=>p?constrain(p):null);window.addEventListener("resize",resize);return()=>window.removeEventListener("resize",resize)},[]);
 useEffect(()=>{const openGuide=()=>{setOpen(true);setHint(false)};window.addEventListener("farmaville:open-companion",openGuide);return()=>window.removeEventListener("farmaville:open-companion",openGuide)},[]);
 useEffect(()=>{if(cartCount>lastCount.current){setCelebrate(true);setHint(true);window.clearTimeout(timer.current);timer.current=window.setTimeout(()=>{setCelebrate(false);setHint(false)},4200)}lastCount.current=cartCount},[cartCount]);
 useEffect(()=>()=>window.clearTimeout(timer.current),[]);
 useEffect(()=>{if(open){scroller.current?.scrollTo({top:scroller.current.scrollHeight,behavior:"auto"});setHint(false)}},[open,turns]);
 useEffect(()=>{if(location!=="/"||!pendingSection.current)return;const id=pendingSection.current;pendingSection.current=null;const t=window.setTimeout(()=>document.getElementById(id)?.scrollIntoView({behavior:"smooth"}),80);return()=>clearTimeout(t)},[location]);
 useEffect(()=>{if(!open)return;const listener=(e:KeyboardEvent)=>{if(e.key==="Escape"){setOpen(false);launch.current?.focus()}};window.addEventListener("keydown",listener);return()=>window.removeEventListener("keydown",listener)},[open]);
 function ask(value:string){const question=value.trim();if(!question)return;setTurns(t=>[...t.slice(-7),{question,reply:companionReply(question,catalog)}]);setInput("");}
 function submit(e:FormEvent){e.preventDefault();ask(input)}
 function section(id:string){setOpen(false);if(location==="/"){document.getElementById(id)?.scrollIntoView({behavior:"smooth"})}else{pendingSection.current=id;navigate("/")}}
 function onDown(e:PointerEvent<HTMLButtonElement>){if(e.button!==0)return;const rect=e.currentTarget.getBoundingClientRect();drag.current={id:e.pointerId,startX:e.clientX,startY:e.clientY,left:rect.left,top:rect.top,moved:false};dragged.current=false;e.currentTarget.setPointerCapture(e.pointerId)}
 function onMove(e:PointerEvent<HTMLButtonElement>){const d=drag.current;if(!d||d.id!==e.pointerId)return;const dx=e.clientX-d.startX,dy=e.clientY-d.startY;if(Math.abs(dx)+Math.abs(dy)>7||d.moved){d.moved=true;dragged.current=true;setPosition(constrain({x:d.left+dx,y:d.top+dy}));setOpen(false);setHint(false)}}
 function onUp(){drag.current=null}
 const pose=celebrate?"entrega":location.startsWith("/carrinho")?"entrega":"saudacao";
 return <aside className={`farmaville-companion ${minimized?"is-minimized":""} ${motion?"motion-on":""}`} aria-label="Assistente virtual Farmaville">
  <div className="companion-anchor" style={position?{left:position.x,top:position.y,right:"auto",bottom:"auto"}:undefined}>
   {hint&&!open&&!minimized&&<div className="companion-hint" role="status">Adicionado à sacola!</div>}
   <button ref={launch} type="button" className={`companion-character ${celebrate?"is-happy":""}`} aria-label={open?"Fechar assistente virtual":"Abrir assistente virtual Farmaville"} aria-expanded={open} aria-controls="companion-panel" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} onClick={()=>{if(dragged.current){dragged.current=false;return}setOpen(v=>!v);setHint(false)}}>
     {minimized?<Character mood="avatar" className="companion-mini"/>:<img src={assets+pose+".webp"} alt="" decoding="async" draggable={false} className="companion-body"/>}
     <span className="companion-label"><MessageCircle size={12}/> {minimized?"Assistente":"Posso ajudar?"}</span>
   </button>
  </div>
  {open&&<section id="companion-panel" className="companion-panel" role="region" aria-label="Conversa com assistente virtual Farmaville">
   <header className="companion-panel-header"><Character mood={currentMood} className="companion-header-avatar"/><div><strong>Assistente Farmaville</strong><small>Guia virtual da sua farmácia</small></div><button type="button" onClick={()=>{setMinimized(v=>!v);setOpen(false)}} aria-label={minimized?"Expandir personagem":"Minimizar personagem"}><ChevronDown size={19}/></button><button type="button" onClick={()=>{setOpen(false);launch.current?.focus()}} aria-label="Fechar conversa"><X size={19}/></button></header>
   <div ref={scroller} className="companion-conversation" aria-live="polite">
    <div className="companion-bubble">Olá! Sou o assistente virtual da Farmaville. Posso ajudar a encontrar produtos, consultar horários ou falar com nossa equipe.</div>
    {!turns.length&&<div className="companion-quick"><button type="button" onClick={()=>section("catalogo")}><Search size={15}/> Catálogo</button><button type="button" onClick={()=>ask("Horários")}><Clock3 size={15}/> Horários</button><button type="button" onClick={()=>ask("Endereço")}><MapPin size={15}/> Endereço</button><button type="button" onClick={()=>ask("Falar com a equipe")}><MessageCircle size={15}/> Atendimento</button></div>}
    {turns.map((t,i)=><div key={i} className="companion-turn"><div className="companion-question">{t.question}</div><div className="companion-answer"><Character mood={t.reply.mood} className="companion-answer-avatar"/><div className="companion-bubble"><p>{t.reply.text}</p>{t.reply.suggestion&&<button onClick={()=>ask(t.reply.suggestion!)} type="button">Você quis dizer {t.reply.suggestion}?</button>}{t.reply.products?.map(p=><Link key={p.code} href={`/produto/${p.code}`} onClick={()=>setOpen(false)}>{displayProductName(p.name)} <ArrowUpRight size={14}/></Link>)}{t.reply.catalog&&<button type="button" onClick={()=>section("catalogo")}>Ver catálogo <ArrowUpRight size={14}/></button>}{t.reply.cart&&<Link href="/carrinho" onClick={()=>setOpen(false)}>Abrir sacola <ShoppingBag size={14}/></Link>}{t.reply.contact&&<a href={contact} target="_blank" rel="noreferrer">WhatsApp da Farmaville <ArrowUpRight size={14}/></a>}{t.reply.map&&<a href={map} target="_blank" rel="noreferrer">Como chegar <ArrowUpRight size={14}/></a>}</div></div></div>)}
   </div>
   <form onSubmit={submit} className="companion-input"><input aria-label="Mensagem para o assistente" placeholder="Ex.: Vocês têm Intimus?" value={input} onChange={e=>setInput(e.target.value)} maxLength={160}/><button type="submit" aria-label="Enviar mensagem" disabled={!input.trim()}><Send size={19}/></button></form>
   <div className="companion-settings"><button type="button" onClick={()=>setMotion(v=>!v)} aria-pressed={motion}><Sparkles size={13}/> {motion?"Pausar animação":"Ativar animação"}</button><button type="button" onClick={()=>setPosition(null)}><Move size={13}/> Reposicionar</button></div>
   <small className="companion-disclaimer">Guia automatizado, sem orientação médica. As mensagens não são enviadas a um modelo de IA.</small>
  </section>}
 </aside>
}
