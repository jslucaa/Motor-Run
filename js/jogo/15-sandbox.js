/* Motor Run — SANDBOX (fase 6): trânsito, clima, ciclo dia/noite, rotas, GPS completo e hub
   (módulo de script clássico: compartilha o escopo global com os demais; ordem de carga em js/carregador.js) */
// ---------- SANDBOX (fase 6): cidade livre com trânsito, clima aleatório, ciclo dia/noite, portais para as outras fases e GPS completo ----------
// Mesmo traçado da fase 2 (ida em lat 0, retorno em U funcional no fim, volta em lat -36). Sem corrida: sem oponentes e sem chegada.
// O trânsito segue ROTAS (faixas de ida e de volta, retorno em U, ruas paralelas, rampa de entrada, viadutos e o balão do fundo),
// reaparece em volta do jogador e para nos semáforos.
const RBS=r=>Math.abs(r)>1.5708?Math.PI*Math.sign(r):0;   // rumo-base: 0 (sentido da pista) ou ±π (na contramão); usado na física do drift em todas as fases
var TRFL=[],SBS={t:140,R:[],ready:false,sp:0,k:0,gate:0,ev:0,btn:null,w:{i:0,t:60}};
const SBP=[{n:0,bg:0x9fd4f2,gr:0x6f8f5a},{n:.12,bg:0xf6c27a,gr:0xa8985a},{n:.32,bg:0xf08a5d,gr:0x8a7a4e},{n:.52,bg:0xc0607a,gr:0x6a6444},{n:.72,bg:0x56477f,gr:0x4a5638},{n:.9,bg:0x1f2a54,gr:0x2f3d2f},{n:1,bg:0x070b20,gr:0x1a261f}];
// ciclo de 16 min: dia 0–6,5 | entardecer 6,5–8 | noite 8–14,5 | amanhecer 14,5–16 (min de jogo)
function sbN(t){t=((t%960)+960)%960;return t<390?0:t<480?ss((t-390)/90):t<870?1:1-ss((t-870)/90);}
function sbClock(){const h=(6.5+24*SBS.t/960)%24,hh=Math.floor(h),mm=Math.floor((h-hh)*60);return(hh<10?'0':'')+hh+':'+(mm<10?'0':'')+mm;}
function sbSky(snap){const n=sbN(SBS.t);let i=0;while(i<SBP.length-2&&n>SBP[i+1].n)i++;const a=SBP[i],b=SBP[i+1],f=clamp((n-a.n)/(b.n-a.n),0,1);
  bgT.setHex(a.bg).lerp(_C3.setHex(b.bg),f);gT.setHex(a.gr).lerp(_C3.setHex(b.gr),f);nT=n;
  if(snap){nt=n;ntA=-1;bg.copy(bgT);ground.material.color.copy(gT);}}
// posição do jogador no referencial da pista principal (u, lat), seja na pista de ida, no retorno em U ou na volta
function sbUL(){if(P.s<=LU)return[P.s,P.lat];if(P.s>=SUB)return[uOf(P.s),-36-P.lat];return null;}
function sbZ(zq){if(zq===2)return 0;const q=sbUL();
  if(q){const u=q[0],l=q[1];if(u<-UOFF+132&&u>-UOFF+70&&l>-52&&l<16)return 0;   // balão do fundo é pista
    for(const z of HZN)if(u>=z.u0&&u<=z.u1&&l>=z.l0&&l<=z.l1)return 0;
    if(mtIn(u,l))return 0;          // zonas das outras fases: terreno aberto
    if(accOn(u,l))return 0;}                                                      // estradas de acesso
  return zq;}
// ---------- clima aleatório (sem avisos na tela): limpo, parcial, nublado, garoa, chuva, tempestade, ventania ----------
const SBW=[[0,0,0],[0,.4,.1],[0,.85,.15],[.35,.9,.2],[.75,1,.35],[1,1,.85],[0,.35,1]],SBWP=[.3,.2,.16,.1,.1,.04,.1];
function sbWx(dt){const W=SBS.w;WX.rn=WX.rn||0;WX.c=WX.c||0;WX.wd=WX.wd||0;W.t-=dt;
  if(W.t<=0){W.t=rnd(70,210);let tot=0;const w=SBWP.map((p,i)=>{const x=i===W.i?0:p;tot+=x;return x;});let q=Math.random()*tot,j=0;for(;j<w.length-1;j++){q-=w[j];if(q<=0)break;}W.i=j;}
  const T=SBW[W.i],k=Math.min(1,dt*.1);WX.rn+=(T[0]-WX.rn)*k;WX.c+=(T[1]-WX.c)*k;WX.wd+=(T[2]-WX.wd)*k;
  return Math.max(WX.rn,.6*WX.c,.3*WX.wd);}
// ---------- rotas ----------
function sbPoly(pts,v,name){const cl=[0];for(let i=1;i<pts.length;i++)cl.push(cl[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));
  let a=1e9,b=-1e9;for(const p of pts){a=Math.min(a,p[0]);b=Math.max(b,p[0]);}
  return{kind:'poly',pts,cl,len:cl[cl.length-1],v,name,umin:a,umax:b,br:[],next:null,nextD:0};}
function rpos(r,d,o,k){
  if(r.kind==='main'){o.u=r.dir>0?r.u0+d:r.u1-d;o.lat=r.lat;o.h=0;o.rel=r.dir>0?0:Math.PI;o.sl=0;o.main=1;return;}
  const Q=r.pts,cl=r.cl;let i=Math.min(Q.length-2,Math.max(0,k||0));while(i<Q.length-2&&cl[i+1]<d)i++;while(i>0&&cl[i]>d)i--;
  const a=Q[i],b=Q[i+1],seg=(cl[i+1]-cl[i])||1,f=clamp((d-cl[i])/seg,0,1);
  o.u=a[0]+(b[0]-a[0])*f;o.lat=a[1]+(b[1]-a[1])*f;o.h=a[2]+(b[2]-a[2])*f;o.rel=Math.atan2(b[1]-a[1],b[0]-a[0]);o.sl=Math.atan2(b[2]-a[2],seg);o.k=i;o.main=0;}
function sbBuildRoutes(){
  const R=SBS.R=[],U0=-UOFF+120,main=(dir,lat,v,u1,name)=>{const r={kind:'main',dir,lat,u0:U0,u1,len:u1-U0,v,name,br:[],next:null,nextD:0};R.push(r);return r;};
  const A=[main(1,-9,25,LU,'A0'),main(1,0,21,LU,'A1'),main(1,9,17,LU,'A2')],B=[main(-1,-27,25,UB,'B0'),main(-1,-36,21,UB,'B1'),main(-1,-45,17,UB,'B2')];
  const byLat=(side,lat)=>(side>0?A:B).reduce((x,r)=>Math.abs(r.lat-lat)<Math.abs(x.lat-lat)?r:x);
  const mainD=(r,u)=>r.dir>0?u-r.u0:r.u1-u;
  // retorno em U do fim da pista (o mesmo da fase 2): semicírculo + curva em S, faixa por faixa
  A.forEach((ra,k)=>{const o=ra.lat,pts=[];
    for(let i=0;i<=36;i++){const th=Math.PI*i/36;pts.push([LU+(UR+o)*Math.sin(th),-UR+(UR+o)*Math.cos(th),0]);}
    for(let u=LU-4;u>UB;u-=4)pts.push([u,-2*UR+(2*UR-36)*ss((LU-u)/USC)-o,0]);
    pts.push([UB,-36-o,0]);const ut=sbPoly(pts,14,'U'+k);ra.next=ut;ra.nextD=0;ut.next=B[k];ut.nextD=0;R.push(ut);});
  // balão do fundo (retorno em nível): faixa central da volta -> semicírculo -> faixa central da ida
  {const pts=[];for(let k=0;k<=24;k++){const th=Math.PI*k/24;pts.push([U0-18*Math.sin(th),-18-18*Math.cos(th),0]);}
    const ut=sbPoly(pts,9,'UT');ut.next=A[1];ut.nextD=0;B[1].next=ut;B[1].nextD=0;R.push(ut);}
  // ruas paralelas (uma mão, 3 faixas), rampa de entrada pela faixa externa e viadutos
  for(const d of DET){const P_=d.P||(d.P=altPoly(d)),U=q=>d.uE+d.dir*q,LT=l=>d.side>0?l:-36-l,lanes=[-9.3,0,9.3],ALT=[];
    lanes.forEach(o=>{const pts=P_.map(p=>[U(p[0]+o*(-p[3])),LT(p[1]+o*p[2]),0]),r=sbPoly(pts,11,'D'+d.uE+'/'+o);r.o=o;ALT.push(r);R.push(r);
      const e=pts[pts.length-1],mr=byLat(d.side,e[1]);r.next=mr;r.nextD=mainD(mr,e[0]);});
    const o9=ALT[2],P0=[-34,9],C=[-9.3,9],P2=[-9.3,22],tp=[];for(let k=0;k<=10;k++){const t=k/10,a=(1-t)*(1-t),b=2*(1-t)*t,c=t*t;tp.push([U(a*P0[0]+b*C[0]+c*P2[0]),LT(a*P0[1]+b*C[1]+c*P2[1]),0]);}
    const T=sbPoly(tp,10,'T'+d.uE);T.next=o9;T.nextD=0;R.push(T);
    const mo=byLat(d.side,d.side>0?9:-45);mo.br.push({u:U(-34),route:T,p:.22});
    const VV=VIAS.find(v=>v.d===d);if(VV){const vp=[];let i20=0;P_.forEach((p,i)=>{if(!i20&&p[0]>=20)i20=i;});
      const s0=o9.pts[i20];vp.push([s0[0],s0[1],0]);
      for(let q=23;q<42;q+=3)vp.push([U(q),LT(85.3+12.7*ss((q-20)/22)),0]);
      for(const p of VV.pts)vp.push([U(p.q),LT(p.l),p.h]);
      const qe=VV.qE;for(let k=1;k<=8;k++)vp.push([U(qe-5*k),LT(-59+13.5*k/8),0]);
      const V=sbPoly(vp,11,'V');const e=vp[vp.length-1],mr=B[2];V.next=mr;V.nextD=mainD(mr,e[0]);R.push(V);
      o9.br.push({d:o9.cl[i20],route:V,p:.4});}}
  try{envRoutes(R,A,B,mainD);}catch(e){console.error('rotas dos ambientes: '+e);}
  for(const r of R)r.w=r.kind==='main'?1:1.4;
  return R;}
