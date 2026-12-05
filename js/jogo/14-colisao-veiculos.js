/* Motor Run — caixas de colisão, separação entre veículos e pilotos das motos
   (módulo de script clássico: compartilha o escopo global com os demais; ordem de carga em js/carregador.js) */
// ---------- caixas de colisão fiéis aos modelos (meio-comprimento, meia-largura em metros) ----------
const VDIM={fusca:[2.08,.82],uno:[1.9,.82],kombi:[2.33,.9],escort:[2.13,.86],kadett:[2.18,.86]};
const vdim=(car,t)=>car?(VDIM[t]||[2.15,.86]):[1.12,.45];
// distância segura: 2 m + 0,8 s; devolve a velocidade máxima para não encostar no líder (freia cedo, abre espaço, nunca passa por dentro)
function followCap(gap,v,lv){if(gap<=.25)return 0;const want=2+Math.max(0,v)*.8;return Math.max(0,Math.min(lv+(gap-want)*.6,lv+Math.sqrt(14*Math.max(0,gap-1))));}
// teste de eixos separadores (SAT) entre dois retângulos orientados no plano; devolve a menor penetração em _mtv (normal aponta de A para B)
const _mtv={nx:0,nz:0,d:0};
function obb(ax,az,ay,ahl,ahw,bx,bz,by,bhl,bhw){
  const fax=Math.sin(ay),faz=-Math.cos(ay),rax=-faz,raz=fax,fbx=Math.sin(by),fbz=-Math.cos(by),rbx=-fbz,rbz=fbx,dx=bx-ax,dz=bz-az;let best=1e9,bnx=0,bnz=0;
  for(let k=0;k<4;k++){const ux=k===0?fax:k===1?rax:k===2?fbx:rbx,uz=k===0?faz:k===1?raz:k===2?fbz:rbz;
    const ra=ahl*Math.abs(fax*ux+faz*uz)+ahw*Math.abs(rax*ux+raz*uz),rb=bhl*Math.abs(fbx*ux+fbz*uz)+bhw*Math.abs(rbx*ux+rbz*uz),dd=dx*ux+dz*uz,ov=ra+rb-Math.abs(dd);
    if(ov<=0)return false;if(ov<best){best=ov;const sg=dd>=0?1:-1;bnx=ux*sg;bnz=uz*sg;}}
  _mtv.nx=bnx;_mtv.nz=bnz;_mtv.d=best;return true;}
// jogador x todos os veículos: batida (quando não está em invulnerabilidade) + separação posicional sempre, para um nunca invadir o outro
function vehSolve(dt){
  const tp=track(P.s,P.lat),hd=SB?P.hd:phiAt(P.s)+(P.rel||0),pd=vdim(PV.car,PV.type),px=tp.x,pz=tp.z,ph=tp.ph,
    hi=LV===2&&P.dk&&P.ya2-(P.g0||0)>1.5,pH=P.dk?(P.ya2-(P.g0||0)):0;let cx=0,cz=0,any=false,ex=0,ez=0;
  const hit=(ox,oz,oy,od,pf)=>{const dx=ox-(px+cx),dz=oz-(pz+cz);if(dx*dx+dz*dz>49)return false;
    if(!obb(px+cx,pz+cz,hd,pd[0],pd[1],ox,oz,oy,od[0],od[1]))return false;
    const d=_mtv.d+.03;cx-=_mtv.nx*d*pf;cz-=_mtv.nz*d*pf;ex=_mtv.nx*d*(1-pf);ez=_mtv.nz*d*(1-pf);any=true;return true;};
  if(!hi){
    for(const o of opps){if(Math.abs(o.s-P.s)>9||Math.abs(o.lat-P.lat)>7)continue;const t=track(o.s,o.lat);
      if(hit(t.x,t.z,o.yw===undefined?t.ph:o.yw,vdim(o.car,o.sp&&o.sp.t),.5)){const a=ex,b=ez;
        o.s+=a*Math.sin(t.ph)-b*Math.cos(t.ph);o.kick+=a*Math.cos(t.ph)+b*Math.sin(t.ph);
        if(P.inv<=0)crash(o,Math.max(0,P.sp-o.v));}}
    for(const o of onc){if(o.hid||Math.abs(o.s-P.s)>9)continue;const ol=oncLat(o),t=track(o.s,ol);
      if(hit(t.x,t.z,o.yw===undefined?t.ph+Math.PI:o.yw,vdim(o.car,o.sp&&o.sp.t),1)&&P.inv<=0){o.lat=ol;o.v0=o.v;const vv=o.v;crash(o,P.sp+vv);o.v=vv;o.tm=null;o.kick=0;o.s=P.s+rnd(450,1100);}}
    if(LV===2){const pu=uOf(P.s);for(const x of XING){if(Math.abs(pu-x.u)>30)continue;
      for(const c of x.cars){if(!c.g.visible)continue;const t=trackO(c.u,c.lat);hit(t.x,t.z,phiO(c.u)+(c.dir>0?Math.PI/2:-Math.PI/2),vdim(true),1);}}}}
  if(SB)for(const o of TRFL){if(o.hid||!o.g.visible||o.yw===undefined||o.x===undefined||Math.abs(o.h-pH)>1.8)continue;
    if(hit(o.x,o.z,o.yw,vdim(o.car,o.sp&&o.sp.t),1)&&P.inv<=0){const rel=Math.max(2,P.sp-o.v*Math.cos(o.yw-P.hd));crash(o,rel);o.stun=.6;}}
  if(any){const m=Math.hypot(cx,cz);if(m>2.2){cx*=2.2/m;cz*=2.2/m;}const t2=track(P.s,P.lat),f2x=Math.sin(t2.ph),f2z=-Math.cos(t2.ph);
    P.s+=cx*f2x+cz*f2z;P.lat+=cx*Math.cos(t2.ph)+cz*Math.sin(t2.ph);}}
