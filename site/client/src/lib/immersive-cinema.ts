import {realityScenes} from "./cinematic-reality.ts";
export const cinemaChapters = [
 {scene:realityScenes[0],name:"Atendimento",title:"Cuidado de verdade.",body:"Da equipe ao balcão, conheça o espaço onde cuidamos de você.",photo:"/farmaville/real/medicamentos.webp",alt:"Prateleiras e balcão reais da Farmaville",links:[["MEDICAMENTOS","Medicamentos"],["VITAMINAS_SUPLEMENTOS","Vitaminas e suplementos"]]},
 {scene:realityScenes[1],name:"Beleza",title:"Seu tempo. Seu cuidado.",body:"Explore os corredores de perfumaria, higiene e proteção solar.",photo:"/farmaville/real/bebe-beleza.webp",alt:"Exposição real de higiene e proteção solar",links:[["PERFUMARIA","Beleza e perfumaria"],["LIMPEZA","Limpeza"]]},
 {scene:realityScenes[2],name:"Família",title:"Ao lado de cada fase.",body:"Conheça a linha bebê e encontre itens para a rotina da família.",photo:"/farmaville/real/bebe-beleza.webp",alt:"Linha bebê e fraldas na Farmaville",links:[["BEBE","Bebê e criança"]]},
] as const;
export const cinemaIndex=(progress:number)=>Math.round(Math.min(1,Math.max(0,Number.isFinite(progress)?progress:0))*(cinemaChapters.length-1));
