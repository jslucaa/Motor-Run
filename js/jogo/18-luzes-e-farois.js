/* Motor Run — pontos de luz, materiais mesclados e faróis/lanternas dos veículos
   (módulo de script clássico: compartilha o escopo global com os demais; ordem de carga em js/carregador.js) */
// ---------- pontos de luz (halos) e materiais da geometria mesclada ----------
const glowT=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.22,'rgba(255,255,255,.6)');r.addColorStop(.55,'rgba(255,255,255,.15)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c);})();
const sbLam=PBR?stdMat({vertexColors:true,roughness:1},true):new THREE.MeshLambertMaterial({vertexColors:true}),sbLit=new THREE.MeshBasicMaterial({vertexColors:true,color:0x3d4a66});
const mkPM=sz=>new THREE.PointsMaterial({size:sz,map:glowT,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,vertexColors:true,sizeAttenuation:true,fog:false});
const sbPS=mkPM(2.6),sbPL=mkPM(8),sbPA=mkPM(6),sbPB=mkPM(5),sbPC=mkPM(8);let NLV=0;
(function flush(){
  const mk=(a,mat)=>{if(!a.v)return;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(a.p),3));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(a.n),3));g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(a.c),3));if(a.u)g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(a.u),2));
    g.setIndex(new THREE.BufferAttribute(a.v>65535?new Uint32Array(a.i):new Uint16Array(a.i),1));if(PBR&&!a.u)pbrUV(g,.55);const me=new THREE.Mesh(g,mat);if(PBR){me.castShadow=mat!==sbTuf&&mat!==sbTud&&mat!==sbPln;me.receiveShadow=true;}scene.add(me);a.gm=g;a.p=a.n=a.c=a.i=null;a.u=null;};
  const mp=(a,mat)=>{if(!a.p.length)return;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(a.p),3));g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(a.c),3));const p=new THREE.Points(g,mat);p.frustumCulled=false;scene.add(p);};
  for(const k in SBC){const c=SBC[k];mk(c.lam,sbLam);mk(c.lit,sbLit);mk(c.fol,sbFol);mk(c.tuf,sbTuf);mk(c.tud,sbTud);mk(c.pln,sbPln);mk(c.qvt,sbQvt);mk(c.qv2,sbQv2);mk(c.itt,sbItt);mk(c.itl,sbItl);mk(c.stn,sbStn);}
  // um único objeto de pontos por tipo (muitos halos pequenos ficam baratos)
  const A={ps:{p:[],c:[]},pl:{p:[],c:[]},pa:{p:[],c:[]},pb:{p:[],c:[]},pc:{p:[],c:[]}};for(const k in SBC){for(const t of['ps','pl','pa','pb','pc']){const q=SBC[k][t];for(let i=0;i<q.p.length;i++){A[t].p.push(q.p[i]);A[t].c.push(q.c[i]);}}}
  mp(A.ps,sbPS);mp(A.pl,sbPL);mp(A.pa,sbPA);mp(A.pb,sbPB);mp(A.pc,sbPC);
  for(const k in SBC){const c=SBC[k];for(const kd of KDS)if(c[kd].gm)GEOM[c.k+':'+kd]=c[kd].gm;delete SBC[k];}
})();
function forest3(){
  const pin=()=>{const h=rnd(8,14),k=pick([0x2f5d34,0x2a5230,0x356b3a]);Bo(0x5a4030,.45,3.2,.45,0,1.6,0);CON(k,rnd(2.5,3.4),h*.55,0,2.2+h*.275,0);CON(0x2f5d34,rnd(1.9,2.6),h*.45,0,2.2+h*.3+h*.225,0);CON(0x376f3d,rnd(1.1,1.6),h*.35,0,2.2+h*.55+h*.175,0);};
  for(const[a0,a1,st,lod]of[[18,30,9,false],[30,56,11,false],[56,100,15,true],[100,190,24,true]])for(let d=-140;d<L+60;d+=rnd(st*.7,st*1.3))for(const sd of[-1,1]){
    const a=rnd(a0,a1);if(sd<0&&d>6150&&a<60)continue;
    if(a>=40){const q=trackO(d,sd*a);if(roadNear(q.x,q.z,a*.72))continue;}
    at2(d,sd*a,()=>braTree(lod));}
  for(let d=-100;d<L+40;d+=rnd(45,80))for(const sd of[-1,1]){if(sd<0&&d>6150)continue;at2(d,sd*rnd(17,24),()=>pedras(3,2));}
}
function araucaria(){if(Math.random()<.92){arvoreIsl('tall',TLOD);return;}const H=rnd(15,23),cs=[0x2f5a2c,0x2a5128,0x366435];CYT(0x5a4a3a,.55,.32,H,0,H/2,0);
  for(let k=0;k<6;k++){const a=k*1.05+rnd(0,.4),r=rnd(1.9,2.8);Fo(pick(cs),rnd(1.6,2.2),rnd(.45,.7),rnd(1.6,2.2),Math.cos(a)*r,H+rnd(-1.2,.8),Math.sin(a)*r,0);}
  Fo(pick(cs),rnd(1.8,2.4),rnd(.6,.9),rnd(1.8,2.4),0,H+1.2,0,0);}