// ---------- veículos ----------
const _sp={};let _sbx=0,_sbz=0;
function sbMake(){const car=Math.random()<.78,sp={car,t:pick(['fusca','uno','kombi','escort','kadett']),ci:Math.floor(Math.random()*9),ri:0,si:Math.floor(Math.random()*6),ki:Math.floor(Math.random()*3),
    b:pick(['#2b4fd9','#1f8f4a','#e8c42b','#555555','#d9362b','#7a4aa0']),sh:pick(['#d9362b','#2b7fd9','#eeeeee','#e8c42b','#2f9e5b']),h:pick(['#2b4fd9','#d9362b','#eeeeee','#222222','#e8c42b']),bt:pick(['moto','cb500','biz','hayabusa'])};
  const m=makeVeh3D(sp),g=m.group;g.visible=false;scene.add(g);
  const sd=new THREE.Mesh(OSG,OSM);sd.rotation.x=-Math.PI/2;sd.scale.set(car?(sp.t==='kombi'?1.45:1.3):.6,car?(sp.t==='kombi'?2.8:2.4):1.5,1);sd.visible=false;scene.add(sd);
  return{g,sd,m3:m,sp,car,v:0,v0:0,d:0,pd:0,pu:0,r:null,k:0,s:0,lat:0,h:0,yw:undefined,sl:0,kick:0,stun:0,hid:1,bdir:1,lc:undefined};}
function sbPick(pu){const R=SBS.R;let tot=0;const w=R.map(r=>{let x=r.w;if(r.kind==='poly'&&(pu<r.umin-520||pu>r.umax+520))x=0;else if(r.zr&&(-_sbz<r.zr[0]-520||-_sbz>r.zr[1]+520||_sbx<r.zr[2]-520||_sbx>r.zr[3]+520))x=0;else if(r.kind==='main'&&SBS.far)x=0;tot+=x;return x;});if(tot<=0)return R[0];let q=Math.random()*tot;for(let i=0;i<R.length;i++){q-=w[i];if(q<=0)return R[i];}return R[0];}
function sbSpawn(o,pu){
  for(let tr=0;tr<16;tr++){const r=sbPick(pu);let d;
    if(r.kind==='main'){const ah=Math.random()<.55,dl=ah?rnd(300,520):rnd(170,330),u=clamp(ah?pu+dl:pu-dl,Math.min(r.u0,r.u1)+4,Math.max(r.u0,r.u1)-4);d=r.dir>0?u-r.u0:r.u1-u;}else d=rnd(0,r.len*.75);
    rpos(r,d,_sp,0);const t=trackO(_sp.u,_sp.lat),dx=t.x-_sbx,dz=t.z-_sbz;if(dx*dx+dz*dz<150*150)continue;
    if(TRFL.some(q=>q!==o&&!q.hid&&q.r===r&&Math.abs(q.d-d)<18))continue;
    o.r=r;o.d=o.pd=d;o.pu=_sp.u;o.k=0;o.v=o.v0=r.v*rnd(.9,1.05)*(o.car?1:1.08);o.kick=0;o.stun=0;o.hid=0;o.yw=undefined;return true;}
  o.hid=1;return false;}
function sbSpeed(o,dt){const r=o.r,la=o.car?4.4:2.4,wet=1-.2*(WX.rn||0);let vt=o.v0*wet,best=1e9,bv=0,lb=4.4;
  for(const q of TRFL){if(q===o||q.hid)continue;let gd=null;
    if(q.r===r)gd=q.d-o.d;else if(r.next&&q.r===r.next&&r.len-o.d<60)gd=(r.len-o.d)+(q.d-r.nextD);
    if(gd===null||gd<=.2||gd>70||gd>=best)continue;best=gd;bv=q.v;lb=q.car?4.4:2.4;}
  if(o.yw!==undefined&&o.x!==undefined&&!(state!=='run'&&state!=='slide')){   // o jogador também é líder: freia para ele em vez de bater
    const dx=_sbx-o.x,dz=_sbz-o.z,fo=dx*Math.sin(o.yw)-dz*Math.cos(o.yw),lo=dx*Math.cos(o.yw)+dz*Math.sin(o.yw),pd=vdim(PV.car,PV.type),pH=P.dk?(P.ya2-(P.g0||0)):0;
    if(fo>.2&&fo<60&&fo<best&&Math.abs(lo)<vdim(o.car,o.sp&&o.sp.t)[1]+pd[1]+.5&&Math.abs(o.h-pH)<1.8){best=fo;bv=Math.max(0,P.sp*Math.cos(P.hd-o.yw));lb=pd[0]*2;}}
  if(best<1e8)vt=Math.min(vt,followCap(best-vdim(o.car,o.sp&&o.sp.t)[0]-lb/2,o.v,bv));
  if(r.br.length){for(const b of r.br){const dj=b.u!==undefined?(r.dir>0?b.u-o.u:o.u-b.u):b.d-o.d;if(dj>0&&dj<38)vt=Math.min(vt,Math.max(7,o.v0*.62));}}   // aproximação de saída/junção: reduz
  if(r.kind==='main'){const u=o.u;for(const x of XING){const dd=r.dir>0?(x.u-27)-u:u-(x.u+27);if(dd<-2||dd>320)continue;const sg=xSig(x);if(sg.m==='G'||(sg.m==='Y'&&dd<o.v*.9))continue;vt=Math.min(vt,Math.sqrt(14*Math.max(0,dd-1.5)));}}
  if(!r.next){const ed=r.len-o.d-2;if(ed<90)vt=Math.min(vt,Math.sqrt(12*Math.max(0,ed)));}
  if(o.stun>0){o.stun-=dt;vt=0;}
  o.v+=clamp(vt-o.v,-10*dt,3.2*dt);if(o.v<0)o.v=0;}
function sbPlace(o,dt,cf){
  rpos(o.r,o.d,_sp,o.k);o.k=_sp.k||0;o.u=_sp.u;o.s=_sp.u;o.lat=_sp.lat+o.kick;o.h=_sp.h;
  const t=trackO(o.s,o.lat),y=_sp.h>.02?elevO(o.s)+_sp.h:t.y+hubDy(t.x,t.z);
  const dx=t.x-_sbx,dz=t.z-_sbz,dd=dx*dx+dz*dz;
  if(dd>580*580){o.hid=1;o.g.visible=o.sd.visible=false;return;}
  const vis=dd<520*520&&(dd<1600||dx*cf.x+dz*cf.z>-40);o.g.visible=o.sd.visible=vis;
  o.x=t.x;o.z=t.z;o.y=y;
  if(!vis)return;
  o.g.position.set(t.x,y,t.z);o.sd.position.set(t.x,y+.04,t.z);
  const hd=t.ph+_sp.rel;o.yw=o.yw===undefined?hd:o.yw+wrap(hd-o.yw)*Math.min(1,dt*8);
  const sl=_sp.main?Math.atan(grade(o.s))*(Math.cos(_sp.rel)<0?-1:1):_sp.sl;o.sl=(o.sl||0)+(sl-(o.sl||0))*Math.min(1,dt*8);
  o.bdir=Math.cos(_sp.rel)>=0?1:-1;
  v3Pose(o,o.yw,o.sl,0,dt);o.sd.rotation.z=-o.yw;}
