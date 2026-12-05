/* Motor Run — colisão do cenário, objetos esmagáveis (suculentas, arbustos) e ragdoll de pessoas
   (módulo de script clássico: compartilha o escopo global com os demais; ordem de carga em js/carregador.js) */
// ================= colisão do cenário =================
// kd 0 = sólido (prédios, casas, postes), 1 = árvore (firme, solta folhas), 2 = arbusto (esmagado). O contorno vem do que o construtor desenhou rente ao chão.
const GEOM={},CRUSHED=[],CRUSHA=[],KDS=['lam','lit','fol','tuf','pln','qvt','qv2','itt','itl','tud','stn'];let BDEP=0,LASTHIT=0;
function wrapB(f,kd,lab,fb){return function(){
  if(BDEP>0||!CA)return f.apply(this,arguments);
  const c0=CA,v0=kd===2?KDS.map(k=>c0[k].v):null;let r;
  BDEP++;EBX={x0:1e9,x1:-1e9,z0:1e9,z1:-1e9,y1:0};
  try{r=f.apply(this,arguments);}finally{BDEP--;const e=EBX;EBX=null;try{regSolid(kd,lab,e,fb,v0,c0);}catch(_){}}
  return r;};}
function regSolid(kd,lab,e,fb,v0,c0){
  if(!(e.x1>=e.x0)){if(kd===0&&!fb)return;const r=fb||.4;e.x0=-r;e.x1=r;e.z0=-r;e.z1=r;}
  let hx=(e.x1-e.x0)/2,hz=(e.z1-e.z0)/2;const cx=(e.x0+e.x1)/2,cz=(e.z0+e.z1)/2;
  if(kd===0){hx=Math.max(.35,hx+.3);hz=Math.max(.35,hz+.3);}
  else if(kd===1){hx=clamp(hx*.85+.05,.3,1.8);hz=clamp(hz*.85+.05,.3,1.8);}
  else{hx=clamp(hx,.5,1.8);hz=clamp(hz,.5,1.8);}
  const wx=CMr[0]*cx+CMr[2]*cz+CMt[0],wz=CMr[6]*cx+CMr[8]*cz+CMt[2],th=Math.atan2(CMr[2],CMr[0]),k=Math.floor(CURS/RKN),B=SOLB[k]||(SOLB[k]=[]);
  const q={x:wx,z:wz,c:Math.cos(th),s:Math.sin(th),hx,hz,kd,lb:lab,ty:e.y1,gy:CMt[1]};
  if(CMt[1]-gy(CURS,CURL)>.8){q.bot=CMt[1]-.3;q.top=CMt[1]+Math.max(3,e.y1);}   // em cima do viaduto: só colide quem está na altura dele
  if(kd===2&&v0){q.rg=[];for(let i=0;i<KDS.length;i++){const a=c0[KDS[i]];if(a.v>v0[i])q.rg.push([c0.k+':'+KDS[i],v0[i],a.v]);}}
  B.push(q);}
casa=wrapB(casa,0,'BATEU NA CONSTRUÇÃO');predio=wrapB(predio,0,'BATEU NA CONSTRUÇÃO');torre=wrapB(torre,0,'BATEU NA CONSTRUÇÃO');galpao=wrapB(galpao,0,'BATEU NA CONSTRUÇÃO');
igreja=wrapB(igreja,0,'BATEU NA CONSTRUÇÃO');silo=wrapB(silo,0,'BATEU NA CONSTRUÇÃO');barraca=wrapB(barraca,0,'BATEU NA CONSTRUÇÃO');hubHouse=wrapB(hubHouse,0,'BATEU NA CONSTRUÇÃO');
farol=wrapB(farol,0,'BATEU NA CONSTRUÇÃO');elevador=wrapB(elevador,0,'BATEU NA CONSTRUÇÃO');congresso=wrapB(congresso,0,'BATEU NA CONSTRUÇÃO');catedral=wrapB(catedral,0,'BATEU NA CONSTRUÇÃO');
torreTV=wrapB(torreTV,0,'BATEU NA CONSTRUÇÃO');aguaTorre=wrapB(aguaTorre,0,'BATEU NA CONSTRUÇÃO');cachoeira=wrapB(cachoeira,0,'BATEU NA CONSTRUÇÃO');
poste=wrapB(poste,0,'BATEU NO POSTE');lampada=wrapB(lampada,0,'BATEU NO POSTE');