function sumauma(){if(Math.random()<.92){arvoreIsl('tall',TLOD);return;}const H=rnd(22,30);CYT(0x6a5a48,1.1,.6,H,0,H/2,0);for(let k=0;k<4;k++){const a=k*1.57+rnd(0,.4);Bo(0x6a5a48,.35,3.2,2.6,Math.cos(a)*.9,1.5,Math.sin(a)*.9,-a);}
  for(let k=0;k<6;k++)Fo(pick([0x2c6a30,0x347a38,0x275f2c]),rnd(4,6.5),rnd(2,3),rnd(4,6.5),rnd(-4,4),H+rnd(-2,2.5),rnd(-4,4),Math.random()<.15?1:0);}
function jequitiba(){if(Math.random()<.92){arvoreIsl('tall',TLOD);return;}const H=rnd(14,20);CYT(0x5f503d,.7,.4,H,0,H/2,0);for(let k=0;k<5;k++)Fo(pick([0x2f6a2f,0x3a7a35,0x417d3a]),rnd(3,4.6),rnd(2,3),rnd(3,4.6),rnd(-3,3),H+rnd(-1.5,3),rnd(-3,3),0);}
function acai(){const H=rnd(9,14),l=rnd(-.5,.5);CYT(0x6a5a40,.24,.17,H,l*.4,H/2,0);for(let k=0;k<5;k++)Fo(0x3f7d3a,rnd(1.7,2.3),.22,.55,l*.8,H+rnd(-.2,.4),0,0);}
function embauba(){if(Math.random()<.8){arvoreIsl('mid',TLOD);return;}const H=rnd(8,12);CYL(0x8a7a60,.2,H,0,H/2,0);for(let k=0;k<4;k++)Fo(pick([0x7aa650,0x6a9a48,0x8ab35c]),rnd(1.4,2.1),rnd(.5,.8),rnd(1.4,2.1),rnd(-1.6,1.6),H+rnd(-.6,1),rnd(-1.6,1.6),0);}
function braTree(lod){TLOD=!!lod;const r=Math.random();if(r<.2)araucaria();else if(r<.36)sumauma();else if(r<.52)jequitiba();else if(r<.66)acai();else if(r<.76)embauba();else if(r<.86)ipe();else arbusto();}
function addPud(pos,col,idx,sP,lat,r){const n=14,asp=rnd(1,1.9),ang=rnd(0,Math.PI),ca=Math.cos(ang),sa=Math.sin(ang),ph=rnd(0,6),k=rnd(.18,.34);
  const ring=(sc,cC,cE,dy)=>{const base=pos.length/3,c=trackO(sP,lat);pos.push(c.x,gy(sP,lat)+dy+(Math.abs(lat)>RW?-.12:0),c.z);col.push(...cC);
    for(let i=0;i<n;i++){const a=i/n*Math.PI*2,rr=r*sc*(1+k*Math.sin(a*2+ph)+.5*k*Math.sin(a*3+ph*1.7)+.25*k*Math.sin(a*5+ph*.6)),ex=Math.cos(a)*rr*asp,ey=Math.sin(a)*rr,du=ex*ca-ey*sa,dv=ex*sa+ey*ca,ll=lat+dv,q=trackO(sP+du,ll);
      pos.push(q.x,gy(sP+du,ll)+dy-.12*ss((Math.abs(ll)-(RW-.6))/1.3),q.z);col.push(...cE);}
    for(let i=0;i<n;i++)idx.push(base,base+1+i,base+1+(i+1)%n);};
  ring(1.3,[.92,.86,.8],[.86,.8,.74],.034);ring(1,[.5,.46,.42],[.68,.63,.58],.05);}
