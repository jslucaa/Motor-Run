/* Motor Run — pedestres de cenário e calçadas
   (módulo de script clássico: compartilha o escopo global com os demais; ordem de carga em js/carregador.js) */
// ---------- PEDESTRES DE CENÁRIO (todas as fases): caminhando, conversando, sentados, torcendo ----------
// Reaproveitam os 8 modelos 3D animados dos pedestres do cruzamento (PED3D). Cada pessoa é só um registro leve; a cada quadro
// só as próximas da câmera entram nas malhas instanciadas (pedPush).
var SCP={a:[]};
const PALP=[0xd9362b,0x2b7fd9,0xeeeeee,0xe8c42b,0x222222,0x1f8f4a,0xff7bd9,0x7a4a2a,0x8a5bd6,0xf08a2b,0x3fb6b0,0x9aa0a8];
function scpTint(){const th=pick(PALP);return[(th>>16&255)/255,(th>>8&255)/255,(th&255)/255];}
function scpMk(u,lat,o){const t=trackO(u,lat),dy=o.dy!==undefined?o.dy:(SCPDY!==null?SCPDY:(swOn(u,lat)?.16:0)),p={u,lat,dy,x:t.x,z:t.z,y:(LV<=2?t.y+(SB?hubDy(t.x,t.z):0):gy(u,lat))+dy,ph:t.ph,v:Math.floor(Math.random()*PED3D.nv),sc:.94+Math.random()*.12,tc:scpTint(),m:0,yaw:0,w:Math.random()*6.28};
  Object.assign(p,o);SCP.a.push(p);return p;}
const yawRoad=(ph,sd)=>Math.atan2(-sd*Math.cos(ph),-sd*Math.sin(ph));      // de frente para a pista (sd = lado em que a pessoa está)
const yawFwd=(ph,d)=>Math.atan2(d*Math.sin(ph),-d*Math.cos(ph));           // andando ao longo da pista (d=+1: sentido da corrida)
function propsAt(u,lat,fn,yaw){const c=CLRON;CLRON=false;try{at2(u,lat,fn,yaw);}finally{CLRON=c;}}
// ---------- calçadas (fases 1 e 2) ----------
// Fitas de calçada (topo + meio-fio + lateral + tampas) que acompanham a curva da pista: ida (lado direito), volta (lado externo da pista de volta)
// e as duas margens de cada via alternativa (com cantos arredondados ligando à pista principal).
var SWI={'1':[],'-1':[]},SCPDY=null,SWACC={};const SWL=[[14.7,20.4,1],[-56.4,-50.7,-1]];
function swBlocked(u,lat){if(detBlock(u,lat))return true;for(const x of XING)if(Math.abs(u-x.u)<44)return true;return false;}
function swF(u,sd){return sd*12.5*forkP(u);}   // a pista se alarga 12,5 m por lado nos trechos de atalho (fase 1): a calçada acompanha
function swOn(u,lat){if(LV>2)return false;for(const z of SWL){const f=swF(u,z[2]);if(lat>=z[0]+f&&lat<=z[1]+f){for(const iv of SWI[z[2]])if(u>=iv[0]&&u<=iv[1])return true;return false;}}return false;}
// trecho contínuo de calçada (limites em u) que contém u, ou null
function swSpan(u,sd){for(const iv of SWI[sd])if(u>=iv[0]&&u<=iv[1])return iv;return null;}
function swQuad(A,p0,p1,p2,p3,c){const k=A.pos.length/3;for(const p of[p0,p1,p2,p3]){A.pos.push(p[0],p[1],p[2]);A.col.push(c[0],c[1],c[2]);}A.idx.push(k,k+1,k+2,k+1,k+3,k+2);}
// rows = [[uA,latA,uB,latB],...]; A = borda do lado da pista (meio-fio), B = borda externa
function swRun(rows){const n=rows.length;if(n<2)return;
  const w=(u,l,dy)=>{const t=trackO(u,l);return[t.x,t.y+dy,t.z];},top=rows.map(r=>[w(r[0],r[1],.16),w(r[2],r[3],.16)]),bot=rows.map(r=>[w(r[0],r[1],-.34),w(r[2],r[3],-.34)]);
  for(let i=0;i<n-1;i++){const key=Math.floor(rows[i][0]/600),A=SWACC[key]||(SWACC[key]={pos:[],col:[],idx:[]});
    swQuad(A,top[i][0],top[i][1],top[i+1][0],top[i+1][1],(i&1)?[.74,.72,.68]:[.69,.67,.63]);
    swQuad(A,top[i][0],bot[i][0],top[i+1][0],bot[i+1][0],[.5,.49,.46]);
    swQuad(A,top[i][1],bot[i][1],top[i+1][1],bot[i+1][1],[.58,.57,.54]);}
  for(const i of[0,n-1]){const A=SWACC[Math.floor(rows[i][0]/600)]||(SWACC[Math.floor(rows[i][0]/600)]={pos:[],col:[],idx:[]});swQuad(A,top[i][0],top[i][1],bot[i][0],bot[i][1],[.56,.55,.52]);}}