function sbUpdate(dt){
  if(!SBS.ready)return;
  SBS.t+=dt;sbSky(false);
  // legs coerentes com a posição (ida / retorno em U / volta) e limites do mundo
  P.leg=P.s>L?(P.s<SA_END?1:2):0;
  if(P.s>SEND-8){P.s=SEND-8;if(P.sp>2)P.sp=0;}
  sbEvtUpdate();
  // vento lateral (ventania/tempestade) e pista molhada (menos aderência: ver GR)
  if(state==='run'&&(WX.wd>.05||WX.rn>.3)){const lt=WX.wind.x*Math.cos(P.hd)+WX.wind.z*Math.sin(P.hd);P.kv+=lt*dt*.11*clamp(Math.abs(P.sp)/28,0,1.2)*(WX.g*.8+.4);}
  const B0=track(P.s,P.lat);_sbx=B0.x;_sbz=B0.z;SBS.far=_sbz>0&&Math.abs(_sbx)>380;const cf=_cf,pu=uOf(P.s);
  let spawned=0;
  for(const o of TRFL){
    if(o.hid){if(spawned<2&&dt>0&&sbSpawn(o,pu))spawned++;if(o.hid){o.g.visible=o.sd.visible=false;continue;}}
    if(dt>0){
      rpos(o.r,o.d,_sp,o.k);o.u=_sp.u;sbSpeed(o,dt);
      o.kick*=Math.exp(-dt*2.2);o.pd=o.d;o.d+=o.v*dt;
      const r=o.r;
      if(r.br.length){for(const b of r.br){const hit=b.u!==undefined?((r.dir>0?(o.pu<b.u&&_sp.u>=b.u):(o.pu>b.u&&_sp.u<=b.u))):(o.pd<b.d&&o.d>=b.d);if(hit&&Math.random()<b.p){o.r=b.route;o.d=0;o.k=0;break;}}}
      o.pu=_sp.u;
      if(o.d>=o.r.len){if(o.r.next){const nr=o.r.next;o.d=Math.max(0,o.r.nextD+(o.d-o.r.len));o.r=nr;o.k=0;}else o.d=o.r.len;}
    }
    sbPlace(o,dt,cf);
  }
  // sobreposição: quem está atrás num encontro (junção/entrada) cede
  for(let i=0;i<TRFL.length;i++){const a=TRFL[i];if(a.hid||!a.g.visible)continue;
    for(let j=i+1;j<TRFL.length;j++){const b=TRFL[j];if(b.hid||!b.g.visible)continue;const dx=b.x-a.x,dz=b.z-a.z,dd=dx*dx+dz*dz;if(dd>25)continue;
      if(a.yw===undefined||b.yw===undefined)continue;const da=vdim(a.car,a.sp&&a.sp.t),db=vdim(b.car,b.sp&&b.sp.t);if(!obb(a.x,a.z,a.yw,da[0],da[1],b.x,b.z,b.yw,db[0],db[1]))continue;const fa=-Math.cos(a.yw)*dz+Math.sin(a.yw)*dx;   // >0: b está à frente de a
      const rear=fa>0?a:b,fr=fa>0?b:a;rear.v=Math.min(rear.v,fr.v*.8);rear.d=Math.max(0,rear.d-_mtv.d*Math.min(1,dt*8));}}
}
function sbReset(){SBS.t=140;SBS.gate=0;WX.rn=0;WX.c=0;WX.wd=0;SBS.w.i=Math.floor(Math.random()*3);SBS.w.t=rnd(60,150);for(const o of TRFL){o.hid=1;o.g.visible=o.sd.visible=false;}sbSky(true);}
// efeitos atrás do veículo seguem o rumo real (e não o sentido da pista): fumaça/faíscas em qualquer direção
function tkb(d,off){if(!SB)return track(P.s-d,P.lat+off);const b=track(P.s,P.lat),hd=P.hd,fx=Math.sin(hd),fz=-Math.cos(hd);return{x:b.x-fx*d+Math.cos(hd)*off,z:b.z-fz*d+Math.sin(hd)*off,y:b.y};}
// ---------- GPS do sandbox: todas as ruas (mini-mapa que gira com o veículo + mapa completo na tecla M) ----------
var SBMAP=null;
function sbMapBuild(){const Ls=[],add=(p,col,w)=>{if(p.length>1)Ls.push({p,col,w});};
  const a=[];for(let u=-UOFF;u<=LU;u+=30){const t=trackO(u,0);a.push([t.x,t.z]);}add(a,'#e6e6e6',3.2);
  const b=[];const stp=Math.max(1,Math.round(30/STEP));for(let k=0;k<RX.length;k+=stp)b.push([RX[k],RZ[k]]);add(b,'#e6e6e6',3.2);   // retorno em U + pista de volta
  for(const d of DET){const P_=d.P||(d.P=altPoly(d)),pts=[[0,8],...P_.map(p=>[p[0],p[1]])].map(([q,l])=>{const t=trackO(d.uE+d.dir*q,d.side>0?l:-36-l);return[t.x,t.z];});add(pts,'#9fb4c8',2.4);}
  for(const V of VIAS){const pts=V.pts.map(p=>{const t=trackO(V.d.uE+p.q,p.l);return[t.x,t.z];});add(pts,'#ffb347',3);}
  for(const x of XING){const p=trackO(x.u,-150),q=trackO(x.u,90);add([[p.x,p.z],[q.x,q.z]],'#9fb4c8',2.4);}
  sbMapLines(add);   // ruas de acesso e continuação das ruas dos cruzamentos (11b-ruas-acesso.js)
  {const pts=[];for(let k=0;k<=24;k++){const th=Math.PI*k/24,t=trackO(-UOFF+120-18*Math.sin(th),-18-18*Math.cos(th));pts.push([t.x,t.z]);}add(pts,'#e6e6e6',2.6);}
  for(const r of HACC){const pts=r.pts.map(p=>{const t=trackO(p[0],p[1]);return[t.x,t.z];});add(pts,'#c9b27a',3);}
  for(const V of VIAS){const pts=V.ext.map(p=>{const t=trackO(V.d.uE+p.q,p.l);return[t.x,t.z];});add(pts,'#9fb4c8',2.6);}
  const Rs=HZN.map(z=>{const c=[[z.u0,z.l0],[z.u0,z.l1],[z.u1,z.l1],[z.u1,z.l0]].map(p=>{const t=trackO(p[0],p[1]);return[t.x,t.z];});const m=trackO((z.u0+z.u1)/2,(z.l0+z.l1)/2);return{c,col:z.col,txt:'F'+z.n,x:m.x,z:m.z};});
  const gates=HZN.map(z=>{const t=z.ju?trackO(z.ju,z.sd*330):trackO(-2000,0);return{x:t.x,z:t.z,col:z.col,txt:'F'+z.n};});
  {const cs=[];for(let k=0;k<20;k++){const a=k/20*Math.PI*2,t=trackO(MT_UC+Math.sin(a)*520,MT_LC-Math.cos(a)*520);cs.push([t.x,t.z]);}const mc=trackO(MT_UC,MT_LC);Rs.push({c:cs,col:'#9fc3e8',txt:'MT',x:mc.x,z:mc.z});}
  SBMAP={Ls,gates,Rs};}
