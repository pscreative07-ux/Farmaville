/** RC15 — calibrated coordinates in the original 883×1782 artwork. Never alters the source. */
export type RigPose={head:number;gazeX:number;gazeY:number;jaw:number;blink:number;breath:number};
export const bound=(n:number,min:number,max:number)=>Math.max(min,Math.min(max,n));
export function rigTarget(x:number,y:number,seconds:number,state:string,mouth:boolean|number,blink:boolean):RigPose{
 const gx=bound(x,-1,1),gy=bound(y,-1,1);
 return {head:gx*.024+(state==="listening"?-.012:0),gazeX:gx*.0048,gazeY:gy*.0025,jaw:state==="speaking"?bound(typeof mouth==="number"?(Number.isFinite(mouth)?mouth:0):mouth?1:0,0,1):0,blink:blink?1:0,breath:Math.sin(seconds*1.42)*.0017};
}
export function smoothRig(a:RigPose,b:RigPose,t:number):RigPose{
 const f=1-Math.exp(-bound(t,0,.15)*13);
 return {head:a.head+(b.head-a.head)*f,gazeX:a.gazeX+(b.gazeX-a.gazeX)*f,gazeY:a.gazeY+(b.gazeY-a.gazeY)*f,jaw:a.jaw+(b.jaw-a.jaw)*f,blink:a.blink+(b.blink-a.blink)*f,breath:a.breath+(b.breath-a.breath)*f};
}
export const neutralRig:RigPose={head:0,gazeX:0,gazeY:0,jaw:0,blink:0,breath:0};
export const vertexSource=`attribute vec2 a; varying vec2 uv; void main(){gl_Position=vec4(a,0.,1.);uv=vec2((a.x+1.)*.5,(1.-a.y)*.5);}`;
export const fragmentSource=`
precision mediump float;
varying vec2 uv;
uniform sampler2D tex;
uniform vec4 region;
uniform vec2 fit;
uniform vec4 motion;
uniform vec2 breathBlink;
float weight(vec2 p,vec2 c,vec2 r){return 1.-smoothstep(.25,1.,length((p-c)/r));}
void main(){
 vec2 c=(uv-.5)/fit+.5;
 if(c.x<0.||c.x>1.||c.y<0.||c.y>1.){gl_FragColor=vec4(0.);return;}
 vec2 p=region.xy+c*region.zw;
 // Inverse, continuous deformation across the neck; logo and hands remain in their original texture.
 float h=1.-smoothstep(.32,.405,p.y);
 vec2 pivot=vec2(.54,.365);
 vec2 d=(p-pivot)*vec2(1.,2.018);
 float a=-motion.x*h;
 mat2 rot=mat2(cos(a),sin(a),-sin(a),cos(a));
 vec2 q=pivot+(rot*d)/vec2(1.,2.018);
 q.y-=breathBlink.x*weight(p,vec2(.54,.52),vec2(.35,.20));
 // Two independent localized eye fields, bounded to the original eye sockets.
 vec2 e1=vec2(.445,.267),e2=vec2(.626,.263);
 float w1=weight(q,e1,vec2(.073,.044)),w2=weight(q,e2,vec2(.073,.044));
 q.x-=motion.y*(w1+w2);
 q.y-=motion.z*(w1+w2);
 q.y+=(q.y-e1.y)*breathBlink.y*.65*w1+(q.y-e2.y)*breathBlink.y*.65*w2;
 // Audio-driven continuous jaw/closed-mouth articulation, not phoneme-level lip sync.
 vec2 m=vec2(.544,.323);
 q.y-=(q.y-m.y)*motion.w*.55*weight(q,m,vec2(.085,.030));
 if(q.x<0.||q.x>1.||q.y<0.||q.y>1.){gl_FragColor=vec4(0.);return;}
 gl_FragColor=texture2D(tex,q);
}`;
