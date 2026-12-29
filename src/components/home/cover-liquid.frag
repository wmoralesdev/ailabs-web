// The liquid of the home's cover, live. The same work the videos were rendered from
// (ailabs-portada/arte/art.frag, outside this repo), with the pointer added: change both or they stop matching.
precision highp float; precision highp int; precision highp sampler2D;
layout(location=0) out vec4 O;
uniform vec2 uRes; uniform float uT, uI, uSh, uIsh, uCell; uniform sampler2D uNear; uniform int uPass; uniform vec4 uCam, uLook, uA, uB, uC, uD;
uniform vec4 uM; // loop: phase swing, travelling ripple, light swing, camera drift
uniform vec4 uE; // entrance: length of the flood (s), softness of its front, light sweep (rad), camera push
uniform vec4 uG; // entrance: start of the flood (s), its easing, how far the drops lean towards it, slosh
uniform vec4 uDrop[4]; // entrance: drops that wait ahead of the flood, on screen (x,y), depth, radius
uniform vec4 uF; // entrance: flood direction on screen (x,y), ripple surge, delay of the strands (s)
uniform sampler2D uPull; // how far each point of the screen has been dragged (xy), in screen heights
uniform vec4 uPtr;       // pointer on screen (x,y), how much the liquid swells under it, radius
uniform vec4 uTilt;      // pointer: turn of the lights (x,y), shift of the camera (x,y)
uniform vec2 uJit;       // place of this frame's sample inside the pixel
#define TAU 6.2831853
float T=0., I=1e3; vec3 cF, cR, cU, cO; // clock of this sample (radians of the loop, seconds of the entrance) and camera
// everything that is the same along a whole ray is worked out once, in clock()
vec3 gA, gB, gP, gS; float gR, gF; vec2 gX; mat2 gL, gM; vec4 gD[4]; vec3 gW[4]; bool gIn;
float rise(float a, float b, float k){ return 1.-pow(1.-clamp((I-a)/(b-a),0.,1.),k); }
mat2 rot(float a){ float c=cos(a),s=sin(a); return mat2(c,-s,s,c); }