function puddles4(){const pos=[],col=[],idx=[];
  for(let d=20;d<L+40;d+=rnd(26,52))addPud(pos,col,idx,d,rnd(-RW+2.2,RW-2.2),rnd(1.1,2.8));
  for(let d=-50;d<L+40;d+=rnd(22,40))for(const sd of[-1,1])if(Math.random()<.7)addPud(pos,col,idx,d,sd*rnd(RW+.8,RW+12),rnd(1.8,6.5));
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(idx);
  {const uv=new Float32Array(pos.length/3*2);for(let i=0;i<pos.length/3;i++){uv[i*2]=pos[i*3]*.28;uv[i*2+1]=pos[i*3+2]*.28;}g.setAttribute('uv',new THREE.BufferAttribute(uv,2));}
  const m=RM({vertexColors:true,map:MUDX.pud,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});
  if(m.isMeshStandardMaterial){m.normalMap=MUDX.pudN;m.normalScale=new THREE.Vector2(1,1);m.roughnessMap=MUDX.pudR;m.roughness=1;m.envMapIntensity=1.3;}
  TINTM.push(m);const me=new THREE.Mesh(g,m);me.frustumCulled=false;scene.add(me);}
function mound(){ROCK(0xffffff,rnd(.9,1.5),0,0,0);for(let k=0,n=1+Math.floor(Math.random()*3);k<n;k++)ROCK(0xffffff,rnd(.5,1.1),rnd(-3,3),0,rnd(-3,3));}   // antigos montinhos de barro agora são grupos de pedras
function logT(){CYL(0x4a3626,.35,rnd(3,5),0,.35,0,0,1.5708);}
function mud4(){
  for(let d=-100;d<L+60;d+=rnd(24,42))for(const sd of[-1,1]){const a=rnd(RW+3,RW+26);if(Math.random()<.25)continue;if(a>16){const q=trackO(d,sd*a);if(roadNear(q.x,q.z,a*.72))continue;}at2(d,sd*a,()=>braTree(true));}
  puddles4();
  for(let d=-50;d<L+40;d+=rnd(18,34))for(const sd of[-1,1])if(Math.random()<.6)at2(d,sd*rnd(RW+.8,RW+14),()=>mound());
  for(let d=-80;d<L;d+=rnd(70,130))for(const sd of[-1,1])at2(d,sd*rnd(RW+3,RW+16),()=>Math.random()<.5?pedras(3,1.6):logT());
  scatterPlants();
}
function dune(){   // monte de areia: rampa suave (perfil em S) com malha que acompanha o terreno; a mesma fórmula vale na física (duneH)
  const rx=rnd(12,24),rz=rnd(14,30),ry=rnd(2.2,4.5),ang=Math.random()*6.283,ca=Math.cos(ang),sa=Math.sin(ang),col=pick([0xd9bd86,0xcfae72,0xe0c690]);
  const NR=5,NA=14,p=[],n=[],ix=[],g0=CMt[1];
  const vt=(x,z)=>{const r=Math.min(1,Math.hypot(x/rx,z/rz)),u=1-r,h=ry*u*u*(3-2*u),k=r>1e-6?ry*6*u*(1-u)/r:0;
    const fx=ca*x+sa*z,fz=-sa*x+ca*z,dg=gy(CURS-fz,CURL+fx)-g0;
    p.push(x,dg+h-.03,z);const nx=k*x/(rx*rx),nz=k*z/(rz*rz),l=Math.hypot(nx,1,nz);n.push(nx/l,1/l,nz/l);};
  vt(0,0);for(let j=1;j<=NR;j++)for(let a=0;a<NA;a++){const r=j/NR,q=a/NA*6.2832;vt(rx*r*Math.cos(q),rz*r*Math.sin(q));}
  for(let a=0;a<NA;a++)ix.push(0,1+a,1+(a+1)%NA);
  for(let j=1;j<NR;j++)for(let a=0;a<NA;a++){const a0=1+(j-1)*NA+a,a1=1+(j-1)*NA+(a+1)%NA,b0=a0+NA,b1=a1+NA;ix.push(a0,b0,a1,a1,b0,b1);}
  emit('lam',{p,n,i:ix},col,1,1,1,0,0,0,0,ang,0,.08,0);
  const th=Math.atan2(CMr[2],CMr[0])+ang;
  (DNB[Math.floor(CURS/RKN)]||(DNB[Math.floor(CURS/RKN)]=[])).push({x:CMt[0],z:CMt[2],c:Math.cos(th),s:Math.sin(th),rx,rz,ry});}
