/* Motor Run — composição do cenário e geometria das ruas, cruzamentos e retorno
   (módulo de script clássico: compartilha o escopo global com os demais; ordem de carga em js/carregador.js) */
// ---------- composição do cenário ----------
const URBN=[.95,.86,.83,.8,.76,.73,.7,.6,.55,.51,.47,.42,.38,.43,.45,.47,.49,.51,.53,.55,.55,.45,.5,.25,.55,.7,.95],PALZ=[WALL.vivid,WALL.ochre,WALL.colonial,WALL.ochre,WALL.modern,WALL.ochre,WALL.colonial,WALL.ochre,WALL.modern,WALL.modern,WALL.modern];
const BIGC=[1,0,0,1,1,0,0,0,1,1,1];
const TOWN=new Set([1,2,3,4,5,7,8,9,10,11,12,13,14,15,16,17,18,21,22,23]);
function urbanAt(d){const z=zoneAt(d),u=URBN[z];if(TOWN.has(z)){const len=(ZB[z+1]||L)-ZB[z],prox=Math.max(0,1-(d-ZB[z])/(len*.7));return Math.min(1,u*(.4+1.3*prox));}return u;}
function urbanPiece(sd,zn,row){const pal=PALZ[zn],big=BIGC[zn],r=Math.random();
  if(row===1){if(r<(big?.42:.7))casa(sd,pal);else if(r<.86)predio(sd,pal,Math.floor(rnd(2,big?6:4)),rnd(10,18),rnd(9,12));else if(r<.92&&zn<3)barraca(sd);else predio(sd,pal,Math.floor(rnd(3,big?8:5)),rnd(11,17),rnd(9,12));}
  else if(row===2){if(r<.38)casa(sd,pal);else if(r<(big?.72:.9))predio(sd,pal,Math.floor(rnd(3,big?8:5)),rnd(11,19),rnd(10,14));else torre(sd,Math.floor(rnd(8,big?15:9)),rnd(12,18),rnd(12,18));}
  else{if(big&&r<.55)torre(sd,Math.floor(rnd(10,zn===0||zn===10?28:18)),rnd(14,22),rnd(14,22));else if(r<.8)predio(sd,pal,Math.floor(rnd(4,10)),rnd(12,20),rnd(11,15));else casa(sd,pal);}}
function ruralPiece(sd,zn,row){const r=Math.random(),pal=PALZ[zn];
  if(row===1){
    if(zn===0)return r<.5?palma():treeFor(0);
    if(zn===1){if(r<.28)casa(sd,WALL.ochre,{flat:true,h:rnd(3.3,4.2)});else if(r<.42)barraca(sd);else if(r<.58)vaca();else treeFor(1);}
    else if(zn===2){if(r<.32)casa(sd,pal);else if(r<.45)pedras(4,1.6);else treeFor(2);}
    else if(zn===3||zn===4){if(r<.16)casa(sd,WALL.ochre,{flat:true});else if(r<.3)silo();else if(r<.44)galpao(sd);else if(r<.5)vaca();else treeFor(zn);}
    else if(zn<=7){if(r<.3)casa(sd,pal);else if(r<.42)vaca();else if(r<.5)barraca(sd);else treeFor(zn);}
    else{if(r<.3)casa(sd,pal);else treeFor(zn);}
  }else if(row===2){
    if(r<.1&&zn>=2&&zn<=7)fazenda(sd);else if(r<.34)casa(sd,pal);else if(r<.42&&(zn===3||zn===4))galpao(sd);else if(r<.5)vaca();else treeFor(zn,true);
  }else{
    if((zn===3||zn===4||zn===5)&&r<.4)pivot();else if(r<.55&&zn>=3&&zn<=5)silo();else if(r<.7)casa(sd,pal);else treeFor(zn,true);}}
const DNAMES=[['CENTRO','Av. Principal',0],['AEROPORTO','Via Expressa',0],['RODOVIÁRIA','Terminal Central',0],['ESTÁDIO','Arena da Cidade',0],['HOSPITAL','Pronto-Socorro',0],['UNIVERSIDADE','Campus Norte',0],['SHOPPING','Av. das Palmeiras',0],['PORTO','Cais e Docas',0],['PARQUE URBANO','Entrada Sul',0],['MUSEU','Praça da Cultura',0],['TEATRO','Rua das Artes',0],['FEIRA LIVRE','Mercado Central',0],['ORLA','Mirante',0],['FÓRUM','Praça Cívica',0],['ZONA DE BARES','Rua dos Boêmios',1],['BALADAS','Vila Noturna',1],['BOULEVARD NOTURNO','Bares e Clubes',1]];
function retS(u){const i0=Math.ceil((SUB-LU)/STEP);for(let i=Math.max(0,i0);i<RU.length-1;i++){if((RU[i]-u)*(RU[i+1]-u)<=0&&RU[i]!==RU[i+1])return LU+(i+(RU[i]-u)/(RU[i]-RU[i+1]))*STEP;}return LU+(RU.length-1)*STEP;}
// ---- fase 2: geometria dos detours e viaduto de retorno direto (última saída do detour de ida) ----
const VQ={h:-1e9,sg:0,off:0,in:false,i:0};
// distância (m) de um ponto (q,l) ao eixo da pista do detour: entrada reta, curva de raio 20, trecho paralelo e saída em S que termina no eixo da via principal
function detDist(W,Lp,Lr,q,l){const R=20;let m=Math.hypot(q,l-Math.min(Math.max(l,8),W-R));
  if(q<=R&&l>=W-R)m=Math.min(m,Math.abs(Math.hypot(q-R,l-(W-R))-R));
  m=Math.min(m,Math.hypot(q-Math.min(Math.max(q,R),Lp),l-W));
  if(q>Lp-6)for(let k=0;k<=Lr;k+=4)m=Math.min(m,Math.hypot(q-(Lp+k),l-W*(1-ss(k/Lr))));
  return m;}
function planVia(){
  VIA=null;VIAS=[];const ds=DET.filter(x=>x.side>0).sort((a,b)=>a.uE-b.uE);if(!ds.length)return;
  const pick=SB?[ds.find(x=>x.uE>1000)||ds[ds.length>1?1:0],ds[ds.length-1]]:[ds[ds.length-1]];
  for(const d of pick)if(!VIAS.some(v=>v.d===d))VIAS.push(mkVia(d));
  if(SB)for(const v of hubVias())VIAS.push(v);
  VIA=VIAS[VIAS.length-1];
}
function mkVia(d){
  const pts=[],ST=3,H=6.2,hw=9,q0=42;let q=q0,l=98,ph=0,sg=0;
  const add=()=>pts.push({q,l,ph,sg,h:0});add();
  const st=len=>{const n=Math.max(1,Math.round(len/ST)),ds=len/n;for(let i=0;i<n;i++){q+=Math.cos(ph)*ds;l-=Math.sin(ph)*ds;sg+=ds;add();}};
  const ar=(R,dp)=>{const n=Math.max(2,Math.round(Math.abs(dp)*R/ST)),p=dp/n,ds=Math.abs(dp)*R/n,Rs=ds/p;for(let i=0;i<n;i++){const a0=ph;ph+=p;q+=(Math.sin(ph)-Math.sin(a0))*Rs;l+=(Math.cos(ph)-Math.cos(a0))*Rs;sg+=ds;add();}};
  const sUp=120;st(sUp);ar(45,Math.PI/2);st(93);const sD0=sg;ar(55,Math.PI/2);const dl=Math.acos(1-36/160);ar(80,dl);ar(80,-dl);st(30);
  const sT=sg,sD1=sT-30,qE=q;
  for(const p of pts){const s=p.sg;p.h=s<=118?H*ss(s/118):s<=sD0?H:s>=sD1?0:H*(1-ss((s-sD0)/(sD1-sD0)));}
  const ext=[];for(let a=22;a<=q0;a+=5)ext.push({q:a,l:98});for(let a=qE;a>=qE-210;a-=5)ext.push({q:a,l:-59+9*ss((qE-a-150)/60)});
  let u0=1e9,u1=-1e9,l0=1e9,l1=-1e9;for(const p of pts.concat(ext)){u0=Math.min(u0,d.uE+p.q);u1=Math.max(u1,d.uE+p.q);l0=Math.min(l0,p.l);l1=Math.max(l1,p.l);}
  return{d,pts,ext,wd:[{qa:20,qb:q0,fn:q=>{const t=ss((q-20)/(q0-20));return[76+13*t,90+17*t];}},{qa:qE-210,qb:qE,fn:q=>{const s=qE-q;return[-68+18*ss((s-150)/60),-50];}}],sw:!SB,H,hw,T:1.5,sT:sUp-4,sD0,sD1,sTot:sT,q0,qE,u0:u0-hw-2,u1:u1+hw+2,l0:l0-hw-2,l1:l1+hw+2};
}
// asfalto em rampa (cunha) antes do início e depois do fim do tabuleiro, rente ao chão
function viaApr(q,x,V){V=V||VIA;return x?-50-12.25*(1-ss((V.qE-q)/40)):90+12.25*ss((q-20)/(V.q0-20));}
function viaPaved(u,l){for(const V of VIAS){const q=u-V.d.uE;for(const w of V.wd){if(q<w.qa-.5||q>w.qb+.5)continue;const ab=w.fn(q);if(l>=Math.min(ab[0],ab[1])-.4&&l<=Math.max(ab[0],ab[1])+.4)return true;}}return false;}
function viaQ(u,lat){
  VQ.in=false;VQ.h=-1e9;
  for(const V of VIAS){if(u<V.u0||u>V.u1||lat<V.l0||lat>V.l1)continue;
    const q=u-V.d.uE,P=V.pts,n=P.length-1;let best=1e9,bi=-1,bt=0;
    for(let i=0;i<n;i++){const a=P[i],b=P[i+1],dx=b.q-a.q,dy=b.l-a.l;let t=((q-a.q)*dx+(lat-a.l)*dy)/(dx*dx+dy*dy);
      if((i===0&&t<0)||(i===n-1&&t>1))continue;t=t<0?0:t>1?1:t;const px=a.q+dx*t-q,py=a.l+dy*t-lat,dd=px*px+py*py;if(dd<best){best=dd;bi=i;bt=t;}}
    if(bi<0||best>V.hw*V.hw)continue;
    const a=P[bi],b=P[bi+1];VQ.in=true;VQ.off=Math.sqrt(best);VQ.sg=a.sg+(b.sg-a.sg)*bt;VQ.h=elevO(u)+a.h+(b.h-a.h)*bt;VQ.i=bi;VQ.v=V;return VQ;}
  return VQ;}
