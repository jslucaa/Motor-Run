/* Motor Run — retrovisores e velocímetros da vista interna
   (módulo de script clássico: compartilha o escopo global com os demais; ordem de carga em js/carregador.js) */
// ---------- retrovisores (renderizam a cena de verdade, de trás) + instrumentos dinâmicos ----------
const MR={rt:new THREE.WebGLRenderTarget(256,256),cam:new THREE.PerspectiveCamera(30,1,.4,700),oc:new THREE.OrthographicCamera(-1,1,1,-1,0,1),sc:new THREE.Scene()};
MR.rt.texture.minFilter=MR.rt.texture.magFilter=THREE.LinearFilter;MR.rt.depthBuffer=true;
MR.mat=new THREE.ShaderMaterial({uniforms:{t:{value:MR.rt.texture},m:{value:null},uG:{value:0}},vertexShader:'varying vec2 v,w;void main(){v=vec2(1.-uv.x,uv.y);w=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'uniform sampler2D t,m;uniform float uG;varying vec2 v,w;void main(){if(texture2D(m,w).r<.5)discard;vec3 col=texture2D(t,v).rgb;if(uG>.5){float y=dot(col,vec3(.3,.59,.11));float sat=max(col.r,max(col.g,col.b))-min(col.r,min(col.g,col.b));float k=step(.6,y)*smoothstep(.35,.65,sat);y=clamp((y-.42)*1.6+.42,0.,1.);col=mix(vec3(y),col,k);}gl_FragColor=vec4(col,1.);}',depthTest:false,depthWrite:false});
MR.sc.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),MR.mat));
const MT={};function mtex(u){if(!MT[u]){const t=new THREE.TextureLoader().load(u);t.minFilter=t.magFilter=THREE.LinearFilter;t.generateMipmaps=false;MT[u]=t;}return MT[u];}
const GV={v:0,ctx:null};
function intKey(){return(PV.type==='hayabusa'&&state==='run'&&P.boost>0)?'hayabusab':PV.type;}
function mirrorsDraw(){
  const L=(PV.who?MIRD.M:MIRD.L)[intKey()];if(!L||!L.length)return;
  const W=innerWidth,H=innerHeight,hd=P.chd,fx=Math.sin(hd),fz=-Math.cos(hd),rx=-fz,rz=fx,ey=cam.position.y;
  for(const[x0,y0,x1,y1,k,mu]of L){
    const mt=mtex(mu);if(!mt.image)continue;
    const sx=INT.l+x0*INT.s,sy=INT.t+y0*INT.s,sw=(x1-x0)*INT.s,sh=(y1-y0)*INT.s;
    if(sw<6||sh<6||sx+sw<0||sx>W||sy+sh<0||sy>H)continue;
    const off=k==='c'?0:k==='r'?.8:-.8,o=k==='c'?0:k==='r'?.22:-.22;
    MR.cam.fov=k==='c'?26:(PV.car?40:46);MR.cam.aspect=sw/sh;MR.cam.updateProjectionMatrix();
    MR.cam.position.set(cam.position.x+rx*off,ey,cam.position.z+rz*off);
    const dx=-fx+rx*o,dz=-fz+rz*o,dl=Math.hypot(dx,dz);
    MR.cam.up.set(0,1,0);MR.cam.lookAt(MR.cam.position.x+dx/dl*40,ey-.5,MR.cam.position.z+dz/dl*40);
    rd.setRenderTarget(MR.rt);rd.clear();rd.render(scene,MR.cam);rd.setRenderTarget(null);
    const vy=H-sy-sh;rd.setViewport(sx,vy,sw,sh);rd.setScissor(sx,vy,sw,sh);rd.setScissorTest(true);
    MR.mat.uniforms.m.value=mt;const ac=rd.autoClear;rd.autoClear=false;rd.render(MR.sc,MR.oc);rd.autoClear=ac;rd.setScissorTest(false);rd.setViewport(0,0,W,H);
  }
}
// ---------- velocímetros da vista interna: círculo/retângulo exatos do sprite + iluminação noturna do painel ----------
// GAUGE: posição/tamanho medidos em cima de cada sprite (L = Lucas, M = Mateus). lc = cor da luz do painel à noite.
// LITR: regiões do painel original (marcas, mostradores pequenos) que acendem à noite; só pixels claros e pouco saturados
// (números/marcas), então mãos, volante e plástico escuro nunca são afetados.
const LITR={"L":{"fusca":[[490,490,40,40]],"escort":[[358,470,170,52]],"kadett":[[358,470,170,52]],"uno":[[359,471,165,56]],"cb500":[[575,498,172,70]],"hayabusa":[[600,455,232,122]],"hayabusab":[[600,455,232,122]]},"M":{"fusca":[[493,490,40,40]],"escort":[[362,471,170,52]],"kadett":[[364,471,170,52]],"uno":[[365,472,170,52]],"cb500":[[575,498,172,70]],"hayabusa":[[592,454,232,122]],"hayabusab":[[592,454,232,122]]}};
const LIT={};
function gaugeAng(g,v){return(g.a0+g.sw*Math.min(1,Math.max(0,v/g.mx)))*Math.PI/180;}
function gHex(h){const n=parseInt(h.slice(1),16);return[n>>16&255,n>>8&255,n&255];}
function gMix(a,b,t){const A=gHex(a),B=gHex(b);return'rgb('+A.map((v,i)=>Math.round(v+(B[i]-v)*t)).join()+')';}
function gRgba(h,al){const A=gHex(h);return'rgba('+A[0]+','+A[1]+','+A[2]+','+al+')';}
function nightLvl(){return typeof nt==='undefined'?0:Math.min(1,Math.max(0,nt));}
// camada com só as marcas claras do sprite, tingidas com a cor do painel (calculada uma vez por moto/carro e piloto)
function litLayer(key,im,regs,lc){
  if(LIT[key]!==undefined)return LIT[key];
  if(!im||!im.complete||!im.naturalWidth)return null;
  const K=INT.k,W=INT.iw*K,H=INT.ih*K,tc=document.createElement('canvas');tc.width=W;tc.height=H;
  const tx=tc.getContext('2d',{willReadFrequently:true});tx.drawImage(im,0,0,W,H);
  const oc=document.createElement('canvas');oc.width=W;oc.height=H;const ox=oc.getContext('2d'),T=gHex(lc);
  try{
    for(const[rx0,ry0,rw0,rh0]of regs){
      const rx=rx0*K,ry=ry0*K,rw=rw0*K,rh=rh0*K,src=tx.getImageData(rx,ry,rw,rh),d=src.data;
      for(let p=0;p<d.length;p+=4){
        const r=d[p],g=d[p+1],b=d[p+2],al=d[p+3];
        const mx=Math.max(r,g,b),mn=Math.min(r,g,b),lum=.3*r+.59*g+.11*b,sat=mx?(mx-mn)/mx:0;
        if(al<200||sat>.5||lum<115){d[p+3]=0;continue;}
        const k=.6+.4*lum/255;d[p]=T[0]*k;d[p+1]=T[1]*k;d[p+2]=T[2]*k;d[p+3]=Math.min(1,(lum-115)/70)*255;
      }
      ox.putImageData(src,rx,ry);
    }
  }catch(e){LIT[key]=false;return false;}
  return LIT[key]=oc;
}
function ticksDraw(c,cx,cy,R,g,small,col,glow){
  col=col||'#e8e4d4';c.strokeStyle=col;c.fillStyle=col;
  if(glow){c.shadowColor=col;c.shadowBlur=glow;}
  for(let v=0;v<=g.mx+.1;v+=g.st/2){const a=gaugeAng(g,v),maj=Math.abs(v%g.st)<.01;
    c.lineWidth=maj?Math.max(1.2,R*.045):Math.max(.8,R*.025);c.beginPath();
    c.moveTo(cx+Math.cos(a)*R*(maj?.8:.88),cy+Math.sin(a)*R*(maj?.8:.88));c.lineTo(cx+Math.cos(a)*R*.97,cy+Math.sin(a)*R*.97);c.stroke();
    if(maj&&g.n&&!small){c.font='700 '+Math.max(6,R*.16)+'px ui-monospace,monospace';c.textAlign='center';c.textBaseline='middle';c.fillText(String(Math.round(v)),cx+Math.cos(a)*R*.62,cy+Math.sin(a)*R*.62);}}
  c.shadowBlur=0;
}
function needleDraw(c,cx,cy,R,g,v,col,N){
  const a=gaugeAng(g,v);c.strokeStyle=col;c.lineWidth=Math.max(1.4,R*.06);c.lineCap='round';
  if(N>0){c.shadowColor=col;c.shadowBlur=R*.16*N;}
  c.beginPath();c.moveTo(cx-Math.cos(a)*R*.14,cy-Math.sin(a)*R*.14);c.lineTo(cx+Math.cos(a)*R*.9,cy+Math.sin(a)*R*.9);c.stroke();
  c.shadowBlur=0;
  c.fillStyle=N>0?gMix('#2a2d33','#15161a',N):'#2a2d33';c.beginPath();c.arc(cx,cy,Math.max(2,R*.09),0,7);c.fill();
}
// brilho de fundo do mostrador (luz vinda das bordas, como num painel real) somado ao desenho
function faceGlow(c,x,y,r,lc,N,sq){
  const gr=c.createRadialGradient(x,y,r*.15,x,y,r*(sq?1.1:1));gr.addColorStop(0,gRgba(lc,.02*N));gr.addColorStop(1,gRgba(lc,.12*N));
  c.globalCompositeOperation='lighter';c.fillStyle=gr;c.fillRect(x-r*1.2,y-r*1.2,r*2.4,r*2.4);c.globalCompositeOperation='source-over';
}
// vinheta: sombra suave nas bordas do mostrador (como a sombra dos mostradores estáticos do sprite), recortada pelo contorno do próprio mostrador
function gVig(c,g){
  const path=()=>{c.beginPath();if(g.t==='a')c.arc(g.x,g.y,g.r,0,7);else if(g.cl){g.cl.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.closePath();}else c.rect(g.x,g.y,g.w,g.h);};
  c.save();path();c.clip();
  c.shadowColor='rgba(0,0,0,.95)';c.shadowBlur=9;c.strokeStyle='rgba(0,0,0,.9)';c.lineWidth=3;c.lineJoin='round';
  path();c.stroke();path();c.stroke();
  c.restore();
}
function gaugesDraw(){
  const cv=$('intd'),c=cv.getContext('2d'),G=(PV.who?GAUGE.M:GAUGE.L)[intKey()];
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv.width,cv.height);c.setTransform(INT.k,0,0,INT.k,0,0);if(!G)return;
  const tgt=(state==='run'||state==='slide'||state==='count'||state==='done')?Math.abs(P.sp)*3.6:0;
  GV.v+=(tgt-GV.v)*.22;const v=GV.v,N=nightLvl()>.02?nightLvl():0;
  if(N>0){ // marcas do painel original acesas (o sprite em si continua escurecido pela noite)
    const kk=intKey(),LR=(PV.who?LITR.M:LITR.L)[kk];
    if(LR){const lay=litLayer((PV.who?'M':'L')+kk,INT.ds==='b'?$('intb'):$('int'),LR,G[0].lc||'#ffc266');
      if(lay){c.globalAlpha=.95*N;c.drawImage(lay,0,0,INT.iw,INT.ih);c.globalAlpha=1;}}
  }
  for(const g of G){
    const lc=g.lc||'#ffc266';
    c.save();
    if(g.t==='a'){
      c.beginPath();c.arc(g.x,g.y,g.r,0,7);c.clip();c.fillStyle=gMix('#15171b','#0b0c0f',N);c.fillRect(g.x-g.r,g.y-g.r,g.r*2,g.r*2);
      if(N>0)faceGlow(c,g.x,g.y,g.r,lc,N);
      ticksDraw(c,g.x,g.y,g.r,g,false,N>0?gMix('#e8e4d4',lc,N):null,N>0?g.r*.1*N:0);
      c.fillStyle=gMix('#b9bfa0','#9db77e',N);c.fillRect(g.x-g.r*.34,g.y+g.r*.42,g.r*.68,g.r*.26);c.fillStyle='#1b1d12';c.font='700 '+(g.r*.22)+'px ui-monospace,monospace';c.textAlign='center';c.textBaseline='middle';c.fillText(String(Math.round(v)),g.x,g.y+g.r*.56);
      needleDraw(c,g.x,g.y,g.r,g,v,'#ff5a2a',N);if(g.vg)gVig(c,g);
    }else if(g.t==='b'){
      c.beginPath();if(g.cl){g.cl.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.closePath();}else c.rect(g.x,g.y,g.w,g.h);c.clip();c.fillStyle=gMix('#17191d','#0d0f12',N);c.fillRect(g.x,g.y,g.w,g.h);
      const gg={a0:200,sw:140,mx:240,st:40,n:0},R=Math.min(g.w*.46,g.h*.8),cx=g.x+g.w*.5,cy=g.y+g.h*.86;
      if(N>0)faceGlow(c,g.x+g.w/2,g.y+g.h/2,Math.max(g.w,g.h)/2,lc,N*.4,1);
      ticksDraw(c,cx,cy,R,gg,true,N>0?gMix('#e8e4d4',lc,N):null,N>0?R*.1*N:0);needleDraw(c,cx,cy,R,gg,v,gMix('#f4efe0',lc,N),N);
      c.fillStyle=gMix('#d8d4c0',lc,N);if(N>0){c.shadowColor=lc;c.shadowBlur=g.h*.08*N;}c.font='700 '+(g.h*.2)+'px ui-monospace,monospace';c.textAlign='center';c.textBaseline='middle';c.fillText(String(Math.round(v)),cx,g.y+g.h*.9);c.shadowBlur=0;gVig(c,g);
    }else{
      c.fillStyle=gMix('#0a0e12','#070a0d',N);c.fillRect(g.x,g.y,g.w,g.h);
      if(N>0)faceGlow(c,g.x+g.w/2,g.y+g.h/2,Math.max(g.w,g.h)/2,lc,N*.3,1);
      c.fillStyle=gMix('#f4f8fa',lc,.55*N);if(N>0){c.shadowColor=lc;c.shadowBlur=g.h*.18*N;}
      c.font='700 '+(g.h*.92)+'px ui-monospace,monospace';c.textAlign='right';c.textBaseline='middle';
      c.fillText(String(Math.round(v)),g.x+g.w-1,g.y+g.h*.54);c.shadowBlur=0;
    }
    c.restore();
    if(N>0&&g.t==='a'){ // reflexo da luz do mostrador na moldura (leve)
      const gr=c.createRadialGradient(g.x,g.y,g.r*.98,g.x,g.y,g.r*1.14);gr.addColorStop(0,gRgba(lc,.12*N));gr.addColorStop(1,gRgba(lc,0));
      c.globalCompositeOperation='lighter';c.fillStyle=gr;c.beginPath();c.arc(g.x,g.y,g.r*1.14,0,7);c.arc(g.x,g.y,g.r*.98,0,7,true);c.fill('evenodd');c.globalCompositeOperation='source-over';
    }
  }
}
function intExtra(){
  const on=INT.ov>0;$('intd').style.display=on?'block':'none';if(!on)return;
  mirrorsDraw();gaugesDraw();
}