function drySh(){for(let k=0;k<3;k++)Fo(pick([0x9a8a50,0xa89858,0x8a7a48]),rnd(.7,1.2),rnd(.4,.7),rnd(.7,1.2),rnd(-.5,.5),.4,rnd(-.5,.5),0);
  {const n=2+Math.floor(Math.random()*3);for(let k=0;k<n;k++){const a=rnd(0,6.283),q=rnd(.5,1.5);TUF(Math.cos(a)*q,0,Math.sin(a)*q,rnd(.3,.5),true);}}}
function deadTree(){const h=rnd(2.5,4.5);CYL(0x6b5a48,.2,h,0,h/2,0);CYL(0x6b5a48,.1,h*.5,.5,h*.8,0,0,-.8);CYL(0x6b5a48,.09,h*.4,-.4,h*.9,.2,0,.7);}
function desert5(){
  for(let d=-100;d<L+60;d+=rnd(26,56))for(const sd of[-1,1]){const a=rnd(12,130),q=trackO(d,sd*a);if(a>40&&roadNear(q.x,q.z,a*.72))continue;const r=Math.random();at2(d,sd*a,()=>{if(r<.4)mandacaru();else if(r<.75)drySh();else if(r<.9)deadTree();else pedras(4,2);});}
  for(let d=-100;d<L+60;d+=rnd(55,95))for(const sd of[-1,1])at2(d,sd*rnd(45,170),dune);
  for(let d=-60;d<L;d+=rnd(60,110))for(const sd of[-1,1])at2(d,sd*rnd(14,60),()=>pedras(3,1.8));
  // checkpoints: pares de bandeiras a cada 500 m
  const mkF=c=>{const cv=document.createElement('canvas');cv.width=64;cv.height=40;const x=cv.getContext('2d');x.fillStyle=c;x.fillRect(0,0,64,40);x.fillStyle='rgba(255,255,255,.85)';x.fillRect(0,16,64,8);return new THREE.CanvasTexture(cv);};
  const tl=mkF('#d92f25'),tr=mkF('#f2c230'),pm=new THREE.MeshBasicMaterial({color:0xe8e8e8});
  for(let k=1;k<=24;k++)for(const sd of[-1,1])at(k*500,sd*10,g=>{const p=new THREE.Mesh(new THREE.BoxGeometry(.16,5.6,.16),pm);p.position.y=2.8;g.add(p);
    const pv=new THREE.Group();pv.position.set(0,4.5,0);const f=new THREE.Mesh(new THREE.PlaneGeometry(3,1.9),new THREE.MeshBasicMaterial({map:sd<0?tl:tr,side:THREE.DoubleSide}));f.position.x=-sd*1.5;pv.add(f);g.add(pv);FLAGS.push({m:pv,p:k+sd});});
}
function build3(){
  const T0=5698,T1=6196,GS=6200,dm=new THREE.Object3D(),inst=(geo,mat,n)=>{const m=new THREE.InstancedMesh(geo,mat,n);m.frustumCulled=false;scene.add(m);return m;};
  const put=(m,i,s,lat,y)=>{const t=trackO(s,lat);dm.position.set(t.x,t.y+y,t.z);dm.rotation.set(0,-t.ph,0);dm.updateMatrix();m.setMatrixAt(i,dm.matrix);};
  // túnel
  {const hw=15,N=14,prof=[[-hw,0]];for(let j=0;j<=N;j++){const th=Math.PI*j/N;prof.push([-hw*Math.cos(th),5.5+4*Math.sin(th)]);}prof.push([hw,0]);
    const pl=prof.length,n=Math.ceil((T1-T0)/6),pos=[],col=[],idx=[];
    for(let i=0;i<=n;i++){const s=T0+i*(T1-T0)/n,t=trackO(s,0),c=Math.cos(t.ph),sn=Math.sin(t.ph),st=i%3===0?.8:1;
      prof.forEach(([x,y],k)=>{pos.push(t.x+c*x,t.y+y,t.z+sn*x);const b=(y<1?.3:y<5.6?.42:.56)*st;col.push(b,b,b*1.04);});
      if(i<n)for(let k=0;k<pl-1;k++){const a=i*pl+k,b=a+pl;idx.push(a,a+1,b,a+1,b+1,b);}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(idx);
    const tm=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,fog:false}));tm.frustumCulled=false;scene.add(tm);
    const nl=Math.ceil((T1-T0)/18)*2,lm=inst(new THREE.BoxGeometry(.7,.12,2.6),new THREE.MeshBasicMaterial({color:0xfff2c4,fog:false}),nl);let q=0;
    for(let s=T0+9;s<T1;s+=18)for(const x of[-6.5,6.5])put(lm,q++,s,x,8.85);lm.count=q;
    const nr=Math.ceil((T1-T0)/12)*2,rm=inst(new THREE.BoxGeometry(.15,.3,.6),new THREE.MeshBasicMaterial({color:0xffb02e,fog:false}),nr);q=0;
    for(let s=T0+6;s<T1;s+=12)for(const x of[-14.7,14.7])put(rm,q++,s,x,1);rm.count=q;
    const cm=new THREE.MeshLambertMaterial({color:0x9a9a94});
    for(const s of[T0-1.5,T1+1.5])at(s,0,g2=>{const bx=(w,h,d,x,y)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),cm);m.position.set(x,y,0);g2.add(m);};bx(7,16,5,-18.5,8);bx(7,16,5,18.5,8);bx(44,4,5,0,11.5);bx(52,2,5.6,0,13.4);});}
  // guardrail (lado do despenhadeiro): trilho fino e postes baixos, mantendo a vista aberta
  {const st=4,n=Math.floor((L+40-GS)/st),PL=-15.6,pos=[],idx=[];
    for(let i=0;i<=n;i++){const s=GS+i*st,t=trackO(s,PL);pos.push(t.x,t.y+.86,t.z,t.x,t.y+.5,t.z);if(i<n){const k=i*2;idx.push(k,k+1,k+2,k+1,k+3,k+2);}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);
    const rm=RM({color:0xc9ced3,side:THREE.DoubleSide});TINTM.push(rm);scene.add(new THREE.Mesh(g,rm));
    const pm=inst(new THREE.BoxGeometry(.14,.95,.14),new THREE.MeshLambertMaterial({color:0x8a9096}),n+1);for(let i=0;i<=n;i++)put(pm,i,GS+i*st,PL-.1,.475);
    const nf=Math.floor(n/2)+1,fm=inst(new THREE.BoxGeometry(.32,.16,.06),new THREE.MeshBasicMaterial({color:0xffc24a}),nf);for(let i=0;i<nf;i++)put(fm,i,GS+i*8,PL+.1,.68);}
  // balizadores refletivos nas bordas (ajudam a ler a pista e as curvas à noite)
  {const ds=[];for(let s=40;s<L+60;s+=16)if(s<T0-6||s>T1+6)ds.push(s);
    const rm=inst(new THREE.BoxGeometry(.13,.8,.13),new THREE.MeshBasicMaterial({color:0xf4f4ee}),ds.length);ds.forEach((s,i)=>put(rm,i,s,14.9,.4));
    const ls=ds.filter(s=>s<GS-4),lm=inst(new THREE.BoxGeometry(.13,.8,.13),new THREE.MeshBasicMaterial({color:0xffb02e}),Math.max(1,ls.length));ls.forEach((s,i)=>put(lm,i,s,-14.9,.4));lm.count=ls.length;}
  // placas de curva (setas) no lado de fora de cada curva e na curva de 90°
  {const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.fillStyle='#f2c230';x.fillRect(0,0,64,64);x.strokeStyle='#111';x.lineWidth=5;x.strokeRect(3,3,58,58);
    x.lineWidth=9;x.lineCap='round';x.lineJoin='round';x.beginPath();x.moveTo(14,32);x.lineTo(48,32);x.moveTo(34,16);x.lineTo(50,32);x.lineTo(34,48);x.stroke();
    const bm=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),side:THREE.DoubleSide}),pmat=new THREE.MeshBasicMaterial({color:0x777777});
    const sg=(s,turn)=>{const lat=-turn*17.6,t=trackO(s,lat),g=new THREE.Group();g.position.set(t.x,t.y-.1,t.z);g.rotation.y=-t.ph;
      const p=new THREE.Mesh(new THREE.BoxGeometry(.12,2.3,.12),pmat);p.position.y=1.15;g.add(p);const b=new THREE.Mesh(new THREE.PlaneGeometry(2.1,1.6),bm);b.position.set(0,2.55,.05);b.scale.x=turn;g.add(b);scene.add(g);};
    for(const[c0,l,A]of CURVES)for(const q of[.12,.28,.62,.78])sg(c0+l*q,A>0?(q<.5?1:-1):(q<.5?-1:1));
    for(let s=6270;s<=6570;s+=50)sg(s,1);}
}
if(LV===3)build3();
function sceneryNight(){const lw=clamp((nt-.18)/.4,0,1);NLV=lw;if(PBR)for(const m of PBRL.mats)m.envMapIntensity=.6*(1-.9*lw);sbLit.color.setRGB(.24+.76*lw,.29+.71*lw,.4+.6*lw);sbPS.opacity=.9*lw;sbPL.opacity=.85*lw;}
// halos animados da cidade: pulsam (pa), piscam como neon (pb) e mudam de cor (pc)
function cityPulse(t){if(LV!==2)return;const s=t/1000,w=NLV;sbPA.opacity=.9*w*(.5+.5*Math.sin(s*2.2));const f=Math.sin(s*6.1)+Math.sin(s*2.3+1);sbPB.opacity=.9*w*(f>-.6?1:.18);sbPC.color.setHSL((s*.07)%1,.9,.62);sbPC.opacity=.8*w;}