// ---------- separação entre veículos (carros adversários, tráfego contrário e carros dos cruzamentos) ----------
// oppFollow: o carro/moto limita a velocidade para não encostar no que está à frente na mesma faixa (inclusive o jogador).
function oppFollow(o){const da=vdim(o.car,o.sp&&o.sp.t);let cap=1e9;
  const chk=(s,l,v,db)=>{const ds=s-o.s;if(ds<=.2||ds>80||Math.abs(l-o.lat)>da[1]+db[1]+.45)return;cap=Math.min(cap,followCap(ds-da[0]-db[0],o.v,v));};
  for(const a of opps)if(a!==o)chk(a.s,a.lat,a.v,vdim(a.car,a.sp&&a.sp.t));
  chk(P.s,P.lat,Math.max(0,P.sp),vdim(PV.car,PV.type));return cap;}
// oppSeparate: rede de segurança — se duas caixas ainda se sobrepõem, afasta pelo eixo de menor penetração (nunca atravessam).
function oppSeparate(dt){const k=Math.min(1,dt*10);
  for(let i=0;i<opps.length;i++){const a=opps[i],da=vdim(a.car,a.sp&&a.sp.t);for(let j=i+1;j<opps.length;j++){const b=opps[j],ds=b.s-a.s;if(ds>5||ds<-5)continue;
    const db=vdim(b.car,b.sp&&b.sp.t),hs=da[0]+db[0],hl=da[1]+db[1],dl=b.lat-a.lat;if(Math.abs(ds)>=hs||Math.abs(dl)>=hl)continue;
    if((hs-Math.abs(ds))/hs<(hl-Math.abs(dl))/hl){const rear=ds>=0?a:b,fr=ds>=0?b:a,push=(hs-Math.abs(ds))*k;rear.s-=push*.6;fr.s+=push*.4;if(rear.v>fr.v)rear.v=fr.v*.9;}
    else{const sg=dl>=0?1:-1,push=(hl-Math.abs(dl))*k*.5;a.kick-=sg*push;b.kick+=sg*push;}}}}
