import { mapsUrl as map } from "@shared/store-location";
import {maySendCommercialQuery} from "../../../shared/assistant-privacy";
import {careRoute} from "../../../shared/care-routing";
import {atlasGuideEvent,getAtlasContext,getAtlasSelection,type AtlasSelection} from "@/lib/cinematic-atlas";
import { channelUrl, channelLabels, trackChannel } from "@/lib/omnichannel";
import { useEffect, useRef, useState, type FormEvent, type PointerEvent } from "react";
import { useLocation, Link } from "wouter";
import { Truck, CreditCard, ArrowUpRight, ArrowRight, ChevronDown, Clock3, MapPin, MessageCircle, Move, Search, Send, ShoppingBag, X, Sparkles, Mic, MicOff, Volume2, VolumeX, RefreshCw, SlidersHorizontal, Plus, LayoutGrid, Compass, ShieldCheck } from "lucide-react";
import CompanionStage from "./CompanionStage";
import RecordedMascotVoice,{recordingPubliclyApproved,recordedVoiceEvent} from "./RecordedMascotVoice";
import LivingMascot from "./LivingMascot";
import {type MascotState} from "@/lib/mascot-expression";
import { assistantAIAvailable, classifyOnServer } from "@/lib/assistant-intent-client";
import Character from "@/components/Character";
import { catalog } from "@/data/catalog";
import { useShop } from "@/contexts/ShopContext";
import { replyWithContext, interpretIntent, type AssistantReply } from "@/lib/assistant-conversation";
import { speakPortuguese, playCareCue, speechRecognitionConstructor, type SpeechRecognitionLike } from "@/lib/assistant-voice";
import { displayProductName } from "@/lib/signature-catalog";
import { voiceBankAvailable,voiceBankEntry,requestBankAudio,type VoiceEntry } from "@/lib/voice-bank";
import { decodeJaw,followAudio } from "@/lib/speech-articulation";
const contact="https://wa.me/5562991089398?text="+encodeURIComponent("Olá, Farmaville! Gostaria de falar com a equipe.");
const KEY="farmaville-companion-v1";
const MOBILE_CONVERSATION="(max-width: 760px), (hover: none) and (max-height: 550px)";
type Position={x:number;y:number};
type Turn={id:number;question:string;reply:AssistantReply};
const readPrefs=()=>{try{const p=JSON.parse(localStorage.getItem(KEY)||"{}");return {minimized:p.minimized===true,position:p.position&&Number.isFinite(p.position.x)&&Number.isFinite(p.position.y)?p.position as Position:null,motion:p.motion!==false,sound:p.sound===true,voiceURI:typeof p.voiceURI==="string"?p.voiceURI:""}}catch{return {minimized:false,position:null,motion:true,sound:false,voiceURI:""}}};
const clamp=(v:number,min:number,max:number)=>Math.max(min,Math.min(max,v));
function constrain(pos:Position):Position {return {x:clamp(pos.x,4,Math.max(4,window.innerWidth-104)),y:clamp(pos.y,8,Math.max(8,window.innerHeight-180))}}
export default function FarmavilleCompanion(){
 const [location,navigate]=useLocation();
 const {cartCount,addToCart}=useShop();
 const [prefs]=useState(readPrefs);
 const [chapter,setChapter]=useState("");
 useEffect(()=>{
  const update=(evt:Event)=>{
   const id=(evt as CustomEvent).detail;
   if(["welcome","beauty","family"].includes(id)){
    clearChat();
    setChapter(id);setOpen(true);setAtlasContext(null);
    lastProductReply.current=undefined;
   }
  };
  window.addEventListener("farmaville:chapter",update);
  return ()=>window.removeEventListener("farmaville:chapter",update);
 },[]);
 const [position,setPosition]=useState<Position|null>(()=>prefs.position?constrain(prefs.position):null);
 const [minimized,setMinimized]=useState(prefs.minimized);
 const [motion,setMotion]=useState(prefs.motion);
 const [reduced,setReduced]=useState(()=>window.matchMedia("(prefers-reduced-motion: reduce)").matches);
 const motionEnabled=motion&&!reduced;
 const [sound,setSound]=useState(prefs.sound);
 const [voiceURI,setVoiceURI]=useState(prefs.voiceURI);
 const [voices,setVoices]=useState<SpeechSynthesisVoice[]>([]);
 const [aiAvailable,setAIAvailable]=useState(false);
 const [aiOptIn,setAIOptIn]=useState(false);
 const [thinking,setThinking]=useState(false);
 const [mouth,setMouth]=useState<boolean|number>(false);
 const voiceReady=voiceBankAvailable;const [preferOriginal,setPreferOriginal]=useState(true);
 const [remoteLoading,setRemoteLoading]=useState(false),[remotePlaying,setRemotePlaying]=useState(false);
 const preparedAudio=useRef(new Map<string,ArrayBuffer>());
 const remote=useRef<{controller:AbortController;audio?:HTMLAudioElement;url?:string;release?:()=>void}|null>(null);
 const speechBoundary=useRef(0);
 const jawTimeout=useRef<number|undefined>(undefined);
 const [blink,setBlink]=useState(false);
 const [area,setArea]=useState("categorias");
 const [atlasContext,setAtlasContext]=useState<AtlasSelection|null>(null);
 const activeRequest=useRef<AbortController|null>(null);
 const [open,setOpen]=useState(false);
 const [input,setInput]=useState("");
 const [turns,setTurns]=useState<Turn[]>([]);
 const activeOffer=useRef<number|null>(null);
 const [confirmedTurn,setConfirmedTurn]=useState<number|null>(null);
 const [mobile,setMobile]=useState(()=>window.matchMedia(MOBILE_CONVERSATION).matches);
 const panel=useRef<HTMLElement>(null);
 const lastPointerTrigger=useRef<HTMLElement|null>(null);
 const [celebrate,setCelebrate]=useState(false);
 const [hint,setHint]=useState(false);
 const [walking,setWalking]=useState<"perfil-direita"|"perfil-esquerda"|null>(null);
 const [settings,setSettings]=useState(false);
 const [listening,setListening]=useState(false);
 const [speaking,setSpeaking]=useState(false);
 const [recording,setRecording]=useState(false);
 const [recordingKey,setRecordingKey]=useState(0);
 const [spokenConcern,setSpokenConcern]=useState(false);
 const [voiceNotice,setVoiceNotice]=useState("");
 const recognitionRef=useRef<SpeechRecognitionLike|null>(null);
 const lastProductReply=useRef<AssistantReply|undefined>(undefined);
 const nextTurn=useRef(0);
 const hasVoice=typeof window.speechSynthesis!=="undefined";
 const hasMic=!!speechRecognitionConstructor();
 const drag=useRef<{id:number;startX:number;startY:number;left:number;top:number;moved:boolean}|null>(null);
 const dragged=useRef(false);
 const lastCount=useRef(cartCount);
 const timer=useRef<number|undefined>(undefined);
 const scroller=useRef<HTMLDivElement>(null);
 const launch=useRef<HTMLButtonElement>(null);
 const pendingSection=useRef<string|null>(null);
 useEffect(()=>{
  const exclusive=(e:Event)=>{if((e as CustomEvent).detail instanceof HTMLAudioElement&&(e as CustomEvent).detail!==remote.current?.audio){stopRemote();recognitionRef.current?.abort();window.speechSynthesis?.cancel();setListening(false);setSpeaking(false)}};
  window.addEventListener(recordedVoiceEvent,exclusive);return()=>window.removeEventListener(recordedVoiceEvent,exclusive)
 },[]);
 useEffect(()=>{if(open)window.dispatchEvent(new CustomEvent(recordedVoiceEvent))},[open]);
 const vocalizing=speaking||recording;
 const currentMood=thinking?"pensativo":listening?"atencao":vocalizing?(spokenConcern?"preocupado":"entusiasmado"):turns.at(-1)?.reply.mood || "sorriso";
 const mascotState:MascotState=thinking?"thinking":listening?"listening":vocalizing?"speaking":currentMood==="preocupado"?"reply":celebrate?"celebrating":turns.length?"reply":"idle";
 useEffect(()=>{const media=window.matchMedia("(prefers-reduced-motion: reduce)");const sync=()=>setReduced(media.matches);media.addEventListener("change",sync);sync();return()=>media.removeEventListener("change",sync)},[]);
 useEffect(()=>{try{localStorage.setItem(KEY,JSON.stringify({position,minimized,motion,sound,voiceURI}))}catch{}},[position,minimized,motion,sound,voiceURI]);
 useEffect(()=>{if(!open)return;const c=new AbortController();void assistantAIAvailable(c.signal).then(setAIAvailable);return()=>c.abort()},[open]);
 useEffect(()=>{const update=()=>setVoices(window.speechSynthesis?.getVoices().filter(v=>v.lang.toLowerCase().startsWith("pt"))??[]);update();window.speechSynthesis?.addEventListener?.("voiceschanged",update);return()=>window.speechSynthesis?.removeEventListener?.("voiceschanged",update)},[]);
 useEffect(()=>{if(!motionEnabled||!open)return;let t:number|undefined;const id=window.setInterval(()=>{setBlink(true);t=window.setTimeout(()=>setBlink(false),210)},6200);return()=>{clearInterval(id);clearTimeout(t);setBlink(false)}},[motionEnabled,open]);
 useEffect(()=>{if(recording||remotePlaying)return;if(!speaking||!motionEnabled){clearTimeout(jawTimeout.current);setMouth(false);return}const interval=window.setInterval(()=>{if(performance.now()-speechBoundary.current>450)setMouth(v=>!v)},180);return()=>{clearInterval(interval);clearTimeout(jawTimeout.current);setMouth(false)}},[speaking,recording,remotePlaying,motionEnabled]);
 useEffect(()=>{if(location!=="/")return;const areas=["experiencia","categorias","ofertas","assistente","canais","cuidado","catalogo","servicos","contato","programa"];const update=()=>{let current="categorias";for(const id of areas){const el=document.getElementById(id);if(el&&el.getBoundingClientRect().top<innerHeight*.55)current=id}setArea(current)};update();window.addEventListener("scroll",update,{passive:true});return()=>window.removeEventListener("scroll",update)},[location]);
 useEffect(()=>{const resize=()=>setPosition(p=>p?constrain(p):null);window.addEventListener("resize",resize);return()=>window.removeEventListener("resize",resize)},[]);
 useEffect(()=>{const openGuide=()=>{setChapter("");setAtlasContext(null);setOpen(true);setHint(false)};window.addEventListener("farmaville:open-companion",openGuide);return()=>window.removeEventListener("farmaville:open-companion",openGuide)},[]);
 useEffect(()=>{
  const openProduct=(event:Event)=>{
   const code=(event as CustomEvent).detail;
   const product=typeof code==="string"?catalog.find(p=>p.code===code):undefined;
   if(!product)return;
   clearChat();setAtlasContext(null);setOpen(true);setHint(false);
   appendTurn("Consultar "+displayProductName(product.name),replyWithContext(product.code,catalog));
  };
  window.addEventListener("farmaville:product-assist",openProduct);
  return()=>window.removeEventListener("farmaville:product-assist",openProduct);
 },[]);
 useEffect(()=>{const openAtlas=(event:Event)=>{const context=getAtlasSelection((event as CustomEvent).detail);if(!context)return;setChapter("");setAtlasContext(context);setOpen(true);setHint(false)};window.addEventListener(atlasGuideEvent,openAtlas);return()=>window.removeEventListener(atlasGuideEvent,openAtlas)},[]);
 useEffect(()=>{if(cartCount>lastCount.current){setCelebrate(true);setHint(true);window.clearTimeout(timer.current);timer.current=window.setTimeout(()=>{setCelebrate(false);setHint(false)},4200)}lastCount.current=cartCount},[cartCount]);
 useEffect(()=>()=>window.clearTimeout(timer.current),[]);
 useEffect(()=>{if(!open){stopRemote();recognitionRef.current?.abort();window.speechSynthesis?.cancel();setListening(false);setSpeaking(false);setRecording(false);setSettings(false);activeRequest.current?.abort();activeRequest.current=null;setThinking(false)}},[open]);
 useEffect(()=>()=>{disposeRemote();recognitionRef.current?.abort();window.speechSynthesis?.cancel()},[]);
 useEffect(()=>{const hide=()=>{if(document.hidden){stopRemote();window.speechSynthesis?.cancel();setSpeaking(false)}};document.addEventListener("visibilitychange",hide);return()=>document.removeEventListener("visibilitychange",hide)},[]);
 useEffect(()=>{if(open){scroller.current?.scrollTo({top:turns.length||chapter?scroller.current.scrollHeight:0,behavior:"auto"});setHint(false)}},[open,turns,thinking,chapter]);
 useEffect(()=>{if(location!=="/"||!pendingSection.current)return;const id=pendingSection.current;pendingSection.current=null;const t=window.setTimeout(()=>document.getElementById(id)?.scrollIntoView({behavior:reduced?"instant":"smooth"}),80);return()=>clearTimeout(t)},[location]);
 useEffect(()=>{
  const remember=(e:Event)=>{
   const el=e.target instanceof Element?e.target.closest<HTMLElement>("button,a[href],[tabindex]"):null;
   if(el&&!panel.current?.contains(el))lastPointerTrigger.current=el;
  };
  document.addEventListener("pointerdown",remember,true);
  return()=>document.removeEventListener("pointerdown",remember,true);
 },[]);
 useEffect(()=>{const media=window.matchMedia(MOBILE_CONVERSATION);const update=()=>setMobile(media.matches);media.addEventListener("change",update);return()=>media.removeEventListener("change",update)},[]);
 useEffect(()=>{
  if(!open)return;
  const trigger=document.activeElement instanceof HTMLElement?document.activeElement:null;
  const restore=trigger===document.body||!trigger?lastPointerTrigger.current??launch.current:trigger;
  panel.current?.querySelector<HTMLElement>("[data-companion-close]")?.focus({preventScroll:true});
  const listener=(e:KeyboardEvent)=>{
   if(e.key==="Escape"){e.preventDefault();setOpen(false);return}
   if(e.key!=="Tab"||!window.matchMedia(MOBILE_CONVERSATION).matches||!panel.current)return;
   const items=Array.from(panel.current.querySelectorAll<HTMLElement>("button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), summary")).filter(el=>el.getClientRects().length>0);
   if(!items.length)return;
   const first=items[0],last=items[items.length-1];
   if(e.shiftKey&&(!panel.current.contains(document.activeElement)||document.activeElement===first)){e.preventDefault();last.focus()}
   else if(!e.shiftKey&&(!panel.current.contains(document.activeElement)||document.activeElement===last)){e.preventDefault();first.focus()}
  };
  document.addEventListener("keydown",listener);
  return()=>{document.removeEventListener("keydown",listener);queueMicrotask(()=>{if(restore?.isConnected&&restore.getClientRects().length)restore.focus({preventScroll:true})})}
 },[open]);
 useEffect(()=>{
  if(!open||!mobile||!panel.current)return;
  const dialog=panel.current, shell=dialog.closest<HTMLElement>(".farmaville-companion");
  const previousOverflow=document.body.style.overflow;
  document.body.style.overflow="hidden";
  // Inert the routed content (and restore each prior value on close).
  // aria-modal alone does not keep all touch/screen-reader users inside.
  const siblings=shell?.parentElement?Array.from(shell.parentElement.children).filter(el=>el!==shell&&el instanceof HTMLElement) as HTMLElement[]:[];
  const previous=siblings.map(el=>[el,el.inert] as const);
  for(const el of siblings)el.inert=true;
  const viewport=window.visualViewport;
  const update=()=>{
   const height=Math.round(viewport?.height??window.innerHeight);
   const top=Math.round(viewport?.offsetTop??0);
   dialog.style.setProperty("--fv-visible-height",height+"px");
   dialog.style.setProperty("--fv-visible-top",top+"px");
   dialog.classList.toggle("fv-keyboard-compact",height<500);
   // Keep the current answer near the composer when the virtual keyboard opens.
   if(scroller.current&&dialog.contains(document.activeElement)&&document.activeElement?.tagName==="INPUT"){
    scroller.current.scrollTop=scroller.current.scrollHeight;
   }
  };
  update();viewport?.addEventListener("resize",update);viewport?.addEventListener("scroll",update);window.addEventListener("resize",update);
  return()=>{
   viewport?.removeEventListener("resize",update);viewport?.removeEventListener("scroll",update);window.removeEventListener("resize",update);
   for(const [el,wasInert] of previous)el.inert=wasInert;
   document.body.style.overflow=previousOverflow;
   dialog.style.removeProperty("--fv-visible-height");dialog.style.removeProperty("--fv-visible-top");dialog.classList.remove("fv-keyboard-compact");
  };
 },[open,mobile]);
 const areaNames:Record<string,string>={experiencia:"Showroom cinematográfico",ofertas:"Vitrine de coleções",categorias:"Explorar ambientes",catalogo:"Catálogo de produtos",assistente:"Guia virtual",canais:"Como comprar",cuidado:"Guia de cuidado",servicos:"Serviços de saúde",contato:"Informações da loja",programa:"Novidades"};
 function appendTurn(question:string,reply:AssistantReply){if(reply.products?.length||(!reply.care&&reply.scope))lastProductReply.current=reply;
  else if(reply.care||reply.mood==="preocupado"||reply.text.startsWith("Não encontrei")||reply.text.startsWith("Não há itens")||reply.text.startsWith("Não há outras"))lastProductReply.current=undefined;
  if(reply.care){setChapter("");setAtlasContext(null);setSettings(false);setCelebrate(false)}
  const id=++nextTurn.current;activeOffer.current=reply.products?.length&&!reply.care&&(reply.quantity===undefined||reply.action==="add")?id:null;setTurns(t=>[...(reply.care||t.at(-1)?.reply.care?[]:t.slice(-9)),{id,question,reply}]);}
 async function ask(value:string){const question=value.trim();if(!question)return;
  if(activeRequest.current){
   if(!careRoute(question))return;
   activeRequest.current.abort();activeRequest.current=null;setThinking(false);
  }
  activeOffer.current=null;
  setChapter("");
  stopRemote();window.speechSynthesis?.cancel();setSpeaking(false);stopRecording();setInput("");setVoiceNotice("");
  const local=replyWithContext(question,catalog,lastProductReply.current);
  if(aiAvailable&&aiOptIn&&local.text.startsWith("Não encontrei")&&!local.care&&maySendCommercialQuery(question)){
   const c=new AbortController();activeRequest.current=c;setThinking(true);
   const timeout=window.setTimeout(()=>c.abort(),8500);
   const result=await classifyOnServer(question,c.signal);clearTimeout(timeout);
   if(activeRequest.current!==c)return;
   activeRequest.current=null;setThinking(false);
   appendTurn(question,interpretIntent(question,result,catalog,lastProductReply.current)??local);
  }else appendTurn(question,local);
 }
 function disposeRemote(){
  const r=remote.current;if(!r)return;remote.current=null;r.controller.abort();r.release?.();if(r.audio){r.audio.onended=null;r.audio.onerror=null;r.audio.onplaying=null;r.audio.onpause=null;r.audio.pause();r.audio.removeAttribute("src")}if(r.url)URL.revokeObjectURL(r.url);
 }
 function stopRemote(){const hadRemote=!!remote.current;disposeRemote();setRemoteLoading(false);setRemotePlaying(false);if(hadRemote){setSpeaking(false);setMouth(0)}}
 async function playOfficial(entry:VoiceEntry){
  const controller=new AbortController(),r:{controller:AbortController;audio?:HTMLAudioElement;url?:string;release?:()=>void}={controller};remote.current=r;setRemoteLoading(true);setVoiceNotice("Preparando voz Acolhedora…");
  const timer=window.setTimeout(()=>controller.abort(),15000);
  try{
   let bytes=preparedAudio.current.get(entry.id);
   if(!bytes){
    bytes=(await requestBankAudio(entry,controller.signal))??undefined;
    if(remote.current!==r)return;if(!bytes)throw Error("unavailable");
    if(preparedAudio.current.size>=8)preparedAudio.current.delete(preparedAudio.current.keys().next().value!);
    preparedAudio.current.set(entry.id,bytes);
   }
   if(controller.signal.aborted)throw Error("timeout");
   r.url=URL.createObjectURL(new Blob([bytes],{type:"audio/mpeg"}));const audio=new Audio(r.url);r.audio=audio;
   const done=()=>{if(remote.current===r)stopRemote()};
   audio.onended=done;audio.onerror=()=>{done();setVoiceNotice("A voz personalizada não pôde ser reproduzida.")};audio.onpause=done;
   audio.onplaying=()=>{if(remote.current!==r)return;setRemoteLoading(false);setRemotePlaying(true);setSpeaking(true);setVoiceNotice("Voz Acolhedora • áudio gerado localmente por IA.")};
   window.dispatchEvent(new CustomEvent(recordedVoiceEvent,{detail:audio}));
   // Invoke playback before decoding, and without an await when the verified
   // bytes are cached, so restrictive mobile browsers may start from a tap.
   const started=audio.play();
   const trackPromise=decodeJaw(bytes);
   // Attach the jaw envelope only for the still-active playback.
   void trackPromise.then(track=>{if(remote.current===r)r.release=followAudio(audio,track,setMouth)});
   await started;
  }catch(error){if(remote.current===r){const retry=error instanceof DOMException&&error.name==="NotAllowedError"&&preparedAudio.current.has(entry.id);stopRemote();setVoiceNotice(retry?"Áudio pronto. Toque novamente em Ouvir para iniciar a voz Acolhedora.":"Voz personalizada indisponível. Você pode selecionar a voz do navegador nas preferências.")}}
  finally{clearTimeout(timer)}
 }
 function stopRecording(){window.dispatchEvent(new CustomEvent(recordedVoiceEvent));setRecording(false);setRecordingKey(k=>k+1)}
 function listen(){stopRemote();stopRecording();if(listening){recognitionRef.current?.abort();setListening(false);return}const Recognition=speechRecognitionConstructor();if(!Recognition){setVoiceNotice("O reconhecimento de voz não está disponível neste navegador. Digite sua mensagem.");return}try{window.speechSynthesis?.cancel();setSpeaking(false);const r=new Recognition();r.lang="pt-BR";r.interimResults=false;r.maxAlternatives=1;r.onresult=e=>{const transcript=e.results[0]?.[0]?.transcript?.trim();if(transcript)setInput(transcript.slice(0,160));setListening(false);setVoiceNotice("Confira o texto reconhecido antes de enviar.")};r.onerror=()=>{setListening(false);setVoiceNotice("Não foi possível usar o microfone. Verifique a permissão ou digite sua mensagem.")};r.onend=()=>setListening(false);recognitionRef.current=r;r.start();setListening(true);setVoiceNotice("Ouvindo… o navegador pode processar o áudio em seu próprio serviço.")}catch{setListening(false);setVoiceNotice("Microfone indisponível. Use o campo de texto.")}}
 function hear(message:string,concern=false){stopRecording();setSpokenConcern(concern);if(speaking||remoteLoading){stopRemote();window.speechSynthesis?.cancel();setSpeaking(false);return}recognitionRef.current?.abort();setListening(false);speechBoundary.current=0;const entry=preferOriginal?voiceBankEntry(message):undefined;if(entry){void playOfficial(entry);return}if(preferOriginal)return;if(speakPortuguese(message,()=>setSpeaking(false),()=>{speechBoundary.current=performance.now();if(!motionEnabled||concern)return;setMouth(true);clearTimeout(jawTimeout.current);jawTimeout.current=window.setTimeout(()=>setMouth(false),150)},voiceURI)){setSpeaking(true);setVoiceNotice("")}else setVoiceNotice("A leitura em voz não está disponível neste navegador.")}
 function clearChat(){activeOffer.current=null;setConfirmedTurn(null);setChapter("");stopRemote();stopRecording();activeRequest.current?.abort();activeRequest.current=null;setThinking(false);window.speechSynthesis?.cancel();recognitionRef.current?.abort();setSpeaking(false);setListening(false);setInput("");setTurns([]);lastProductReply.current=undefined;setVoiceNotice("")}
 function add(turnId:number,code:string,quantity:number){if(activeOffer.current!==turnId)return;activeOffer.current=null;setConfirmedTurn(turnId);addToCart(code,quantity);setVoiceNotice("Produto adicionado. Confira sua sacola antes de concluir.");setCelebrate(true);if(sound)playCareCue()}
 function submit(e:FormEvent){e.preventDefault();ask(input)}
 function section(id:string){setOpen(false);if(location==="/"){document.getElementById(id)?.scrollIntoView({behavior:reduced?"instant":"smooth"})}else{pendingSection.current=id;navigate("/")}}
 function onDown(e:PointerEvent<HTMLButtonElement>){if(e.button!==0)return;const rect=e.currentTarget.getBoundingClientRect();drag.current={id:e.pointerId,startX:e.clientX,startY:e.clientY,left:rect.left,top:rect.top,moved:false};dragged.current=false;e.currentTarget.setPointerCapture(e.pointerId)}
 function onMove(e:PointerEvent<HTMLButtonElement>){const d=drag.current;if(!d||d.id!==e.pointerId)return;const dx=e.clientX-d.startX,dy=e.clientY-d.startY;if(Math.abs(dx)+Math.abs(dy)>7||d.moved){d.moved=true;dragged.current=true;setPosition(constrain({x:d.left+dx,y:d.top+dy}));setWalking(dx>=0?"perfil-direita":"perfil-esquerda");setOpen(false);setHint(false)}}
 function onUp(){drag.current=null;setWalking(null)}
 const latest=turns.at(-1)?.reply;
 const safety=latest?.care==="urgent"||latest?.care==="crisis";
 const scenes:Record<string,{label:string;options:string[]}>={
  welcome:{label:"No balcão da Farmaville",options:["Horários","Como chegar","Falar com o farmacêutico"]},
  beauty:{label:"Beleza e perfumaria",options:["Protetor solar","Sabonete","Shampoo"]},
  family:{label:"Cuidados em família",options:["Fralda Pampers","Shampoo infantil","Sabonete infantil"]}
 };
 const scene=scenes[chapter];
 return <aside className={`farmaville-companion assistant-rc9 assistant-rc10 assistant-rc14 assistant-rc15 ${open?"is-open":""} ${minimized?"is-minimized":""} ${motionEnabled?"motion-on":""} ${listening?"is-listening":""} ${speaking?"is-speaking":""} ${thinking?"is-thinking":""}`} aria-label="Assistente virtual Farmaville">
  <div className="companion-anchor" hidden={location==="/checkout"||location==="/carrinho"} style={position?{left:position.x,top:position.y,right:"auto",bottom:"auto"}:undefined}>
   {hint&&!open&&!minimized&&<div className="companion-hint" role="status">Adicionado à sacola!</div>}
   <button ref={launch} type="button" className={`companion-character ${celebrate?"is-happy":""} ${walking?"is-walking":""}`} aria-label={open?"Fechar assistente virtual":"Abrir assistente virtual Farmaville"} aria-expanded={open} aria-controls="companion-panel" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} onClick={()=>{if(dragged.current){dragged.current=false;return}if(!open&&sound)playCareCue();setOpen(v=>!v);setHint(false)}}>
     {minimized?<Character mood="avatar" className="companion-mini"/>:<LivingMascot mode="body" state={mascotState} motion={motionEnabled&&!walking} mouth={mouth} blink={blink} className="companion-body"/>}
     <Character mood="avatar" className="cinema-compact-face"/><span className="companion-label"><span className="companion-availability"/> {minimized?"Assistente":speaking?"Falando":listening?"Ouvindo":thinking?"Pensando":"Posso ajudar?"}</span>
   </button>
  </div>
  {open&&<section ref={panel} id="companion-panel" className={"companion-panel fv-dialog"+(safety?" fv-safety":"")} role={mobile?"dialog":"region"} aria-modal={mobile?true:undefined} aria-label="Conversa com assistente virtual Farmaville">
   <header className="companion-panel-header"><Character mood={currentMood} className="companion-header-avatar"/><div><strong>Assistente Farmaville</strong><small>{listening?"Ouvindo você":recording?"Reproduzindo gravação":remoteLoading?"Preparando voz":remotePlaying?"Voz personalizada · IA":speaking?"Voz do navegador":thinking?"Buscando resposta":aiAvailable&&aiOptIn?"Guia com IA habilitada":"Guia virtual da Farmaville"}</small></div><button type="button" onClick={()=>{setMinimized(v=>!v);setOpen(false)}} aria-label={minimized?"Expandir personagem":"Minimizar personagem"}><ChevronDown size={19}/></button><button type="button" data-companion-close onClick={()=>setOpen(false)} aria-label="Fechar conversa"><X size={19}/></button></header>
   {!safety&&<CompanionStage mood={currentMood} state={mascotState} status={thinking?"Interpretando":listening?"Ouvindo":recording?"Gravação original":vocalizing?"Falando":mascotState==="celebrating"?"Tudo certo":"À sua disposição"} section={location.startsWith("/produto")?"Ver catálogo":location.startsWith("/carrinho")?"Ir à sacola":areaNames[area]??"Explorar ambientes"} onExplore={()=>{if(location.startsWith("/carrinho")){setOpen(false)}else section(location.startsWith("/produto")?"catalogo":area)}} speaking={vocalizing} recording={recording} motion={motionEnabled} mouth={mouth} blink={blink}/>}
   <div ref={scroller} className="companion-conversation" aria-live="polite">
    {atlasContext&&getAtlasContext(atlasContext.id)&&<div className="atlas-companion-context"><strong>{getAtlasContext(atlasContext.id)!.collection.name}</strong><p>Você selecionou {displayProductName(catalog.find(p=>p.code===atlasContext.code)?.name||atlasContext.code)}.</p><button type="button" onClick={()=>{void ask(atlasContext.code);setAtlasContext(null)}}>Consultar este produto <ArrowUpRight size={14}/></button><button type="button" onClick={()=>{section("ofertas");setAtlasContext(null)}}>Voltar à vitrine <ArrowRight size={14}/></button></div>}
    {!turns.length&&!scene&&!atlasContext&&<div className="companion-welcome"><div><strong>Como posso ajudar?</strong><p>Pode me dizer o produto, o preço que procura ou sua dúvida sobre a loja.</p>{preferOriginal&&voiceReady&&<button type="button" className="fv-voice" onClick={()=>hear(replyWithContext("Produtos",catalog).text)}>
     {remoteLoading||remotePlaying?<VolumeX size={16}/>:<Volume2 size={16}/>}{remoteLoading||remotePlaying?"Parar áudio":"Ouvir guia · Acolhedora"}</button>}
     {recordingPubliclyApproved&&<details className="fv-voice-archive"><summary>Gravação da campanha</summary><RecordedMascotVoice key={recordingKey} onJaw={setMouth} onSpeaking={value=>{if(value){recognitionRef.current?.abort();setListening(false);setSpeaking(false);setSpokenConcern(false)}setRecording(value)}}/></details>}</div></div>}
    {!turns.length&&!scene&&!atlasContext&&<>
    <div className="companion-quick fv-primary-choices">
      <button type="button" onClick={()=>{document.querySelector<HTMLInputElement>(".companion-input input")?.focus()}}><Search size={18}/> Encontrar um produto <ArrowUpRight size={14}/></button>
      <button type="button" onClick={()=>section("categorias")}><Compass size={18}/> Explorar a loja <ArrowUpRight size={14}/></button>
      <button type="button" onClick={()=>ask("Falar com a equipe")}><MessageCircle size={18}/> Falar com a equipe <ArrowUpRight size={14}/></button>
    </div>
    <details className="fv-more-choices"><summary>Horários, entrega e outras opções</summary><div className="companion-quick">
      <button type="button" onClick={()=>ask("Horários")}><Clock3 size={15}/> Horários</button><button type="button" onClick={()=>ask("Endereço")}><MapPin size={15}/> Endereço</button><button type="button" onClick={()=>ask("Como comprar")}><ShoppingBag size={15}/> Pedidos</button><button type="button" onClick={()=>ask("Vocês entregam?")}><Truck size={15}/> Entrega</button><button type="button" onClick={()=>ask("Aceita Pix?")}><CreditCard size={15}/> Pagamento</button>
    </div></details></>}
    {turns.map(t=><div key={t.id} className="companion-turn"><div className="companion-question">{t.question}</div><div className="companion-answer"><Character mood={t.reply.mood} className="companion-answer-avatar"/><div className="companion-bubble">{t.reply.care==="crisis"||t.reply.care==="urgent"?<div role="alert" className="fv-emergency">
      <strong>{t.reply.care==="crisis"?"Você pode pedir ajuda agora.":"Procure ajuda agora."}</strong>
      <a href="tel:192">Ligar 192 · SAMU</a>
      <p>{t.reply.text}</p>
      {t.reply.care==="crisis"&&<a href="tel:188">Ligar 188 · CVV</a>}
     </div>:<p>{t.reply.text}</p>}{t.reply.suggestion&&<button onClick={()=>ask(t.reply.suggestion!)} type="button">Você quis dizer {t.reply.suggestion}?</button>}{t.reply.products?.map(p=><article className="companion-product" key={p.code}><Link href={`/produto/${p.code}`} onClick={()=>setOpen(false)}><span>{displayProductName(p.name)}</span><ArrowUpRight size={14}/></Link>{typeof p.price==="number"&&p.price>0&&<small>Preço ref. <strong>{p.price.toLocaleString("pt-BR",{style:"currency",currency:"BRL"})}</strong></small>}{t.id===turns.at(-1)?.id&&!thinking&&confirmedTurn!==t.id&&!t.reply.care&&(t.reply.quantity===undefined||t.reply.action==="add")&&<button type="button" className="companion-add" onClick={()=>add(t.id,p.code,t.reply.quantity??1)} aria-label={`Adicionar ${displayProductName(p.name)} à sacola`}><Plus size={14}/> {t.reply.quantity&&t.reply.quantity>1?"Adicionar "+t.reply.quantity:"Adicionar à sacola"}</button>}</article>)}{t.reply.departments&&<button type="button" onClick={()=>section("categorias")}>Conhecer departamentos <LayoutGrid size={14}/></button>}{t.reply.section&&<button type="button" onClick={()=>section(t.reply.section!)}>Ir para esta área <ArrowUpRight size={14}/></button>}{t.reply.catalog&&<button type="button" onClick={()=>section("catalogo")}>Ver catálogo <ArrowUpRight size={14}/></button>}{t.reply.cart&&<Link href="/carrinho" onClick={()=>setOpen(false)}>Abrir sacola <ShoppingBag size={14}/></Link>}{t.reply.channel&&channelUrl(t.reply.channel)&&<a href={channelUrl(t.reply.channel)!} target="_blank" rel="noreferrer" onClick={()=>trackChannel(t.reply.channel!)}>Abrir {channelLabels[t.reply.channel]} <ArrowUpRight size={14}/></a>}{t.reply.contact&&<a onClick={()=>trackChannel("whatsapp")} href={contact} target="_blank" rel="noreferrer">WhatsApp da Farmaville <ArrowUpRight size={14}/></a>}{t.reply.map&&<a href={map} target="_blank" rel="noreferrer">Como chegar <ArrowUpRight size={14}/></a>}{(preferOriginal?!!voiceBankEntry(t.reply.text):hasVoice)&&<button type="button" className="companion-listen-answer" onClick={()=>hear(t.reply.text,t.reply.mood==="preocupado")}>{speaking||remoteLoading?<VolumeX size={14}/>:<Volume2 size={14}/>} {remoteLoading?"Cancelar preparação":speaking?"Parar leitura":preferOriginal&&voiceBankEntry(t.reply.text)?"Ouvir resposta · Acolhedora (IA)":"Ouvir resposta · navegador"}</button>}</div></div></div>)}
    {!safety&&scene&&<div className="fv-context"><strong>{scene.label}</strong><p>O que gostaria de conhecer aqui?</p><div className="companion-quick">{scene.options.map(option=><button type="button" onClick={()=>ask(option)} key={option}>{option}</button>)}</div></div>}
    {!scene&&latest?.products?.length&&!latest.action?<div className="fv-follow">
      {(latest.products.length>1||!!latest.scope)&&<button onClick={()=>ask("O mais barato")}>Menor preço</button>}
      {latest.hasMore===true&&<button onClick={()=>ask("Ver mais")}>Mais opções</button>}
      {latest.products.length===1&&<><button onClick={()=>ask("Quero dois")}>Quero 2</button><button onClick={()=>ask("Tem estoque?")}>Disponibilidade</button></>}
    </div>:null}
    {thinking&&<div className="companion-thinking" role="status"><Character mood="pensativo"/><span>Consultando a intenção<span className="thinking-dots">…</span></span></div>}
   </div>
   {voiceNotice&&<div className="companion-notice" role="status">{voiceNotice}</div>}
   <form onSubmit={submit} className="companion-input">{hasMic&&<button type="button" className={listening?"companion-mic recording":"companion-mic"} aria-label={listening?"Parar microfone":"Usar microfone"} aria-pressed={listening} onClick={listen} title="O áudio pode ser processado pelo serviço de reconhecimento do navegador">{listening?<MicOff size={19}/>:<Mic size={19}/>}</button>}<input aria-label="Mensagem para o assistente" placeholder={safety?"Escreva aqui":"Ex.: sabonete até R$ 10"} value={input} onChange={e=>setInput(e.target.value)} maxLength={160}/><button type="submit" aria-label="Enviar mensagem" disabled={!input.trim()||(thinking&&!careRoute(input))}><Send size={19}/></button></form>
   <div className="companion-settings"><button type="button" onClick={()=>setSettings(v=>!v)} aria-expanded={settings}><SlidersHorizontal size={13}/> Preferências</button><button type="button" onClick={clearChat}><RefreshCw size={13}/> Nova conversa</button><a href={contact} target="_blank" rel="noreferrer"><MessageCircle size={13}/> Equipe</a></div>
   {settings&&<div className="companion-settings expanded"><button type="button" onClick={()=>setMotion(v=>!v)} aria-pressed={motionEnabled} disabled={reduced}><Sparkles size={13}/> {reduced?"Movimento reduzido pelo sistema":motion?"Pausar animação":"Ativar animação"}</button><button type="button" onClick={()=>setPosition(null)}><Move size={13}/> Reposicionar</button><label className="companion-pref"><input type="checkbox" checked={sound} onChange={e=>{setSound(e.target.checked);if(e.target.checked)playCareCue()}}/> Som de confirmação</label>{voiceReady&&<label className="companion-pref"><input type="checkbox" checked={!preferOriginal} onChange={e=>{stopRemote();window.speechSynthesis?.cancel();setSpeaking(false);setPreferOriginal(!e.target.checked)}}/> Usar voz do navegador no lugar da Acolhedora</label>}{!preferOriginal&&voices.length>0&&<label className="companion-pref voice-select">Voz em português<select value={voiceURI} onChange={e=>setVoiceURI(e.target.value)}><option value="">Automática</option>{voices.map(v=><option key={v.voiceURI} value={v.voiceURI}>{v.name}</option>)}</select></label>}{aiAvailable&&<label className="companion-pref ai-consent"><input type="checkbox" checked={aiOptIn} onChange={e=>setAIOptIn(e.target.checked)}/> Permitir IA para interpretar buscas não resolvidas. O texto pode ser enviado à API da OpenAI; não envie dados pessoais ou de saúde.</label>}</div>}
   <small className="companion-disclaimer">{preferOriginal?"Voz Acolhedora · IA nas falas aprovadas. Outras respostas em texto.":"Respostas faladas usam a voz do navegador."} Sem orientação médica.</small>
  </section>}
 </aside>
}