// ---- suculentas (Cheiridopsis) no lugar dos mandacarus: modelo 3D instanciado, tamanhos variados, esmagáveis ao passar por cima ----
const SUCI=[[],[],[],[]],SUCG=[],SUCMAT={b:null,f:null},SUCMS=[],_sd=new THREE.Object3D(),SUCW=[.11,.14,.15,.19];let SUCOK=false;
(function(){const buf=(()=>{const b=atob(SUCD),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer;})();
  for(const v of SUCP){const parts=[];for(const[po,no,uo,io,n,ic,fl]of v){const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(buf,po,n*3),3));
    g.setAttribute('normal',new THREE.BufferAttribute(new Int8Array(buf,no,n*3),3,true));
    g.setAttribute('uv',new THREE.BufferAttribute(new Uint16Array(buf,uo,n*2),2,true));
    g.setIndex(new THREE.BufferAttribute(new Uint16Array(buf,io,ic),1));parts.push({g,fl});}SUCG.push(parts);}
  const mkT=src=>{const t=new THREE.Texture(src);t.flipY=false;t.anisotropy=4;t.needsUpdate=true;return t;};   // glTF: origem do UV no topo
  SUCMAT.b=new THREE.MeshLambertMaterial({side:THREE.DoubleSide});
  SUCMAT.f=new THREE.MeshLambertMaterial({side:THREE.DoubleSide,alphaTest:.5});
  const img=new Image();
  img.onload=()=>{SUCMAT.b.map=mkT(img);SUCMAT.b.needsUpdate=true;
    const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');x.drawImage(img,0,0,512,512);const d=x.getImageData(0,0,512,512),q=d.data;
    for(let i=0;i<q.length;i+=4){q[i+3]=(q[i]+q[i+1]+q[i+2])/3<26?0:255;}x.putImageData(d,0,0);   // fundo preto da textura da flor = transparente
    SUCMAT.f.map=mkT(c);SUCMAT.f.needsUpdate=true;SUCOK=true;};
  img.src=SUCT;})();
function sucSq(r,f,sp){r.f=f;r.sp=sp;const e=SUCMS[r.v];if(!e||r.i===undefined)return;
  _sd.position.set(r.x,r.y,r.z);_sd.rotation.set(0,r.th,0);_sd.scale.set(r.s*sp,r.s*f,r.s*sp);_sd.updateMatrix();
  for(const m of e.ms){m.setMatrixAt(r.i,_sd.matrix);m.instanceMatrix.needsUpdate=true;}}
function sucSync(){
  for(let v=0;v<4;v++){const L=SUCI[v];let e=SUCMS[v];if(!e)e=SUCMS[v]={n:-1,ms:[]};
    if(e.n!==L.length){for(const m of e.ms){scene.remove(m);if(m.dispose)m.dispose();}e.ms=[];e.n=L.length;
      if(L.length){for(const p of SUCG[v]){const m=new THREE.InstancedMesh(p.g,p.fl?SUCMAT.f:SUCMAT.b,L.length);m.frustumCulled=false;if(PBR){m.castShadow=true;m.receiveShadow=true;}e.ms.push(m);scene.add(m);}
        L.forEach((r,i)=>{r.i=i;sucSq(r,r.f===undefined?1:r.f,r.sp===undefined?1:r.sp);});}}
    for(const m of e.ms)m.visible=SUCOK;}}
