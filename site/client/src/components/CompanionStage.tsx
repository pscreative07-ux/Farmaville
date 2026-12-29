import {ArrowRight, Compass} from "lucide-react";
import LivingMascot from "./LivingMascot";
import {mascotFrame,type CharacterMood,type MascotState} from "@/lib/mascot-expression";
type Props={mood:CharacterMood;state:MascotState;status:string;section:string;onExplore:()=>void;speaking:boolean;recording?:boolean;motion:boolean;mouth:boolean|number;blink:boolean};
export default function CompanionStage({mood,state,status,section,onExplore,speaking,recording=false,motion,mouth,blink}:Props){
 const face=mascotFrame(state,mood,motion,typeof mouth==="number"?mouth>.42:mouth,blink);
 return <div className="living-stage rc14-stage" data-state={state} data-jaw={typeof mouth==="number"?mouth.toFixed(2):mouth?"1.00":"0.00"}>
  <div className="living-portrait" aria-hidden="true"><span className="living-halo"/><LivingMascot mode="face" face={face} state={state} motion={motion} mouth={mouth} blink={blink} className="living-face"/><span className="living-orbit"/>{(speaking||state==="listening"||state==="thinking")&&<div className="living-wave"><i/><i/><i/><i/><i/></div>}</div>
  <div className="living-copy"><span className="living-status" role="status"><span/>{status}</span><strong>{state==="listening"?"Pode falar.":state==="thinking"?"Um momento…":state==="speaking"?(recording?"Ouça minha gravação.":"Estou respondendo."):state==="celebrating"?"Tudo certo!":mood==="preocupado"?"Vamos com cuidado.":"Oi! Eu sou seu guia."}</strong><button type="button" className="living-location" onClick={onExplore}><Compass size={14}/> {section}<ArrowRight size={13}/></button></div>
 </div>
}