bool gFine=false; // smooth lookup, for normals: the plain one would show the grid of the texture
vec2 onScreen(vec3 p, out float k){ vec3 v=p-cO; k=max(dot(v,cF),.2)/uCam.w; return vec2(dot(v,cR),dot(v,cU))/k; }
vec2 pulled(vec2 s){
  vec2 uv=s*vec2(uRes.y/uRes.x,1.)+.5; if(!gFine) return textureLod(uPull,uv,0.).xy;
  vec2 n=vec2(textureSize(uPull,0)), q=uv*n-.5, f=fract(q); q-=f;
  vec2 f2=f*f, f3=f2*f, w0=(1.-3.*f+3.*f2-f3)/6., w1=(4.-6.*f2+3.*f3)/6., w3=f3/6., w2=1.-w0-w1-w3, a=w0+w1, b=w2+w3;
  vec2 A=(q-.5+w1/a)/n, B=(q+1.5+w3/b)/n;
  return (textureLod(uPull,A,0.).xy*a.x+textureLod(uPull,vec2(B.x,A.y),0.).xy*b.x)*a.y+(textureLod(uPull,vec2(A.x,B.y),0.).xy*a.x+textureLod(uPull,B,0.).xy*b.x)*b.y;
}
vec3 warp(vec3 p){
  { float k; vec2 s=pulled(onScreen(p,k)); p-=(cR*s.x+cU*s.y)*k; } // the liquid goes where the pointer dragged it
  p+=gS;
  p+=.55*sin(p.yzx*vec3(.8,.7,.9)+gA);
  p+=.26*sin(p.zxy*vec3(1.7,1.9,1.5)+gB);
  p+=gR*sin(p.zxy*vec3(2.3,2.0,2.6)+gP); // waves that travel, a whole number of them per loop
  return p;
}
float body(vec3 q){ // folded, necked volumes
  vec3 g=q*uB.x; return (dot(sin(g),cos(g.zxy))+uB.y)/uB.x*.62;
}
// the entrance, in screen units (height = 1): x runs with the flood, y across it
vec2 along(vec3 v){ vec2 s=vec2(dot(v,cR),dot(v,cU))/max(dot(v,cF),.2)*uCam.w; return vec2(dot(s,gX),dot(s,vec2(-gX.y,gX.x))); }
float dry(vec3 p){ // 0 where the flood has passed, 1 where there is still nothing; the long, soft tail keeps the reflections from creasing
  vec2 a=along(p-cO); float w=uE.y, k=(a.x-w*(.30*sin(a.y*4.1+.9+I*1.5)+.10*sin(a.y*9.3+2.1-I*2.2))-gF)/w+1.; k=clamp(k,0.,1.); k*=k; return k*k*(3.-2.*k);
}
float smin(float a, float b, float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*h*k/6.; }
float map(vec3 p){
  float d=body(warp(p));
  { float k; vec2 s=(onScreen(p,k)-uPtr.xy)/uPtr.w; d-=uPtr.z*k*exp(-dot(s,s)); }
  if(!gIn) return d;
  d+=dry(p)*1.25/uB.x*.62;
  for(int i=0;i<4;i++){ if(gD[i].w<.002) continue; vec3 v=p-gD[i].xyz; float b=length(v); v/=max(b,1e-3);
    float r=gD[i].w*(1.+gW[i].x*sin(gW[i].y+dot(v,cR)*2.4)+.035*sin(gW[i].z+dot(v,cU)*3.));
    d=smin(d,(b-r)*.85,.42*clamp(r/.08,.02,1.)); }
  return d;
}
void clock(){
  float late=uE.x*1.15; gIn=I<uE.x;
  gA=vec3(0.,1.7,3.1)+uA.x+uM.x*vec3(.35,.3,.25)*sin(T+vec3(0.,2.,4.));
  gB=vec3(2.2,.4,5.1)+uA.y+uM.x*vec3(.4,.35,.3)*sin(T+vec3(1.,3.,5.));
  gP=vec3(.7,2.9,4.4)-T*vec3(1.,1.,2.); gR=uM.y*(1.+uF.z*(1.-rise(0.,late,2.)));
  gS=I<late?uG.w*(1.-rise(0.,late,2.4))*vec3(sin(I*2.6),cos(I*2.1),sin(I*2.3+1.)):vec3(0.); // the body swings and settles
  gL=rot(uM.z*sin(T+.6)+uE.z*(1.-rise(0.,uE.x*1.1,2.6))+uTilt.x); gM=rot(uM.z*.6*sin(T+2.4)+uTilt.y); // the lights turn: a slow swing, and a sweep in the entrance
  gX=normalize(uF.xy); float R=.5*dot(abs(gX),vec2(uRes.x/uRes.y,1.)); gF=mix(-R-.08,R+uE.y*1.35,rise(uG.x,uE.x,uG.y)); // edge of the flood
  if(gIn) for(int i=0;i<4;i++){ vec4 q=uDrop[i]; float fi=float(i), t=I-.04-.13*fi, e=clamp(t/.7,0.,1.), x=dot(q.xy,gX);
    float on=(1.-exp(-6.5*e)*cos(8.5*e))*smoothstep(0.,.12,t); // a drop that forms with a little spring
    vec2 s=q.xy-gX*(uG.z*smoothstep(-.42,.12,gF-x)-.03*t)+.008*sin(I*vec2(2.1,1.7)+fi*2.); // it leans towards the wave that is coming
    gD[i]=vec4(cO+(cF*uCam.w+cR*s.x+cU*s.y)/uCam.w*q.z, q.w*on*(1.-smoothstep(x+uE.y*.40,x+uE.y*1.05,gF)));
    gW[i]=vec3(.05*exp(-1.4*max(t,0.)),I*7.+fi*2.,I*4.6); }
}
vec3 nrm(vec3 p){ vec2 e=vec2(.0012,-.0012); return normalize(e.xyy*map(p+e.xyy)+e.yyx*map(p+e.yyx)+e.yxy*map(p+e.yxy)+e.xxx*map(p+e.xxx)); }
// marbling: a field whose level lines run with the folds
float vein(vec3 p){ vec3 q=warp(p); q+=.62*sin(q.yzx*1.25+uA.z); q+=.30*sin(q.zxy*2.3+1.3+uA.z); q+=.05*sin(q.yzx*6.1+.7); return q.x*.75+q.y*.95-q.z*.45; }
float h1(float x){ return fract(sin(x*12.9898+4.1)*43758.5453); }
float plate(vec3 d, vec3 L, vec2 h, float s){ L=normalize(L); float a=dot(d,L); if(a<=.02) return 0.; vec3 U=normalize(cross(vec3(0.,1.,.001),L)),V=cross(L,U); vec2 q=abs(vec2(dot(d,U),dot(d,V))/a); vec2 e=smoothstep(h+s,max(h-s,0.),q); return e.x*e.y; }
vec3 turn(vec3 d){ d.xz*=gL; d.yz*=gM; return d; }
vec3 sky(vec3 d, float s){ // long soft lights in a black room; s widens them for the softer coat
  d=turn(d); vec3 c=vec3(0.);
  c+=vec3(.44,.56,1.00)*3.4*plate(d,vec3(.70,.95,.30),vec2(1.35,.24),.13+s);
  c+=vec3(.30,.17,1.00)*3.0*plate(d,vec3(-1.,.30,.20),vec2(.26,1.5),.17+s);
  c+=vec3(.76,.45,1.00)*2.5*plate(d,vec3(.30,-1.,.30),vec2(1.6,.26),.15+s);
  c+=vec3(.50,.36,1.00)*1.5*plate(d,vec3(.15,.1,1.),vec2(.09,1.1),.10+s);
  c+=vec3(.04,.03,.14)*(.5+.5*d.y);
  return c;
}
vec3 glint(vec3 d){ // narrow lights only the wet coat can see: a bright core that thins out along its length
  d=turn(d); vec3 L=normalize(vec3(.55,.80,.62)); float x=dot(d,normalize(cross(vec3(0.,1.,0.),L)));
  vec3 c=vec3(.84,.84,1.)*plate(d,L,vec2(1.2,.012),.05)*exp(-5.*x*x);
  L=normalize(vec3(-.72,.42,.60)); return c+vec3(.72,.60,1.)*.6*plate(d,L,vec2(.012,1.2),.05)*exp(-4.*d.y*d.y);
}
float march(vec3 o, vec3 d, float t, float tm, float sg, float k){ for(int i=0;i<170;i++){ float h=map(o+d*t)*sg; if(h<.0009*(1.+t*.3)) return t; t+=h*k; if(t>tm) break; } return -1.; }
float inside(vec3 o, vec3 d){ // the way out through the liquid; it only tints, so a few long steps are enough
  float t=.03; for(int i=0;i<18;i++){ float h=-map(o+d*t); if(h<.004||t>5.) break; t+=h*1.5+.004; } return t; }