function sucC(){   // uma suculenta: variante e escala aleatórias (3x a 11,5x), giro livre; colisão macia (esmaga)
  const v=Math.random()<.22?3:Math.floor(Math.random()*3),sc=3+Math.pow(Math.random(),1.7)*8.5,th=Math.atan2(CMr[2],CMr[0])+rnd(0,6.283);
  const r={x:CMt[0],y:CMt[1],z:CMt[2],th,s:sc,v,f:1,sp:1};SUCI[v].push(r);
  const hr=clamp(SUCW[v]*sc*.8,.5,2.6),k=Math.floor(CURS/RKN),B=SOLB[k]||(SOLB[k]=[]),q={x:CMt[0],z:CMt[2],c:1,s:0,hx:hr,hz:hr,kd:2,lb:'',ty:.2*sc,gy:CMt[1],ins:r};
  if(CMt[1]-gy(CURS,CURL)>.8){q.bot=CMt[1]-.3;q.top=CMt[1]+3;}
  B.push(q);}
mandacaru=sucC;

palma=wrapB(palma,1,'BATEU NA ÁRVORE');mangueira=wrapB(mangueira,1,'BATEU NA ÁRVORE');cerradoT=wrapB(cerradoT,1,'BATEU NA ÁRVORE');ipe=wrapB(ipe,1,'BATEU NA ÁRVORE');
eucalipto=wrapB(eucalipto,1,'BATEU NA ÁRVORE');araucaria=wrapB(araucaria,1,'BATEU NA ÁRVORE');sumauma=wrapB(sumauma,1,'BATEU NA ÁRVORE');jequitiba=wrapB(jequitiba,1,'BATEU NA ÁRVORE');
acai=wrapB(acai,1,'BATEU NA ÁRVORE');embauba=wrapB(embauba,1,'BATEU NA ÁRVORE');arvoreIsl=wrapB(arvoreIsl,1,'BATEU NA ÁRVORE');braTree=wrapB(braTree,1,'BATEU NA ÁRVORE');
arbusto=wrapB(arbusto,2,'');
// ---- árvore: folhas caem da copa ----
function treeLeaves(q,vn){
  const H=Math.max(3,q.ty||6),R=clamp(H*.28+.8,1.4,4),n=Math.min(46,Math.floor(5+vn*1.7));
  for(let i=0;i<n;i++){const a=rnd(0,6.283),r=Math.sqrt(Math.random())*R,y=q.gy+H*rnd(.5,1.02),G=Math.random()<.65?leafG:leafY;
    G.e(q.x+Math.cos(a)*r,y,q.z+Math.sin(a)*r,rnd(-1.2,1.2)+Math.cos(a)*.6,rnd(-.5,1.2),rnd(-1.2,1.2)+Math.sin(a)*.6,rnd(3.2,5.5),q.gy+.05);}}
// ---- arbusto: esmagado pelo veículo (achata a geometria dele) ----
function rustleSnd(){if(!ac)return;const t=ac.currentTime,s=ac.createBufferSource();s.buffer=nzBuf;const f=ac.createBiquadFilter();f.type='bandpass';f.frequency.value=2600;f.Q.value=.8;
  const g=ac.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.22,t+.03);g.gain.exponentialRampToValueAtTime(.001,t+.4);s.connect(f);f.connect(g);g.connect(mst);s.start(t);s.stop(t+.45);}
function softHit(q,dt){
  P.sp*=Math.exp(-dt*(q.cr?.3:.9));if(q.cr)return;q.cr=1;
  shake=Math.max(shake,.16);susKick(PS,-.35,-.08,0);rustleSnd();
  for(let i=0;i<16;i++){const G=Math.random()<.6?leafG:leafY,a=rnd(0,6.283),sp=rnd(.8,3.2);G.e(q.x+rnd(-.5,.5),q.gy+rnd(.2,.9),q.z+rnd(-.5,.5),Math.cos(a)*sp,rnd(1.4,4),Math.sin(a)*sp,rnd(1.6,3),q.gy+.04);}
  crushStart(q);}