// ---------- faróis e lanternas dos veículos (à noite) ----------
// posição das lanternas/faróis em cada vista do sprite: [fração x, fração y a partir do topo]
const LPOS={fusca:{back:[[.12,.58],[.88,.58]],front:[[.15,.6],[.85,.6]]},uno:{back:[[.09,.55],[.91,.55]],front:[[.17,.58],[.83,.58]]},kombi:{back:[[.14,.6],[.86,.6]],front:[[.2,.58],[.8,.58]]},
  escort:{back:[[.18,.54],[.81,.54]],front:[[.17,.56],[.8,.56]]},kadett:{back:[[.21,.5],[.76,.5]],front:[[.21,.58],[.78,.58]]}};
const beamTex=(()=>{const c=document.createElement('canvas');c.width=64;c.height=128;const g=c.getContext('2d'),gr=g.createLinearGradient(0,128,0,0);gr.addColorStop(0,'rgba(255,255,255,.95)');gr.addColorStop(.35,'rgba(255,255,255,.5)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,128);
  g.globalCompositeOperation='destination-in';const hg=g.createLinearGradient(0,0,64,0);hg.addColorStop(0,'rgba(0,0,0,0)');hg.addColorStop(.3,'rgba(0,0,0,1)');hg.addColorStop(.7,'rgba(0,0,0,1)');hg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=hg;g.fillRect(0,0,64,128);return new THREE.CanvasTexture(c);})();
const BNS=10;function mkBeamGeo(){const g=new THREE.BufferGeometry(),uv=[],ix=[];for(let k=0;k<=BNS;k++){uv.push(0,k/BNS,1,k/BNS);if(k<BNS){const a=k*2;ix.push(a,a+1,a+2,a+1,a+3,a+2);}}g.setAttribute('position',new THREE.BufferAttribute(new Float32Array((BNS+1)*6),3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);return g;}
const beamGeo0=(()=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-.9,0,0,.9,0,0,-4.4,0,-26,4.4,0,-26],3));g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,0,1,1,1],2));g.setIndex([0,1,2,1,3,2]);return g;})();
function mkLS(){const l=[0,1].map(()=>{const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:glowT,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));sp.visible=false;scene.add(sp);return sp;});
  const b=new THREE.Mesh(mkBeamGeo(),new THREE.MeshBasicMaterial({map:beamTex,color:0xfff0c0,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-40,polygonOffsetUnits:-40}));b.visible=false;b.frustumCulled=false;b.renderOrder=2;scene.add(b);return{l,b,px:0,py:0,pz:0,dx:0,dz:-1};}