function sbMapDraw(g,o){if(!SBMAP)return;
  const cs=o.hd===null?1:Math.cos(o.hd),sn=o.hd===null?0:Math.sin(o.hd);
  const T=(x,z)=>{if(o.fn)return o.fn(x,z);const dx=x-o.px,dz=z-o.pz;if(o.hd===null)return[o.cx+dx*o.sc,o.cy+dz*o.sc];const r=dx*cs+dz*sn,f=dx*sn-dz*cs;return[o.cx+r*o.sc,o.cy-f*o.sc];};
  g.lineCap='round';g.lineJoin='round';
  for(const R of SBMAP.Rs){g.beginPath();R.c.forEach((p,i)=>{const q=T(p[0],p[1]);i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]);});g.closePath();g.fillStyle=R.col+'44';g.fill();g.strokeStyle=R.col+'cc';g.lineWidth=1.5;g.stroke();const m=T(R.x,R.z);if(m[0]>0&&m[0]<o.w&&m[1]>0&&m[1]<o.h){g.fillStyle='#fff';g.font='700 '+(o.fs||10)+'px ui-monospace,monospace';g.textAlign='center';g.fillText(R.txt,m[0],m[1]);}}
  for(const pass of[0,1])for(const L of SBMAP.Ls){g.beginPath();let pen=false,last=null;
    for(const p of L.p){const q=T(p[0],p[1]);const vis=q[0]>-40&&q[0]<o.w+40&&q[1]>-40&&q[1]<o.h+40;
      if(vis){if(!pen||(last&&Math.abs(q[0]-last[0])+Math.abs(q[1]-last[1])>200)){g.moveTo(q[0],q[1]);pen=true;}else g.lineTo(q[0],q[1]);}else pen=false;last=q;}
    if(pass===0){g.strokeStyle='rgba(0,0,0,.85)';g.lineWidth=L.w*(o.lw||1)+2.6;}else{g.strokeStyle=L.col;g.lineWidth=L.w*(o.lw||1);}g.stroke();}
  g.font='700 '+(o.fs||10)+'px ui-monospace,monospace';g.textAlign='center';g.textBaseline='middle';
  for(const G of SBMAP.gates){const q=T(G.x,G.z);if(q[0]<0||q[0]>o.w||q[1]<0||q[1]>o.h)continue;g.fillStyle=G.col;g.fillRect(q[0]-8,q[1]-6,16,12);g.strokeStyle='#fff';g.lineWidth=1;g.strokeRect(q[0]-8,q[1]-6,16,12);g.fillStyle='#fff';g.fillText(G.txt,q[0],q[1]+.5);}
  const pq=T(P_X,P_Z),pq2=T(P_X+Math.sin(P_HD)*10,P_Z-Math.cos(P_HD)*10),ang=Math.atan2(pq2[0]-pq[0],-(pq2[1]-pq[1]));
  g.save();g.translate(pq[0],pq[1]);g.rotate(ang);g.fillStyle='#fff';g.strokeStyle='#000';g.lineWidth=2;g.beginPath();g.moveTo(0,-9);g.lineTo(6,7);g.lineTo(0,3);g.lineTo(-6,7);g.closePath();g.stroke();g.fill();g.restore();}
var P_X=0,P_Z=0,P_HD=0;
function sbGpsDraw(g,cw,ch){P_X=_sbx;P_Z=_sbz;P_HD=P.hd;if(!SBMAP)sbMapBuild();
  const R=420,sc=Math.min(cw,ch)/2/R;
  g.fillStyle='rgba(30,40,34,.55)';g.fillRect(0,0,cw,ch);
  sbMapDraw(g,{w:cw,h:ch,cx:cw/2,cy:ch*.62,sc,hd:P.hd,px:_sbx,pz:_sbz,lw:cw<150?.8:1,fs:9});
  g.fillStyle='rgba(0,0,0,.6)';g.fillRect(4,4,86,18);g.fillStyle='#ffe27a';g.font='700 11px ui-monospace,monospace';g.textAlign='left';g.textBaseline='middle';g.fillText('M: mapa completo',8,13);}
let SBF=null;
function sbFullDraw(){if(!SBF||SBF.style.display==='none')return;if(!SBMAP)sbMapBuild();
  const c=SBF,w=c.clientWidth|0,h=c.clientHeight|0;if(!w||!h)return;if(c.width!==w||c.height!==h){c.width=w;c.height=h;}const g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,w,h);
  let a=1e9,b=-1e9,cz=1e9,dz=-1e9;for(const L of SBMAP.Ls)for(const p of L.p){a=Math.min(a,p[0]);b=Math.max(b,p[0]);cz=Math.min(cz,p[1]);dz=Math.max(dz,p[1]);}
  const bw=b-a,bh=dz-cz,pad=34,rot=bh>bw,sc=rot?Math.min((w-2*pad)/bh,(h-2*pad)/bw):Math.min((w-2*pad)/bw,(h-2*pad)/bh);
  // a pista corre da esquerda para a direita (ida = para a direita); a direita do veículo fica para baixo
  const fn=rot?(x,z)=>[pad+(dz-z)*sc+((w-2*pad)-bh*sc)/2,pad+(x-a)*sc+((h-2*pad)-bw*sc)/2]:(x,z)=>[pad+(x-a)*sc+((w-2*pad)-bw*sc)/2,pad+(z-cz)*sc+((h-2*pad)-bh*sc)/2];
  sbMapDraw(g,{w,h,fn,lw:1.6,fs:12});
  g.fillStyle='#fff';g.font='700 14px ui-monospace,monospace';g.textAlign='left';g.textBaseline='top';g.fillText('MAPA COMPLETO  ·  M para fechar  ·  laranja = viadutos  ·  F1–F5 = zonas das outras fases (atrás da largada)',14,10);}
function sbMapInit(){SBF=document.createElement('canvas');SBF.style.cssText='position:fixed;left:4vw;right:4vw;top:12vh;bottom:12vh;width:92vw;height:76vh;display:none;z-index:60;background:rgba(10,14,20,.9);border:2px solid #fff6;border-radius:14px;pointer-events:none';document.body.appendChild(SBF);
  addEventListener('keydown',e=>{if(e.code==='KeyM'&&!e.repeat)SBF.style.display=SBF.style.display==='none'?'block':'none';});setInterval(sbFullDraw,250);
  const G=document.getElementById('gps');if(G){G.style.width='clamp(150px,30vw,230px)';G.style.height='clamp(150px,30vw,230px)';}}
function sbBuild(){if(!SB)return;WX.rn=0;WX.c=0;WX.wd=0;sbBuildRoutes();sbEvtInit();for(let i=0;i<46;i++)TRFL.push(sbMake());SBS.ready=true;sbMapInit();}
// ---------- cenário do sandbox: hub com acessos às outras fases ----------
function sbScenery(){if(!SB)return;hubScenery();
  // pavimento que liga as duas pistas no balão do fundo
  const m=new THREE.MeshLambertMaterial({color:0x3b3c40,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}),mesh=new THREE.Mesh(new THREE.PlaneGeometry(10,34),m);
  mesh.rotation.x=-Math.PI/2;const t=trackO(-UOFF+110,-18);mesh.position.set(t.x,t.y+.04,t.z);scene.add(mesh);}

// ---------- HUB do sandbox: rodovia estendida atrás da largada, estradas de acesso, zonas das outras fases e viaduto largo ----------
// Tudo no mesmo mapa e sem carregamento: as zonas são trechos do cenário ao lado da rodovia. O botão [E] (ou toque) só inicia a corrida da fase quando você decide.
var HACC=[],HUBOK=false;
var HZN=[
 {n:1,name:'FASE 1 · ESTRADA',col:'#1f6fb2',kind:'road',u0:-850,u1:-550,l0:-3400,l1:-330,e:[-850,-550,-780,-330],ju:-700,sd:-1,ground:0x6f8f5a},
 {n:3,name:'FASE 3 · SERRA E MATA',col:'#2f7a3a',kind:'forest',u0:-1150,u1:-850,l0:-3400,l1:-330,e:[-1150,-850,-780,-330],ju:-1000,sd:-1,ground:0x2c4a2c},
 {n:5,name:'FASE 5 · DESERTO RALLY',col:'#c98b2b',kind:'desert',u0:-2450,u1:-1150,l0:330,l1:3500,e:[-1950,-1650,330,780],ju:-1800,sd:1,ground:0xd5b97c},
 {n:4,name:'FASE 4 · OFF ROAD',col:'#8a5a2a',kind:'mud',u0:-2490,u1:-2000,l0:-2300,l1:90,e:[-2490,-2000,-140,90],ju:-2250,sd:-1,ground:0x6b4a2c}];
// viaduto largo (28 m): dois tabuleiros lado a lado — A→B e B→A — com entrada/saída direto na rodovia (cunhas de asfalto rentes ao chão)
function finVia(d,pts,ext,wd,H,hw,sD0,sD1,sT,q0,qE){let u0=1e9,u1=-1e9,l0=1e9,l1=-1e9;for(const p of pts.concat(ext)){u0=Math.min(u0,d.uE+p.q);u1=Math.max(u1,d.uE+p.q);l0=Math.min(l0,p.l);l1=Math.max(l1,p.l);}
  return{d,pts,ext,wd,H,hw,T:1.5,sT:116,sD0,sD1,sTot:sT,q0,qE,u0:u0-hw-2,u1:u1+hw+2,l0:l0-hw-2,l1:l1+hw+2,nosign:true,sw:false};}
