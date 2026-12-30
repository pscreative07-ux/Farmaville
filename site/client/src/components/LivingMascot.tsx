import {useEffect,useRef} from "react";
import MascotRig from "./MascotRig";
import {MASCOT_ROOT, type MascotFace, type MascotState} from "@/lib/mascot-expression";
type Props={mode:"body"|"face";face?:MascotFace;state?:MascotState;motion:boolean;mouth?:boolean|number;blink?:boolean;className?:string;label?:string;priority?:boolean};
const clamp=(x:number)=>Math.max(-1,Math.min(1,x));

/** 2D attention: only the whole approved illustration moves, never the pixels of the face or emblem. */
export default function LivingMascot({mode,face="avatar",state="idle",motion,mouth=false,blink=false,className="",label="",priority=false}:Props){
 const root=useRef<HTMLSpanElement>(null);
 useEffect(()=>{
  const node=root.current;if(!node)return;
  const media=window.matchMedia("(prefers-reduced-motion: reduce)");
  const hover=window.matchMedia("(hover: hover) and (pointer: fine)");
  let frame=0;let x=0,y=0;let inView=true;
  const reset=()=>{node.style.setProperty("--look-x","0");node.style.setProperty("--look-y","0")};
  const update=()=>{frame=0;if(!motion||media.matches||!hover.matches||!inView){reset();return}
   const rect=node.getBoundingClientRect();const dx=x-(rect.left+rect.width/2),dy=y-(rect.top+rect.height/2);
   const d=Math.hypot(dx,dy);const fade=Math.max(0,1-d/1050);
   node.style.setProperty("--look-x",(clamp(dx/240)*fade).toFixed(3));
   node.style.setProperty("--look-y",(clamp(dy/180)*fade).toFixed(3));
  };
  const move=(e:PointerEvent)=>{if(e.pointerType==="touch"||!motion||media.matches||!hover.matches||!inView)return;x=e.clientX;y=e.clientY;if(!frame)frame=requestAnimationFrame(update)};
  const observer=typeof IntersectionObserver!=="undefined"?new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;if(!inView)reset()}):null;
  observer?.observe(node);
  if(motion){window.addEventListener("pointermove",move,{passive:true});document.documentElement.addEventListener("pointerleave",reset);media.addEventListener("change",reset)}
  return()=>{cancelAnimationFrame(frame);window.removeEventListener("pointermove",move);document.documentElement.removeEventListener("pointerleave",reset);media.removeEventListener("change",reset);observer?.disconnect();reset()};
 },[motion]);
 return <span ref={root} className={`rc14-mascot rc14-mascot-${mode} ${motion?"rc14-motion":""} ${className}`} data-mascot-state={state} data-mascot-face={mode==="face"?face:undefined} role={label?"img":undefined} aria-label={label||undefined} aria-hidden={label?undefined:true}>
  <span className="rc14-mascot-look"><img src={MASCOT_ROOT+(mode==="body"?"official":face)+".webp"} alt="" decoding="async" loading={priority||mode==="face"?"eager":"lazy"} fetchPriority={priority?"high":undefined} draggable={false} className="rc14-mascot-image"/></span>
  {motion&&(mode==="body"||["avatar","sorriso","atencao","confiante"].includes(face)||state==="speaking"&&face!=="preocupado")&&<MascotRig tracker={root} mode={mode} state={state} mouth={mouth} blink={blink}/>}
 </span>;
}