function viaDist(q,l,V){V=V||VIA;let m=1e9;for(const A of[V.pts,V.ext])for(let i=0;i<A.length;i++){const dx=A[i].q-q,dy=A[i].l-l,dd=dx*dx+dy*dy;if(dd<m)m=dd;}return Math.sqrt(m);}
function vBlk(s,lat){for(const V of VIAS){if(s<V.u0-16||s>V.u1+16||lat<V.l0-16||lat>V.l1+16)continue;if(viaDist(s-V.d.uE,lat,V)<22)return true;}return false;}
// CVSV agora é declarada em 02-pedestres-3d.js
function planDet(){
  if(CVSV)return CVSV;
  const cv=CURVES.map(c=>c.slice());cv.push([5950,320,1.57]);cv.sort((a,b)=>a[0]-b[0]);let k=0,ni=0,oi=0;
  const mk=(side,uE,dir,di)=>{const night=k%3===1;k++;const nm=night?14+(ni++)%3:(oi++*5)%14;DET.push({side,uE,dir,Lp:100,Lr:100,W:76,night,nm,di});};
  cv.forEach(([c,l,A],i)=>{if(i%3)return;const di=A>0?1:-1,ep=i?Math.max(60,cv[i-1][0]+cv[i-1][1]):60,n=i<cv.length-1?cv[i+1][0]:L;
    mk(1,ep+34,1,di);mk(-1,n-34,-1,-di);});
  // dois cruzamentos grandes (estilo Shibuya) em trechos retos livres
  const busy=(a,b)=>DET.some(d=>{const e=d.uE+d.dir*(d.Lp+d.Lr),lo=Math.min(d.uE,e),hi=Math.max(d.uE,e);return a<hi+60&&b>lo-60;});
  const cand=[];for(let i=0;i<cv.length-1;i++){const e=cv[i][0]+cv[i][1],b=cv[i+1][0];if(b-e>=170&&!busy(e+20,b-20))cand.push((e+b)/2);}
  const near=m=>cand.reduce((r,u)=>r===null||Math.abs(u-m)<Math.abs(r-m)?u:r,null);
  [near(2800),near(8600)].forEach((u,i)=>{if(u!==null&&!XING.some(x=>Math.abs(x.u-u)<300))XING.push({u,off:i?33:10,heads:[],cars:[],peds:[]});});
  if(!XING.length)XING.push({u:6485,off:10,heads:[],cars:[],peds:[]});
  XING.forEach(x=>{x.sI=x.u-27;x.sR=retS(x.u+27);});
  XCUT.length=0;XING.forEach(x=>XCUT.push(x.u));planVia();
  return CVSV=cv;}
function xSig(x){const t=((P.sim||0)+x.off)%58;return t<20?{m:'G',c:'R'}:t<23?{m:'Y',c:'R'}:t<30?{m:'R',c:'R'}:t<48?{m:'R',c:'G'}:t<51?{m:'R',c:'Y'}:{m:'R',c:'R'};}
const LAMPC=[[0xff2a1a,0x3b1410],[0xffc21a,0x3b2e10],[0x2aff5a,0x10361a]];
function sigUpdate(){for(const x of XING){const s=xSig(x);for(const h of x.heads){const st=s[h.k];if(h.st!==st){h.st=st;const ix=st==='R'?0:st==='Y'?1:2;h.lamps.forEach((m,i)=>m.material.color.setHex(LAMPC[i][i===ix?0:1]));}}}}
// carros de cenário que cruzam: respeitam sentido da via, sinal vermelho e a fila
function xcarsUpdate(dt){
  if(!XING.length)return;const pu=uOf(P.s),go=state==='run'||state==='slide';
  for(const x of XING){const near=Math.abs(pu-x.u)<650,sg=xSig(x);
    for(const c of x.cars){
      if(!near){c.g.visible=c.sd.visible=false;continue;}c.g.visible=c.sd.visible=true;
      if(go&&dt>0){
        const dist=c.dir>0?(-70-c.lat):(c.lat-33),stop=sg.c!=='G';let vm=c.v0;
        if(stop&&dist>-1&&!(sg.c==='Y'&&dist<c.v*.9)){const d=dist-1.4;vm=Math.min(vm,d>0?Math.sqrt(2*5*d):0);}
        let gap=1e9;for(const o of x.cars)if(o!==c&&o.ln===c.ln){const sp=c.dir*(o.lat-c.lat),dd=sp-5.4;if((sp>0||(sp>-.5&&x.cars.indexOf(o)<x.cars.indexOf(c)))&&dd<gap)gap=dd;}
        if(gap<1e8){vm=Math.min(vm,gap>0?Math.sqrt(2*5*gap):0);if(gap<-.6)c.lat-=c.dir*Math.min(-gap,5*dt);}
        if(c.stun>0){c.stun-=dt;vm=0;}
        c.v+=clamp(vm-c.v,-12*dt,3.5*dt);c.lat+=c.dir*c.v*dt;
        const lo=x.lo!==undefined?x.lo:-150,hi=x.hi!==undefined?x.hi:90;   // alcance total do vai-e-vem: cruzamento + a extensão de 11b-ruas-acesso.js, quando existir
        if(c.dir>0&&c.lat>hi){c.lat=lo;while(x.cars.some(o=>o!==c&&o.ln===c.ln&&Math.abs(o.lat-c.lat)<12))c.lat-=8;}else if(c.dir<0&&c.lat<lo){c.lat=hi;while(x.cars.some(o=>o!==c&&o.ln===c.ln&&Math.abs(o.lat-c.lat)<12))c.lat+=8;}}
      const t=trackO(c.u,c.lat),yaw=phiO(c.u)+(c.dir>0?Math.PI/2:-Math.PI/2);
      c.g.position.set(t.x,gy(c.u,c.lat),t.z);c.sd.position.set(t.x,gy(c.u,c.lat)+.04,t.z);v3Pose(c,yaw,0,0,go?dt:0);c.sd.rotation.z=-yaw;}}}
function buildXCars(){
  XING.forEach(x=>{
    x.lo=-(sbXBound?sbXBound(x.u,-1):150);x.hi=sbXBound?sbXBound(x.u,1):90;   // 11b-ruas-acesso.js: até onde a rua do cruzamento foi estendida de cada lado (-150/90 quando não houver extensão)
    const span=x.hi-x.lo,nk=Math.max(3,Math.round(span/95));   // carros por faixa, mantendo a mesma densidade de antes (1 a cada ~95 m) mesmo com a rua mais longa
    for(let ln=0;ln<6;ln++){const dir=ln<3?1:-1,off=ln<3?-(3.3+6.5*ln):(3.3+6.5*(ln-3));
    for(let k=0;k<nk;k++){const sp={car:true,t:pick(['fusca','uno','kombi','escort','kadett']),ci:Math.floor(Math.random()*9),ri:0,si:Math.floor(Math.random()*6),ki:Math.floor(Math.random()*3)};
      const m=makeVeh3D(sp),g=m.group;scene.add(g);const sd=new THREE.Mesh(OSG,OSM);sd.rotation.x=-Math.PI/2;sd.scale.set(sp.t==='kombi'?1.45:1.3,sp.t==='kombi'?2.8:2.4,1);scene.add(sd);
      x.cars.push({ln,dir,u:x.u+off,lat:dir>0?x.lo+k*(span/nk)+rnd(0,span/nk*.3):x.hi-k*(span/nk)-rnd(0,span/nk*.3),v:0,v0:rnd(11,15),g,sd,m3:m,stun:0});}}});}