function mkViaU(d,q0){
  const pts=[],ST=3,H=6.2,hw=7;let q=q0,l=30,ph=0,sg=0;
  const add=()=>pts.push({q,l,ph,sg,h:0});add();
  const st=len=>{const n=Math.max(1,Math.round(len/ST)),ds=len/n;for(let i=0;i<n;i++){q+=Math.cos(ph)*ds;l-=Math.sin(ph)*ds;sg+=ds;add();}};
  const ar=(R,dp)=>{const n=Math.max(2,Math.round(Math.abs(dp)*R/ST)),p=dp/n,ds=Math.abs(dp)*R/n,Rs=ds/p;for(let i=0;i<n;i++){const a0=ph;ph+=p;q+=(Math.sin(ph)-Math.sin(a0))*Rs;l+=(Math.cos(ph)-Math.cos(a0))*Rs;sg+=ds;add();}};
  st(120);ar(43,Math.PI/2);ar(43,Math.PI/2);const sD0=sg;st(150);
  const sT=sg,sD1=sT-30,qE=q;
  for(const p of pts){const s=p.sg;p.h=s<=118?H*ss(s/118):s<=sD0?H:s>=sD1?0:H*(1-ss((s-sD0)/(sD1-sD0)));}
  const ext=[];for(let a=q0-80;a<=q0;a+=5)ext.push({q:a,l:30});for(let a=qE;a>=qE-210;a-=5)ext.push({q:a,l:-56+6*ss((qE-a-150)/60)});
  const wd=[{qa:q0-80,qb:q0,fn:q=>[14,14+23*ss((q-(q0-80))/80)]},{qa:qE-210,qb:qE,fn:q=>[-63+13*ss((qE-q-150)/60),-50]}];
  return finVia(d,pts,ext,wd,H,hw,sD0,sD1,sT,q0,qE);}
function rotVia(V,sh){sh=sh||0;const pts=V.pts.map(p=>({q:sh-p.q,l:-36-p.l,ph:p.ph+Math.PI,sg:p.sg,h:p.h})),ext=V.ext.map(p=>({q:sh-p.q,l:-36-p.l})),
    wd=V.wd.map(w=>({qa:sh-w.qb,qb:sh-w.qa,fn:q=>{const r=w.fn(sh-q);return[-36-r[0],-36-r[1]];}}));
  return finVia(V.d,pts,ext,wd,V.H,V.hw,V.sD0,V.sD1,V.sTot,sh-V.qE,sh-V.q0);}
function hubVias(){const d={uE:-1500,dir:1,side:1,W:200,Lp:100,Lr:100},ab=mkViaU(d,-155.7);const ba=rotVia(ab,44);ba.sw=false;return[ab,ba];}
// ---------- estradas de acesso ----------
function accOn(u,lat){for(const r of HACC){const P=r.pts,H=r.hw;
    for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],dx=b[0]-a[0],dy=b[1]-a[1],t=clamp(((u-a[0])*dx+(lat-a[1])*dy)/(dx*dx+dy*dy),0,1),px=a[0]+dx*t-u,py=a[1]+dy*t-lat;
      if(px*px+py*py<=Math.pow(H[i]+(H[i+1]-H[i])*t,2))return true;}}
  return false;}
function accRibbon(r,am){const P=[],H=[],src=r.pts;
  for(let i=0;i<src.length-1;i++){const a=src[i],b=src[i+1],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/8));for(let k=0;k<n;k++){const t=k/n;P.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);H.push(r.hw[i]+(r.hw[i+1]-r.hw[i])*t);}}
  P.push(src[src.length-1]);H.push(r.hw[r.hw.length-1]);
  const pos=[],uv=[],idx=[],cum=[0];for(let i=1;i<P.length;i++)cum.push(cum[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));
  for(let i=0;i<P.length;i++){const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)];let tu=b[0]-a[0],tl=b[1]-a[1];const m=Math.hypot(tu,tl)||1;tu/=m;tl/=m;
    const nu=-tl,nl=tu,h=H[i];for(const s of[1,-1]){const u=P[i][0]+s*nu*h,l=P[i][1]+s*nl*h,t=trackO(u,l);pos.push(t.x,gy(u,l)+.04,t.z);uv.push(s>0?0:1,r.vs?cum[i]/r.vs:i);}}
  for(let i=0;i<P.length-1;i++){const k=i*2;idx.push(k,k+1,k+2,k+1,k+3,k+2);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
  scene.add(new THREE.Mesh(g,am));}
function hubAsphalt(){const c=document.createElement('canvas');c.width=256;c.height=512;const g=c.getContext('2d');g.scale(4,4);g.fillStyle='#46474d';g.fillRect(0,0,64,128);
  for(let i=0;i<300;i++){g.fillStyle=Math.random()<.5?'#3d3e44':'#52535a';g.fillRect(Math.random()*64,Math.random()*128,2,2);}
  g.fillStyle='#e8e8e2';g.fillRect(3,0,3,128);g.fillRect(58,0,3,128);for(let y=0;y<128;y+=64)g.fillRect(31,y,2,32);
  const tx=new THREE.CanvasTexture(c);tx.wrapS=tx.wrapT=THREE.RepeatWrapping;tx.anisotropy=4;
  const am=asphaltize(RM({map:tx,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-8,polygonOffsetUnits:-8}),2.2,2.5);TINTM.push(am);return am;}
// pórtico com placa (duas faces) atravessando um trecho de largura w; yaw gira o pórtico (estradas de acesso correm ao longo da latitude)
function hubGate(u,lat,w,yaw,txt,col){
  const GG=at(u,lat,g=>{g.rotation.y+=yaw;bx(g,0x555555,.5,7.4,.5,-w/2+.25,3.7,0);bx(g,0x555555,.5,7.4,.5,w/2-.25,3.7,0);bx(g,0x333333,w,2.8,.5,0,6.6,0);
    const c=document.createElement('canvas');c.width=512;c.height=96;const x=c.getContext('2d');x.fillStyle=col;x.fillRect(0,0,512,96);x.strokeStyle='#fff';x.lineWidth=6;x.strokeRect(4,4,504,88);
    x.fillStyle='#fff';x.font='bold 30px monospace';x.textAlign='center';x.textBaseline='middle';x.fillText(txt,256,50);
    const tex=new THREE.CanvasTexture(c);for(const z of[.3,-.3]){const p=new THREE.Mesh(new THREE.PlaneGeometry(Math.max(w-.8,8),2.6),new THREE.MeshBasicMaterial({map:tex}));p.position.set(0,6.6,z);if(z<0)p.rotation.y=Math.PI;g.add(p);}});GG.position.y+=hubDy(GG.position.x,GG.position.z);}
function hubHouse(){const w=rnd(7,12),d=rnd(7,11),h=rnd(3.2,5),c=pick([0xe8d9b8,0xd9b8a0,0xb8d0c9,0xe3e0d6,0xf0c987,0xc9a9c9]);Bo(c,w,h,d,0,h/2,0);Bo(pick([0x8a4a3a,0x6b6b6b,0x9a5a3a]),w+.8,.5,d+.8,0,h+.25,0);Bo(0x6a5a48,1.3,2.2,.2,0,1.1,d/2+.1);}
function hubZoneProps(z){const U0=z.u0,U1=z.u1,L0=z.l0,L1=z.l1;
  if(z.n!==4){const gm=new THREE.Mesh(new THREE.PlaneGeometry(L1-L0,U1-U0),new THREE.MeshLambertMaterial({color:z.ground,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})),t=trackO((U0+U1)/2,(L0+L1)/2);
    gm.rotation.x=-Math.PI/2;gm.position.set(t.x,-.96,t.z);scene.add(gm);}
  else for(const[a,b]of[[-76,-52],[16,40]]){const gm=new THREE.Mesh(new THREE.PlaneGeometry(b-a,U1-U0),new THREE.MeshLambertMaterial({color:z.ground,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})),t=trackO((U0+U1)/2,(a+b)/2);
    gm.rotation.x=-Math.PI/2;gm.position.set(t.x,.01,t.z);scene.add(gm);}
  const ju=z.ju,rnd2=(a,b)=>rnd(Math.min(a,b),Math.max(a,b));
  if(z.kind==='road'){for(let k=0;k<20;k++)for(const sg of[-1,1]){const lat=-(350+k*21+rnd(-4,4)),u=ju+sg*rnd(22,44);if(Math.random()<.7)propsAt(u,lat,hubHouse,Math.random()<.5?0:Math.PI);}
    for(let i=0;i<70;i++){const u=rnd(U0,U1),lat=rnd(L0,L1);if(Math.abs(u-ju)<20)continue;propsAt(u,lat,()=>braTree(true));}}
  else if(z.kind==='forest'){for(let i=0;i<380;i++){const u=rnd(U0,U1),lat=rnd(L0,L1);if(Math.abs(u-ju)<17)continue;propsAt(u,lat,()=>braTree(i%3!==0));}for(let i=0;i<40;i++){const u=rnd(U0,U1),lat=rnd(L0,L1);if(Math.abs(u-ju)<17)continue;propsAt(u,lat,()=>pedras(3,2));}}
  else if(z.kind==='desert'){for(let i=0;i<150;i++){const u=rnd(U0,U1),lat=rnd(L0,L1);if(Math.abs(u-ju)<17)continue;const r=Math.random();propsAt(u,lat,()=>{if(r<.4)mandacaru();else if(r<.75)drySh();else if(r<.9)deadTree();else pedras(4,2);});}
    for(let i=0;i<14;i++){const u=rnd(U0,U1),lat=rnd(L0,L1);if(Math.abs(u-ju)<30)continue;propsAt(u,lat,dune);}}
  else{for(let i=0;i<140;i++){const u=rnd(U0+20,U1-20),sg=Math.random()<.5?-1:1,lat=sg<0?rnd(-140,-62):rnd(26,90);if(sg<0&&ju&&Math.abs(u-ju)<24)continue;const r=Math.random();propsAt(u,lat,()=>{if(r<.5)braTree(true);else if(r<.75)mound();else if(r<.9)logT();else pedras(3,1.6);});}}}