// tráfego contrário: mantém distância do carro da frente na mesma faixa e só reaparece em vaga livre
function oncCap(o){let cap=1e9;const la=o.car?4.4:2.4;for(const b of onc){if(b===o||b.hid||b.lane!==o.lane)continue;const ds=o.s-b.s;if(ds<=0||ds>60)continue;cap=Math.min(cap,followCap(ds-vdim(o.car,o.sp&&o.sp.t)[0]-vdim(b.car,b.sp&&b.sp.t)[0],o.v,b.v));}return cap;}
function oncRespawn(o){for(let k=0;k<12;k++){o.s=P.s+rnd(450,1100);if(!onc.some(b=>b!==o&&b.lane===o.lane&&Math.abs(b.s-o.s)<16))break;}}
// ---------- pilotos das motos = os mesmos modelos de pedestre, em pose de pilotagem ----------
const _S01=x=>x<=0?0:x>=1?1:x*x*(3-2*x),_rYZ=(y,z,a)=>{const c=Math.cos(a),s=Math.sin(a);return[y*c+z*s,z*c-y*s];};
const _sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],_add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],_mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],_dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],_len=a=>Math.hypot(a[0],a[1],a[2]),_nrm=a=>_mul(a,1/(_len(a)||1));
// gira o vetor v pelo menor arco que leva a direção a na direção b (Rodrigues, a e b unitários)
function _rotAB(v,a,b){const c=_dot(a,b);if(c>.99999)return v;if(c<-.99999)return[-v[0],-v[1],-v[2]];
  const k=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],kv=_dot(k,v),f=kv/(1+c),kx=[k[1]*v[2]-k[2]*v[1],k[2]*v[0]-k[0]*v[2],k[0]*v[1]-k[1]*v[0]];
  return[v[0]*c+kx[0]+k[0]*f,v[1]*c+kx[1]+k[1]*f,v[2]*c+kx[2]+k[2]*f];}
function pedRidePose(mi,rd){
  const P3=PED3D,key=mi+'|'+(rd.k||(rd.k=(P3.rn=(P3.rn||0)+1)));const C=P3.rc||(P3.rc={});if(C[key])return C[key];
  const b=P3.base[mi],V=b.V,P=b.pos0,h=b.h,hy=.52*h,sy=.795*h,kn=.285*h,Hs=rd.hip,Ss=rd.sh,Hd=rd.hand,Kn=rd.knee,Ft=rd.foot;
  const tl=Math.hypot(Ss[1]-Hs[1],Hs[2]-Ss[2]),u=tl/(sy-hy),lam=Math.atan2(Hs[2]-Ss[2],Ss[1]-Hs[1]);
  const aT=Math.atan2(Hs[2]-Kn[2],Hs[1]-Kn[1]),aS=Math.atan2(Kn[2]-Ft[2],Kn[1]-Ft[1]);
  const kk=_rYZ(kn-hy,.02,aT),out=new Float32Array(V*3);
  // modelo (em pé, olhando +z) -> espaço da moto (olhando -z), com o tronco inclinado para a frente em torno do quadril
  const Tm=(x,y,z)=>{const t=_rYZ(y-hy,z,-lam);return[-x+Hs[0],t[0]+Hs[1],-t[1]+Hs[2]];};
  // braços com cotovelo: ombro -> cotovelo (IK de 2 ossos) -> mão no guidão
  const L1=.175*h*u,L2=.175*h*u,sxm=.19*u,sym=hy+(sy-hy)*u;
  const arm=[-1,1].map(sg=>{const S=Tm(sg*sxm,sym,0),E0=Tm(sg*sxm,sym-L1,0),W0=Tm(sg*sxm,sym-L1-L2,0),sb=-sg;
    let dv=_sub([sb*Math.abs(Hd[0]),Hd[1],Hd[2]],S),d=_len(dv);const reach=.93*(L1+L2);if(d>reach){dv=_mul(dv,reach/d);d=reach;}
    const dir=_mul(dv,1/d),a=(L1*L1-L2*L2+d*d)/(2*d),hh=Math.sqrt(Math.max(0,L1*L1-a*a));
    let pole=[sb*.5,-.6,.5];pole=_nrm(_sub(pole,_mul(dir,_dot(pole,dir))));
    const E1=_add(_add(S,_mul(dir,a)),_mul(pole,hh)),W1=_add(S,dv);
    return{S,E0,E1,a0:_nrm(_sub(W0,S)),u1:_nrm(_sub(E0,S)),v1:_nrm(_sub(E1,S)),u2:_nrm(_sub(W0,E0)),v2:_nrm(_sub(W1,E1))};});
  for(let i=0;i<V;i++){
    let x=P[i*3]*u,y=hy+(P[i*3+1]-hy)*u,z=P[i*3+2]*u;const ax=Math.abs(x);
    const ah=_S01((P[i*3+1]-.35*h)/(.05*h)),legW=(1-_S01((y-(hy-.05*h))/(.1*h)))*(1-_S01((ax-.17*u)/(.06*u))*ah);
    const pt=Tm(x,y,z);
    const A=arm[x<0?0:1],r=_sub(pt,A.S),s=_dot(r,A.a0);
    const pu=_add(A.S,_rotAB(r,A.u1,A.v1)),pf=_add(A.E1,_rotAB(_sub(pt,A.E0),A.u2,A.v2)),wf=_S01((s-(L1-.04*u))/(.08*u));
    const pa=[pu[0]+(pf[0]-pu[0])*wf,pu[1]+(pf[1]-pu[1])*wf,pu[2]+(pf[2]-pu[2])*wf];
    const aw=_S01((ax-.14*u)/(.08*u))*ah*(1-_S01((y-(sy+.07*h))/(.05*h)));
    const ux=pt[0]+(pa[0]-pt[0])*aw,uy=pt[1]+(pa[1]-pt[1])*aw,uz=pt[2]+(pa[2]-pt[2])*aw;
    const th=_rYZ(y-hy,z,aT),sh=_rYZ(y-kn,z-.02,aS),ws=1-_S01((y-(kn-.05*h))/(.1*h));
    const lx=-x+Hs[0],ly=th[0]+(kk[0]+sh[0]-th[0])*ws+Hs[1],lz=-(th[1]+(kk[1]+sh[1]-th[1])*ws)+Hs[2];
    out[i*3]=ux+(lx-ux)*legW;out[i*3+1]=uy+(ly-uy)*legW;out[i*3+2]=uz+(lz-uz)*legW;}
  const hc=Tm(0,hy+(h-.12-hy)*u,.05*u),g0=new THREE.BufferGeometry(),pa=new THREE.BufferAttribute(out,3),ix=new THREE.BufferAttribute(b.idx.slice(),1);
  g0.setAttribute('position',pa);g0.setIndex(ix);g0.computeVertexNormals();
  return C[key]={pa,na:g0.getAttribute('normal'),ix,u,hd:hc};}