const _tv=new THREE.Vector3();
function placeLamp(sp,spr,fx,fy,col,sz,op,rot,top){const e=cam.matrixWorld.elements,W=spr.scale.x,H=spr.scale.y,dx=(fx-.5)*W,dy=(1-fy-(spr.center?spr.center.y:0))*H,c=Math.cos(rot||0),s=Math.sin(rot||0),X=dx*c-dy*s,Y=dx*s+dy*c;
  sp.position.set(spr.position.x+e[0]*X+e[4]*Y,spr.position.y+e[1]*X+e[5]*Y,spr.position.z+e[2]*X+e[6]*Y);
  _tv.copy(cam.position).sub(sp.position).normalize().multiplyScalar(.25);sp.position.add(_tv);
  sp.scale.set(sz,sz,1);sp.material.color.setHex(col);sp.material.opacity=op;sp.visible=true;sp.layers.set(top?1:0);if(top){sp.renderOrder=12;sp.material.depthTest=false;}}
function viewLamps(type,nm){const P=LPOS[type];if(!P)return null;
  if(nm==='back')return{p:P.back,r:1};if(nm==='front')return{p:P.front,r:0};
  if(nm==='bl')return{p:[[.1,.52]],r:1};if(nm==='br')return{p:[[.9,.52]],r:1};if(nm==='fl')return{p:[[.1,.58]],r:0};if(nm==='fr')return{p:[[.9,.58]],r:0};return null;}