function hubScenery(){
  const am=hubAsphalt();
  // estradas de acesso (F1, F3 pela direita da volta; F5 pela direita da ida), com boca alargada rente à rodovia
  for(const z of HZN){if(!z.ju)continue;const sd=z.sd,u=z.ju,a=sd>0?14:-50;HACC.push({pts:[[u,a],[u,a+sd*40],[u,a+sd*120],[u,sd*780]],hw:[36,12,12,12]});}
  for(const r of HACC)accRibbon(r,am);
  for(const z of HZN){if(z.n===1||z.n===3||z.n===5)continue;hubZoneProps(z);}
  try{envBuild();}catch(e){console.error('ambientes das fases: '+e);}
  // pórticos de acesso: na entrada de cada zona; placas de aviso sobre a rodovia antes das saídas
  for(const z of HZN){if(z.ju)hubGate(z.ju,z.sd*330,26,Math.PI/2,z.name,z.col);}
  hubGate(-2000,-36,32,0,'FASE 4 · OFF ROAD','#8a5a2a');hubGate(-2000,0,32,0,'FASE 4 · OFF ROAD','#8a5a2a');
  gantry(-560,'FASE 1 · SAÍDA À DIREITA','#1f6fb2','#fff',30,true);gantry(-860,'FASE 3 · SAÍDA À DIREITA','#2f7a3a','#fff',30,true);
  gantry(-1680,'FASE 5 · SAÍDA À DIREITA','#c98b2b','#fff',30);gantry(-1330,'VIADUTO · ENTRADA E SAÍDA NOS DOIS SENTIDOS','#0d6b3c','#fff',24);gantry(-1330,'VIADUTO · ENTRADA E SAÍDA NOS DOIS SENTIDOS','#0d6b3c','#fff',24,true);
  // fim da rodovia (extensão futura)
  for(let lat=-62,k=0;lat<=22;lat+=3.4,k++)propsAt(-UOFF+4,lat,()=>{Bo(k%2?0xf2f2f2:0xd9362b,3.3,1.3,.7,0,.65,0);Bo(0x555a60,.25,1.3,.25,0,.65,.2);});
  hubFill();
  HUBOK=true;}
// preenche as laterais vazias da rodovia estendida com mato, areia, casas e árvores (sensação de lugar afastado, mas habitado)
function hubFill(){
  const inZ=(u,l)=>HZN.some(z=>u>z.u0-30&&u<z.u1+30&&l>z.l0-30&&l<z.l1+30),nearAcc=u=>HZN.some(z=>z.ju&&Math.abs(u-z.ju)<70);
  for(let i=0;i<420;i++){const u=rnd(-2380,-420),sg=Math.random()<.5?-1:1,lat=sg>0?rnd(34,300):rnd(-300,-72);
    if(inZ(u,lat)||nearAcc(u)||(Math.abs(u+1500)<260))continue;
    const des=u<-1600&&sg>0,r=Math.random();
    propsAt(u,lat,()=>{if(des){if(r<.35)mandacaru();else if(r<.65)drySh();else if(r<.8)pedras(3,1.6);else if(r<.9)hubHouse();else deadTree();}
      else{if(r<.5)braTree(true);else if(r<.68)hubHouse();else if(r<.85)mound();else pedras(3,1.6);}},Math.random()<.5?0:Math.PI);}
  for(let k=0;k<9;k++){const u=-2300+k*210+rnd(-30,30),sg=k%2?1:-1,lat=sg>0?rnd(60,140):rnd(-140,-100);
    if(inZ(u,lat)||nearAcc(u)||Math.abs(u+1500)<260)continue;
    for(let j=0;j<4;j++)propsAt(u+rnd(-26,26),lat+rnd(-18,18),hubHouse,Math.random()<.5?0:Math.PI);}}
// ---------- botão de evento ([E] ou toque) ----------
function sbEvtInit(){const b=document.createElement('div');b.id='sbevt';b.style.cssText='position:fixed;right:16px;top:calc(46px + env(safe-area-inset-top,0px) + clamp(150px,30vw,230px) - 40px);width:calc(clamp(150px,30vw,230px) - 4px);box-sizing:border-box;padding:4px 6px;background:rgba(15,20,30,.82);color:#fff;font:700 10px/1.25 ui-monospace,monospace;border:1px solid #ffe27a;border-radius:0 0 12px 12px;z-index:55;display:none;cursor:pointer;user-select:none;text-align:center';
  b.onclick=sbGo;document.body.appendChild(b);SBS.btn=b;addEventListener('keydown',e=>{if(e.code==='KeyE'&&!e.repeat&&SBS.ev)sbGo();});}
function sbGo(){const n=SBS.ev;if(!n||SBS.gate)return;SBS.gate=1;pop('INICIANDO FASE '+n);beep(740,.2);setTimeout(()=>goLevel(n,true),450);}
function sbEvtUpdate(){let ev=0,txt='';const q=sbUL();
  if(q&&state==='run'&&!SBS.gate){for(const z of HZN){const e=z.e||[z.u0,z.u1,z.l0,z.l1];if(q[0]>=e[0]&&q[0]<=e[1]&&q[1]>=e[2]&&q[1]<=e[3]){ev=z.n;txt=z.name;break;}}
    if(!ev&&sbN(SBS.t)>.9){ev=2;txt='FASE 2 · CORRIDA NOTURNA NA CIDADE';}}
  SBS.ev=ev;const b=SBS.btn;if(!b)return;if(ev){b.textContent='[E] '+txt;b.style.display='block';}else b.style.display='none';}

// ---------- AMBIENTES DAS FASES 1 E 5 NO MAPA ABERTO ----------
// Fase 1 (estrada com cidades e trechos rurais): continua a estrada de acesso da direita da volta (lat < 0), eixo u = F1J.
// Fase 5 (deserto rally): continua o acesso da direita da ida (lat > 0), eixo u = F5J. Ao fim do acesso o jogador já está dentro do ambiente,
// com trânsito (rotas que saem/entram na rodovia), pedestres e cenário. Tudo no mesmo mapa, sem carregamento.
var ENVC=110,F1J=-700,F5J=-1800,F1Q0=330,F1Q1=3300,ENVB=[],ENVD={cl5:null};
const F1SEGS=[[330,900,1,2],[900,1500,0,3],[1500,2150,1,4],[2150,2750,0,5],[2750,3300,1,1]],F1X=[1250,2450];
// altura do terreno do hub (referencial da rodovia = 0): veículos, pedestres e props seguem o mesmo nível do chão/asfalto das estradas de acesso
function lkDy(x,z){return(SB&&z<0&&z>-300&&Math.abs(x)>=220)?-.96-elevO(-z):null;}   // fora da rodovia (u>0) o chão é plano: cancela a elevação da pista
function hubDy1(x,z){{const q=lkDy(x,z);if(q!==null)return q;}if(z<=0)return 0;const g=gy(-z,x);return g>.02?g+.04:g<0?g*.96:0;}
// altura do terreno sob o veículo seguindo o rumo: média frente/trás (as quatro rodas assentam no chão)
function hubDyH(x,z,hd){{const q=lkDy(x,z);if(q!==null)return q;}if(z<=0)return 0;const u=-z,fx=Math.sin(hd),fz=-Math.cos(hd),d=1.8,m=g=>g>.02?g+.04:g<0?g*.96:0,gF=gy(-(z+fz*d),x+fx*d),gB=gy(-(z-fz*d),x-fx*d),gC=gy(u,x);
  return m(Math.max((gF+gB)/2,gC-.08));}
