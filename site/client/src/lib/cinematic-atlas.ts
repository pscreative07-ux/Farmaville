import { collections } from "./masterpiece-catalog.ts";

/** All imagery is thematic editorial, never a claim about a specific SKU. */
export const atlasCollections = [
 {id:"pele",title:"Pele, luz e proteção.",description:"Encontre os itens de pele e proteção cadastrados na Farmaville.",image:"/farmaville/vision/atlas-pele.webp",tone:"mineral",collection:collections[0],question:"protetor solar"},
 {id:"higiene",title:"O essencial, todos os dias.",description:"Descubra a seleção de higiene pessoal do catálogo.",image:"/farmaville/vision/atlas-higiene.webp",tone:"ivory",collection:collections[1],question:"sabonete"},
 {id:"cabelo",title:"Um instante para você.",description:"Explore os produtos cadastrados para sua rotina capilar.",image:"/farmaville/vision/atlas-cabelo.webp",tone:"deep",collection:collections[2],question:"shampoo"},
 {id:"familia",title:"Cuidado que acompanha.",description:"Conheça os itens de cuidado para a família.",image:"/farmaville/vision/atlas-familia.webp",tone:"warm",collection:collections[3],question:"fralda"},
] as const;
export type AtlasContext = typeof atlasCollections[number]["id"];
export const atlasGuideEvent="farmaville:atlas-guide";
export const getAtlasContext=(value:unknown)=>atlasCollections.find(c=>c.id===value);
export type AtlasSelection={id:AtlasContext;code:string};
export function getAtlasSelection(value:unknown):AtlasSelection|undefined{
  if(!value||typeof value!=="object")return;
  const v=value as {id?:unknown;code?:unknown},context=getAtlasContext(v.id);
  if(!context||typeof v.code!=="string"||!(context.collection.codes as readonly string[]).includes(v.code))return;
  return {id:context.id,code:v.code};
}
export const clampAtlas=(n:number,min=-1,max=1)=>Math.min(max,Math.max(min,Number.isFinite(n)?n:0));
export function cameraFrame(progress:number,x:number,y:number,disabled=false){
  if(disabled)return {scale:1,x:0,y:0,focus:0};
  const p=clampAtlas(progress,0,1);
  const e=p*p*(3-2*p);
  return {scale:1.045+e*.075,x:clampAtlas(x)*1.25-e*1.2,y:clampAtlas(y)*.8+e*.6,focus:e};
}
export function galleryIndex(index:number,length:number){
  if(!Number.isInteger(length)||length<1)return 0;
  return ((Math.trunc(Number.isFinite(index)?index:0)%length)+length)%length;
}