// pedestres: atravessam quando o sinal fecha para os carros
const _pd=new THREE.Object3D();
function pedUpdate(dt){
  const pu=uOf(P.s),go=state==='run'||state==='slide',P3=PED3D,r3=P3.ready;
  if(r3)for(let k=0;k<P3.m.length;k++)P3.n[k]=0;
  for(const x of XING){if(!x.pm)continue;const near=Math.abs(pu-x.u)<(r3?300:420);x.pm.visible=near;if(!near)continue;const sg=xSig(x);
    x.peds.forEach((p,i)=>{if(p.dead)return;const act=p.t===0?sg.m==='R':sg.c==='R';let mv=false;
      if(act&&!p.on){p.on=true;p.dl=p.cr?0:rnd(0,p.t?10:7);p.done=false;}if(!act){p.on=false;if(!p.cr)p.done=false;}
      if(go&&(act||p.cr)&&!p.done){if(p.dl>0)p.dl-=dt;else{mv=true;p.cr=true;p.p+=dt*p.sp/p.len;if(p.p>=1){p.p=0;p.done=true;p.cr=false;const a=p.a;p.a=p.b;p.b=a;}}}   // sinal fechou no meio da rua: termina de atravessar
      const q=p.p,u=p.a[0]+(p.b[0]-p.a[0])*q,l=p.a[1]+(p.b[1]-p.a[1])*q,t=trackO(u,l);
      if(r3){p.wx=t.x;p.wz=t.z;p.wy=gy(u,l)+.04;p.ft=tick;
        if(p.yaw===undefined||(mv&&p.ya!==p.a)){const ta=trackO(p.a[0],p.a[1]),tb=trackO(p.b[0],p.b[1]);p.yaw=Math.atan2(tb.x-ta.x,tb.z-ta.z);p.ya=p.a;}
        if(mv)p.ph=(p.ph+dt*p.sp/1.75/P3.dur)%1;
        const k=p.v,j=P3.n[k];
        if(j<P3.cap){_pd.position.set(t.x,gy(u,l)+.04,t.z);_pd.rotation.set(0,p.yaw,0);_pd.scale.setScalar(p.sc);_pd.updateMatrix();
          P3.m[k].setMatrixAt(j,_pd.matrix);P3.afr[k].array[j]=mv?1+p.ph*P3.K:0;
          const ta3=P3.atint[k].array,o3=j*3;ta3[o3]=p.tc[0];ta3[o3+1]=p.tc[1];ta3[o3+2]=p.tc[2];P3.n[k]=j+1;}
      }else if(x.pm.setMatrixAt){_pd.position.set(t.x,gy(u,l)+.04+Math.abs(Math.sin(tick*7+i))*.04*(q>0?1:0),t.z);_pd.updateMatrix();x.pm.setMatrixAt(i,_pd.matrix);}
    });
    if(!r3&&x.pm.instanceMatrix)x.pm.instanceMatrix.needsUpdate=true;}
  if(r3){scpUpdate(dt);ragUpdate(dt);}
  if(r3)for(let k=0;k<P3.m.length;k++){const m=P3.m[k];m.count=P3.n[k];m.visible=P3.n[k]>0;m.instanceMatrix.needsUpdate=true;P3.afr[k].needsUpdate=true;P3.atint[k].needsUpdate=true;}
}
function sigCap(o,dt){
  let v=o.v;if(o.rsp===undefined)o.rsp=Math.random()<.75;if(!o.rsp)return v;
  for(const x of XING){let d;if(o.s<=LU)d=x.sI-o.s;else if(o.s>=SUB)d=x.sR-o.s;else continue;if(d<-3||d>320)continue;
    const sg=xSig(x);if(sg.m==='G'||(sg.m==='Y'&&d<o.v*.9))continue;
    v=Math.max(Math.min(v,Math.sqrt(2*7*Math.max(0,d-1.5))),o.v-16*dt);}
  return v;}
