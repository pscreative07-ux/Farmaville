import {useEffect,useRef,type RefObject} from "react";
import {fragmentSource,vertexSource,neutralRig,rigTarget,smoothRig} from "@/lib/mascot-rig";
import {MASCOT_ROOT,type MascotState} from "@/lib/mascot-expression";
type Props={tracker:RefObject<HTMLSpanElement|null>;mode:"body"|"face";state:MascotState;mouth:boolean|number;blink:boolean};
export default function MascotRig({tracker,mode,state,mouth,blink}:Props){
 const canvas=useRef<HTMLCanvasElement>(null);
 const live=useRef({state,mouth,blink});live.current={state,mouth,blink};
 useEffect(()=>{
  const node=canvas.current,root=tracker.current;if(!node||!root)return;
  let gl:WebGLRenderingContext|null=null,program:WebGLProgram|null=null,buffer:WebGLBuffer|null=null,texture:WebGLTexture|null=null;
  let raf=0,disposed=false,ready=false,visible=true,last=0,pose=neutralRig;
  const media=window.matchMedia("(prefers-reduced-motion: reduce)");
  const fallback=()=>{node.dataset.renderer="fallback";root.classList.remove("rc15-rig-ready")};
  const shader=(kind:number,source:string)=>{const s=gl!.createShader(kind);if(!s)throw Error("shader");gl!.shaderSource(s,source);gl!.compileShader(s);if(!gl!.getShaderParameter(s,gl!.COMPILE_STATUS)){gl!.deleteShader(s);throw Error("compile")};return s};
  const draw=(now:number)=>{
   raf=0;if(disposed||!ready||!gl||!program||!visible||document.hidden||media.matches)return;
   if(now-last<40){raf=requestAnimationFrame(draw);return}
   const dt=last?Math.min(.15,(now-last)/1000):.04;last=now;
   const rect=root.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,1.5),w=Math.max(1,Math.min(720,Math.round(rect.width*dpr))),h=Math.max(1,Math.min(1000,Math.round(rect.height*dpr)));
   if(node.width!==w||node.height!==h){node.width=w;node.height=h;gl.viewport(0,0,w,h)}
   const x=Number(root.style.getPropertyValue("--look-x"))||0,y=Number(root.style.getPropertyValue("--look-y"))||0;
   const b=live.current;pose=smoothRig(pose,rigTarget(x,y,now/1000,b.state,b.mouth,b.blink),dt);
   const region=mode==="body"?[0,0,1,1]:[113/883,0,650/883,670/1782];
   const ratio=mode==="body"?883/1782:650/670;
   const fitX=Math.min(1,ratio/(w/h)),fitY=Math.min(1,(w/h)/ratio);
   gl.uniform4f(gl.getUniformLocation(program,"region"),region[0],region[1],region[2],region[3]);
   gl.uniform2f(gl.getUniformLocation(program,"fit"),fitX,fitY);
   gl.uniform4f(gl.getUniformLocation(program,"motion"),pose.head,pose.gazeX,pose.gazeY,pose.jaw);
   gl.uniform2f(gl.getUniformLocation(program,"breathBlink"),pose.breath,pose.blink);
   gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
   node.dataset.renderer="webgl";root.classList.add("rc15-rig-ready");
   raf=requestAnimationFrame(draw);
  };
  const schedule=()=>{if(ready&&!raf&&visible&&!document.hidden&&!media.matches)raf=requestAnimationFrame(draw)};
  const pause=()=>{cancelAnimationFrame(raf);raf=0;last=0};
  const visibility=()=>{if(document.hidden||media.matches){pause();fallback()}else schedule()};
  const lost=(e:Event)=>{e.preventDefault();pause();ready=false;fallback()};
  node.dataset.renderer="loading";
  const image=new Image();
  let observer:IntersectionObserver|null=null;
  try{
   if(media.matches)throw Error("reduced motion");
   gl=node.getContext("webgl",{alpha:true,premultipliedAlpha:false,antialias:false,preserveDrawingBuffer:false,powerPreference:"low-power"});
   if(!gl)throw Error("WebGL unavailable");
   const vs=shader(gl.VERTEX_SHADER,vertexSource),fs=shader(gl.FRAGMENT_SHADER,fragmentSource);
   program=gl.createProgram();if(!program)throw Error("program");gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);gl.deleteShader(vs);gl.deleteShader(fs);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error("link");
   gl.useProgram(program);buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);const a=gl.getAttribLocation(program,"a");gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
   texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
   image.onload=()=>{if(disposed||!gl)return;try{gl.bindTexture(gl.TEXTURE_2D,texture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);ready=true;schedule()}catch{fallback()}};
   image.onerror=fallback;image.src=MASCOT_ROOT+"official.webp";
   observer=new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible)schedule();else pause()});observer.observe(root);
   document.addEventListener("visibilitychange",visibility);media.addEventListener("change",visibility);node.addEventListener("webglcontextlost",lost);
  }catch{fallback()}
  return()=>{disposed=true;pause();observer?.disconnect();document.removeEventListener("visibilitychange",visibility);media.removeEventListener("change",visibility);node.removeEventListener("webglcontextlost",lost);image.onload=null;image.onerror=null;fallback();if(gl){gl.deleteTexture(texture);gl.deleteBuffer(buffer);gl.deleteProgram(program)}};
 },[tracker,mode]);
 return <canvas ref={canvas} className="rc15-rig" aria-hidden="true"/>;
}