const TSL={v:0,r:0,y:null,x:0,z:0,raw:0};
// inclinação real sob o veículo (rampas de viaduto, morros, dunas): vem do movimento vertical do chão sob o carro (parado: amostra o terreno à frente/atrás); também a inclinação lateral (rolagem)
function terrSlope(B,gY,hd,dt){
  let ts=0,tr=0;const fx=Math.sin(hd),fz=-Math.cos(hd),rx=Math.cos(hd),rz=Math.sin(hd);
  if(SB||LV===5){const h=(x,z)=>(SB?hubDy1(x,z):0)+duneH(P.s,x,z),d=2.4,w=1.0;
    ts=clamp((h(B.x+fx*d,B.z+fz*d)-h(B.x-fx*d,B.z-fz*d))/(2*d),-.8,.8);
    tr=clamp(Math.atan((h(B.x+rx*w,B.z+rz*w)-h(B.x-rx*w,B.z-rz*w))/(2*w)),-.3,.3);}
  tr=0;   // rolagem do terreno: agora vem do plano das 4 rodas (wheelsSample, em 22-suspensao.js)
  let t=ts;
  if(dt>0&&TSL.y!==null){const dx=B.x-TSL.x,dz=B.z-TSL.z,dist=Math.hypot(dx,dz),dy=gY-TSL.y;
    if(dist>.03&&dist<10&&Math.abs(dy)<3){const sg=(dx*fx+dz*fz)>=0?1:-1,tm=clamp(dy/dist*sg,-.8,.8),wm=clamp((dist/dt-1)/3,0,1);t=ts+(tm-ts)*wm;}}
  TSL.y=gY;TSL.x=B.x;TSL.z=B.z;
  if(P.air>.3){t=0;tr=0;}
  const k=Math.min(1,dt*8);TSL.v+=(t-TSL.v)*k;TSL.r+=(tr-TSL.r)*k;return TSL.v;}
function envInH(u,lat){return !!(ENVD&&ENVD.on)&&(mtIn(u,lat)||(u>=-1150&&u<=-850&&lat<=-330&&lat>=-3400)||(u>=-2490&&u<=-2000&&lat<=-340&&lat>=-2300));}
// altura do terreno sob o veículo: nas áreas de relevo usa o ponto mais alto da pegada (4 pontos ao redor), para o carro não afundar nas subidas
function hubDy(x,z){{const q=lkDy(x,z);if(q!==null)return q;}if(z<=0)return 0;const u=-z;let g=gy(u,x);if(envInH(u,x))g=Math.max(g,gy(u+1.8,x),gy(u-1.8,x),gy(u,x+1.8),gy(u,x-1.8));return g>.02?g+.04:g<0?g*.96:0;}
function ep(u,lat,fn,yaw){ENVKEY='e'+Math.floor(u/ENVC)+'_'+Math.floor(lat/ENVC);try{propsAt(u,lat,fn,yaw);}finally{ENVKEY=null;}}
function envSeg(q){for(const s of F1SEGS)if(q>=s[0]&&q<s[1])return s;return F1SEGS[F1SEGS.length-1];}
function envNearX(q){return F1X.some(x=>Math.abs(q-x)<17);}
function envPlane(u0,u1,l0,l1,mat,uvs){const w=l1-l0,h=u1-u0,g=new THREE.PlaneGeometry(w,h),uv=g.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w/uvs,uv.getY(i)*h/uvs);
  const m=new THREE.Mesh(g,mat),t=trackO((u0+u1)/2,(l0+l1)/2);m.rotation.x=-Math.PI/2;m.position.set(t.x,-.96,t.z);scene.add(m);return m;}
// calçada (meio-fio + piso) ao longo da estrada da fase 1, lado sd (+1 = +u), de q=qa a q=qb (lat = -q)
function envSW(sd,qa,qb){const A={pos:[],col:[],idx:[]},y0=-.96,n=Math.max(1,Math.round((qb-qa)/6)),W=(u,l,y)=>{const t=trackO(u,l);return[t.x,y,t.z];},ui=F1J+sd*12.2,uo=F1J+sd*16;
  for(let i=0;i<n;i++){const l0=-(qa+(qb-qa)*i/n),l1=-(qa+(qb-qa)*(i+1)/n);
    swQuad(A,W(ui,l0,y0+.16),W(uo,l0,y0+.16),W(ui,l1,y0+.16),W(uo,l1,y0+.16),(i&1)?[.74,.72,.68]:[.69,.67,.63]);
    swQuad(A,W(ui,l0,y0+.16),W(ui,l0,y0),W(ui,l1,y0+.16),W(ui,l1,y0),[.5,.49,.46]);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(A.pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(A.col,3));g.setIndex(A.idx);g.computeVertexNormals();
  scene.add(new THREE.Mesh(g,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide})));}
function envCut(a,b){let r=[[a,b]];for(const x of F1X){const n=[];for(const[p,q]of r){if(x+17<=p||x-17>=q){n.push([p,q]);continue;}if(p<x-17)n.push([p,x-17]);if(q>x+17)n.push([x+17,q]);}r=n;}return r;}
// ---- pedestres ----
function envPedOK(){return typeof PED3D!=='undefined'&&!!PED3D&&!!PED3D.ready&&PED3D.nv>0;}
function envStand(u,lat,yaw,dy){const p=scpMk(u,lat,{m:0,sw:rnd(.04,.12),dy:dy||0});p.yaw=yaw;return p;}
function envWalk(path,sp){const cl=[0];for(let i=1;i<path.length;i++)cl.push(cl[i-1]+Math.hypot(path[i][0]-path[i-1][0],path[i][2]-path[i-1][2]));
  const len=cl[cl.length-1]-.5;if(len<4)return;
  SCP.a.push({m:4,path,cl,len,q:rnd(0,len),d:Math.random()<.5?1:-1,sp:sp||rnd(1,1.5),pf:Math.random(),pause:0,k:0,v:Math.floor(Math.random()*PED3D.nv),sc:.94+Math.random()*.12,tc:scpTint(),w:Math.random()*6.28,x:path[0][0],z:path[0][2],y:path[0][1],yaw:0});}
function envCrowd(cu,cl,u0,u1,l0,l1,n,avoid){const t=trackO(cu,cl),got=[];let tr=0;
  while(got.length<n&&tr++<n*30){const u=rnd(u0,u1),lat=rnd(l0,l1);if(avoid&&avoid(u,lat))continue;
    let ok=true;for(const q of got){const du=q[0]-u,dl=q[1]-lat;if(du*du+dl*dl<.5){ok=false;break;}}if(!ok)continue;
    got.push([u,lat]);const p=scpMk(u,lat,{m:3,dy:0});p.yaw=Math.atan2(t.x-p.x,t.z-p.z);}}
function envPeds1(){if(!envPedOK())return;
  for(const s of F1SEGS){const town=s[2]===1;
    for(const sd of[-1,1])for(let q=s[0]+14;q<s[1]-10;q+=rnd(town?30:120,town?56:220)){if(envNearX(q))continue;
      const uc=F1J+sd*(town?14.1:rnd(17,21)),r=Math.random(),yawR=sd>0?0:Math.PI;
      if(town&&r<.5){const len=rnd(14,34),n=Math.max(3,Math.round(len/4)),path=[];for(let i=0;i<=n;i++){const l=-(q+len*i/n);path.push([l,-.8,-(uc+rnd(-.1,.1))]);}envWalk(path);}
      else if(r<.78){SCPDY=town?.16:0;try{scpTalk(uc,-q,r<.65?2:3+Math.floor(Math.random()*2));}finally{SCPDY=null;}}
      else envStand(uc,-q,yawR+rnd(-.6,.6),town?.16:0);}}
  // chegada da estrada (praça do retorno): multidão média ao redor
  envCrowd(F1J,-3330,F1J-56,F1J+56,-3400,-3250,46,(u,l)=>Math.abs(u-F1J)<34&&l>-3365);}