function lampsOn(LS,spr,type,nm,nl,rot,top,boost){const vl=viewLamps(type,nm);
  for(let k=0;k<2;k++){if(vl&&k<vl.p.length){const q=vl.p[k];placeLamp(LS.l[k],spr,q[0],q[1],vl.r?0xff2a1a:0xfff0c8,(vl.r?.8:1.25)*(boost||1)*(type==='kombi'?1.1:1),nl*(vl.r?.95:1),rot,top);}else LS.l[k].visible=false;}}
function beamFill(LS,x,y,z,th,ws,ls,s,lat,dir){const sn=Math.sin(th),cs=Math.cos(th),fx=-sn,fz=-cs,rx=cs,rz=-sn,A=LS.b.geometry.attributes.position.array,y0=track(s,lat).y,L=32*ls;
  for(let k=0;k<=BNS;k++){const d=k/BNS*L,w=(.85+7.2*k/BNS)*ws,cx=x+fx*d,cz=z+fz*d,yy=y+(track(s+dir*d,lat).y-y0)+.14+(SB?Math.max(hubDy1(cx,cz),hubDy1(cx-rx*w,cz-rz*w),hubDy1(cx+rx*w,cz+rz*w))-hubDy1(x,z)+.3*clamp(cz/40,0,1):0),i=k*6;
    A[i]=cx-rx*w;A[i+1]=yy;A[i+2]=cz-rz*w;A[i+3]=cx+rx*w;A[i+4]=yy;A[i+5]=cz+rz*w;}
  LS.b.geometry.attributes.position.needsUpdate=true;LS.px=x;LS.py=y;LS.pz=z;LS.dx=fx;LS.dz=fz;}
function lsBlend(LS,top){const n=PX.m===4;for(const q of [LS.l[0],LS.l[1],LS.b]){const m=q.material,w=n&&!(top&&q!==LS.b);if(m.userData.nz!==w){m.userData.nz=w;
  if(w){m.blending=THREE.CustomBlending;m.blendEquation=THREE.AddEquation;m.blendSrc=THREE.SrcAlphaFactor;m.blendDst=THREE.OneFactor;m.blendEquationAlpha=THREE.ReverseSubtractEquation;m.blendSrcAlpha=THREE.OneFactor;m.blendDstAlpha=THREE.OneFactor;}else m.blending=THREE.AdditiveBlending;}}}
// luz real dos faróis do jogador: dois refletores que iluminam cenário, carros e pessoas à frente (além do feixe desenhado no chão)
const HLS=[0,1].map(()=>{const l=new THREE.SpotLight(0xfff1d2,0,95,.5,.6,1.2);scene.add(l);scene.add(l.target);return l;});
function playerSpots(B0,nl,HB){const hd=P.hd||0,fx=Math.sin(hd),fz=-Math.cos(hd),rx=Math.cos(hd),rz=Math.sin(hd),car=PV.car,k=car?.62:.12,y=B0.y+(AIRON?(P.air||0):0)+(car?1.4:1.3),
    I=Math.min(1,nl)*(4.4+2.2*HB)*(PX.m===0?1.25:1)*(car?1:.6)*HLK.i;
  HLS.forEach((l,i)=>{const sd=i?1:-1;l.position.set(B0.x+fx*1.6+rx*k*sd,y,B0.z+fz*1.6+rz*k*sd);
    l.target.position.set(B0.x+fx*34+rx*k*sd*.5,y-1.5+TSL.v*34,B0.z+fz*34+rz*k*sd*.5);l.target.updateMatrixWorld();
    l.intensity=I;l.distance=(95+45*HB)*HLK.d;});}
