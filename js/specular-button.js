"use strict";

function hexToRGB(h){return[parseInt(h.slice(1,3),16)/255,parseInt(h.slice(3,5),16)/255,parseInt(h.slice(5,7),16)/255]}

function createShader(gl,type,src){
  const s=gl.createShader(type);
  gl.shaderSource(s,src);
  gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){console.error("Shader err:",gl.getShaderInfoLog(s));gl.deleteShader(s);return null}
  return s
}

function createProgram(gl,vert,frag){
  const vs=createShader(gl,gl.VERTEX_SHADER,vert),fs=createShader(gl,gl.FRAGMENT_SHADER,frag);
  if(!vs||!fs) return null;
  const p=gl.createProgram();
  gl.attachShader(p,vs);gl.attachShader(p,fs);gl.linkProgram(p);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS)){console.error("Program err:",gl.getProgramInfoLog(p));return null}
  return p
}

function initSpecularButton(btn){
  const fx=btn.querySelector(".specular-button__fx");
  if(!fx) return;

  const props={
    radius:+btn.dataset.sbRadius||18,
    tint:btn.dataset.sbTint||"#ffffff",
    lineColor:btn.dataset.sbLineColor||"#ffffff",
    baseColor:btn.dataset.sbBaseColor||"#525252",
    intensity:+btn.dataset.sbIntensity||1,
    shineSize:+btn.dataset.sbShineSize||10,
    shineFade:+btn.dataset.sbShineFade||40,
    thickness:+btn.dataset.sbThickness||1,
    speed:+btn.dataset.sbSpeed||.35,
    followMouse:btn.dataset.sbFollowMouse!=="false",
    proximity:+btn.dataset.sbProximity||250,
    autoAnimate:btn.dataset.sbAutoAnimate==="true"
  };

  const PAD=20,dpr=window.devicePixelRatio||1;

  const VERT="#version 300 es\nin vec2 position;void main(){gl_Position=vec4(position,0,1);}";

  const FRAG=[
    "#version 300 es","precision highp float;",
    "uniform vec2 uCenter,uHalfSize;",
    "uniform float uRadius,uAngle,uPx,uIntensity,uShineSize,uShineFade,uThickness,uBaseWidth;",
    "uniform vec3 uLineColor,uBaseColor;",
    "out vec4 fragColor;",
    "float sd(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}",
    "float gauss(float d,float s){float x=d/(s+1e-6);float k=mix(1.,1.6,smoothstep(0.,1.5,x));return exp(-k*x*x);}",
    "void main(){",
    "vec2 p=gl_FragCoord.xy-uCenter;",
    "float d=sd(p,uHalfSize,uRadius);",
    "vec2 L=vec2(cos(uAngle),sin(uAngle));",
    "float base=(1.-smoothstep(0.,uBaseWidth,abs(d)))*.45;",
    "vec2 nE=normalize(p/(uHalfSize*uHalfSize)+1e-6);",
    "float phi=acos(clamp(abs(dot(nE,L)),0.,1.));",
    "float rim=1.-smoothstep(uShineSize-uShineFade,uShineSize+uShineFade+1e-4,phi);",
    "float ln=gauss(d,uThickness);",
    "float ec=1.-smoothstep(.5*uPx,3.*uPx,abs(d));",
    "float hi=ln*rim*ec*uIntensity;",
    "vec3 col=uBaseColor*base+uLineColor*hi;",
    "float a=clamp(base+hi,0.,1.);",
    "fragColor=vec4(col,a);",
    "}"
  ].join("\n");

  const c=document.createElement("canvas");
  c.style.display="block";c.style.width="100%";c.style.height="100%";
  fx.appendChild(c);

  const gl=c.getContext("webgl2",{alpha:true,premultipliedAlpha:true,antialias:true});
  if(!gl) return;
  gl.clearColor(0,0,0,0);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);

  const verts=new Float32Array([-1,-1,3,-1,-1,3]);
  const vao=gl.createVertexArray();gl.bindVertexArray(vao);
  const vbo=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vbo);
  gl.bufferData(gl.ARRAY_BUFFER,verts,gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  gl.bindVertexArray(null);

  const prog=createProgram(gl,VERT,FRAG);
  if(!prog) return;

  const U={},names=["uCenter","uHalfSize","uRadius","uAngle","uPx","uLineColor","uBaseColor","uIntensity","uShineSize","uShineFade","uThickness","uBaseWidth"];
  names.forEach(n=>{U[n]=gl.getUniformLocation(prog,n)});

  let sw=1,sh=1;
  function resize(){
    const r=btn.getBoundingClientRect(),w=r.width,h=r.height;
    sw=w;sh=h;
    c.width=(w+PAD*2)*dpr;c.height=(h+PAD*2)*dpr;
    gl.viewport(0,0,c.width,c.height);
    gl.useProgram(prog);
    gl.uniform2f(U.uCenter,(PAD+w/2)*dpr,(PAD+h/2)*dpr);
    gl.uniform2f(U.uHalfSize,(w/2)*dpr,(h/2)*dpr);
    gl.uniform1f(U.uPx,dpr);gl.uniform1f(U.uBaseWidth,dpr)
  }
  const ro=new ResizeObserver(resize);ro.observe(btn);resize();

  let ptrAngle=null,proxT=0;
  function onMove(e){
    const r=btn.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
    const dx=Math.max(r.left-e.clientX,0,e.clientX-r.right),dy=Math.max(r.top-e.clientY,0,e.clientY-r.bottom),dist=Math.hypot(dx,dy);
    if(dist===0){
      const nx=(e.clientX-cx)/(r.width/2),ny=(cy-e.clientY)/(r.height/2);
      ptrAngle=Math.atan2(2/r.height,-2/r.width)+nx*.3+ny*.15
    }else ptrAngle=Math.atan2(cy-e.clientY,e.clientX-cx);
    const t=Math.max(0,1-dist/Math.max(props.proximity,1));proxT=t*t*(3-2*t)
  }
  window.addEventListener("pointermove",onMove);

  let angle=2.4,idleAngle=2.4,bright=0,last=performance.now(),raf=0;
  function upd(now){
    raf=requestAnimationFrame(upd);
    const dt=Math.min((now-last)/1000,.05);last=now;
    idleAngle+=props.speed*dt;
    const steer=props.followMouse&&ptrAngle!=null&&(!props.autoAnimate||proxT>0);
    const tgt=steer?ptrAngle:idleAngle;
    const diff=((tgt-angle+Math.PI*3)%(Math.PI*2))-Math.PI;
    angle+=diff*(1-Math.exp(-dt*7));
    const bTgt=props.autoAnimate?1:proxT;bright+=(bTgt-bright)*(1-Math.exp(-dt*8));
    gl.useProgram(prog);
    gl.uniform1f(U.uAngle,angle);
    gl.uniform1f(U.uRadius,Math.min(props.radius,Math.min(sw,sh)/2)*dpr);
    const lc=hexToRGB(props.lineColor),bc=hexToRGB(props.baseColor);
    gl.uniform3f(U.uLineColor,lc[0],lc[1],lc[2]);gl.uniform3f(U.uBaseColor,bc[0],bc[1],bc[2]);
    gl.uniform1f(U.uIntensity,props.intensity*bright);
    gl.uniform1f(U.uShineSize,props.shineSize*Math.PI/180);
    gl.uniform1f(U.uShineFade,props.shineFade*Math.PI/180);
    gl.uniform1f(U.uThickness,props.thickness*dpr);
    gl.clear(gl.COLOR_BUFFER_BIT);gl.bindVertexArray(vao);gl.drawArrays(gl.TRIANGLES,0,3);gl.bindVertexArray(null)
  }
  raf=requestAnimationFrame(upd);

  btn._sbCleanup=()=>{cancelAnimationFrame(raf);ro.disconnect();window.removeEventListener("pointermove",onMove);if(gl.canvas.parentNode===fx)fx.removeChild(gl.canvas);gl.getExtension("WEBGL_lose_context")?.loseContext()}
}

function initAll(){
  document.querySelectorAll(".specular-button").forEach(b=>initSpecularButton(b))
}
document.readyState==="loading"?document.addEventListener("DOMContentLoaded",initAll):initAll();
window.initSpecularButtons=initAll;