void main(){
  T=uT*TAU; I=uI;
  vec2 uv=(gl_FragCoord.xy+uJit-.5*uRes)/uRes.y; if(uD.x>.5) uv.x=-uv.x;
  vec3 ro=uCam.xyz, ta=uLook.xyz, f=normalize(ta-ro), r=normalize(cross(f,vec3(0.,1.,0.))), u=cross(r,f);
  { float push=uE.w*(1.-rise(0.,uE.x*1.15,2.6)); ro+=(r*sin(T)+u*.6*sin(T+1.9))*uM.w-f*push+(r*(uD.x>.5?-1.:1.)*uTilt.z+u*uTilt.w); f=normalize(ta-ro); r=normalize(cross(f,vec3(0.,1.,0.))); u=cross(r,f); }
  { float c=cos(uLook.w), s=sin(uLook.w); cO=ro; cF=f; cR=(r*c+u*s)*(uD.x>.5?-1.:1.); cU=-r*s+u*c; } // axes of the screen, for the flood
  clock();
  if(uCell>.5){ // coarse pass: walk a cone as wide as one cell, the lens and the shutter; stop as soon as anything could be inside
    uv=(gl_FragCoord.xy-.5*uRes)/uRes.y; if(uD.x>.5) uv.x=-uv.x; uv=rot(uLook.w)*uv; vec3 rd=normalize(f*uCam.w+r*uv.x+u*uv.y); float t=.02, zf=dot(rd,f);
    for(int i=0;i<200;i++){ float h=map(ro+rd*t), R=t*zf*(.75/uRes.y)/uCam.w*1.25+uC.y*abs(1.-t*zf/uC.x)*1.05+.012; if(h<R||t>14.) break; t+=max((h-R)*.8,.004); } O=vec4(t); return; }
  float t0=max(texelFetch(uNear,ivec2(gl_FragCoord.xy/8.),0).r-.03,0.);
  uv=rot(uLook.w)*uv; vec3 rd=normalize(f*uCam.w+r*uv.x+u*uv.y);
  
  vec3 col=vec3(0.);
  float t=march(ro,rd,t0,14.,1.,.82);
  if(t>0.){
    gFine=true; vec3 p=ro+rd*t, n0=nrm(p);
    float v=vein(p), k=uC.z; vec3 e=vec3(.003,0.,0.); vec3 gv=vec3(vein(p+e.xyy)-v,vein(p+e.yxy)-v,vein(p+e.yyx)-v)/.003; gv-=n0*dot(gv,n0); float gl=length(gv)+1e-4; gFine=false;
    float mask=smoothstep(-.35,.75,sin(v*1.35+uA.w)+.3*sin(p.x*1.3+p.y*.8));
    // strands: every level line has its own weight and colour
    float ph=v*k+T/TAU*uD.y, id=floor(ph), fr=ph-id-.5; id=mod(id,max(uD.y,1.)); float h=h1(id), h2=h1(id+71.); float w=mix(.05,.22,h*h); float px=k*gl*t*1.1/uRes.y; w=max(w,px*.8);
    float st=smoothstep(w,0.,abs(fr))*mix(.15,1.,h2*h2)*mask*clamp(.22/px,0.,1.);
    float rw=max(w*1.5,.12), rx=fr/rw; vec3 n=normalize(n0-gv/gl*rx*exp(-rx*rx*1.6)*uC.w*mask*h2*smoothstep(.30,.06,px));
    float c0=clamp(-dot(n,rd),0.,1.), F=.04+.96*pow(1.-c0,5.);
    col+=sky(reflect(rd,n),.0)*F*2.4+glint(reflect(rd,normalize(mix(n0,n,.22))))*uD.z*F*2.4;
    float ao=clamp(map(p+n0*.22)/.17,0.,1.)*clamp(map(p+n0*.75)/.5,.12,1.); ao=mix(ao,1.,.12);
    vec3 rr=reflect(rd,n0); vec3 base=mix(vec3(.030,.050,.36),vec3(.24,.095,.62),smoothstep(-.6,.9,sin(v*.8+1.+uA.w)));
    vec3 sheen=sky(rr,.36)*ao; col+=sheen*base*.78;
    vec3 rf=refract(rd,n0,1./1.3); { float ti=inside(p-n0*.012,rf); if(ti<0.) ti=5.; vec3 p2=p+rf*ti, n2=-nrm(p2); vec3 ex=refract(rf,n2,1.3); if(dot(ex,ex)<.01) ex=reflect(rf,n2);
      vec3 ab=exp(-ti*vec3(1.05,1.9,.72)); col+=(1.-F)*ab*sky(ex,.12)*vec3(.95,.8,.62); }
    vec3 sc=h<.33?vec3(.20,.22,1.):h<.70?vec3(.50,.24,1.):vec3(.88,.50,1.);
    col+=st*sc*(.035+.9*dot(sheen,vec3(.22,.2,.24)))*uB.w*rise(uF.w,uE.x*1.15,1.6);
    col*=exp(-max(t-uC.x-1.,0.)*.25);
  }
  O=vec4(col/(1.+max(col.r,max(col.g,col.b))),1.); // squeezed, so one bright sample does not flicker
}