function crushStart(q){const parts=[];for(const[key,v0,v1]of q.rg||[]){const g=GEOM[key];if(!g)continue;parts.push({g,v0,v1,o:g.attributes.position.array.slice(v0*3,v1*3)});}
  q.pt=parts;q.ct=0;CRUSHA.push(q);if(!CRUSHED.includes(q))CRUSHED.push(q);}
function crushApply(q,f,sp){if(q.ins)sucSq(q.ins,f,sp);for(const p of q.pt){const arr=p.g.attributes.position.array,o=p.o;for(let i=0,j=p.v0*3;i<o.length;i+=3,j+=3){arr[j]=q.x+(o[i]-q.x)*sp;arr[j+1]=q.gy+(o[i+1]-q.gy)*f;arr[j+2]=q.z+(o[i+2]-q.z)*sp;}p.g.attributes.position.needsUpdate=true;}}
function crushUpdate(dt){sucSync();if(!(dt>0))return;for(let n=CRUSHA.length-1;n>=0;n--){const q=CRUSHA[n];q.ct=Math.min(1,q.ct+dt/.3);const e=q.ct*q.ct*(3-2*q.ct);crushApply(q,1-.86*e,1+.45*e);if(q.ct>=1)CRUSHA.splice(n,1);}}
function crushReset(){for(const q of CRUSHED){if(q.pt)crushApply(q,1,1);q.cr=0;q.pt=null;}CRUSHED.length=0;CRUSHA.length=0;}
// ---- pessoas: atingidas viram ragdoll (voam, quicam, deslizam e ficam caídas) ----
const RAG=[],DEADP=[],_rq=new THREE.Quaternion(),_rq2=new THREE.Quaternion(),_rv=new THREE.Vector3(),_ru=new THREE.Vector3(),_ry=new THREE.Vector3(0,1,0);
function ragSpawn(p,x,y,z,yaw,b){
  p.dead=true;DEADP.push(p);
  const hd=P.hd||0,rx=Math.cos(hd),rz=Math.sin(hd),mv=phiAt(P.s)+P.rv,sp=P.sp,spd=Math.abs(sp),vx=Math.sin(mv)*sp,vz=-Math.cos(mv)*sp,
    side=b>=0?1:-1,sl=(1.2+Math.random()*2.2)*side*Math.min(1,.4+spd*.05),
    vx0=vx*(.62+Math.random()*.25)+rx*sl,vz0=vz*(.62+Math.random()*.25)+rz*sl;
  const r={k:p.v,tc:p.tc,sc:p.sc||1,x,y,z,gy:y,vx:vx0,vz:vz0,vy:2.4+Math.min(7.5,spd*.2)*(.7+Math.random()*.6),q:new THREE.Quaternion().setFromAxisAngle(_ry,yaw||0),st:0,nb:0,rest:0,wx:0,wy:0,wz:0};
  const hl=Math.hypot(vx0,vz0)||1,mag=(3+Math.min(7,spd*.35))*(Math.random()<.85?1:-.6);
  r.wx=vz0/hl*mag+rnd(-1.5,1.5);r.wz=-vx0/hl*mag+rnd(-1.5,1.5);r.wy=rnd(-3,3);
  if(RAG.length>=24)RAG.shift();RAG.push(r);}
