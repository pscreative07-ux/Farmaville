const media="/farmaville/reality/";
export const realityScenes = [
 {id:"welcome",title:"Por dentro da Farmaville.",label:"A loja e o atendimento",description:"Conheça o balcão e os corredores onde nossa equipe atende você, em Anápolis.",group:"TODOS",category:"Catálogo completo",action:"Explorar catálogo",source:2,start:12,duration:7},
 {id:"beauty",title:"O cuidado nos pequenos detalhes.",label:"Beleza e perfumaria",description:"Passeie pelas prateleiras de proteção solar, higiene e cuidados pessoais.",group:"PERFUMARIA",category:"Beleza e perfumaria",action:"Explorar perfumaria",source:1,start:7.5,duration:6},
 {id:"family",title:"Atenção em cada fase.",label:"Cuidados para a família",description:"Conheça mais um ângulo dos corredores e explore os produtos de cuidado da família.",group:"BEBE",category:"Bebê e criança",action:"Explorar linha infantil",source:2,start:25,duration:6},
] as const;
export type RealityScene=typeof realityScenes[number];
export function realityMedia(scene:RealityScene){return {poster:media+scene.id+".webp",mp4:media+scene.id+".mp4",webm:media+scene.id+".webm"}}
export function nearestRealityChapter(centers:number[],target:number){if(!centers.length)return 0;return centers.reduce((best,center,i)=>Math.abs(center-target)<Math.abs(centers[best]-target)?i:best,0)}