function pedRider(sp,rd,shirt,helm){
  const P3=PED3D;if(sp.pm===undefined)sp.pm=Math.floor(Math.random()*P3.nv);
  const b=P3.base[sp.pm],pz=pedRidePose(sp.pm,rd),V=b.V,col=new Float32Array(V*3),sc=v3rgb(shirt);
  for(let i=0;i<V;i++){if(b.cls[i]){col[i*3]=sc[0];col[i*3+1]=sc[1];col[i*3+2]=sc[2];}else{col[i*3]=b.col[i*3]/255;col[i*3+1]=b.col[i*3+1]/255;col[i*3+2]=b.col[i*3+2]/255;}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',pz.pa);g.setAttribute('normal',pz.na);g.setIndex(pz.ix);g.setAttribute('color',new THREE.BufferAttribute(col,3));
  const grp=new THREE.Group();grp.add(new THREE.Mesh(g,V3C.det));
  const HM=P3.hm||(P3.hm={g:new THREE.SphereGeometry(1,10,8),bx:new THREE.BoxGeometry(1,1,1),m:{},vm:new THREE.MeshLambertMaterial({color:0x14181e})});
  const hx=helm||0x2b4fd9,mat=HM.m[hx]||(HM.m[hx]=new THREE.MeshLambertMaterial({color:hx})),u=pz.u;
  const hm=new THREE.Mesh(HM.g,mat);hm.scale.set(.135*u,.14*u,.155*u);hm.position.set(pz.hd[0],pz.hd[1]+.015,pz.hd[2]);grp.add(hm);
  const vz=new THREE.Mesh(HM.bx,HM.vm);vz.scale.set(.15*u,.05*u,.06*u);vz.position.set(pz.hd[0],pz.hd[1]+.01,pz.hd[2]-.125*u);grp.add(vz);
  return grp;}