function ragSpin(r,dt){const w=Math.hypot(r.wx,r.wy,r.wz);if(w>1e-3){_rv.set(r.wx/w,r.wy/w,r.wz/w);_rq2.setFromAxisAngle(_rv,w*dt);r.q.premultiply(_rq2).normalize();}return w;}
function ragUpdate(dt){
  const P3=PED3D;
  for(let n=RAG.length-1;n>=0;n--){const r=RAG[n];
    if(dt>0){
      if(r.st===0){r.vy-=16*dt;r.x+=r.vx*dt;r.y+=r.vy*dt;r.z+=r.vz*dt;ragSpin(r,dt);
        if(r.y<=r.gy&&r.vy<0){r.y=r.gy;if(r.vy<-2&&r.nb<3){r.vy=-r.vy*.3;r.vx*=.65;r.vz*=.65;r.wx*=.5;r.wy*=.5;r.wz*=.5;r.nb++;}else{r.vy=0;r.st=1;}}}
      else if(r.st===1){const f=Math.exp(-dt*3.6),fw=Math.exp(-dt*7);r.vx*=f;r.vz*=f;r.x+=r.vx*dt;r.z+=r.vz*dt;r.wx*=fw;r.wy*=fw;r.wz*=fw;const w=ragSpin(r,dt);
        _ru.set(0,1,0).applyQuaternion(r.q);const uh=Math.hypot(_ru.x,_ru.z);   // deita: leva o eixo do corpo até a horizontal
        if(uh<.97){if(uh<.05)_rv.set(r.vx||1,0,r.vz||.3).normalize();else _rv.set(_ru.x/uh,0,_ru.z/uh);_rq2.setFromUnitVectors(_ru,_rv);_rq.identity().slerp(_rq2,Math.min(1,dt*6));r.q.premultiply(_rq).normalize();}
        r.y+=(r.gy+.15-r.y)*Math.min(1,dt*8);
        if(Math.hypot(r.vx,r.vz)<.15&&uh>.97&&w<.2)r.st=2;}
      else{r.rest+=dt;if(r.rest>12)r.sc*=Math.exp(-dt*1.2);if(r.rest>15||r.sc<.05){RAG.splice(n,1);continue;}}
    }
    const k=r.k,j=P3.n[k];if(j>=P3.cap)continue;
    _pd.position.set(r.x,r.y,r.z);_pd.quaternion.copy(r.q);_pd.scale.setScalar(r.sc);_pd.updateMatrix();
    P3.m[k].setMatrixAt(j,_pd.matrix);P3.afr[k].array[j]=r.st===0?1+P3.K*.3:0;
    const a=P3.atint[k].array,o=j*3;a[o]=r.tc[0];a[o+1]=r.tc[1];a[o+2]=r.tc[2];P3.n[k]=j+1;}}
function ragReset(){for(const p of DEADP)p.dead=false;DEADP.length=0;RAG.length=0;}
function pedHit(dt){
  if(!PED3D.ready||(state!=='run'&&state!=='slide')||Math.abs(P.sp)<.8)return;
  const pt=track(P.s,P.lat),hd=P.hd||0,fx=Math.sin(hd),fz=-Math.cos(hd),rx=Math.cos(hd),rz=Math.sin(hd),car=PV.car,hl=car?2.0:1.1,hw=(car?1.0:.45)+.3,py=P.ya2;let hit=0;
  const chk=(p,x,z,y,yaw)=>{if(p.dead||!(p.ft>=tick-.15))return;if(py!==undefined&&Math.abs(py-y)>2.4)return;
    const dx=x-pt.x,dz=z-pt.z,a=dx*fx+dz*fz,b=dx*rx+dz*rz;if(Math.abs(a)>hl||Math.abs(b)>hw)return;
    ragSpawn(p,x,y,z,yaw||0,b);hit++;};
  for(const x of XING){if(!x.pm||!x.pm.visible)continue;for(const p of x.peds)chk(p,p.wx,p.wz,p.wy,p.yaw);}
  for(const p of SCP.a){if(p.ft===undefined||p.dead)continue;chk(p,p.cx,p.cz,p.cy,p.cyaw);}
  if(hit&&(P.pcd||0)<=0){P.pcd=.18;P.sp*=Math.pow(.985,hit);shake=Math.max(shake,.2);susKick(PS,-.4,-.12,0);landSnd(Math.min(6,2+Math.abs(P.sp)*.12));}
  if(P.pcd>0)P.pcd-=dt;}

