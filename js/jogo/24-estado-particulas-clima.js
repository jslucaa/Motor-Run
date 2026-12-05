/* Motor Run — estado global, partículas e clima da volta
   (módulo de script clássico: compartilha o escopo global com os demais; ordem de carga em js/carregador.js) */
// ---------- estado ----------
const P={rv:0,chd:0,hd:0,wr:0,rel:0,zz:0,s:0,lat:0,sp:0,xv:0,inv:0,hits:0,pass:0,t:0,zone:0,sim:0,slide:0,th:0,bk:0,wob:0,ca:0,acc:0,lean:0,dash:0,dd:0,boost:0,bcd:0,br:0,yaw:0,kv:0,ex:0,sv:0,dr:0,da:0,ddir:0,leg:0,cw:0};
let paused=false,state='menu',cdT=0,slideT=0,shake=0,popT=0,zoneT=0,lastT=0,tick=0,prevPass=0,prevRank=99,hitStop=0;

// ---------- partículas ----------
class Pt{
  constructor(n,col,size,op,gr){this.n=n;this.gr=gr;this.p=new Float32Array(n*3).fill(-999);this.v=new Float32Array(n*3);this.l=new Float32Array(n);this.i=0;
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(this.p,3));this.g=g;
    this.o=new THREE.Points(g,new THREE.PointsMaterial({color:col,size,transparent:true,opacity:op,depthWrite:false}));this.o.frustumCulled=false;scene.add(this.o);}
  e(x,y,z,vx,vy,vz,l){const i=this.i++%this.n;this.p.set([x,y,z],i*3);this.v.set([vx,vy,vz],i*3);this.l[i]=l;}
  clear(){this.p.fill(-999);this.l.fill(0);}
  u(dt){for(let i=0;i<this.n;i++)if(this.l[i]>0){this.l[i]-=dt;for(let k=0;k<3;k++)this.p[i*3+k]+=this.v[i*3+k]*dt;this.v[i*3+1]-=this.gr*dt;if(this.l[i]<=0)this.p[i*3+1]=-999;}this.g.attributes.position.needsUpdate=true;}
}
class PixSmoke{
  // Fumaça volumétrica: muitos "puffs" (quads billboard) com textura procedural macia (ruído fractal + sombreamento claro/escuro), que giram,
  // crescem, sobem por empuxo, sofrem turbulência e arrasto e somem aos poucos. Cada e() solta um aglomerado de puffs, formando uma nuvem com volume.
  constructor(n,o={}){this.o=o;this.a=[];this.i=0;this.tx=[];const S=64,tc=new THREE.Color();this.tc=tc;
    const mk=seed=>{let st=seed;const rn=()=>(st=(st*1664525+1013904223)>>>0)/4294967296,G=[];
      for(let o=0;o<4;o++){const m=4<<o,q=new Float32Array((m+1)*(m+1));for(let i=0;i<q.length;i++)q[i]=rn();G.push([m,q]);}
      return(x,y)=>{let v=0,amp=.5,tot=0;for(const[m,q]of G){const fx=x*m,fy=y*m,ix=Math.min(m-1,fx|0),iy=Math.min(m-1,fy|0),tx=fx-ix,ty=fy-iy,sx=tx*tx*(3-2*tx),sy=ty*ty*(3-2*ty),w=m+1,
        a00=q[iy*w+ix],a10=q[iy*w+ix+1],a01=q[(iy+1)*w+ix],a11=q[(iy+1)*w+ix+1];v+=amp*((a00+(a10-a00)*sx)*(1-sy)+(a01+(a11-a01)*sx)*sy);tot+=amp;amp*=.5;}return v/tot;};};
    for(let k=0;k<5;k++){const vn=mk(1234+k*7919),c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d'),im=g.createImageData(S,S);
      for(let y=0;y<S;y++)for(let x=0;x<S;x++){const u=x/S,v=y/S,dx=u-.5,dy=v-.5,d=Math.hypot(dx,dy)*2,n=vn(u*.98,v*.98),r=d+(n-.5)*.8;let al=clamp(1-r/.9,0,1);al=al*al*(3-2*al);
        let L=clamp(224-(dy+.6*dx)*64+(n-.5)*70,140,255),i=(y*S+x)*4;
        if(o.flame){const wv=v<.6?.27*Math.pow(clamp((v-.05)/.55,0,1),.8):.27*Math.sqrt(Math.max(0,1-Math.pow((v-.6)/.37,2))),ex=Math.abs(dx+(n-.5)*.2*(1-v))/Math.max(wv,.01);
          al=wv>.005?clamp(1-Math.pow(ex,1.7),0,1):0;al=al*al*(3-2*al);L=clamp(255-110*Math.pow(ex,1.5),150,255);}im.data[i]=im.data[i+1]=im.data[i+2]=L;im.data[i+3]=al*245;}
      g.putImageData(im,0,0);const t=new THREE.CanvasTexture(c);t.magFilter=t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;this.tx.push(t);}
    for(let k=0;k<n;k++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:this.tx[k%this.tx.length],transparent:true,opacity:0,depthWrite:false,blending:o.flame?THREE.AdditiveBlending:THREE.NormalBlending}));s.visible=false;scene.add(s);this.a.push({s,l:0,m:1,v:[0,0,0],b:.5,rot:0,w:0,ph:0});}}
  e(x,y,z,vx,vy,vz,l,col){for(let j=0;j<(this.o.k||3);j++){const q=this.a[this.i++%this.a.length],m=q.s.material,g=.8+Math.random()*.2;
    q.s.position.set(x+rnd(-.25,.25),y+rnd(0,.2),z+rnd(-.25,.25));
    q.v=[vx*rnd(.6,1.4)+rnd(-.35,.35),vy*rnd(.7,1.4)+.25,vz*rnd(.6,1.4)+rnd(-.35,.35)];
    const lm=this.o.lm||[1.3,2],bb=this.o.b||[.4,.75];q.l=q.m=l*rnd(lm[0],lm[1]);q.b=rnd(bb[0],bb[1]);q.rot=this.o.flame?rnd(-.25,.25):rnd(0,6.28);q.w=this.o.flame?0:rnd(-.9,.9);q.ph=rnd(0,6.28);
    m.map=this.tx[(Math.random()*this.tx.length)|0];if(col!=null)this.tc.setHex(col).multiplyScalar(g);else this.tc.setRGB(g,g,g);m.color.copy(this.tc);m.opacity=0;m.rotation=q.rot;q.s.scale.set(q.b*.6,q.b*.6,1);q.s.visible=true;}}
  clear(){this.a.forEach(q=>{q.l=0;q.s.visible=false;});}
  u(dt){const F=this.o.fire,FL=this.o.flame,T=tick,dr=Math.exp(-1.7*dt),bd=Math.exp(-.8*dt);for(const q of this.a)if(q.l>0){q.l-=dt;const r=Math.max(0,q.l/q.m),age=1-r,v=q.v;
    v[0]=v[0]*dr+Math.sin(T*2.3+q.ph)*.9*dt;v[2]=v[2]*dr+Math.cos(T*1.9+q.ph*1.3)*.9*dt;v[1]=v[1]*bd+.55*dt;   // arrasto + turbulência + empuxo
    const ps=q.s.position;ps.x+=v[0]*dt;ps.y+=v[1]*dt;ps.z+=v[2]*dt;
    const sz=q.b*(FL?1.1-.8*age:F?.5+1.6*Math.sqrt(age):.6+2.9*Math.sqrt(age));q.s.scale.set(FL?sz*.8:sz,FL?sz*1.3:sz,1);q.rot+=q.w*dt;q.s.material.rotation=q.rot;
    if(FL){const k=age,c=q.s.material.color;   // branco-amarelo no núcleo -> laranja -> vermelho escuro (aditivo: apaga ao escurecer)
      if(k<.4)c.setRGB(1,.95-.35*(k/.4),.6-.45*(k/.4));else{const m=(k-.4)/.6;c.setRGB(1-.3*m,.6-.48*m,.15-.12*m);}
      q.s.material.opacity=.95*Math.min(1,age/.08)*Math.pow(r,.6);}
    else if(F){const k=age,h=k<.45?k/.45:1,c=q.s.material.color;   // amarelo-laranja quente -> laranja-vermelho -> cinza-fumaça
      if(k<.45)c.setRGB(1-.05*h,.74-.4*h,.28-.2*h);else{const m=Math.min(1,(k-.45)/.55);c.setRGB(.95-.5*m,.34,.08+.2*m).lerp(this.tc.setRGB(.42,.36,.33),m*.8);}
      q.s.material.opacity=.85*Math.min(1,age/.05)*Math.pow(r,.9);}
    else q.s.material.opacity=.62*Math.min(1,age/.1)*Math.pow(r,1.25);if(q.l<=0)q.s.visible=false;}}
}
const smoke=new PixSmoke(480),fire=new PixSmoke(260,{fire:1,lm:[1.1,1.7],b:[.3,.5]}),flame=new PixSmoke(140,{fire:1,flame:1,k:2,lm:[1,1.4],b:[.35,.6]}),sparks=new Pt(120,0xffa030,.15,1,14);
const leafTex=(()=>{const c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d');g.translate(16,16);g.rotate(-.6);g.fillStyle='#fff';g.beginPath();g.ellipse(0,0,13,6,0,0,Math.PI*2);g.fill();g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=1;g.beginPath();g.moveTo(-12,0);g.lineTo(12,0);g.stroke();return new THREE.CanvasTexture(c);})();
class LeafPt extends Pt{   // folhas: caem devagar balançando e pousam no chão
  constructor(n,col,size,op){super(n,col,size,op,0);this.f=new Float32Array(n);this.ph=new Float32Array(n);this.o.material.map=leafTex;this.o.material.alphaTest=.3;this.o.material.needsUpdate=true;this.c0=new THREE.Color(col);this.tm=0;}
  e(x,y,z,vx,vy,vz,l,fl){const i=this.i%this.n;super.e(x,y,z,vx,vy,vz,l);this.f[i]=fl===undefined?-1e3:fl;this.ph[i]=Math.random()*6.28;}
  u(dt){this.tm+=dt;const v=this.v,p=this.p;
    for(let i=0;i<this.n;i++){if(this.l[i]<=0)continue;this.l[i]-=dt;const j=i*3,dr=Math.exp(-dt*1.6);
      v[j+1]=Math.max(-1.7,v[j+1]-5*dt);v[j]*=dr;v[j+2]*=dr;v[j]+=Math.sin(this.tm*3.1+this.ph[i])*dt*2.2;v[j+2]+=Math.cos(this.tm*2.7+this.ph[i])*dt*2.2;
      p[j]+=v[j]*dt;p[j+1]+=v[j+1]*dt;p[j+2]+=v[j+2]*dt;
      if(p[j+1]<=this.f[i]){p[j+1]=this.f[i];v[j]=v[j+1]=v[j+2]=0;}
      if(this.l[i]<=0)p[j+1]=-999;}
    this.o.material.color.copy(this.c0).multiplyScalar(1-.6*nt);this.g.attributes.position.needsUpdate=true;}}
const leafG=new LeafPt(260,0x5f9a3a,.5,1),leafY=new LeafPt(160,0xa3a63c,.5,1);
const skids=[];let skI=0;
{const skG=new THREE.PlaneGeometry(.22,1.4),skM=mat(0x0a0a0a);for(let i=0;i<120;i++){const m=new THREE.Mesh(skG,skM);m.rotation.x=-Math.PI/2;m.position.set(0,-9,0);m.visible=false;scene.add(m);skids.push(m);}}

let wxG=null,wwG=null,wwF=null;
// ---------- clima na VOLTA: depois de Brasília entram vento e chuva; o céu só abre ao chegar em Salvador ----------
const WX={w:0,wa:0,t:0,g:0,said:0,clr:0,pc:new THREE.Vector3(),cv:new THREE.Vector3(),cvs:0,tb:new THREE.Color(),tg:new THREE.Color(),wind:new THREE.Vector3()};
WX.reset=()=>{WX.w=0;WX.wa=-1;WX.said=0;WX.clr=0;WX.g=0;};
WX.target=()=>{if(P.s<=L)return 0;const u=uOf(P.s);return ssm(0,1,(P.s-L)/450)*(1-ssm(0,1,(760-u)/300));};
WX.vs='uniform float uT,uW,uA,uLen,uMax,uK;uniform vec3 uCam,uBox,uV,uCV;attribute vec3 aP;attribute float aE,aS;varying float vA;'+
 'void main(){if(aS>uW){gl_Position=vec4(2.,2.,2.,1.);vA=0.;return;}'+
 'float h=fract(aS*37.7+aP.x*5.1);vec3 v=uV*(.85+.3*h);vec3 q=mod(aP*uBox+v*uT-uCam,uBox);vec3 pos=uCam+q-uBox*vec3(.5,.62,.5);'+
 'vec3 d=(v-uCV*uK)*uLen;float l=length(d);d*=min(1.,uMax/max(l,.001));pos-=d*aE;float dist=length(pos-uCam);'+
 'vA=uA*mix(1.,.2,aE)*(1.-smoothstep(uBox.x*.3,uBox.x*.5,dist));gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);}';
WX.fs='uniform vec3 uC;varying float vA;void main(){gl_FragColor=vec4(uC,vA);}';
WX.mk=(N,box,len,max,k,A)=>{
  const pos=new Float32Array(N*6),aP=new Float32Array(N*6),aE=new Float32Array(N*2),aS=new Float32Array(N*2);
  for(let i=0;i<N;i++){const x=Math.random(),y=Math.random(),z=Math.random(),s=Math.random();for(let j=0;j<2;j++){const v=i*2+j;aP.set([x,y,z],v*3);aE[v]=j;aS[v]=s;}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('aP',new THREE.BufferAttribute(aP,3));g.setAttribute('aE',new THREE.BufferAttribute(aE,1));g.setAttribute('aS',new THREE.BufferAttribute(aS,1));
  const m=new THREE.ShaderMaterial({uniforms:{uT:{value:0},uW:{value:0},uA:{value:A},uLen:{value:len},uMax:{value:max},uK:{value:k},uCam:{value:new THREE.Vector3()},uBox:{value:box},uV:{value:new THREE.Vector3()},uCV:{value:new THREE.Vector3()},uC:{value:new THREE.Vector3(.8,.86,.95)}},vertexShader:WX.vs,fragmentShader:WX.fs,transparent:true,depthWrite:false});
  const o=new THREE.LineSegments(g,m);o.frustumCulled=false;o.renderOrder=4;o.visible=false;scene.add(o);return o;};
WX.rain=WX.mk(4500,new THREE.Vector3(46,26,46),.025,1.5,.55,.7);
WX.wisp=WX.mk(160,new THREE.Vector3(90,12,90),.55,9,.12,.32);
function wxUpdate(dt){
  const tg=SB?sbWx(dt):((LV===2||LV===5)?0:LV===4?.42:WX.target());WX.w+=(tg-WX.w)*Math.min(1,dt*.8);if(WX.w<.002&&tg===0)WX.w=0;
  WX.t+=dt;const T=WX.t;WX.g=clamp(.55+.45*Math.sin(T*.7)*Math.sin(T*1.9+1)+.12*Math.sin(T*4.3),0,1);
  const w=WX.w,ws=(5+11*WX.g)*(SB?Math.max(WX.rn||0,WX.wd||0):w),ang=.9+.5*Math.sin(T*.05);WX.wind.set(Math.cos(ang)*ws,0,Math.sin(ang)*ws);
  if(dt>0){WX.cv.copy(cam.position).sub(WX.pc).multiplyScalar(1/dt);WX.pc.copy(cam.position);const m=WX.cv.length();if(m>90)WX.cv.multiplyScalar(90/m);}
  const tone=1-.5*clamp(nt,0,1),R=WX.rain,W=WX.wisp,vis=SB?((WX.rn||0)>.01||(WX.wd||0)>.3):w>.01;R.visible=vis;W.visible=vis;
  if(vis){
    let u=R.material.uniforms;u.uT.value=T;u.uW.value=SB?(WX.rn||0):w;u.uCam.value.copy(cam.position);u.uV.value.set(WX.wind.x,-17,WX.wind.z);u.uCV.value.copy(WX.cv);u.uC.value.set(.8*tone,.86*tone,.95*tone);
    u=W.material.uniforms;u.uT.value=T;u.uW.value=(SB?Math.max(WX.rn||0,.9*(WX.wd||0)):w)*(.25+.75*WX.g)*.85;u.uCam.value.copy(cam.position);u.uV.value.set(WX.wind.x*2.4,.3,WX.wind.z*2.4);u.uCV.value.copy(WX.cv);u.uC.value.set(.9*tone,.92*tone,.96*tone);}
  if(!SB&&!WX.said&&tg>.35){WX.said=1;pop('CHUVA E VENTO NA VOLTA!');}
  if(WX.said&&!WX.clr&&tg<.1&&P.s>LU){WX.clr=1;}
  if(ac&&wxG){const t=ac.currentTime;wxG.gain.setTargetAtTime((SB?(WX.rn||0):w)*.055,t,.3);wwG.gain.setTargetAtTime((SB?Math.max(WX.rn||0,WX.wd||0):w)*(.02+.07*WX.g),t,.25);wwF.frequency.setTargetAtTime(260+520*WX.g,t,.3);}
}
function wxBg(){const b=bgT,l=(.3*b.r+.59*b.g+.11*b.b)*.72;WX.tg.setRGB(l,l,l*1.05);return WX.tb.copy(b).lerp(WX.tg,.8*WX.w);}
function wxGr(){return WX.tb.copy(gT).multiplyScalar(1-.18*WX.w);}
