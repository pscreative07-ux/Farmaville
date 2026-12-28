import { visionImages } from "./cinematic-vision.ts";
export const filmScenes=[
 {id:"chegada",label:"Farmaville",heading:"Cuidado de perto.",body:"Sua farmácia em Anápolis. Encontre os produtos de que você precisa e converse com a nossa equipe.",image:visionImages.arrival,mobile:visionImages.mobile,group:"TODOS",category:"Catálogo completo",action:"Explorar catálogo"},
 {id:"familia",label:"Bebê e família",heading:"Cuidado em cada fase.",body:"Conheça a linha infantil e os produtos de higiene para cada fase da rotina.",image:"/farmaville/vision/family-wide.webp",mobile:visionImages.family,group:"BEBE",category:"Bebê e criança",action:"Explorar linha infantil"},
 {id:"beleza",label:"Beleza e bem-estar",heading:"Um momento para você.",body:"Descubra a seleção de perfumaria e cuidado pessoal da Farmaville.",image:"/farmaville/vision/beauty-wide.webp",mobile:visionImages.beauty,group:"PERFUMARIA",category:"Beleza e perfumaria",action:"Explorar perfumaria"},
] as const;
export const clampFilm=(v:number)=>Math.min(1,Math.max(0,Number.isFinite(v)?v:0));
/** Continuous scene position, with a bounded overlap. No animation timer is needed. */
export function filmPosition(progress:number, count=filmScenes.length){
 const p=clampFilm(progress);
 const position=p*Math.max(0,count-1);
 const active=Math.round(position);
 return {progress:p,position,active,local:position-active};
}
export function sceneOpacity(position:number,index:number){
 return 1-clampFilm(Math.abs(position-index));
}