const ROCK=(c,r,x,y,z)=>{const V=STG[Math.floor(Math.random()*STG.length)],q0=Math.random(),m=q0<.28?rnd(.4,.65):q0<.76?rnd(.88,1.15):rnd(1.45,2.1),   // tamanhos variados: menores, do tamanho de antes e maiores
    s0=Math.min(5,Math.max(.32,r*2*rnd(.85,1.2)*m)),sx=s0*rnd(.92,1.08),sz=s0*rnd(.85,1.15),sy=s0*rnd(1,1.35),H=sy*V.h,ey=-(H*.3+s0*.05);   // fincada no chão: cerca de 1/3 da altura enterrada
  {const hh=.162*(sx+sz),wx=CMr[0]*x+CMr[1]*ey+CMr[2]*z+CMt[0],wz=CMr[6]*x+CMr[7]*ey+CMr[8]*z+CMt[2],th=Math.atan2(CMr[2],CMr[0]),k=Math.floor(CURS/RKN),B=SOLB[k]||(SOLB[k]=[]),top=CMt[1]+ey+H+.35;
    for(const a of[th,th+.7854])B.push({x:wx,z:wz,c:Math.cos(a),s:Math.sin(a),hx:hh,hz:hh,kd:0,lb:'BATEU NA PEDRA',top,bot:-1e9});}   // colisão: dois quadrados girados 45° formam um octógono em volta da pedra
  emit('stn',V.G,pick([0xffffff,0xf1ece4,0xe0dad0]),sx,sy,sz,x,ey,z,rnd(-.1,.1),rnd(0,6.283),rnd(-.1,.1),.1,0);};
function GLW(x,y,z,col,big,k){const a=big?CA.pl:CA.ps,c=_col(col),f=k||1;
  a.p.push(CMr[0]*x+CMr[1]*y+CMr[2]*z+CMt[0],CMr[3]*x+CMr[4]*y+CMr[5]*z+CMt[1],CMr[6]*x+CMr[7]*y+CMr[8]*z+CMt[2]);a.c.push(c[0]*f,c[1]*f,c[2]*f);}
function GLWA(x,y,z,col,grp,k){const a=CA[grp],c=_col(col),f=k||1;
  a.p.push(CMr[0]*x+CMr[1]*y+CMr[2]*z+CMt[0],CMr[3]*x+CMr[4]*y+CMr[5]*z+CMt[1],CMr[6]*x+CMr[7]*y+CMr[8]*z+CMt[2]);a.c.push(c[0]*f,c[1]*f,c[2]*f);}
// posiciona o referencial local de um objeto sobre a pista (mesmo referencial da função at())
// zona de exclusão em volta do acesso da montanha (sandbox): nenhum prédio, casa, árvore ou poste do cenário da cidade nasce sobre a estrada
var MTBZ=null;
function mtBlk(u,l){if(!MTBZ){MTBZ=[];const p=MTD.p;for(let i=0;2*i+1<p.length&&p[2*i+1]<520;i++)MTBZ.push([p[2*i],p[2*i+1],i<9?7.2+22.8*(1-Math.min(1,i/8)):7.2]);}
  if(l<0||l>560)return false;for(const q of MTBZ){const dx=q[0]-u,dy=q[1]-l,r=q[2]+24;if(dx*dx+dy*dy<r*r)return true;}return false;}
function clrHit(s,lat){if(SB&&mtBlk(s,lat))return true;const a=Math.abs(lat);for(const z of CLR)if(s>=z[0]&&s<=z[1]&&a>=z[2]&&a<=z[3]&&(!z[4]||Math.sign(lat)===z[4]))return true;return false;}
function at2(s,lat,fn,yaw){if(CLRON&&CLR.length&&clrHit(s,lat))return;if(LV===2&&!DETALLOW&&detBlock(s,lat))return;CURS=s;CURL=lat;const t=trackO(s,lat),a=-t.ph+(yaw||0),c=Math.cos(a),n=Math.sin(a);
  CMr=[c,0,n,0,1,0,-n,0,c];CMt=[t.x,gy(s,lat),t.z];CA=chunk(s);fn(Math.sign(lat)||1,t);}
