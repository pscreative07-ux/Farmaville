import { visionImages } from "./cinematic-vision.ts";
const root="/farmaville/vision/";
export const filmScenes=[
 {id:"chegada",layout:"welcome",label:"Boas-vindas",short:"Entrada",heading:"Entre. Você está em casa.",body:"A Farmaville reúne cuidado, atenção e produtos para a sua rotina, aqui em Anápolis.",image:root+"master-welcome.webp",mobile:root+"master-welcome.webp",group:"TODOS",category:"Catálogo completo",action:"Explorar catálogo",kind:"catalog"},
 {id:"familia",layout:"family",label:"Bebê e família",short:"Bebê",heading:"O carinho está nos detalhes.",body:"Conheça a linha infantil e os produtos de higiene para cada fase da rotina.",image:root+"master-family.webp",mobile:root+"master-family.webp",group:"BEBE",category:"Bebê e criança",action:"Explorar linha infantil",kind:"catalog"},
 {id:"beleza",layout:"beauty",label:"Beleza e bem-estar",short:"Beleza",heading:"Seu tempo. Seu cuidado.",body:"Descubra a seleção de perfumaria e cuidado pessoal da Farmaville.",image:root+"master-beauty.webp",mobile:root+"master-beauty.webp",group:"PERFUMARIA",category:"Beleza e perfumaria",action:"Explorar perfumaria",kind:"catalog"},
 {id:"guia",layout:"guide",label:"Seu guia virtual",short:"Guia",heading:"O cuidado continua com você.",body:"Eu sou o mascote da Farmaville. Posso ajudar você a encontrar produtos, navegar pela loja ou conversar com a equipe.",image:visionImages.mobile,mobile:visionImages.mobile,group:"TODOS",category:"Catálogo completo",action:"Conversar com o mascote",kind:"guide"},
] as const;
export const foregroundImage=root+"master-foreground.webp";
export const clampFilm=(v:number)=>Math.min(1,Math.max(0,Number.isFinite(v)?v:0));
export function filmPosition(progress:number, count=filmScenes.length){
 const p=clampFilm(progress);
 const position=p*Math.max(0,count-1);
 const active=Math.round(position);
 return {progress:p,position,active,local:position-active};
}
export function sceneOpacity(position:number,index:number){return 1-clampFilm(Math.abs(position-index));}
/** Ease the dissolve with a short hold at each scene. An opaque lower layer avoids a black dip. */
export function masterpieceFrame(progress:number,count=filmScenes.length,paused=false){
 const p=filmPosition(progress,count),base=Math.floor(p.position),fraction=p.position-base;
 const t=clampFilm((fraction-.12)/.76);
 const mix=paused?Math.round(fraction):t*t*(3-2*t);
 const position=base+mix;
 const active=Math.round(position);
 const frames=Array.from({length:count},(_,index)=>{
  const delta=Math.max(-1,Math.min(1,p.position-index));
  const opacity=index===base?1:index===base+1?mix:0;
  // A distinct lens path for each shot, eased at its limits.
  const d=Math.sin(delta*Math.PI*.5);
  const paths=[[-1.8,.65,.062],[1.45,-.7,.043],[-1.35,.85,.072],[.8,.6,.036]];
  const [px,py,zoom]=paths[index%paths.length];
  return {opacity,scale:paused?1:1.035+zoom*(d+1)/2,x:paused?0:d*px,y:paused?0:d*py,foregroundX:paused?0:d*12,foregroundY:paused?0:-d*3};
 });
 return {progress:p.progress,position,active,frames};
}
