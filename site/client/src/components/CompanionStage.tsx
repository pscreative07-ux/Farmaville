import Character, {type CharacterMood} from "./Character";
import {ArrowRight, Compass} from "lucide-react";
type Props={mood:CharacterMood;status:string;section:string;onExplore:()=>void;speaking:boolean;motion:boolean;mouth:boolean;blink:boolean};
export default function CompanionStage({mood,status,section,onExplore,speaking,motion,mouth,blink}:Props){
 const face=speaking?(motion?(mouth?"entusiasmado":"sorriso"):"entusiasmado"):blink&&motion?"piscadela":mood;
 return <div className="living-stage"><div className="living-portrait" aria-hidden="true"><span className="living-halo"/><Character mood={face} className="living-face"/><span className="living-orbit"/>{speaking&&<div className="living-wave"><i/><i/><i/><i/><i/></div>}</div><div className="living-copy"><span className="living-status"><span/>{status}</span><strong>Oi! Eu sou seu guia.</strong><button type="button" className="living-location" onClick={onExplore}><Compass size={14}/> {section}<ArrowRight size={13}/></button></div></div>
}