function swFlush(){const mat=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
  for(const k in SWACC){const a=SWACC[k],g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(a.pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(a.col,3));g.setIndex(a.idx);g.computeVertexNormals();scene.add(new THREE.Mesh(g,mat));}}
// eixo da via alternativa (mesmo traçado usado para o asfalto): entrada reta, curva de raio 20, trecho paralelo e saída em S
function altPoly(d){const W=d.W,Lp=d.Lp,Lr=d.Lr,Rr=20,P=[],push=(q,l,tq,tl)=>{const n=Math.hypot(tq,tl);P.push([q,l,tq/n,tl/n]);};
  for(let l=22;l<W-Rr;l+=2.5)push(0,l,0,1);
  for(let k=0;k<=12;k++){const a=Math.PI/2*k/12;push(Rr-Rr*Math.cos(a),W-Rr+Rr*Math.sin(a),Math.sin(a),Math.cos(a));}
  for(let q=Rr+2.5;q<Lp;q+=2.5)push(q,W,1,0);
  for(let k=0;k<=Lr/2.5;k++){const x=k*2.5/Lr;push(Lp+k*2.5,W*(1-ss(x)),1,-W*6*x*(1-x)/Lr);}
  d.qm=d.Lp+d.Lr;d.endI=P.length;for(let i=0;i<P.length;i++){const p=P[i];if(p[0]>=Lp){const bq=p[0]+20.4*p[3],bl=p[1]-20.4*p[2];if(bl<=20.6){d.qm=bq;d.endI=i;break;}}}   // aqui a margem interna se funde com a calçada da pista principal
  return P;}
// margens (esquerda/direita) da via alternativa como fitas; devolve as fitas para posicionar pedestres
function altBuild(d){const P=d.P,n=P.length,U=q=>d.uE+d.dir*q,LT=l=>d.side>0?l:-36-l,runs=[],th=P.map(p=>Math.atan2(p[3],p[2])),kap=[];
  for(let i=0;i<n;i++){const a=Math.max(0,i-2),b=Math.min(n-1,i+2);let dt=th[b]-th[a];while(dt>Math.PI)dt-=2*Math.PI;while(dt<-Math.PI)dt+=2*Math.PI;const ds=Math.hypot(P[b][0]-P[a][0],P[b][1]-P[a][1]);kap.push(ds>0?dt/ds:0);}
  for(const sg of[1,-1]){let run=[];
    const flush=()=>{if(run.length>1){swRun(run);runs.push(run);}run=[];};
    for(let i=0;i<n;i++){const q=P[i][0],l=P[i][1],nq=-P[i][3],nl=P[i][2];
      if(sg<0&&i>d.endI){flush();break;}
      {const VV=VIAS.find(v=>v.d===d);if(VV&&viaDist(q,l,VV)<VV.hw+20){flush();continue;}}
      const o1=14.7,o2=Math.min(20.4,sg*kap[i]>0?1/Math.abs(kap[i])-1:1e9);
      if(o2-o1<1.5){flush();continue;}
      if(i===0){const sq=-sg;for(let k=8;k>=0;k--){const b=Math.PI/2*k/8,c=Math.cos(b),s2=Math.sin(b);run.push([U(sq*(22-7.3*c)),LT(22-7.3*s2),U(sq*(22-1.6*c)),LT(22-1.6*s2)]);}}   // canto arredondado ligando à calçada da pista principal
      run.push([U(q+sg*o1*nq),LT(l+sg*o1*nl),U(q+sg*o2*nq),LT(l+sg*o2*nl)]);}
    flush();}
  return runs;}