function buildMedian(){
  const u0=-140,u1=LU-330,st=3,gp=[],gu=[],gi=[],cp=[],ci=[];
  const nearX=u=>XCUT.some(x=>Math.abs(u-x)<32);
  const V=(arr,u,lat,dy)=>{const t=trackO(u,lat);arr.push(t.x,t.y+dy,t.z);};
  for(let u=u0;u<u1;u+=st){if(nearX(u)&&nearX(u+st))continue;
    const b=gp.length/3;V(gp,u,-14.7,.02);V(gp,u,-21.3,.02);V(gp,u+st,-14.7,.02);V(gp,u+st,-21.3,.02);
    for(const[l,uu]of[[-14.7,u],[-21.3,u],[-14.7,u+st],[-21.3,u+st]])gu.push(l/TSZ,uu/TSZ);gi.push(b,b+1,b+2,b+1,b+3,b+2);
    const c=cp.length/3;V(cp,u,-14,.01);V(cp,u,-14.7,.03);V(cp,u+st,-14,.01);V(cp,u+st,-14.7,.03);ci.push(c,c+1,c+2,c+1,c+3,c+2);
    const e=cp.length/3;V(cp,u,-21.3,.03);V(cp,u,-22,.01);V(cp,u+st,-21.3,.03);V(cp,u+st,-22,.01);ci.push(e,e+1,e+2,e+1,e+3,e+2);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(gp,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(gu,2));g.setIndex(gi);g.computeVertexNormals();
  scene.add(new THREE.Mesh(g,ground.material));
  const g2=new THREE.BufferGeometry();g2.setAttribute('position',new THREE.Float32BufferAttribute(cp,3));g2.setIndex(ci);g2.computeVertexNormals();
  scene.add(new THREE.Mesh(g2,new THREE.MeshLambertMaterial({color:0xc4c6c0,side:THREE.DoubleSide})));
}
function buildVia(){for(const v of VIAS){VIA=v;buildVia1();}VIA=VIAS[VIAS.length-1]||null;}
function buildVia1(){
  const V=VIA;if(!V)return;const d=V.d,P=V.pts,hw=V.hw,PW=.6,PH=1,T=V.T,n=P.length;
  const sw=h=>{const b=ss((h-2.4)/1.4),ds=h+.3;return ds*(1-b)+T*b;};
  const roadLow=(i,s,h)=>{const p=P[i],l=p.l+s*(hw-PW/2)*Math.cos(p.ph);return h<=3.8&&l>-51.4&&l<15.4;};
  const W=(i,o,dy)=>{const p=P[i],q=p.q+o*Math.sin(p.ph),l=p.l+o*Math.cos(p.ph),u=d.uE+q,t=trackO(u,l);return[t.x,elevO(u)+p.h+dy,t.z];};
  const A={p:[],uv:[],i:[]},C={p:[],i:[]},D={p:[],i:[]};
  const quad=(Z,a,b,c,e)=>{const k=Z.p.length/3;Z.p.push(...a,...b,...c,...e);Z.i.push(k,k+1,k+2,k+1,k+3,k+2);};
  for(let i=0;i<n-1;i++){const j=i+1,h=(P[i].h+P[j].h)/2,di=sw(P[i].h),dj=sw(P[j].h),ia=hw-PW;
    { const k=A.p.length/3;A.p.push(...W(i,-ia,.03),...W(i,ia,.03),...W(j,-ia,.03),...W(j,ia,.03));
      const v0=P[i].sg/16,v1=P[j].sg/16;A.uv.push(0,v0,1,v0,0,v1,1,v1);A.i.push(k,k+1,k+2,k+1,k+3,k+2);}
    if(h>.3){for(const s of[-1,1]){if(h<2.4||roadLow(i,s,h))continue;
      quad(C,W(i,s*ia,0),W(i,s*ia,PH),W(j,s*ia,0),W(j,s*ia,PH));          // face interna do parapeito
      quad(C,W(i,s*ia,PH),W(i,s*hw,PH),W(j,s*ia,PH),W(j,s*hw,PH));        // topo
      quad(C,W(i,s*hw,PH),W(i,s*hw,-di),W(j,s*hw,PH),W(j,s*hw,-dj));}      // face externa
      quad(D,W(i,-hw,-di),W(i,hw,-di),W(j,-hw,-dj),W(j,hw,-dj));}          // sob o tabuleiro
    else for(const s of[-1,1])quad(C,W(i,s*ia,0),W(i,s*hw,0),W(j,s*ia,0),W(j,s*hw,0));
  }
  const mkG=(Z,uv)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(Z.p,3));if(uv)g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(Z.i);g.computeVertexNormals();return g;};
  // asfalto do tabuleiro: 2 faixas, bordas brancas e linha central tracejada
  const c=document.createElement('canvas');c.width=256;c.height=512;const g=c.getContext('2d');g.scale(4,4);g.fillStyle='#46474d';g.fillRect(0,0,64,128);
  for(let i=0;i<300;i++){g.fillStyle=Math.random()<.5?'#3d3e44':'#52535a';g.fillRect(Math.random()*64,Math.random()*128,2,2);}
  g.fillStyle='#e8e8e2';g.fillRect(3,0,3,128);g.fillRect(58,0,3,128);for(let y=0;y<128;y+=64)g.fillRect(31,y,2,32);
  const tx=new THREE.CanvasTexture(c);tx.wrapS=tx.wrapT=THREE.RepeatWrapping;tx.anisotropy=4;
  const am=asphaltize(RM({map:tx,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-8,polygonOffsetUnits:-8}),2.2,2.5);TINTM.push(am);
  scene.add(new THREE.Mesh(mkG(A,A.uv),am));
  scene.add(new THREE.Mesh(mkG(C),new THREE.MeshLambertMaterial({color:0xc9ccc7,side:THREE.DoubleSide})));
  scene.add(new THREE.Mesh(mkG(D),new THREE.MeshLambertMaterial({color:0x8d908b,side:THREE.DoubleSide})));
  // cunhas de asfalto rentes ao chão: entrada e saída do viaduto se fundem às pistas vizinhas
  {const c0=document.createElement('canvas');c0.width=c0.height=64;const g0=c0.getContext('2d');g0.fillStyle='#46474d';g0.fillRect(0,0,64,64);for(let i=0;i<200;i++){g0.fillStyle=Math.random()<.5?'#3d3e44':'#52535a';g0.fillRect(Math.random()*64,Math.random()*64,2,2);}
    const t0=new THREE.CanvasTexture(c0);t0.wrapS=t0.wrapT=THREE.RepeatWrapping;
    const m0=asphaltize(RM({map:t0,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-6}),3,3);TINTM.push(m0);
    const Z={p:[],uv:[],i:[]};
    const strip2=(qa,qb,fn,nn)=>{const k0=Z.p.length/3;for(let j=0;j<=nn;j++){const q=qa+(qb-qa)*j/nn,ab=fn(q),u=d.uE+q,t1=trackO(u,ab[0]),t2=trackO(u,ab[1]),y=elevO(u)+.02;Z.p.push(t1.x,y,t1.z,t2.x,y,t2.z);Z.uv.push(ab[0]/8,q/8,ab[1]/8,q/8);}
      for(let j=0;j<nn;j++){const k=k0+j*2;Z.i.push(k,k+1,k+2,k+1,k+3,k+2);}};
    for(const w of V.wd)strip2(w.qa,w.qb,w.fn,Math.max(6,Math.round((w.qb-w.qa)/4)));
    scene.add(new THREE.Mesh(mkG(Z,Z.uv),m0));}
  // paredes (parapeitos/aterro) e pilares sólidos: só colidem com quem está na mesma altura
  const wl=[];
  for(let i=0;i<n-1;i++){const h=(P[i].h+P[i+1].h)/2;if(h<2.4)continue;
    for(const s of[-1,1]){if(roadLow(i,s,h))continue;const a=W(i,s*(hw-PW/2),0),b=W(i+1,s*(hw-PW/2),0),dx=b[0]-a[0],dz=b[2]-a[2],ln=Math.hypot(dx,dz),u=d.uE+(P[i].q+P[i+1].q)/2,k=Math.floor(u/RKN),ab=elevO(u)+h;
      (SOLB[k]||(SOLB[k]=[])).push({x:(a[0]+b[0])/2,z:(a[2]+b[2])/2,c:dx/ln,s:-dz/ln,hx:ln/2+.15,hz:PW/2+.05,top:ab+PH,bot:h<=3.8?-1e9:ab-.3});}}
  const onRoad=(q,l)=>{if(l<14.8&&l>-50.8&&!(l<-14.8&&l>-21.4))return true;return detDist(d.W,d.Lp,d.Lr,q,l)<17;};
  DETALLOW=true;
  let last=-99;
  for(let i=4;i<n-4;i++){const p=P[i];if(p.h<3||p.sg-last<22)continue;if(onRoad(p.q,p.l))continue;last=p.sg;
    const u=d.uE+p.q,ab=elevO(u)+p.h,top=ab-T-1.1;
    at2(u,p.l,()=>{const gb=CMt[1],ch=top-gb;if(ch<=.5)return;
      Bo(0xaeb2ad,3.2,ch+.4,2.4,0,ch/2-.2,0);Bo(0xb9bdb8,hw*2-.2,1.1,2.8,0,ch+.55,0);regBox(1.6,1.2);
      const ar=SOLB[Math.floor(CURS/RKN)];const o=ar[ar.length-1];o.top=ab-T-.2;o.bot=-1e9;},p.ph);}
  // postes de luz sobre o tabuleiro
  let lk=0;for(let i=6;i<n-6;i+=12){const p=P[i];if(p.h<2)continue;const s=(lk++%2)?1:-1,off=s*(hw-PW-.2),q=p.q+off*Math.sin(p.ph),l=p.l+off*Math.cos(p.ph),u=d.uE+q;
    at2(u,l,()=>{CMt[1]+=elevO(u)+p.h-gy(u,l);lampada(1,false);},p.ph+(s<0?Math.PI:0));}
  // placa de aviso antes do início da rampa
  if(!V.nosign){const cv=document.createElement('canvas');cv.width=512;cv.height=192;const x=cv.getContext('2d');x.fillStyle='#0d6b3c';x.fillRect(0,0,512,192);x.strokeStyle='#fff';x.lineWidth=7;x.strokeRect(6,6,500,180);
    x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.font='bold 66px sans-serif';x.fillText('VIADUTO',225,62);x.font='bold 34px sans-serif';x.fillText('RETORNO DIRETO',225,118);x.font='bold 28px sans-serif';x.fillText('70 km/h',225,160);
    x.beginPath();[[-50,-14],[8,-14],[8,-40],[58,0],[8,40],[8,14],[-50,14]].forEach(([a,b],k)=>{const X=440+a,Y=96+b;k?x.lineTo(X,Y):x.moveTo(X,Y);});x.fill();
    const tex=new THREE.CanvasTexture(cv);tex.anisotropy=4;
    at(d.uE+16,114,g2=>{const pm=new THREE.MeshLambertMaterial({color:0x55585e});for(const px of[-4.4,.6]){const p=new THREE.Mesh(new THREE.BoxGeometry(.22,5.2,.22),pm);p.position.set(px,2.6,0);g2.add(p);}
      const m=new THREE.Mesh(new THREE.PlaneGeometry(6.4,2.4),new THREE.MeshBasicMaterial({map:tex,color:0xcfd4dc}));m.position.set(-1.9,4.4,.14);g2.add(m);});}
  DETALLOW=false;
}
function city2(){
  const cvs=planDet();
  const zp=[],zi=[];let zn=0;
  const quad=(s0,s1,l0,l1)=>{for(const[s,l]of[[s0,l0],[s0,l1],[s1,l0],[s1,l1]]){const p=trackO(s,l);zp.push(p.x,p.y+.04,p.z);}zi.push(zn,zn+1,zn+2,zn+1,zn+3,zn+2);zn+=4;};
  const quadP=(a,b,c,d)=>{for(const[s,l]of[a,b,c,d]){const p=trackO(s,l);zp.push(p.x,p.y+.04,p.z);}zi.push(zn,zn+1,zn+2,zn+1,zn+3,zn+2);zn+=4;};
  const zebra=(sc,c0)=>{for(let l=c0-12.6;l+.9<=c0+12.7;l+=1.8)quad(sc,sc+3.4,l,l+.9);};
  const nearE=(u,side)=>DET.some(d=>d.side===side&&Math.abs(u-d.uE)<13);
  const nearX=u=>XING.some(x=>Math.abs(u-x.u)<62);
  const HM=new THREE.MeshLambertMaterial({color:0x1b1c20}),PM=new THREE.MeshLambertMaterial({color:0x3d3f44});
  const head=(x,yc,st)=>{Bo(0x1b1c20,.55,1.5,.5,x,yc,0);Bo(0x3d3f44,.12,.4,.12,x,yc+.9,0);
    [[0xff2a1a,0x4a1410],[0xffc21a,0x4a3a10],[0x2aff5a,0x104a1c]].forEach(([on,off],i)=>{const y=yc+.5-.5*i;
      if(i===st){BoL(on,.34,.34,.06,x,y,.27);GLW(x,y,.45,on,false,1.1);}else Bo(off,.34,.34,.06,x,y,.26);});};
  const semaforo=st=>{const L=9.5;CYL(0x3d3f44,.15,6.4,0,3.2,0);Bo(0x3d3f44,L,.18,.18,-L/2,6.2,0);head(-L+.6,5.3,st);head(-L*.5,5.3,st);};
  const arrow=(dir,cx,cy,z,sc,col)=>{Bo(col,.9*sc,.2*sc,.05,cx,cy,z);Bo(col,.55*sc,.2*sc,.05,cx+dir*.28*sc,cy+.2*sc,z,0,0,-.785*dir);Bo(col,.55*sc,.2*sc,.05,cx+dir*.28*sc,cy-.2*sc,z,0,0,.785*dir);};
  const diamond=dir=>{CYL(0x6e7076,.07,3,0,1.5,0);Bo(0xf2c230,1.7,1.7,.08,0,3.4,0,0,0,Math.PI/4);Bo(0x15151a,1.9,1.9,.06,0,3.4,-.03,0,0,Math.PI/4);arrow(dir,0,3.4,.07,1.05,0x15151a);};
  const chevron=dir=>{Bo(0x3a3a3e,.22,2.6,.22,0,1.3,0);Bo(0xf2c230,2.6,2.4,.14,0,2.9,0);
    Bo(0x15151a,.38,1.5,.1,.05*dir,3.35,.09,0,0,.75*dir);Bo(0x15151a,.38,1.5,.1,.05*dir,2.45,.09,0,0,-.75*dir);};
  const green=(d,s,lat)=>{const [a,b]=DNAMES[d.nm],dir=d.di,c=document.createElement('canvas');c.width=512;c.height=192;const x=c.getContext('2d');
    x.fillStyle='#0d6b3c';x.fillRect(0,0,512,192);x.strokeStyle='#fff';x.lineWidth=7;x.strokeRect(6,6,500,180);x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';
    const tx=dir>0?225:287;let fs=56;x.font='bold '+fs+'px sans-serif';while(x.measureText(a).width>330&&fs>22){fs-=2;x.font='bold '+fs+'px sans-serif';}x.fillText(a,tx,70);
    x.font='bold 34px sans-serif';x.fillText(b,tx,136);
    const cx=dir>0?440:72,cy=96;x.beginPath();[[-50,-14],[8,-14],[8,-40],[58,0],[8,40],[8,14],[-50,14]].forEach(([u,v],i)=>{const X=cx+u*dir,Y=cy+v;i?x.lineTo(X,Y):x.moveTo(X,Y);});x.fill();
    const tex=new THREE.CanvasTexture(c);tex.anisotropy=4;
    at(s,lat,g=>{if(d.side<0)g.rotation.y+=Math.PI;const pm=new THREE.MeshLambertMaterial({color:0x55585e});
      for(const px of[-4.4,.6]){const p=new THREE.Mesh(new THREE.BoxGeometry(.22,5.2,.22),pm);p.position.set(px,2.6,0);g.add(p);}
      const m=new THREE.Mesh(new THREE.PlaneGeometry(6.4,2.4),new THREE.MeshBasicMaterial({map:tex,color:0xcfd4dc}));m.position.set(-1.9,4.4,.14);g.add(m);});};
  const RS=-51.8,RL=-20.4;
  // ---- faixas de pedestres + semáforos (trechos retos) ----
  const xs=[160];for(let i=0;i<cvs.length-1;i++){const e=cvs[i][0]+cvs[i][1],b=cvs[i+1][0];if(b-e>=150)xs.push((e+b)/2);}
  DETALLOW=true;
  xs.filter((_,i)=>i%2===0).forEach((sc,k)=>{if(nearX(sc))return;
    zebra(sc,0);quad(sc-3.6,sc-3.1,-13,13);zebra(sc,-36);quad(sc+6.5,sc+7,-49,-23);
    if(!nearE(sc-8,1))at2(sc-8,16.4,()=>semaforo([2,0,2,1,2,2][k%6]));
    if(!nearE(sc+12,-1))at2(sc+12,RS,()=>semaforo([2,2,0,2,1,2][k%6]),Math.PI);});
  // ---- placas de curva e setas ----
  cvs.forEach(([c,l,A],i)=>{const di=A>0?1:-1;
    if(!nearE(c-130,1)&&!nearX(c-130))at2(c-130,16.4,()=>diamond(di));if(!nearE(c+l+130,-1)&&!nearX(c+l+130))at2(c+l+130,RS,()=>diamond(-di),Math.PI);
    DETALLOW=false;
    for(const f of[.2,.5,.8]){at2(c+l*f,di>0?-15.7:15.9,()=>chevron(di));at2(c+l*f,di>0?RS:RL,()=>chevron(-di),Math.PI);}
    DETALLOW=true;});
  // ---- asfalto ----
  const mkAsp=lanes=>{const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');g.scale(4,4);g.fillStyle='#46474d';g.fillRect(0,0,128,128);
    for(let i=0;i<700;i++){g.fillStyle=Math.random()<.5?'#3d3e44':'#52535a';g.fillRect(Math.random()*128,Math.random()*128,2,2);}
    if(lanes){g.fillStyle='#e8e8e2';g.fillRect(3,0,3,128);g.fillRect(122,0,3,128);
      if(lanes===3){for(const x of[41,84])g.fillRect(x,0,3,64);}
      else{for(const x of[20,41,85,106])g.fillRect(x,0,3,64);g.fillStyle='#e8b923';g.fillRect(61,0,2,128);g.fillRect(66,0,2,128);}}
    const x=new THREE.CanvasTexture(c);x.wrapS=x.wrapT=THREE.RepeatWrapping;x.anisotropy=4;return x;};
  const mm=(lanes,off)=>{const m=asphaltize(RM({map:mkAsp(lanes),side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:off,polygonOffsetUnits:off}),3,4);TINTM.push(m);return m;};
  const MP=mm(0,-4),ML3=mm(3,-3),ML6=mm(6,-3),MB=mm(0,-5);
  const newAcc=()=>({pos:[],uv:[],idx:[]});
  const flush=(a,mat)=>{if(!a.idx.length)return;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(a.pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(a.uv,2));g.setIndex(a.idx);scene.add(new THREE.Mesh(g,mat));};
  const strip=(a,secs,pt,seg,rep)=>{const b0=a.pos.length/3;secs.forEach(([p,q],i)=>{[p,q].forEach((pp,j)=>{const [u,lat]=pt(pp),t=trackO(u,lat);a.pos.push(t.x,gy(u,lat)+.03,t.z);a.uv.push(j*rep,i*seg/16);});
    if(i<secs.length-1){const k=b0+i*2;a.idx.push(k,k+1,k+2,k+1,k+3,k+2);}});};
  const range=(a,b,st)=>{const n=Math.max(1,Math.ceil(Math.abs(b-a)/st)),r=[];for(let i=0;i<=n;i++)r.push(a+(b-a)*i/n);return r;};
  // ---- placas neon e prédios ----
  const nameTex={};
  const neon=(txt,col)=>{const k=txt+col;if(nameTex[k])return nameTex[k];const c=document.createElement('canvas');c.width=512;c.height=160;const x=c.getContext('2d');
    x.fillStyle='#08060d';x.fillRect(0,0,512,160);x.shadowColor=col;x.shadowBlur=18;x.strokeStyle=col;x.lineWidth=6;x.strokeRect(8,8,496,144);
    let fs=64;x.font='bold '+fs+'px Georgia,serif';while(x.measureText(txt).width>440&&fs>20){fs-=2;x.font='bold '+fs+'px Georgia,serif';}
    x.textAlign='center';x.textBaseline='middle';x.fillStyle=col;x.shadowBlur=30;x.fillText(txt,256,82);x.shadowBlur=8;x.fillStyle='#fff';x.fillText(txt,256,82);
    return nameTex[k]=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),side:THREE.DoubleSide});};
  const venue=(club,col2)=>{const H=club?10:6.5,body=club?0x14121c:0x2b1d18,trim=0xd9ad4a;
    Bo(body,12,H,16,0,H/2,0);Bo(trim,12.4,.35,16.4,0,H+.1,0);Bo(0x0c0b10,10,.5,14,0,H+.5,0);
    if(club){for(let k=-3;k<=3;k++)BoL(k%2?0x43e8ff:0xff3bd4,.14,H-1.2,.22,6.1,H/2,k*2.3);BoL(col2,.1,3,9.6,6.1,H-2.4,0);Bo(0x0a0a10,.14,3,3.4,6.12,1.5,0);
      emit('lit',U.box,0x66ccff,.14,34,.14,0,H+17,-4,0,0,.3,0,0);emit('lit',U.box,0xff5be0,.14,34,.14,0,H+17,4,0,0,-.3,0,0);
      GLW(6.6,H-2,0,col2,true,2);GLW(6.6,3,-4,0xff3bd4,true,1.6);GLW(6.6,3,4,0x43e8ff,true,1.6);}
    else{for(const z of[-5.4,5.4])BoL(0xffb04a,.1,2.5,2.8,6.1,2.3,z);BoL(0xffe0a0,.1,2.6,1.8,6.1,1.4,0);BoL(0xffa23a,.1,1.5,13,6.1,H-1.5,0);
      for(const z of[-7.9,-3.3,3.3,7.9])Bo(trim,.28,H-.4,.3,6.15,H/2,z);GLW(6.8,3.4,0,0xffd27a,true,1.6);GLW(6.8,H-1.5,-5,0xffb04a,true,1.2);GLW(6.8,H-1.5,5,0xffb04a,true,1.2);}
    Bo(trim,2.4,.22,10,7.1,3.7,0);Bo(0x7a1020,2.4,.05,10,7.1,3.84,0);for(const z of[-4.8,4.8])CYL(trim,.07,3.6,8.2,1.8,z);
    Bo(0x7a1020,5,.05,2.4,8.6,.05,0);for(const s of[-1,1]){CYL(trim,.06,1.05,8,.52,s*1.7);CYL(trim,.06,1.05,10.8,.52,s*1.7);Bo(0x8a1020,2.8,.06,.06,9.4,.95,s*1.7);}
    for(const z of[-6.5,6.5]){CYL(0x3a2a20,.5,.8,9,.4,z);Fo(0x2f6a2f,.9,.8,.9,9,1.3,z,0);}
    regBox(6.4,8.2);};
  const bldg=(sd,kind)=>{const pal=PALZ[10];
    if(kind==='house'){const wz=rnd(8,11),dx=rnd(7,10);casa(sd,pal,{wz,dx});regBox(dx/2+.3,wz/2+.3);}
    else if(kind==='tower'){const dz=rnd(14,20),dx=rnd(14,20);torre(sd,Math.floor(rnd(8,18)),dz,dx);regBox(dx/2+.3,dz/2+.3);}
    else{const dz=rnd(12,18),dx=rnd(10,14);predio(sd,pal,Math.floor(rnd(3,8)),dz,dx);regBox(dx/2+.3,dz/2+.3);}
    if(SB)sbLotAt();};
  const kinds=['house','block','block','house','tower'];
  const pole=()=>{CYL(0x44484c,.13,8,0,4,0);BoL(0xfff2b0,.9,.22,.9,0,8.1,0);GLW(0,8.3,0,0xfff2b0,true,1);regBox(.35,.35);};
  const mnames={club:['CLUB ÉDEN','NOIR CLUB','ONYX NIGHT','VELVET CLUB','SKY CLUB'],bar:['BAR DOURADO','LE SALON','GOLD ROOM','CHIQUE BAR','ÉBANO LOUNGE','CRISTAL BAR']};
  const ncol=['#ff3bd4','#43e8ff','#ffcf5a','#9b6bff'];let vk=0;
  const col2h=c=>parseInt(c.slice(1),16);
  // ---- ruas alternativas: 3 faixas, entrada em 90°, saída suave ----
  DET.forEach(d=>{
    const put=(dd,l,fn,ya)=>{const [u,lat]=[d.uE+d.dir*dd,d.side>0?l:-36-l];at2(u,lat,fn,(d.side>0?0:Math.PI)+(ya||0));};
    const putG=(dd,l,fn)=>{const u=d.uE+d.dir*dd,lat=d.side>0?l:-36-l,g=at(u,lat,fn);g.position.y=gy(u,lat);if(d.side<0)g.rotation.y+=Math.PI;return g;};
    const pt=([dd,l])=>[d.uE+d.dir*dd,d.side>0?l:-36-l],W=d.W,Lp=d.Lp,Lr=d.Lr;
    const VV=VIAS.find(v=>v.d===d),isV=!!VV,vOK=(q,l,r)=>!isV||viaDist(q,l,VV)>=r+VV.hw+2.5;
    const [MDl,MDp]=city2.MD||(city2.MD=[mm(3,-1),mm(0,-1)]);
    const aD=newAcc(),aF=newAcc();
    {const Rr=20,P=[];
     const push=(q,l,tq,tl)=>{const n=Math.hypot(tq,tl);P.push([q,l,-tl/n,tq/n]);};
     for(let l=8;l<W-Rr;l+=2.5)push(0,l,0,1);                                                    // rua de entrada (reta)
     for(let k=0;k<=12;k++){const a=Math.PI/2*k/12;push(Rr-Rr*Math.cos(a),W-Rr+Rr*Math.sin(a),Math.sin(a),Math.cos(a));}   // curva arredondada
     for(let q=Rr+2.5;q<Lp;q+=2.5)push(q,W,1,0);                                                 // trecho paralelo
     for(let k=0;k<=Lr/2.5;k++){const x=k*2.5/Lr;push(Lp+k*2.5,W*(1-ss(x)),1,-W*6*x*(1-x)/Lr);}   // saída em S: termina alinhada ao eixo da via principal
     let sa=0;P.forEach((p,i)=>{if(i)sa+=Math.hypot(p[0]-P[i-1][0],p[1]-P[i-1][1]);
       [[14,0],[-14,1]].forEach(([o,j])=>{const [u,lat]=pt([p[0]+o*p[2],p[1]+o*p[3]]),t=trackO(u,lat);aD.pos.push(t.x,t.y,t.z);aD.uv.push(j,sa/16);});
       if(i<P.length-1){const k=i*2;aD.idx.push(k,k+1,k+2,k+1,k+3,k+2);}});}
    // cantos de entrada arredondados (raio 8) onde a rua do detour encontra a via principal
    for(const sg of[1,-1]){const Rf=8,k0=aF.pos.length/3,vv=(q,l)=>{const [u,lat]=pt([q,l]),t=trackO(u,lat);aF.pos.push(t.x,t.y,t.z);aF.uv.push(q/8,l/8);};
      vv(sg*14,13.4);for(let k=0;k<=8;k++){const b=Math.PI/2*k/8;vv(sg*(14+Rf-Rf*Math.cos(b)),14+Rf-Rf*Math.sin(b));}
      for(let k=0;k<8;k++)aF.idx.push(k0,k0+1+k,k0+2+k);}
    flush(aD,MDl);flush(aF,MDp);
    // iluminação
    for(let q=4;q<Lp;q+=26){if(vOK(q,W+15.5,1.2)&&detDist(W,Lp,Lr,q,W+15.5)>=15.2)put(q,W+15.5,()=>{lampada(1,false);regBox(.35,.35);});if(vOK(q+13,W-15.5,1.2)&&detDist(W,Lp,Lr,q+13,W-15.5)>=15.2)put(q+13,W-15.5,()=>{lampada(-1,false);regBox(.35,.35);});}
    for(const l of[24,44,60])for(const qq of[-15.5,15.5])if(detDist(W,Lp,Lr,qq,l)>=15.2)put(qq,l,pole);
    // prédios e casas ao redor (colisão só neles e nos postes)
    const rk=()=>kinds[Math.floor(Math.random()*kinds.length)];
    for(const q of[30,56,82])put(q,26,()=>bldg(1,rk()));                        // fileira voltada para a via principal
    if(d.night){
      [[36,0],[76,1]].forEach(([q,k2])=>{const club=(vk+k2)%2===0,col=ncol[(vk+k2)%4],nmv=pick(club?mnames.club:mnames.bar);put(q,46,()=>venue(club,col2h(col)));
        putG(q,46,g=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(7.5,2.35),neon(nmv,col));m.rotation.y=Math.PI/2;m.position.set(6.45,(club?10:6.5)+2.1,0);g.add(m);});});
      vk++;
      putG(0,24,g=>{const pm=new THREE.MeshLambertMaterial({color:0x2a2630});for(const z of[-14.6,14.6]){const p=new THREE.Mesh(new THREE.BoxGeometry(.5,7.6,.5),pm);p.position.set(0,3.8,z);g.add(p);}
        const bm=new THREE.Mesh(new THREE.BoxGeometry(.6,.7,30),pm);bm.position.set(0,7.6,0);g.add(bm);
        const nm=neon(DNAMES[d.nm][0],'#ffcf5a');for(const r of[-1,1]){const m=new THREE.Mesh(new THREE.PlaneGeometry(14,3.4),nm);m.rotation.y=r*Math.PI/2;m.position.set(r*.45,7.6+.2,0);g.add(m);}});
      put(0,24,()=>{GLW(0,9.4,-8,0xffcf5a,true,1.5);GLW(0,9.4,8,0xffcf5a,true,1.5);});
    }else for(const q of[30,56,82])put(q,46,()=>bldg(-1,rk()),0);
    for(const q of[10,38,66,94])if(vOK(q,W+34,12))put(q,W+34,()=>bldg(1,rk()));                    // do outro lado da rua paralela
    for(const q of[20,60,100])if(vOK(q,W+58,14))put(q,W+58,()=>bldg(1,'tower'));
    for(const l of[34,60,88,112])put(-27,l,()=>bldg(-1,rk()),Math.PI/2);          // lado oeste da transversal
    if(vOK(36,W+22,2))put(36,W+22,()=>palma(true));
    // ---- mais construções: saída do detour, lateral da pista principal e bolsões entre as pistas ----
    {
      const eC=q=>W*(1-ss((q-Lp)/Lr)),dD=(q,l)=>detDist(W,Lp,Lr,q,l),gap=(q,l)=>Math.min(l-14,dD(q,l)-14);
      const occ=[[30,26,11],[56,26,11],[82,26,11],[10,W+34,12],[38,W+34,12],[66,W+34,12],[94,W+34,12],[20,W+58,14],[60,W+58,14],[100,W+58,14],[-27,34,12],[-27,60,12],[-27,88,12],[-27,112,12],[36,W+22,2]];
      if(d.night)occ.push([36,46,11],[76,46,11]);else occ.push([30,46,11],[56,46,11],[82,46,11]);
      const KR={house:8,block:10,tower:13},free=(q,l,r)=>l>=16&&l<=W+60&&q>=-26&&q<=214&&gap(q,l)>=r+2.5&&vOK(q,l,r)&&occ.every(o=>Math.hypot(q-o[0],l-o[1])>=o[2]+r+1.5);
      const pk=row=>{const r=Math.random();return row===1?(r<.5?'house':'block'):row===2?(r<.3?'house':r<.8?'block':'tower'):(r<.5?'block':'tower');};
      const place=(q,l,kind,sd)=>{occ.push([q,l,KR[kind]]);put(q,l,()=>bldg(sd,kind));};
      // lado externo da saída (e da pista principal logo depois): desliza para fora até caber, em até 3 fileiras
      for(let row=1;row<=3;row++)for(let q=104+(row*7)%11;q<=212;q+=row===3?30:19){
        const kind=pk(row),r=KR[kind];for(let l=Math.max(16,eC(q)-2);l<=W+60;l+=1.5)if(free(q,l,r)){place(q,l,kind,-1);break;}}
      // bolsões entre a saída e a pista principal
      for(const q of[106,128,150]){const kind=Math.random()<.6?'house':'block',r=KR[kind];for(let l=eC(q+8)-14-r-2.5;l>=18;l-=1.5)if(free(q,l,r)){place(q,l,kind,1);break;}}
      // postes ao longo da saída, afastados da pista pela normal real da curva
      const ex=(q,o)=>{const x=(q-Lp)/Lr,ed=-W*6*x*(1-x)/Lr,n=Math.hypot(1,ed);return[q-o*ed/n,eC(q)+o/n];};
      const lamp=(a,b,sd)=>{if(b>=18&&dD(a,b)>=15.4&&gap(a,b)>=2&&vOK(a,b,1.2))put(a,b,()=>{lampada(sd,false);regBox(.35,.35);});};
      for(let q=106;q<=196;q+=24){const o=ex(q,16);lamp(o[0],o[1],1);if(q<150){const i=ex(q+8,-16);lamp(i[0],i[1],-1);}}
    }
  });
  // ---- cruzamentos grandes (Shibuya) ----
  const ads=[['SHIBUYA','#ff3bd4','#2b0a4a'],['TOKYO 24H','#43e8ff','#06223a'],['NEON CITY','#ffcf5a','#3a1a05'],['LIVE!','#7dff6b','#06240f'],['SALE 70%','#ff6b6b','#2a0606'],['MUSIC','#9b6bff','#150a33']];
  const ad=(i)=>{const [t,c1,c2]=ads[i%ads.length],c=document.createElement('canvas');c.width=512;c.height=288;const g=c.getContext('2d');const gr=g.createLinearGradient(0,0,512,288);gr.addColorStop(0,c2);gr.addColorStop(1,c1);g.fillStyle=gr;g.fillRect(0,0,512,288);
    g.fillStyle='rgba(255,255,255,.08)';for(let k=0;k<9;k++)g.fillRect(0,k*34,512,8);g.shadowColor=c1;g.shadowBlur=30;g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';let fs=96;g.font='bold '+fs+'px sans-serif';while(g.measureText(t).width>440&&fs>24){fs-=4;g.font='bold '+fs+'px sans-serif';}g.fillText(t,256,150);
    return new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c)});};
  XING.forEach((x,xi)=>{const uc=x.u,za=newAcc(),zb=newAcc(),zbox=newAcc();
    // asfalto da transversal (6 faixas) e praça de cruzamento
    strip(za,range(-150,-62,8).map(l=>[[uc-20,l],[uc+20,l]]),p=>p,8,1);strip(za,range(26,90,8).map(l=>[[uc-20,l],[uc+20,l]]),p=>p,8,1);
    strip(zbox,range(-64,28,8).map(l=>[[uc-20,l],[uc+20,l]]),p=>p,8,2.5);
    flush(za,ML6);flush(zbox,MB);
    // faixas de pedestres (inclusive as diagonais do "scramble")
    for(let l=-58;l+.9<=22;l+=1.8){quad(uc-25.5,uc-22,l,l+.9);quad(uc+22,uc+25.5,l,l+.9);}
    for(let u=uc-19.5;u+.9<=uc+19.5;u+=1.8){quad(u,u+.9,-66,-62.5);quad(u,u+.9,26.5,30);}
    quad(uc-27.6,uc-27,-13,13);quad(uc+27,uc+27.6,-49,-23);quad(uc-20,uc,-70.6,-70);quad(uc,uc+20,33,33.6);
    for(const [A,B] of[[[uc-19,-60],[uc+19,24]],[[uc-19,24],[uc+19,-60]]]){const dx=B[0]-A[0],dy=B[1]-A[1],ln=Math.hypot(dx,dy),ex=dx/ln,ey=dy/ln,nx=-ey,ny=ex;
      for(let t=3;t<ln-3;t+=1.9){const cx=A[0]+ex*t,cy=A[1]+ey*t;quadP([cx-nx*1.8-ex*.45,cy-ny*1.8-ey*.45],[cx+nx*1.8-ex*.45,cy+ny*1.8-ey*.45],[cx-nx*1.8+ex*.45,cy-ny*1.8+ey*.45],[cx+nx*1.8+ex*.45,cy+ny*1.8+ey*.45]);}}
    // semáforos dinâmicos (cabeças atualizadas a cada quadro por sigUpdate)
    const mast=(u,lat,theta,flip,L,hx,key)=>{const g=at(u,lat,g=>{if(flip)g.rotation.y+=Math.PI;g.rotation.y+=theta;
      const p=new THREE.Mesh(new THREE.BoxGeometry(.3,6.4,.3),PM);p.position.set(0,3.2,0);g.add(p);const ar=new THREE.Mesh(new THREE.BoxGeometry(L,.2,.2),PM);ar.position.set(-L/2,6.2,0);g.add(ar);
      for(const xx of hx){const hg=new THREE.Group();hg.position.set(xx,5.3,0);g.add(hg);hg.add(new THREE.Mesh(new THREE.BoxGeometry(.55,1.5,.5),HM));
        const lamps=[0,1,2].map(i=>{const m=new THREE.Mesh(new THREE.BoxGeometry(.34,.34,.06),new THREE.MeshBasicMaterial({color:LAMPC[i][1]}));m.position.set(0,.5-.5*i,.27);hg.add(m);return m;});
        x.heads.push({lamps,k:key,st:''});}});g.position.y=gy(u,lat);
      const t=trackO(u,lat);(SOLB[Math.floor(u/RKN)]||(SOLB[Math.floor(u/RKN)]=[])).push({x:t.x,z:t.z,c:1,s:0,hx:.4,hz:.4});};
    mast(uc-28,16.4,0,false,26,[-7.4,-16.4,-25.4],'m');          // ida
    mast(uc+28,RS,0,true,26,[-6.8,-15.8,-24.8],'m');             // volta
    mast(uc-22.5,-72,-Math.PI/2,false,20,[-6.2,-12.7,-19.2],'c');  // transversal sentido +
    mast(uc+22.5,36,Math.PI/2,false,20,[-6.2,-12.7,-19.2],'c');    // transversal sentido -
    // torres com telões nos quatro cantos
    DETALLOW=true;
    [[uc+40,44,-1],[uc-40,44,1],[uc+40,-88,-1],[uc-40,-88,1]].forEach(([u,l,sg],k)=>{
      at2(u,l,()=>{const dz=18,dx=18;torre(-1,Math.floor(rnd(14,24)),dz,dx);regBox(dx/2+.3,dz/2+.3);},sg*Math.PI/2);
      const gg=at(u,l,g=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(15,8.4),ad(xi*4+k));m.position.set(0,13,sg<0?9.4:-9.4);if(sg>0)m.rotation.y=Math.PI;g.add(m);});gg.position.y=gy(u,l);
      at2(u,l,()=>{GLW(0,13,sg<0?10:-10,0xff7bd9,true,2.4);GLW(0,18,sg<0?10:-10,0x7be7ff,true,2.2);},0);});
    DETALLOW=true;
    // pedestres
    pedInit();
    const N=60,pal=[0xd9362b,0x2b7fd9,0xeeeeee,0xe8c42b,0x222222,0x1f8f4a,0xff7bd9,0x7a4a2a];let im=null,cl=null;
    if(!PED3D.ready){im=new THREE.InstancedMesh(new THREE.BoxGeometry(.45,1.7,.3).translate(0,.85,0),new THREE.MeshLambertMaterial({color:0xffffff}),N);cl=new THREE.Color();}   // plano B: blocos
    for(let i=0;i<N;i++){const th=pick(pal);if(im){cl.setHex(th);im.setColorAt(i,cl);}
      let a,b,t;if(i<30){t=0;const seg=Math.random()<.5,uu=(Math.random()<.5?-1:1)*(23.75+rnd(-1.2,1.2));a=[uc+uu,seg?14:-22];b=[uc+uu,seg?-14:-50];if(Math.random()<.5){const q=a;a=b;b=q;}}
      else{t=1;const ll=(Math.random()<.5?-64.25:28.25)+rnd(-1.2,1.2);a=[uc-18,ll];b=[uc+18,ll];if(Math.random()<.5){const q=a;a=b;b=q;}}
      x.peds.push({t,a,b,p:0,sp:t?2.1:1.7,len:Math.hypot(b[0]-a[0],b[1]-a[1]),on:false,dl:0,done:false,v:Math.floor(Math.random()*PED3D.nv),ph:Math.random(),sc:.94+Math.random()*.12,tc:[(th>>16&255)/255,(th>>8&255)/255,(th&255)/255]});}
    if(im){im.frustumCulled=false;scene.add(im);}x.pm=im||{};
  });
  DETALLOW=false;
  if(zn){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(zp,3));g.setIndex(zi);
    const m=RM({color:0xeeeeea,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-8,polygonOffsetUnits:-8});TINTM.push(m);scene.add(new THREE.Mesh(g,m));}
  // placas verdes (uma antes de cada rua alternativa)
  DET.forEach(d=>{green(d,d.uE-d.dir*30,d.side>0?20.4:RS-4.6);});
  buildMedian();buildVia();
}
(function planCrowdClear(){
  const z=(a,b,c,d,s)=>CLR.push([a,b,c,d,s||0]);
  if(LV===3){for(let u=380;u<L-300;u+=rnd(300,520)){if(u>5350&&u<6600)continue;const sd=u>6600?1:(Math.random()<.5?1:-1);VIEWS.push({u,sd,pic:u<5350&&Math.random()<.55});z(u-15,u+15,18,46,sd);}z(L-55,L+55,16,40,0);}
  if(LV===4){for(let k=0,u=800;u<L-1200;k++,u+=1000){const sd=k%2?1:-1;GST.push({u,sd});z(u-10,u+10,RW+.5,RW+17,sd);}GST.push({u:L-14,sd:1},{u:L-14,sd:-1});z(L-60,L+60,RW+.5,RW+22,0);}
  if(LV===5){z(-45,22,24,90,0);z(L-80,L+80,24,90,0);}
  if(SB){z(-760,-640,50,800,-1);z(-1060,-940,50,800,-1);z(-1860,-1740,14,800,1);z(-850,-550,330,800,-1);z(-1150,-850,330,800,-1);z(-1950,-1650,330,800,1);z(-2490,-2000,22,160,0);}
  CLRON=true;})();