// ---- fase 1 ----
function envF1(){const J=F1J,YW=Math.PI/2;
  for(const[row,st]of[[1,[22,32]],[2,[32,48]],[3,[60,100]]])for(let q=F1Q0+10+(row-1)*7;q<F1Q1-30;q+=rnd(st[0],st[1])){
    const sg=envSeg(q),town=sg[2]===1,zn=sg[3],urb=town?(row===3?.8:.93):(row===1?.1:.05);if(envNearX(q))continue;
    for(const sd of[-1,1]){const off=Math.min(146,row===1?rnd(26,34):row===2?rnd(46,72):rnd(94,150)),u=J+sd*off,lat=-q;
      ENVB.push([u,lat,row===1?11:row===2?15:20]);
      ep(u,lat,()=>{if(Math.random()<urb)urbanPiece(sd,zn,row);else ruralPiece(sd,zn,row);},YW);}}
  for(let q=F1Q0;q<F1Q1;q+=rnd(18,28)){const sg=envSeg(q),zn=sg[3],town=sg[2]===1;if(envNearX(q))continue;
    for(const sd of[-1,1]){ep(J+sd*rnd(19,24),-q-rnd(0,4),()=>{if(town&&Math.random()<.55)palma(true);else treeFor(zn,false);},YW);
      if(Math.random()<.35)ep(J+sd*rnd(36,62),-q-rnd(0,6),()=>treeFor(zn,true),YW);
    }}
  for(const s of F1SEGS){if(s[2]!==1)continue;
    for(const sd of[-1,1])for(const[a,b]of envCut(s[0]+4,s[1]-4))if(b-a>12)envSW(sd,a,b);
    for(let q=s[0]+10;q<s[1]-6;q+=38){if(envNearX(q))continue;for(const sd of[-1,1])ep(J+sd*14.6,-q,()=>lampada(sd,false),YW);}}
  for(let q=F1Q0+260;q<F1Q1-100;q+=rnd(230,330)){const sg=envSeg(q);if(sg[2]===1||envNearX(q))continue;const sd=Math.random()<.5?1:-1;ep(J+sd*rnd(24,30),-q,()=>outdoor(sd),YW);}
  for(let k=0;k<8;k++)for(const sd of[-1,1])ep(J+sd*34,-(F1Q1-20-k*10),()=>{Bo(0xf2f2f2,.9,.9,.9,0,.45,0);},YW);}
// ---- fase 5 ----
function envCR(w,step){const out=[];for(let i=0;i<w.length-1;i++){const p0=w[Math.max(0,i-1)],p1=w[i],p2=w[i+1],p3=w[Math.min(w.length-1,i+2)],n=Math.max(2,Math.round(Math.hypot(p2[0]-p1[0],p2[1]-p1[1])/step));
    for(let k=0;k<n;k++){const t=k/n,t2=t*t,t3=t2*t;out.push([0,1].map(j=>.5*((2*p1[j])+(-p0[j]+p2[j])*t+(2*p0[j]-5*p1[j]+4*p2[j]-p3[j])*t2+(-p0[j]+3*p1[j]-3*p2[j]+p3[j])*t3)));}}
  out.push(w[w.length-1].slice());return out;}
function envD5(u,lat){let m=1e9;const c=ENVD.cl5;for(let i=0;i<c.length;i++){const du=c[i][0]-u,dl=c[i][1]-lat,d=du*du+dl*dl;if(d<m)m=d;}return Math.sqrt(m);}
function envF5(){
  ENVD.cl5=envCR([[F5J,780],[F5J,1000],[-1730,1320],[-1790,1660],[-1930,2020],[-1840,2420],[-1690,2800],[-1760,3150],[-1800,3380]],8);
  const cl=ENVD.cl5,sand=new THREE.MeshLambertMaterial({map:dirtTex,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
  envPlane(-2450,-1150,330,3500,sand,22);
  // trilhas de pneus (duas faixas, duas marcas por faixa) seguindo o percurso
  {const pos=[],idx=[],nrm=(i)=>{const a=cl[Math.max(0,i-1)],b=cl[Math.min(cl.length-1,i+1)];let du=b[0]-a[0],dl=b[1]-a[1];const m=Math.hypot(du,dl)||1;return[-dl/m,du/m];};
    for(const o of[9.9,8.1,-8.1,-9.9]){const k0=pos.length/3;for(let i=0;i<cl.length;i++){const n=nrm(i),t1=trackO(cl[i][0]+n[0]*(o-.2),cl[i][1]+n[1]*(o-.2)),t2=trackO(cl[i][0]+n[0]*(o+.2),cl[i][1]+n[1]*(o+.2));pos.push(t1.x,-.93,t1.z,t2.x,-.93,t2.z);}
      for(let i=0;i<cl.length-1;i++){const k=k0+i*2;idx.push(k,k+1,k+2,k+1,k+3,k+2);}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
    scene.add(new THREE.Mesh(g,new THREE.MeshLambertMaterial({color:0x9c7a4c,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4})));}
  // vegetação, pedras e dunas (dunas têm física: ver duneH); longe do percurso e do acesso para não atrapalhar o trânsito
  for(let i=0;i<300;i++){const u=rnd(-2420,-1180),lat=rnd(340,3470);if(envD5(u,lat)<16||(lat<800&&Math.abs(u-F5J)<18))continue;const r=Math.random();
    ep(u,lat,()=>{if(r<.4)mandacaru();else if(r<.75)drySh();else if(r<.9)deadTree();else pedras(4,2);});}
  for(let i=0;i<110;i++){const u=rnd(-2400,-1200),lat=rnd(400,3450);if(lat<980||lat>3250||envD5(u,lat)<45||(lat<800&&Math.abs(u-F5J)<60))continue;ep(u,lat,dune);}
  // montes de areia perto do percurso (rampas para saltar)
  for(let k=0;k<10;k++){const c=cl[Math.floor(rnd(160,cl.length-80))],sd=Math.random()<.5?1:-1,a=rnd(34,44);ep(c[0]+sd*a,c[1],dune);}
  // checkpoints: pares de bandeiras a cada ~500 m do percurso
  {const mkF=c=>{const cv=document.createElement('canvas');cv.width=64;cv.height=40;const x=cv.getContext('2d');x.fillStyle=c;x.fillRect(0,0,64,40);x.fillStyle='rgba(255,255,255,.85)';x.fillRect(0,16,64,8);return new THREE.CanvasTexture(cv);};
    const tl=mkF('#d92f25'),tr=mkF('#f2c230'),pm=new THREE.MeshBasicMaterial({color:0xe8e8e8});let acc=0,nxt=500,kk=1;
    for(let i=1;i<cl.length;i++){acc+=Math.hypot(cl[i][0]-cl[i-1][0],cl[i][1]-cl[i-1][1]);if(acc<nxt)continue;nxt+=500;
      const a=cl[i-1],b=cl[i];let du=b[0]-a[0],dl=b[1]-a[1];const m=Math.hypot(du,dl)||1,nu=-dl/m,nl=du/m;
      for(const sd of[-1,1]){const g=at(b[0]+nu*sd*12,b[1]+nl*sd*12,g=>{const p=new THREE.Mesh(new THREE.BoxGeometry(.16,5.6,.16),pm);p.position.y=2.8;g.add(p);
        const pv=new THREE.Group();pv.position.set(0,4.5,0);const f=new THREE.Mesh(new THREE.PlaneGeometry(3,1.9),new THREE.MeshBasicMaterial({map:sd<0?tl:tr,side:THREE.DoubleSide}));f.position.x=-sd*1.5;pv.add(f);g.add(pv);FLAGS.push({m:pv,p:kk+sd});});
        g.position.y+=hubDy(g.position.x,g.position.z);}kk++;}}
  // multidões: largada (pequena) e chegada (grande) + espectadores ao longo do percurso
  if(envPedOK()){const far=(u,l)=>envD5(u,l)<20;
    envCrowd(F5J,830,F5J-60,F5J+60,800,890,48,far);
    const E=cl[cl.length-1];envCrowd(E[0],E[1],E[0]-70,E[0]+70,3290,3430,170,(u,l)=>envD5(u,l)<24);
    for(let k=0;k<40;k++){const c=cl[Math.floor(rnd(60,cl.length-60))],sd=Math.random()<.5?1:-1,a=rnd(22,40),u=c[0]+sd*a,lat=c[1];
      if(lat>3250||lat<900)continue;if(Math.random()<.6)scpTalk(u,lat,2+Math.floor(Math.random()*2));else{const t=trackO(c[0],c[1]);envStand(u,lat,Math.atan2(t.x-lat,t.z+u));}}}}