// intervalos livres de calçada na pista principal (fora de cruzamentos e de vias alternativas)
function swFree(sd){const bl=[];for(const x of XING)bl.push([x.u-44,x.u+44]);
  for(const d of DET)if(d.side===sd){const a=d.uE-d.dir*22,b=d.uE+d.dir*22,c=d.uE+d.dir*d.qm,e=d.uE+d.dir*(d.Lp+d.Lr);bl.push([Math.min(a,b),Math.max(a,b)],[Math.min(c,e),Math.max(c,e)]);}
  if(VIA){const lt=sd>0?17.5:-53.5;let s0=null;for(let u=-DS0;u<L-60;u+=2){const b=vBlk(u,lt);if(b&&s0===null)s0=u;if(!b&&s0!==null){bl.push([s0-8,u+8]);s0=null;}}if(s0!==null)bl.push([s0-8,L]);}   // fora das rampas do viaduto
  bl.sort((a,b)=>a[0]-b[0]);const out=[],end=L-60;let cur=SB?-DS0+90:-50;
  for(const b of bl){if(b[0]>=end)break;if(b[0]>cur)out.push([cur,b[0]]);cur=Math.max(cur,b[1]);if(cur>=end)break;}
  if(cur<end)out.push([cur,end]);return out.filter(v=>v[1]-v[0]>=8);}
function scpSidewalks(){const alt=[];
  for(const d of DET)d.P=altPoly(d);
  for(const[l0,l1,sd]of SWL){SWI[sd]=swFree(sd);
    for(const[lo,hi]of SWI[sd]){const n=Math.ceil((hi-lo)/4),rows=[];for(let i=0;i<=n;i++){const u=lo+(hi-lo)*i/n;const f=swF(u,sd);rows.push([u,(sd>0?l0:l1)+f,u,(sd>0?l1:l0)+f]);}swRun(rows);}}
  for(const d of DET)alt.push([d,altBuild(d)]);
  swFlush();return alt;}
// pedestres nas margens das vias alternativas (fita = linha de amostras; o centro da calçada fica a 50% entre meio-fio e borda externa)
function scpAlt(alt){
  for(const[d,runs]of alt)for(const rows of runs){const n=rows.length,at=(i,f)=>{const r=rows[i];return[r[0]+(r[2]-r[0])*f,r[1]+(r[3]-r[1])*f];},cl=[0];
    for(let i=1;i<n;i++){const a=trackO(...at(i-1,.5)),b=trackO(...at(i,.5));cl.push(cl[i-1]+Math.hypot(b.x-a.x,b.z-a.z));}
    for(let s=rnd(6,16);s<cl[n-1]-4;s+=rnd(24,44)){let i=1;while(i<n-1&&cl[i]<s)i++;
      const r=Math.random(),c=at(i,.5);SCPDY=.16;
      try{if(r<.4&&cl[n-1]-s>16){const m=r<.26?1:r<.34?2:3,len=Math.min(rnd(12,30),cl[n-1]-s-2),d0=Math.random()<.5?1:-1,sp=rnd(1,1.5),q=rnd(0,len);
          for(let k=0;k<m;k++){const f=m===1?.5:.5+(k-(m-1)/2)*.3,path=[],pc=[];let j=i;while(j>0&&cl[j]>s)j--;
            for(let e=j;e<n&&cl[e]<=s+len+3;e++){const[uu,ll]=at(e,f),t=trackO(uu,ll);path.push([t.x,t.y+.16,t.z]);pc.push(cl[e]-cl[j]);}
            if(path.length<3)continue;SCP.a.push({m:4,path,cl:pc,len:Math.min(len,pc[pc.length-1]-.5),q,d:d0,sp,pf:Math.random(),pause:0,k:0,v:Math.floor(Math.random()*PED3D.nv),sc:.94+Math.random()*.12,tc:scpTint(),w:Math.random()*6.28,x:path[0][0],z:path[0][2],y:path[0][1],yaw:0});}}
        else if(r<.78)scpTalk(c[0],c[1],r<.62?2:3+Math.floor(Math.random()*3));else scpIdle(c[0],c[1]);}finally{SCPDY=null;}}}}