(function buildScenery(){if(LV===2)planDet();if(SB){sbPlanStreets();sbPlanHills();buildGroundMesh();}if(LV>=3){(LV===3?forest3:LV===4?mud4:desert5)();return;}
  const rowLat=(sd,row,d)=>{const f=12.5*fork(d);return sd*(row===1?rnd(26,34)+f+(sd<0?34:0):row===2?rnd(46,72)+f+(sd<0?34:0):(row===4?rnd(175,250):rnd(92,160))+f+(sd<0?36:0));};
  // 3 fileiras de construções em cada lado (as mais distantes aparecem muito mais longe graças à névoa maior)
  for(const [row,st] of (SB?[[1,[22,32]]]:[[1,[22,32]],[2,[30,46]],[3,[55,95]]].concat(LV===2?[[4,[60,90]]]:[])))   // sandbox: as fileiras 2-4 agora ficam ao longo das ruas de acesso (11b-ruas-acesso.js)
  for(let d=row===1?-DS0:-DS0+20;d<L+40;d+=rnd(st[0],st[1])){
    const zn=ZO[zoneAt(d)],u=urbanAt(d);
    for(const sd of[-1,1]){if(zn===0&&sd<0&&row===3)continue;if(sd<0&&d>-100&&d<150)continue;const lat=rowLat(sd,row,d);if(LV===2){const q=trackO(d,lat);if(roadNear(q.x,q.z,Math.max(14,Math.abs(lat)*.72)))continue;}
      if(SB&&sbStrNear(d,lat,11))continue;
      BLD.push([d,lat,row===1?11:row===2?15:row===3?20:24]);BFP=null;at2(d,lat,s=>{if(Math.random()<u)urbanPiece(s,zn,row);else ruralPiece(s,zn,row);});if(SB&&BFP)sbLotRow1(d,lat,BFP);}}
  if(SB)sbStreetsBuild();
  // árvores e vegetação ao longo da pista, canteiro central com palmeiras e arbustos
  for(let d=-DSL;d<L+40;d+=rnd(13,21)){const zn=ZO[zoneAt(d)],f=12.5*fork(d);
    at2(d,rnd(19,25)+f,()=>treeFor(zn,false));if(!(d>-100&&d<150))at2(d+rnd(0,4),-(rnd(55,63)+f),()=>treeFor(zn,false));
    if(Math.random()<.5)at2(d+rnd(0,5),rnd(37,60)+f,()=>treeFor(zn,true));if(Math.random()<.5&&!(d>-100&&d<150))at2(d+rnd(0,5),-(rnd(66,100)+f),()=>treeFor(zn,true));}
  for(let d=-DSL+10;d<L+40;d+=rnd(18,26)){const zn=ZO[zoneAt(d)],f=12.5*fork(d);at2(d,-(19+f)+rnd(-1.2,1.2),()=>{if(urbanAt(d)>.45&&Math.random()<.6)palma(true);else arbusto();});}
  // fase 1: árvores e arbustos sobre o morro central dos atalhos e arbustos extras no morro do canteiro
  if(HILLON)FORKS.forEach(([a,b])=>{let sa=a,sb=b;while(fork(sa)<.5957)sa++;while(fork(sb)<.5957)sb--;
    for(let d=sa+30;d<sb-30;d+=rnd(13,24)){const zn=ZO[zoneAt(d)],ml=Math.max(0,23.5*fork(d)-14-3.5);
      at2(d,rnd(-ml,ml)*.8,()=>Math.random()<.45?treeFor(zn,false):arbusto());
      if(Math.random()<.7)at2(d+rnd(4,9),rnd(-ml,ml),()=>arbusto());}
    for(let d=sa+10;d<sb-10;d+=rnd(16,26)){const f=12.5*fork(d);at2(d,-(19+f)+rnd(-1.6,1.6),()=>arbusto());}});
  // iluminação pública nas cidades, postes e outdoors nas estradas
  for(let d=-DSL+10;d<L+40;d+=40){const f=12.5*fork(d);
    if(urbanAt(d)>.5){at2(d,-(19+f),()=>lampada(1,true));at2(d+14,15.6+f,s=>lampada(s,false));if(!(d>-100&&d<150))at2(d+14,-(53+f),s=>lampada(s,false));}
    else if(d%80<40)at2(d,21+f,()=>poste());}
  for(let d=260;d<L;d+=rnd(300,420)){if(urbanAt(d)<.5){const f=12.5*fork(d);if(Math.random()<.5)at2(d,26+f,s=>outdoor(s));else at2(d,-(57+f),s=>outdoor(s));}}
  // marcos
  if(LV!==2){at2(300,-64,elevador);at2(580,-78,farol);at2(2500,46,()=>igreja(24));at2(4550,46,()=>igreja(14));at2(4750,-64,cachoeira);
  at2(7080,-72,silo);at2(7680,46,silo);at2(7280,-72,s=>galpao(s));at2(8880,56,aguaTorre);at2(9230,-92,()=>igreja(26));
  at2(11530,72,catedral);at2(11830,-100,congresso);at2(12030,96,torreTV);
  // arcos de Correntina (agora perpendiculares à pista e com os dois pés fora do asfalto)
  at2(8140,0,()=>arco(9,0xe9e6df));at2(8210,0,()=>arco(11,0xd98a5c));at2(8270,0,()=>arco(9,0xe9e6df));}
  // ---- retorno em U de Brasília: ilha central, balizadores, setas de curva e postes ----
  {
    const cU=LU,cV=-UR,post=()=>{Bo(0xf4f4f4,.28,1.1,.28,0,.55,0);Bo(0xd9362b,.3,.3,.3,0,.95,0);GLW(0,1.1,0,0xff3a2a,false,.6);};
    const chev=()=>{Bo(0x3a3a3e,.25,2.6,.25,0,1.3,0);Bo(0xf2c230,2.6,2.4,.14,0,2.9,0);
      Bo(0x15151a,.4,1.5,.1,.2,3.35,.09,0,0,-.75);Bo(0x15151a,.4,1.5,.1,.2,2.45,.09,0,0,.75);};
    for(let k=0;k<34;k++){const a=rnd(0,6.283),r=Math.sqrt(rnd(0,1))*(UR-22);at2(cU+Math.cos(a)*r,cV+Math.sin(a)*r,()=>k%4?arbusto():palma(true));}
    for(let k=0;k<7;k++){const a=k/7*6.283,r=UR-24;at2(cU+Math.cos(a)*r,cV+Math.sin(a)*r,()=>lampada(1,true));}
    for(let a=0;a<=Math.PI+.001;a+=.075)for(const r of[UR-15.5,UR+15.5])at2(cU+r*Math.sin(a),cV+r*Math.cos(a),post);
    for(let a=.15;a<=Math.PI-.1;a+=.17){const r=UR+17;at2(cU+r*Math.sin(a),cV+r*Math.cos(a),chev,Math.atan2(-Math.cos(a),Math.sin(a)));}
    for(let u=L+20;u<LU;u+=26){at2(u,15.6,s=>lampada(s,false));at2(u,-15.6,s=>lampada(-s,false));}
    for(let u=L+10;u<LU-10;u+=14){at2(u,14.8,post);at2(u,-14.8,post);}
  }
  if(LV===2)city2();
  if(SB)pvFlush();   // fecha as malhas de pavimentação (ruas de acesso e lotes) depois que TODAS as construções foram feitas
})();