// tecla Q: farol baixo -> alto -> desligado
const HLK={m:1,w:.9,l:.8,o:.85,i:.75,d:.7},HLT=[{w:0,l:0,o:0,i:0,d:.7},{w:.9,l:.8,o:.85,i:.75,d:.7},{w:1.05,l:1.4,o:1.1,i:1.6,d:1.4}],HLN=['FAROL DESLIGADO','FAROL BAIXO','FAROL ALTO'];
addEventListener('keydown',e=>{if(e.code==='KeyQ'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey){HLK.m=HLK.m===1?2:HLK.m===2?0:1;}});
function carLightsUpdate(){
  const nl=clamp((nt-.12)/.38,0,1);
  const one=(o,isOnc)=>{const LS=o.LS||(o.LS=mkLS());lsBlend(LS,false);
    if(nl<.03||!o.g||o.hid||!o.g.visible||Math.abs(o.s-P.s)>230){LS.l[0].visible=LS.l[1].visible=LS.b.visible=false;return;}
    const car=o.sp.car,t=o.g.position;
    if(o.m3)lampsOn3D(LS,o,nl);else if(car&&o.vk)lampsOn(LS,o.g,o.sp.t,o.vk.slice(0,-1),nl,o.g.material.rotation,false);else{LS.l[0].visible=LS.l[1].visible=false;}
    beamFill(LS,t.x,t.y,t.z,-(o.m3&&o.yw!==undefined?o.yw-(isOnc?Math.PI:0):phiAt(o.s))+(isOnc?Math.PI:0),car?1:.62,car?1:.8,o.s,isOnc?oncLat(o):o.lat,o.bdir||(isOnc?-1:1));
    LS.b.material.opacity=nl*(isOnc?.7:.42);LS.b.visible=true;};
  for(const o of opps)one(o,0);for(const o of onc)one(o,1);for(const o of TRFL)one(o,0);
  const LS=P.LS||(P.LS=mkLS());lsBlend(LS,true);
  if(nl<.03||(state!=='run'&&state!=='count'&&state!=='slide')){LS.l[0].visible=LS.l[1].visible=LS.b.visible=false;for(const l of HLS)l.intensity=0;return;}
  const B0=track(P.s,P.lat);if(SB)B0.y+=hubDy1(B0.x,B0.z);const HB=SB&&HLK.m===2?envHB(-B0.z,B0.x):0;
  if(PV.car&&pCar&&pCar.visible)lampsOn(LS,pCar,PV.type,(pCar.userData.k||'back0').slice(0,-1),nl,pCar.material.rotation,true,(P.bk>.3?1.5:1)*(1+.5*HB));else{LS.l[0].visible=LS.l[1].visible=false;}
  {const T=HLT[HLK.m];for(const q in T)HLK[q]+=(T[q]-HLK[q])*.15;}
  const hOn=HLK.m>0||HLK.o>.02;
  beamFill(LS,B0.x,B0.y,B0.z,-P.hd,(PV.car?1:.62)*(1+.15*HB)*HLK.w,(PV.car?1:.8)*(1+.9*HB)*HLK.l,P.s,P.lat,1);LS.b.material.opacity=Math.min(1,nl*(.95+.45*HB))*(PX.m===0?1.15:1)*HLK.o;LS.b.visible=hOn;playerSpots(B0,nl,HB);}
function sceneryFrame(){const pu=uOf(P.s);for(const m of MTM)m.visible=Math.abs(m.userData.s-pu)<830;carLightsUpdate();}


const opps=[];
(function(){
  const slots=[];
  for(let r=0;r<4;r++)(r<3?[-9,0,9]:[-9,9]).forEach(l=>slots.push([8*(4-r),l*(LV===4?.42:1)]));
  slots.forEach(([s,l],i)=>{
    const car=LV===4||Math.random()<.62,v=(car?rnd(35,45):rnd(39,49))*(LV===4?.85:1),type=pick(['fusca','uno','kombi','escort','kadett']);
    opps.push({g:null,sd:null,views:null,vk:'',sp:{car,t:type,ci:Math.floor(Math.random()*9),ri:Math.floor(Math.random()*5),si:Math.floor(Math.random()*6),ki:Math.floor(Math.random()*3),
      b:pick(['#2b4fd9','#1f8f4a','#e8c42b','#555555','#d9362b','#7a4aa0']),sh:pick(['#d9362b','#2b7fd9','#eeeeee','#e8c42b','#2f9e5b']),h:pick(['#2b4fd9','#d9362b','#eeeeee','#222222','#e8c42b']),bt:pick(['moto','cb500','biz','hayabusa'])},
      v:0,v0:v,s0:s,s,lane:l,lane0:l,lc:l,lt:0,ph:rnd(0,6),car,lat:l,pl:l,kick:0,ac:car?(type==='kombi'?.22:.3):.5,bs:Math.random()<.35?-1:1,yaw:0});
  });
})();