// local livre de construção, rua transversal e via alternativa (pedestres fora das calçadas)
function scpOk(u,lat){for(const b of BLD){const du=u-b[0];if(du>-26&&du<26){const dl=lat-b[1];if(du*du+dl*dl<b[2]*b[2])return false;}}
  if(LV<=2&&Math.abs(u-4)<9&&Math.abs(lat+62)<6)return false;
  if(LV<=2&&swBlocked(u,lat))return false;return true;}
function scpTalk(u,lat,n){const t=trackO(u,lat),r=n===2?.62:.5+.11*n,a0=Math.random()*6.28,ps=[];
  for(let i=0;i<n;i++){const a=a0+i/n*6.28318;ps.push(scpMk(u+Math.cos(a)*r,lat+Math.sin(a)*r,{m:0,sw:rnd(.05,.12)}));}
  for(const p of ps)p.yaw=Math.atan2(t.x-p.x,t.z-p.z)+rnd(-.25,.25);}
function scpWalk(u,lat,n){const sd=lat<0?-1:1,sp0=swSpan(u,sd);
  if(!sp0||sp0[1]-sp0[0]<16){scpIdle(u,lat);return;}
  const d=Math.random()<.5?1:-1,len=Math.min(rnd(12,38),sp0[1]-sp0[0]-6),sp=rnd(1,1.5),u0=Math.max(sp0[0]+3,Math.min(u-len/2,sp0[1]-3-len)),q=rnd(0,len);
  for(let i=0;i<n;i++)scpMk(u0,lat+(i?(i%2?.75:-.75):0),{m:1,u0,len,d,sp,q,pf:Math.random(),pause:0,sdn:sd,f0:forkP(u0)});}
function scpIdle(u,lat){const sd=lat<0?-1:1,p=scpMk(u,lat,{m:0,sw:rnd(.04,.12)});p.yaw=Math.random()<.6?yawRoad(p.ph,sd)+rnd(-.6,.6):rnd(0,6.28);}
// multidão compacta de torcedores (olham para o jogador quando ele passa e pulam)
function scpCrowd(u0,u1,l0,l1,n,sides,avoid){const got=[];let tries=0;
  while(got.length<n&&tries++<n*30){const u=rnd(u0,u1),sd=sides===0?(Math.random()<.5?1:-1):sides,lat=sd*rnd(l0,l1);
    if(avoid&&Math.abs(u-avoid[0])<avoid[2]&&Math.abs(lat-avoid[1])<avoid[2])continue;
    let ok=true;for(const q of got){const du=q[0]-u,dl=q[1]-lat;if(du*du+dl*dl<.45){ok=false;break;}}if(!ok)continue;
    got.push([u,lat]);const p=scpMk(u,lat,{m:3});p.yaw=yawRoad(p.ph,sd);}}
function scpStand(g){const sd=g.sd,l0=RW+4,Ln=12;
  propsAt(g.u,sd*l0,()=>{
    for(let r=0;r<3;r++){const H=.65*(r+1),x=sd*(r*1.9+.95);Bo(0x8c8f94,1.9,H,Ln,x,H/2,0);Bo(0x3a6ea5,.5,.1,Ln-.5,x-sd*.45,H+.05,0);}
    Bo(0x5b6068,.15,4.2,Ln,sd*6.2,2.1,0);
    for(const zz of[-1,1]){Bo(0x666a70,.22,4.4,.22,sd*.1,2.2,zz*(Ln/2-.2));Bo(0x666a70,.22,4.9,.22,sd*6.1,2.45,zz*(Ln/2-.2));}
    Bo(0x2c6bb0,6.6,.2,Ln+1,sd*3.1,4.7,0,0,0,sd*.08);});
  for(let r=0;r<3;r++)for(let j=0;j<12;j++){if(Math.random()>.68)continue;
    const u=g.u-Ln/2+.6+j*(Ln-1.2)/11,lat=sd*(l0+r*1.9+1.05),sit=Math.random()<.45,p=scpMk(u,lat,{m:sit?2:3,dy:.65*(r+1)});p.yaw=yawRoad(p.ph,sd);}}
function scpViews(){
  for(const v of VIEWS){const sd=v.sd;
    if(v.pic){const lat=sd*rnd(24,30),c=trackO(v.u,lat);
      propsAt(v.u,lat,()=>{Bo(pick([0xd9362b,0x2b7fd9,0xe8c42b]),3.2,.05,2.4,0,.03,0);Bo(0xf2f2ee,2.6,.06,.5,0,.05,0);Bo(0xf2f2ee,.5,.06,1.9,0,.055,0);Bo(0x8a5a2e,.45,.3,.35,.5,.2,.2);Bo(0xe8e8e8,.5,.35,.4,-.6,.2,-.3);},rnd(0,3.14));
      const n=2+Math.floor(Math.random()*3),a0=Math.random()*6.28,gh=gy(v.u,lat);
      for(let i=0;i<n;i++){const a=a0+i/n*6.28318,x=c.x+Math.cos(a)*1.15,z=c.z+Math.sin(a)*1.15;
        SCP.a.push({u:v.u,lat,x,z,y:gh+.05,ph:0,v:Math.floor(Math.random()*PED3D.nv),sc:1,tc:scpTint(),m:2,yaw:Math.atan2(c.x-x,c.z-z),w:Math.random()*6.28});}
      scpMk(v.u+rnd(2.5,4),lat+sd*rnd(-1,1),{m:0,sw:.06}).yaw=rnd(0,6.28);
    }
    const n=3+Math.floor(Math.random()*4);for(let i=0;i<n;i++){const lat=sd*rnd(19,24),p=scpMk(v.u+rnd(-9,9),lat,{m:3});p.yaw=yawRoad(p.ph,sd);}}}
function scpBuild(){
  pedInit();if(!PED3D.ready)return;
  if(LV<=2){const alt=scpSidewalks(),dens=LV===2?1.5:1;
    for(const sd of[1,-1])for(let u=SB?-DS0+60:-60;u<L+30;u+=rnd(30,58)/dens*(urbanAt(Math.max(0,u))>.45?.6:1)){
      // 78%: na calçada (anda, conversa, espera); 22%: em vãos entre construções (só parados/conversando)
      const sw=Math.random()<.78;let lat=(sd>0?(sw?rnd(16.2,19.6):rnd(34,52)):-(sw?rnd(54.1,55.6):rnd(66,82)))+swF(u,sd);
      if(sw?(!swOn(u,lat)||(Math.abs(u-4)<9&&Math.abs(lat+62)<6)):!scpOk(u,lat))continue;const r=Math.random();
      if(sw&&r<.26)scpWalk(u,lat,1);else if(sw&&r<.38)scpWalk(u,lat,2);else if(sw&&r<.44)scpWalk(u,lat,3);
      else if(r<.66)scpTalk(u,lat,2);else if(r<.8)scpTalk(u,lat,3+Math.floor(Math.random()*3));else scpIdle(u,lat);}
    scpAlt(alt);
    if(SB)sbStreetPeds();   // gente nas ruas de acesso e nas ruas dos cruzamentos (11b-ruas-acesso.js)
    // chegada (pista de volta, lado externo): multidão média
    scpCrowd(-16,36,55,68,LV===2?50:44,-1,[4,-62,3.5]);}
  if(LV===3){scpViews();scpCrowd(L-30,L+26,18,33,62,0);}
  if(LV===4){for(const g of GST)scpStand(g);scpCrowd(L-6,L+40,RW+2,RW+16,70,0);scpCrowd(L-42,L-24,RW+2,RW+16,40,0);}
  if(LV===5){scpCrowd(-24,10,32,46,48,0);scpCrowd(L-48,L+48,34,66,240,0);}
}
function pedPush(k,x,y,z,yaw,sc,fr,tc){const P3=PED3D,j=P3.n[k];if(j>=P3.cap)return;_pd.position.set(x,y,z);_pd.rotation.set(0,yaw,0);_pd.scale.setScalar(sc);_pd.updateMatrix();
  P3.m[k].setMatrixAt(j,_pd.matrix);P3.afr[k].array[j]=fr;const a=P3.atint[k].array,o=j*3;a[o]=tc[0];a[o+1]=tc[1];a[o+2]=tc[2];P3.n[k]=j+1;}
function scpUpdate(dt){
  const P3=PED3D,cx=cam.position.x,cz=cam.position.z,fx=_cf.x,fz=_cf.z,T=tick,K=P3.K,sitF=P3.sitF,R2=190*190,RM2=235*235;
  for(const p of SCP.a){
    if(p.dead)continue;let dx=p.x-cx,dz=p.z-cz,d2=dx*dx+dz*dz;if(d2>RM2)continue;
    let x=p.x,z=p.z,y=p.y,yaw=p.yaw,fr=0;
    if(p.m===1||p.m===4){
      if(p.pause>0)p.pause-=dt;else if(dt>0){p.q+=dt*p.sp*p.d;if(p.q>=p.len){p.q=p.len;p.d=-1;p.pause=rnd(1,5);}else if(p.q<=0){p.q=0;p.d=1;p.pause=rnd(1,5);}p.pf=(p.pf+dt*p.sp/1.75/P3.dur)%1;}
      if(p.m===1){const uu=p.u0+p.q,t=trackO(uu,p.lat+(LV===1?p.sdn*12.5*(forkP(uu)-p.f0):0));x=t.x;z=t.z;y=t.y+p.dy;yaw=yawFwd(t.ph,p.d);}
      else{const pa=p.path,cl=p.cl;let k=p.k;while(k<cl.length-2&&cl[k+1]<p.q)k++;while(k>0&&cl[k]>p.q)k--;p.k=k;const f=Math.min(1,Math.max(0,(p.q-cl[k])/((cl[k+1]-cl[k])||1))),a=pa[k],b=pa[k+1];
        x=a[0]+(b[0]-a[0])*f;y=a[1]+(b[1]-a[1])*f;z=a[2]+(b[2]-a[2])*f;yaw=Math.atan2(b[0]-a[0],b[2]-a[2])+(p.d<0?Math.PI:0);}
      fr=p.pause>0?0:1+p.pf*K;dx=x-cx;dz=z-cz;d2=dx*dx+dz*dz;}
    if(d2>R2)continue;if(d2>400&&dx*fx+dz*fz<0)continue;
    if(p.m===0)yaw+=Math.sin(T*.8+p.w)*(p.sw||.05);
    else if(p.m===3){if(d2<14400)yaw=Math.atan2(cx-x,cz-z);if(d2<8100)y+=Math.abs(Math.sin(T*5+p.w))*.09;}
    else if(p.m===2){fr=sitF;yaw+=Math.sin(T*.6+p.w)*.05;}
    p.cx=x;p.cz=z;p.cy=y;p.cyaw=yaw;p.ft=T;pedPush(p.v,x,y,z,yaw,p.sc,fr,p.tc);}}
