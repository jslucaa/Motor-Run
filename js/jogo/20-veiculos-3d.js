/* Motor Run — veículos 3D dos oponentes (carros e motos procedurais) e alta fidelidade
   (módulo de script clássico: compartilha o escopo global com os demais; ordem de carga em js/carregador.js) */
/* ===== Veículos 3D dos oponentes: geometria procedural (low-poly, sombreamento chapado) =====
   Convenção do modelo (em metros): frente = -z, direita = +x, cima = +y, origem no chão, no meio do veículo.
   Cada peça vai para um "balde" (material): paint/shirt/skin/helm = cores por instância; det = cores fixas
   por vértice; glass = vidro translúcido; lampR/lampF = lanternas e faróis. */
const V3GF=()=>{
const hexRGB=h=>[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255];
let QE=[16,10,14],CHK=3,SUBK=0,HQ=false,HQW=0,COLF=null,HQK=1,HQR=1,HQE=null,HQDRV=null,HQWP=null,HQT='',HQCAB=null;const QB=[26,14,18],WSG=26; // resolução: segmentos/anéis de elipsoides e tubos
// alvo: ~25.000 triângulos por veículo (carroceria + rodas). Só oponentes e o trânsito em sentido oposto usam estes modelos 3D.
// carros: [Chaikin, subdivisão longitudinal, resolução dos elipsoides QE, segmentos das rodas]; motos: [QE, segmentos das rodas]
const CARQ={fusca:[4,3,[34,22,28],48],uno:[4,4,[40,26,32],52],kombi:[4,5,[36,24,30],52],escort:[4,4,[40,26,32],52],kadett:[4,4,[38,24,30],52]};
const BIKEQ={moto:[[50,30,38],48],cb500:[[50,30,38],48],biz:[[46,28,36],48],hayabusa:[[50,30,38],48]};
const wsg=(car,t)=>(car?CARQ:BIKEQ)[t][car?3:1]||WSG;
const bk=(T,n)=>T[n]||(T[n]={p:[],c:[]});
function tri(B,a,b,c,col,ref){
  if(ref){const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];
    const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
    const cx=(a[0]+b[0]+c[0])/3-ref[0],cy=(a[1]+b[1]+c[1])/3-ref[1],cz=(a[2]+b[2]+c[2])/3-ref[2];
    if(nx*cx+ny*cy+nz*cz<0){const t=b;b=c;c=t;}}
  B.p.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2]);
  const k=hexRGB(COLF?COLF((a[0]+b[0]+c[0])/3,(a[1]+b[1]+c[1])/3,(a[2]+b[2]+c[2])/3):(col==null?0xffffff:col));B.c.push(k[0],k[1],k[2],k[0],k[1],k[2],k[0],k[1],k[2]);}
const quad=(B,a,b,c,d,col,ref)=>{tri(B,a,b,c,col,ref);tri(B,a,c,d,col,ref);};
function rotP(p,r){let x=p[0],y=p[1],z=p[2];
  if(r){let c,s,t;
    if(r[2]){c=Math.cos(r[2]);s=Math.sin(r[2]);t=x*c-y*s;y=x*s+y*c;x=t;}
    if(r[1]){c=Math.cos(r[1]);s=Math.sin(r[1]);t=x*c+z*s;z=-x*s+z*c;x=t;}
    if(r[0]){c=Math.cos(r[0]);s=Math.sin(r[0]);t=y*c-z*s;z=y*s+z*c;y=t;}}
  return[x,y,z];}
function box(B,col,c,s,r){
  const h=[s[0]/2,s[1]/2,s[2]/2],P=[];
  for(let i=0;i<8;i++){const q=rotP([i&1?h[0]:-h[0],i&2?h[1]:-h[1],i&4?h[2]:-h[2]],r);P.push([q[0]+c[0],q[1]+c[1],q[2]+c[2]]);}
  for(const f of[[0,1,3,2],[4,5,7,6],[0,1,5,4],[2,3,7,6],[0,2,6,4],[1,3,7,5]])quad(B,P[f[0]],P[f[1]],P[f[2]],P[f[3]],col,c);}
function ell(B,col,c,r,rot,sg,rg){
  sg=Math.max(sg||8,QE[0]);rg=Math.max(rg||5,QE[1]);const pts=[];
  for(let j=0;j<=rg;j++){const a=Math.PI*j/rg,y=Math.cos(a),rr=Math.sin(a),row=[];
    for(let i=0;i<sg;i++){const b=2*Math.PI*i/sg,q=rotP([r[0]*rr*Math.cos(b),r[1]*y,r[2]*rr*Math.sin(b)],rot);row.push([q[0]+c[0],q[1]+c[1],q[2]+c[2]]);}
    pts.push(row);}
  for(let j=0;j<rg;j++)for(let i=0;i<sg;i++){const i2=(i+1)%sg;
    if(j>0)tri(B,pts[j][i],pts[j][i2],pts[j+1][i2],col,c);
    if(j<rg-1)tri(B,pts[j][i],pts[j+1][i2],pts[j+1][i],col,c);}}
function tube(B,col,p0,p1,r0,r1,sg,nocap){
  sg=Math.max(sg||8,QE[2]);const d=[p1[0]-p0[0],p1[1]-p0[1],p1[2]-p0[2]],Ln=Math.hypot(d[0],d[1],d[2]);if(Ln<1e-6)return;
  const w=[d[0]/Ln,d[1]/Ln,d[2]/Ln],a0=Math.abs(w[1])<.9?[0,1,0]:[1,0,0];
  let u=[w[1]*a0[2]-w[2]*a0[1],w[2]*a0[0]-w[0]*a0[2],w[0]*a0[1]-w[1]*a0[0]];const ul=Math.hypot(u[0],u[1],u[2]);u=[u[0]/ul,u[1]/ul,u[2]/ul];
  const v=[w[1]*u[2]-w[2]*u[1],w[2]*u[0]-w[0]*u[2],w[0]*u[1]-w[1]*u[0]],A=[],Z=[],m=[(p0[0]+p1[0])/2,(p0[1]+p1[1])/2,(p0[2]+p1[2])/2];
  for(let i=0;i<sg;i++){const a=2*Math.PI*i/sg,co=Math.cos(a),si=Math.sin(a),o=[u[0]*co+v[0]*si,u[1]*co+v[1]*si,u[2]*co+v[2]*si];
    A.push([p0[0]+o[0]*r0,p0[1]+o[1]*r0,p0[2]+o[2]*r0]);Z.push([p1[0]+o[0]*r1,p1[1]+o[1]*r1,p1[2]+o[2]*r1]);}
  for(let i=0;i<sg;i++){const j=(i+1)%sg;quad(B,A[i],A[j],Z[j],Z[i],col,m);
    if(!nocap){if(r0>0)tri(B,p0,A[j],A[i],col,p1);if(r1>0)tri(B,p1,Z[i],Z[j],col,p0);}}}
function loft(B,col,secs){
  const n=secs[0].r.length,cen=s=>{let x=0,y=0;for(const q of s.r){x+=q[0];y+=q[1];}return[x/n,y/n,s.z];};
  const P=(s,j)=>[s.r[j%n][0],s.r[j%n][1],s.z];
  for(let i=0;i<secs.length-1;i++){const a=cen(secs[i]),b=cen(secs[i+1]),m=[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2];
    for(let j=0;j<n;j++)quad(B,P(secs[i],j),P(secs[i],j+1),P(secs[i+1],j+1),P(secs[i+1],j),col,m);}
  const c0=cen(secs[0]),c1=cen(secs[secs.length-1]),r0=cen(secs[1]),r1=cen(secs[secs.length-2]);
  for(let j=0;j<n;j++){tri(B,c0,P(secs[0],j),P(secs[0],j+1),col,r0);tri(B,c1,P(secs[secs.length-1],j),P(secs[secs.length-1],j+1),col,r1);}}

const _l=(a,b,t)=>a+(b-a)*t;
function chaikin(r,a){const n=r.length,o=[];for(let i=0;i<n;i++){const p=r[i],q=r[(i+1)%n];o.push([_l(p[0],q[0],a),_l(p[1],q[1],a)],[_l(p[0],q[0],1-a),_l(p[1],q[1],1-a)]);}return o;}
const cr=(p0,p1,p2,p3,t)=>.5*((2*p1)+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t*t+(-p0+3*p1-3*p2+p3)*t*t*t);
// arredonda os anéis (Chaikin) e, se sub>0, suaviza entre seções (Catmull-Rom)
function refine(secs,a,it,sub){
  let S=secs.map(s=>({z:s.z,r:s.r}));
  for(let k=0;k<it;k++)S=S.map(s=>({z:s.z,r:chaikin(s.r,a)}));
  if(sub>0){const o=[];
    for(let i=0;i<S.length-1;i++){const p0=S[Math.max(0,i-1)],p1=S[i],p2=S[i+1],p3=S[Math.min(S.length-1,i+2)];o.push(p1);
      for(let k=1;k<=sub;k++){const t=k/(sub+1);o.push({z:_l(p1.z,p2.z,t),r:p1.r.map((_,j)=>[cr(p0.r[j][0],p1.r[j][0],p2.r[j][0],p3.r[j][0],t),cr(p0.r[j][1],p1.r[j][1],p2.r[j][1],p3.r[j][1],t)])});}}
    o.push(S[S.length-1]);S=o;}
  return S;}
function ringFrom(h){let apex=null;if(h[h.length-1][0]===0){apex=h[h.length-1];h=h.slice(0,-1);}
  return h.concat(apex?[apex]:[],h.map(p=>[-p[0],p[1]]).reverse());}
const lerp=(a,b,t)=>a+(b-a)*t;
// vidro: quadrilátero deslocado para fora (normal apontando para longe de "ref")
function glassQ(B,col,a,b,c,d,ref,off){
  const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=d[0]-a[0],vy=d[1]-a[1],vz=d[2]-a[2];
  let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
  const cx=(a[0]+b[0]+c[0]+d[0])/4-ref[0],cy=(a[1]+b[1]+c[1]+d[1])/4-ref[1],cz=(a[2]+b[2]+c[2]+d[2])/4-ref[2];
  if(nx*cx+ny*cy+nz*cz<0){nx=-nx;ny=-ny;nz=-nz;}
  const mv=p=>[p[0]+nx*off,p[1]+ny*off,p[2]+nz*off];quad(B,mv(a),mv(b),mv(c),mv(d),col,ref);}

// ---- carroceria: parte baixa (z,w,yb,yt,[coroa]) e cabine (z,wb,wt,y0,yt) ----
function lowerBody(T,secs,rd,sub){
  rd=rd||1;
  const S=secs.map(([z,w,yb,yt,cr])=>({z,r:ringFrom([[w*.80,yb],[w*.98,yb+.07],[w,yb+(yt-yb)*.5],[w*(1-.03*rd),yt-.06*rd],[w*(1-.14*rd),yt-.012],[0,yt+(cr==null?.012:cr)]])}));
  loft(bk(T,'paint'),0,refine(S,.2,CHK,(sub==null?3:sub)+SUBK));}
function cabinSecs(secs){return HQCAB=secs.map(([z,wb,wt,y0,yt])=>({z,wb,wt,y0,yt,r:ringFrom([[wb,y0],[wt+.05,yt-.12],[wt,yt-.035],[wt*.55,yt],[0,yt+.015]])}));}
function interp(S,z,k){for(let i=0;i<S.length-1;i++){const a=S[i],b=S[i+1];if(z>=a.z-1e-6&&z<=b.z+1e-6){const t=(z-a.z)/((b.z-a.z)||1);return lerp(a[k],b[k],t);}}return z<S[0].z?S[0][k]:S[S.length-1][k];}
function sideLine(S,z,t){const wb=interp(S,z,'wb'),wt=interp(S,z,'wt')+.05,y0=interp(S,z,'y0'),yt=interp(S,z,'yt')-.12;return[lerp(wb,wt,t),lerp(y0,yt,t)];}
function sideGlass(T,S,zA,zB,t0,t1,ref){const B=bk(T,'glass'),N=6;
  for(let k=0;k<N;k++){const za=lerp(zA,zB,k/N),zb=lerp(zA,zB,(k+1)/N);
    for(const sg of[1,-1]){const q=(z,t)=>{const p=sideLine(S,z,t);return[sg*p[0],p[1],z];};
      glassQ(B,0x27323c,q(za,Math.max(t0,.22)),q(zb,Math.max(t0,.22)),q(zb,Math.min(t1,.8)),q(za,Math.min(t1,.8)),ref,.02);}}}
function endGlass(T,S,iBase,iTop,ref,sx){const B=bk(T,'glass'),a=S[iBase],b=S[iTop],bx=(a.wt+.05)*(sx||.92),tx=(b.wt+.05)*(sx||.92)*.95;
  glassQ(B,0x27323c,[-bx,a.yt+.012,a.z],[bx,a.yt+.012,a.z],[tx,b.yt-.07,b.z],[-tx,b.yt-.07,b.z],ref,.02);}
function wheelArch(T,x,y,z,r,sgn){tube(bk(T,'det'),0x0b0b0c,[sgn*x,y+.03,z],[sgn*(x+.012),y+.03,z],r*1.1,r*1.1,10);}
// cabeça e tronco do motorista visíveis pelo vidro
function bust(T,x,y,z,tilt){
  ell(bk(T,'skin'),0,[x,y+.5,z],[.1,.12,.1],null,8,5);box(bk(T,'shirt'),0,[x,y+.25,z+.07],[.34,.42,.2],[tilt||0,0,0]);}
function seat(T,x,y,z){
  box(bk(T,'det'),0x25272b,[x,y,z+.12],[.42,.07,.42]);box(bk(T,'det'),0x25272b,[x,y+.27,z+.3],[.42,.5,.09],[-.12,0,0]);}
function plate(T,x,y,z,front){box(bk(T,'det'),0xe6e6dc,[x,y,z],[.4,.13,.02]);box(bk(T,'det'),0x2d4f9a,[x,y+.075,z+(front?-.002:.002)],[.4,.025,.022]);}

// =============== CARROS ===============
const CARS={
fusca:{S:1.62,wheel:{r:.31,w:.17,fz:-1.2,rz:1.22,bw:.76},build(T){
  lowerBody(T,[[-2.03,.5,.45,.70],[-1.88,.64,.32,.78],[-1.6,.72,.25,.86],[-1.25,.76,.22,.92],[-.85,.77,.22,.97],[.2,.77,.22,.99],[1,.77,.22,.98],[1.45,.75,.24,.92],[1.8,.68,.28,.82],[2.03,.52,.4,.72]],2,0);
  const cab=cabinSecs([[-.85,.68,.58,.93,.99],[-.5,.69,.56,.93,1.36],[-.1,.69,.54,.93,1.47],[.45,.69,.54,.93,1.45],[1.0,.68,.52,.93,1.31],[1.5,.64,.46,.93,1.02]]);
  loft(bk(T,'paint'),0,refine(cab,.12,CHK,SUBK));const ref=[0,1.1,.3];
  endGlass(T,cab,0,1,ref);endGlass(T,cab,5,4,ref,.8);sideGlass(T,cab,-.45,.1,.12,.9,ref);sideGlass(T,cab,.22,.8,.12,.8,ref);
  const P=bk(T,'paint');for(const s of[-1,1]){ell(P,0,[s*.63,.68,-1.22],[.17,.31,.52],null,8,5);ell(P,0,[s*.65,.68,1.22],[.18,.31,.56],null,8,5);
    wheelArch(T,.76,.31,-1.2,.31,s);wheelArch(T,.76,.31,1.22,.31,s);
    ell(bk(T,'lampF'),0,[s*.5,.9,-1.66],[.09,.09,.06],null,8,4);ell(bk(T,'det'),0xc8ccd0,[s*.5,.9,-1.64],[.105,.105,.05],null,8,4);
    box(bk(T,'lampR'),0,[s*.56,.7,2.01],[.15,.1,.05]);box(bk(T,'det'),0xc8ccd0,[s*.64,.4,1.5],[.04,.05,1.1]);}
  box(bk(T,'det'),0xc8ccd0,[0,.38,-2.07],[1.5,.07,.1]);box(bk(T,'det'),0xc8ccd0,[0,.38,2.07],[1.5,.07,.1]);
  box(bk(T,'det'),0x1a1a1c,[0,.55,1.7],[.5,.14,.4]);plate(T,0,.56,2.06,0);
  seat(T,-.3,.62,-.05);seat(T,.3,.62,-.05);bust(T,-.3,.72,.15);},
  lamps:{r:[[-.56,.7,2.04],[.56,.7,2.04]],f:[[-.5,.9,-1.72],[.5,.9,-1.72]]},len:4.06},
uno:{S:1.6,wheel:{r:.29,w:.17,fz:-1.18,rz:1.18,bw:0.775},build(T){
  lowerBody(T,[[-1.85,.70,.30,.62],[-1.75,.76,.26,.70],[-1,.775,.22,.80],[-.78,.775,.22,.86],[0,.775,.22,.90],[1.3,.775,.22,.92],[1.8,.73,.24,.92],[1.85,.70,.30,.88]],.5,2);
  const cab=cabinSecs([[-.85,.69,.6,.87,.9],[-.15,.69,.58,.87,1.38],[1.15,.69,.57,.87,1.36],[1.78,.66,.55,.87,.93]]);
  loft(bk(T,'paint'),0,refine(cab,.12,CHK,SUBK));const ref=[0,1.1,.4];
  endGlass(T,cab,0,1,ref);endGlass(T,cab,3,2,ref,.9);sideGlass(T,cab,-.12,.55,.1,.9,ref);sideGlass(T,cab,.66,1.15,.1,.88,ref);
  for(const s of[-1,1]){wheelArch(T,.775,.29,-1.18,.29,s);wheelArch(T,.775,.29,1.18,.29,s);
    box(bk(T,'lampF'),0,[s*.56,.66,-1.86],[.3,.14,.05]);box(bk(T,'det'),0xdadde0,[s*.56,.66,-1.845],[.34,.17,.04]);
    box(bk(T,'lampR'),0,[s*.64,.8,1.86],[.1,.28,.05]);box(bk(T,'det'),0x1e1f22,[s*.55,.38,0],[.04,.2,3.1]);}
  box(bk(T,'det'),0x1e1f22,[0,.38,-1.86],[1.5,.22,.1]);box(bk(T,'det'),0x1e1f22,[0,.4,1.86],[1.5,.22,.1]);
  box(bk(T,'det'),0x16171a,[0,.66,-1.88],[.45,.15,.04]);plate(T,0,.68,1.9,0);
  seat(T,-.3,.55,-.08);seat(T,.3,.55,-.08);bust(T,-.3,.68,.1);},
  lamps:{r:[[-.64,.8,1.89],[.64,.8,1.89]],f:[[-.56,.66,-1.89],[.56,.66,-1.89]]},len:3.7},
kombi:{S:1.46,wheel:{r:.32,w:.18,fz:-1.15,rz:1.25,bw:0.86},build(T){
  lowerBody(T,[[-2.25,.76,.34,.97],[-2.1,.86,.28,.97],[2.1,.86,.28,.98],[2.25,.78,.34,.97]],.4);
  const cab=cabinSecs([[-2.12,.85,.80,.92,.97],[-1.86,.85,.80,.92,1.87],[2.0,.85,.80,.92,1.9],[2.2,.84,.78,.92,1]]);
  loft(bk(T,'paint'),0,refine(cab,.12,CHK,SUBK));const ref=[0,1.3,0];
  endGlass(T,cab,0,1,ref,.93);endGlass(T,cab,3,2,ref,.9);
  sideGlass(T,cab,-1.75,-1.0,.1,.9,ref);sideGlass(T,cab,-.7,-.05,.1,.9,ref);sideGlass(T,cab,.1,.8,.1,.9,ref);sideGlass(T,cab,.9,1.6,.1,.9,ref);
  for(const s of[-1,1]){wheelArch(T,.86,.32,-1.15,.32,s);wheelArch(T,.86,.32,1.25,.32,s);
    ell(bk(T,'lampF'),0,[s*.58,.62,-2.27],[.11,.11,.05],null,8,4);ell(bk(T,'det'),0xc8ccd0,[s*.58,.62,-2.25],[.13,.13,.05],null,8,4);
    box(bk(T,'lampR'),0,[s*.8,.78,2.25],[.1,.3,.05]);box(bk(T,'det'),0xc8ccd0,[s*.97,1.2,-1.95],[.04,.2,.1]);}
  ell(bk(T,'det'),0xdfe2e4,[0,.9,-2.27],[.13,.13,.04],null,8,4);
  box(bk(T,'det'),0xc8ccd0,[0,.4,-2.3],[1.74,.1,.1]);box(bk(T,'det'),0xc8ccd0,[0,.4,2.3],[1.74,.1,.1]);
  plate(T,0,.68,2.28,0);plate(T,0,.55,-2.3,1);
  seat(T,-.36,.6,-1.2);seat(T,.36,.6,-1.2);bust(T,-.36,.7,-1.05);},
  lamps:{r:[[-.8,.78,2.28],[.8,.78,2.28]],f:[[-.58,.62,-2.3],[.58,.62,-2.3]]},len:4.5},
escort:{S:1.5,wheel:{r:.29,w:.17,fz:-1.25,rz:1.15,bw:0.8},build(T){
  lowerBody(T,[[-2.02,.72,.34,.6],[-1.9,.78,.26,.68],[-1.2,.8,.22,.76],[-.75,.8,.22,.84],[0,.8,.22,.9],[1.3,.8,.22,.93],[1.85,.78,.24,.94],[2.0,.74,.32,.9]],.7,2);
  const cab=cabinSecs([[-.8,.7,.6,.85,.9],[-.1,.7,.57,.85,1.34],[.85,.7,.56,.85,1.33],[1.75,.68,.55,.85,.95]]);
  loft(bk(T,'paint'),0,refine(cab,.12,CHK,SUBK));const ref=[0,1.1,.4];
  endGlass(T,cab,0,1,ref);endGlass(T,cab,3,2,ref,.9);sideGlass(T,cab,-.1,.65,.1,.9,ref);sideGlass(T,cab,.75,1.45,.1,.86,ref);
  for(const s of[-1,1]){wheelArch(T,.8,.29,-1.25,.29,s);wheelArch(T,.8,.29,1.15,.29,s);
    box(bk(T,'lampF'),0,[s*.58,.66,-2.03],[.3,.14,.05]);box(bk(T,'det'),0x202226,[s*.58,.66,-2.015],[.35,.18,.04]);
    box(bk(T,'lampR'),0,[s*.52,.82,1.99],[.5,.14,.05]);box(bk(T,'det'),0x2a2c30,[s*.8,.4,0],[.04,.18,3.3]);}
  box(bk(T,'det'),0x2a2c30,[0,.4,-2.04],[1.64,.17,.1]);box(bk(T,'det'),0x2a2c30,[0,.4,2.0],[1.64,.17,.1]);
  box(bk(T,'det'),0x15161a,[0,.68,-2.04],[.5,.2,.04]);plate(T,0,.62,2.04,0);
  seat(T,-.3,.55,-.05);seat(T,.3,.55,-.05);bust(T,-.3,.68,.12);},
  lamps:{r:[[-.55,.82,2.02],[.55,.82,2.02]],f:[[-.58,.66,-2.06],[.58,.66,-2.06]]},len:4.05},
kadett:{S:1.5,wheel:{r:.29,w:.18,fz:-1.25,rz:1.15,bw:0.8},build(T){
  lowerBody(T,[[-2.02,.72,.35,.62],[-1.9,.78,.27,.70],[-1.2,.8,.22,.80],[-.7,.8,.22,.86],[0,.8,.22,.88],[1.2,.8,.22,.90],[1.7,.78,.24,.92],[2.0,.74,.32,.86]],.6,2);
  const cab=cabinSecs([[-.8,.68,.6,.84,.88],[-.3,.66,.58,.84,1.26],[.75,.68,.57,.84,1.25],[1.7,.68,.55,.84,.94]]);
  loft(bk(T,'paint'),0,refine(cab,.12,CHK,SUBK));const ref=[0,1.05,.4];
  endGlass(T,cab,0,1,ref,.9);endGlass(T,cab,3,2,ref,.9);sideGlass(T,cab,-.2,.6,.1,.9,ref);sideGlass(T,cab,.8,1.5,.1,.86,ref);
  seat(T,-.3,.55,-.05);seat(T,.3,.55,-.05);bust(T,-.3,.68,.12);
  for(const s of[-1,1]){wheelArch(T,.8,.29,-1.25,.29,s);wheelArch(T,.8,.29,1.15,.29,s);
    box(bk(T,'lampF'),0,[s*.58,.68,-2.03],[.3,.13,.05]);box(bk(T,'det'),0x202226,[s*.58,.68,-2.015],[.35,.17,.04]);
    box(bk(T,'lampR'),0,[s*.54,.8,1.99],[.5,.12,.05]);box(bk(T,'det'),0x2a2c30,[s*.8,.4,0],[.04,.18,3.3]);}
  box(bk(T,'det'),0x2a2c30,[0,.4,-2.04],[1.64,.17,.1]);box(bk(T,'det'),0x2a2c30,[0,.4,2.0],[1.64,.17,.1]);
  plate(T,0,.62,2.04,0);},
  lamps:{r:[[-.55,.8,2.02],[.55,.8,2.02]],f:[[-.58,.68,-2.06],[.58,.68,-2.06]]},len:4.05}
};

// =============== MOTOS ===============
const SK=0x2a2c2f,CHR=0xc6cacd,BLK=0x16171a,PANT=0x4d5436,BOOT=0x2b2118;
function rider(T,h){
  const sh=bk(T,'shirt'),sk=bk(T,'skin'),hm=bk(T,'helm'),dt=bk(T,'det');
  tube(sh,0,h.hip,h.sh,.13,.145,8);
  ell(sh,0,h.sh,[.2,.09,.11],null,8,4);
  ell(hm,0,h.head,[.118,.125,.13],null,8,5);
  box(dt,0x1b2630,[h.head[0],h.head[1]-.005,h.head[2]-.1],[.14,.06,.05]);
  for(const s of[-1,1]){
    const S=[s*.19,h.sh[1]-.02,h.sh[2]],E=[s*(.26+(h.hand[0]>0?0:0)),(S[1]+h.hand[1])/2-.04,(S[2]+h.hand[2])/2],H=[s*h.hand[0],h.hand[1],h.hand[2]];
    tube(sh,0,S,E,.05,.045,6);tube(sk,0,E,H,.04,.035,6);
    const K=[s*.2,h.knee[1],h.knee[2]],Fo=[s*h.foot[0],h.foot[1],h.foot[2]],Hp=[s*.1,h.hip[1],h.hip[2]];
    tube(dt,PANT,Hp,K,.085,.07,6);tube(dt,PANT,K,Fo,.07,.055,6);box(dt,BOOT,[Fo[0],Fo[1]-.02,Fo[2]-.05],[.1,.1,.26]);}
}
function frameTubes(T,list){for(const[a,b,r]of list)tube(bk(T,'det'),SK,a,b,r||.02,r||.02,5);}
function forkBars(T,wz,rW,top,col){for(const s of[-1,1])tube(bk(T,'det'),col||CHR,[s*.07,rW,wz],[s*.07,top[1],top[2]],.019,.019,6);}
const BIKES={
moto:{S:1.4,wb:1.7,rF:.36,rR:.36,wF:.13,wR:.16,build(T,wb,rF,rR){
  const P=bk(T,'paint'),D=bk(T,'det'),zf=-wb/2,zr=wb/2;
  ell(P,0,[0,rF+.1,zf],[.1,.21,.36],null,8,5);ell(P,0,[0,rR+.1,zr],[.12,.22,.4],null,8,5);
  ell(P,0,[0,.93,-.2],[.17,.14,.3],null,8,5);
  box(D,0x2b2d30,[0,.44,0],[.3,.32,.4]);
  tube(D,CHR,[0,.46,-.02],[0,.76,-.2],.075,.075,8);tube(D,CHR,[0,.46,.04],[0,.74,.3],.075,.075,8);
  ell(D,0x4a2e1a,[0,.82,.28],[.15,.05,.3],null,8,4);
  forkBars(T,zf,rF,[0,1.0,-.62]);
  tube(D,SK,[-.4,1.1,-.36],[.4,1.1,-.36],.014,.014,5);tube(D,SK,[-.05,1.0,-.62],[-.4,1.1,-.36],.014,.014,5);tube(D,SK,[.05,1.0,-.62],[.4,1.1,-.36],.014,.014,5);
  ell(bk(T,'lampF'),0,[0,.98,-.68],[.095,.095,.07],null,8,4);ell(D,CHR,[0,.98,-.65],[.115,.115,.08],null,8,4);
  for(const s of[-1,1])tube(D,CHR,[s*.2,.34,-.1],[s*.2,.3,1.0],.05,.05,6);
  tube(D,SK,[0,.6,-.4],[0,.95,-.15],.03,.03,5);tube(D,SK,[0,.42,.1],[0,.8,.4],.03,.03,5);
  box(bk(T,'lampR'),0,[0,.72,.88],[.1,.08,.04]);
  box(D,0x15161a,[.26,.28,-.2],[.05,.05,.3]);box(D,0x15161a,[-.26,.28,-.2],[.05,.05,.3]);},
  rider:{hip:[0,.85,.3],sh:[0,1.38,.2],head:[0,1.6,.16],hand:[.37,1.08,-.38],knee:[0,.8,-.1],foot:[.2,.3,-.25]},
  lamps:{r:[[0,.72,.9]],f:[[0,.98,-.74]]},len:2.3},
cb500:{S:1.4,wb:1.42,rF:.33,rR:.33,wF:.12,wR:.16,build(T,wb,rF,rR){
  const P=bk(T,'paint'),D=bk(T,'det'),zf=-wb/2,zr=wb/2;
  ell(P,0,[0,.95,-.2],[.17,.14,.29],null,8,5);ell(P,0,[0,.88,.68],[.1,.08,.24],null,8,5);
  ell(P,0,[0,.82,-.58],[.12,.12,.1],null,8,4);
  box(D,0x34363b,[0,.5,-.08],[.26,.36,.42]);box(D,0x34363b,[0,.7,-.1],[.2,.2,.3]);
  box(D,0x1c1d20,[0,.8,.3],[.28,.06,.5]);
  forkBars(T,zf,rF,[0,1.0,-.55],0xb89b4a);
  tube(D,SK,[-.38,1.07,-.45],[.38,1.07,-.45],.014,.014,5);tube(D,SK,[0,1.0,-.55],[-.38,1.07,-.45],.014,.014,5);tube(D,SK,[0,1.0,-.55],[.38,1.07,-.45],.014,.014,5);
  ell(bk(T,'lampF'),0,[0,.98,-.62],[.09,.09,.06],null,8,4);ell(D,CHR,[0,.98,-.6],[.105,.105,.07],null,8,4);
  for(const s of[-1,1]){tube(D,SK,[s*.38,1.09,-.45],[s*.4,1.25,-.4],.01,.01,4);box(D,BLK,[s*.4,1.27,-.4],[.1,.06,.015]);}
  tube(D,CHR,[.17,.36,-.2],[.2,.5,.95],.05,.06,7);tube(D,SK,[-.17,.34,-.2],[-.14,.3,.5],.03,.03,5);
  tube(D,SK,[0,.45,.1],[0,.78,.45],.03,.03,5);
  box(bk(T,'lampR'),0,[0,.86,.88],[.12,.06,.04]);box(D,0xd88a1e,[.16,.8,.86],[.04,.04,.04]);box(D,0xd88a1e,[-.16,.8,.86],[.04,.04,.04]);
  box(D,0xe6e6dc,[0,.62,.92],[.2,.14,.015]);},
  rider:{hip:[0,.84,.28],sh:[0,1.36,.02],head:[0,1.6,-.04],hand:[.37,1.07,-.45],knee:[0,.8,-.2],foot:[.22,.38,.12]},
  lamps:{r:[[0,.86,.9]],f:[[0,.98,-.67]]},len:2.1},
biz:{S:1.4,wb:1.22,rF:.27,rR:.25,wF:.09,wR:.1,build(T,wb,rF,rR){
  const P=bk(T,'paint'),D=bk(T,'det'),zf=-wb/2;
  ell(P,0,[0,.78,-.43],[.16,.22,.11],null,8,5);ell(P,0,[0,.5,-.3],[.14,.3,.14],[.3,0,0],8,5);
  ell(P,0,[0,.52,.22],[.15,.2,.34],null,8,5);ell(P,0,[0,.76,.62],[.13,.09,.22],null,8,5);
  ell(P,0,[0,rF+.08,zf],[.075,.16,.28],null,8,4);
  box(D,BLK,[0,.32,-.1],[.28,.05,.5]);box(D,0x1c1d20,[0,.79,.2],[.2,.08,.56]);
  forkBars(T,zf,rF,[0,.98,-.46],0x4a4c50);
  tube(D,SK,[-.3,1.0,-.42],[.3,1.0,-.42],.014,.014,5);
  ell(P,0,[0,1.0,-.47],[.15,.08,.1],null,8,4);ell(bk(T,'lampF'),0,[0,.96,-.55],[.075,.07,.05],null,8,4);
  for(const s of[-1,1]){tube(D,SK,[s*.3,1.02,-.42],[s*.34,1.18,-.38],.01,.01,4);box(D,BLK,[s*.34,1.2,-.38],[.08,.05,.015]);}
  tube(D,CHR,[.15,.3,.1],[.17,.34,.78],.05,.055,7);box(bk(T,'lampR'),0,[0,.8,.86],[.12,.06,.04]);
  box(D,0xe6e6dc,[0,.62,.9],[.18,.12,.015]);},
  rider:{hip:[0,.82,.3],sh:[0,1.33,.14],head:[0,1.56,.1],hand:[.3,1.0,-.42],knee:[0,.76,-.05],foot:[.2,.36,-.2]},
  lamps:{r:[[0,.8,.88]],f:[[0,.96,-.6]]},len:1.95},
hayabusa:{S:1.4,wb:1.48,rF:.33,rR:.335,wF:.12,wR:.19,build(T,wb,rF,rR){
  const P=bk(T,'paint'),D=bk(T,'det'),zf=-wb/2;
  ell(P,0,[0,.76,-.62],[.2,.22,.4],[.35,0,0],8,5);ell(P,0,[0,.42,-.08],[.21,.17,.55],null,8,5);
  ell(P,0,[0,.96,-.12],[.2,.15,.3],null,8,5);ell(P,0,[0,.97,.62],[.14,.16,.44],[-.08,0,0],8,5);
  ell(P,0,[0,rF+.07,zf],[.09,.17,.3],null,8,4);
  box(D,0x25272b,[0,.8,.28],[.24,.05,.3]);box(D,0x30333a,[0,.5,.0],[.24,.3,.3]);
  forkBars(T,zf,rF,[0,.95,-.6],0xb89b4a);
  box(bk(T,'glass'),0x5a6470,[0,1.07,-.58],[.3,.22,.02],[-.7,0,0]);
  tube(D,SK,[-.3,1.02,-.5],[.3,1.02,-.5],.014,.014,5);
  for(const s of[-1,1]){ell(bk(T,'lampF'),0,[s*.075,.82,-.95],[.075,.055,.04],null,8,4);
    tube(D,0x4b4f55,[s*.15,.42,.1],[s*.19,.62,1.0],.075,.08,8);box(D,0x9aa0a6,[s*.19,.62,1.05],[.1,.1,.03]);
    tube(D,SK,[s*.38,1.04,-.5],[s*.4,1.2,-.44],.01,.01,4);box(D,BLK,[s*.4,1.22,-.44],[.09,.05,.015]);}
  box(bk(T,'lampR'),0,[0,.93,1.04],[.2,.06,.04]);box(D,0xe6e6dc,[0,.7,1.0],[.2,.14,.015]);},
  rider:{hip:[0,.84,.32],sh:[0,1.2,-.1],head:[0,1.27,-.3],hand:[.3,1.0,-.5],knee:[0,.75,-.2],foot:[.2,.4,.2]},
  lamps:{r:[[0,.93,1.06]],f:[[-.075,.82,-.99],[.075,.82,-.99]]},len:2.2}
};

// normais suaves por ângulo de dobra (cos>=ck): vértices coincidentes são mesclados só entre faces quase paralelas; arestas vivas ficam chapadas
function normals(P,ck,flat){
  if(flat){const n=P.length/9,N=new Float32Array(n*9);for(let t=0;t<n;t++){const o=t*9,ux=P[o+3]-P[o],uy=P[o+4]-P[o+1],uz=P[o+5]-P[o+2],vx=P[o+6]-P[o],vy=P[o+7]-P[o+1],vz=P[o+8]-P[o+2];
    const x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx,l=Math.hypot(x,y,z)||1;for(let k=0;k<3;k++){N[o+k*3]=x/l;N[o+k*3+1]=y/l;N[o+k*3+2]=z/l;}}return N;}
  ck=ck==null?.74:ck;const n=P.length/9,FN=new Float32Array(n*3),FU=new Float32Array(n*3),bin=new Map(),key=new Array(n*3);
  for(let t=0;t<n;t++){const o=t*9,ux=P[o+3]-P[o],uy=P[o+4]-P[o+1],uz=P[o+5]-P[o+2],vx=P[o+6]-P[o],vy=P[o+7]-P[o+1],vz=P[o+8]-P[o+2];
    const x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx,l=Math.hypot(x,y,z)||1;FN[t*3]=x;FN[t*3+1]=y;FN[t*3+2]=z;FU[t*3]=x/l;FU[t*3+1]=y/l;FU[t*3+2]=z/l;
    for(let k=0;k<3;k++){const kk=((Math.round(P[o+k*3]*2e3)+65536)*131072+(Math.round(P[o+k*3+1]*2e3)+65536))*131072+(Math.round(P[o+k*3+2]*2e3)+65536);key[t*3+k]=kk;let a=bin.get(kk);if(!a)bin.set(kk,a=[]);a.push(t);}}
  const N=new Float32Array(n*9);
  for(let t=0;t<n;t++)for(let k=0;k<3;k++){const a=bin.get(key[t*3+k]);let x=0,y=0,z=0;
    for(const u of a){if(FU[t*3]*FU[u*3]+FU[t*3+1]*FU[u*3+1]+FU[t*3+2]*FU[u*3+2]>=ck){x+=FN[u*3];y+=FN[u*3+1];z+=FN[u*3+2];}}
    const l=Math.hypot(x,y,z)||1,i=t*9+k*3;N[i]=x/l;N[i+1]=y/l;N[i+2]=z/l;}
  return N;}
function lathe(B,col,prof,sg){ // perfil [[raio,x],...] girado em torno do eixo x
  for(let i=0;i<sg;i++){const a=2*Math.PI*i/sg,b=2*Math.PI*(i+1)/sg,ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b);
    for(let k=0;k<prof.length-1;k++){const p=prof[k],q=prof[k+1];
      quad(B,[p[1],p[0]*ca,p[0]*sa],[p[1],p[0]*cb,p[0]*sb],[q[1],q[0]*cb,q[0]*sb],[q[1],q[0]*ca,q[0]*sa],col,[0,0,0]);}}}
function wheelGeo(r,w,sgc,st){const T={},B=bk(T,'w'),sg=sgc||WSG,h=w/2;
  const tire=[[r*.58,-h*.92],[r*.86,-h],[r*.98,-h*.6],[r,-h*.2],[r,h*.2],[r*.98,h*.6],[r*.86,h],[r*.58,h*.92]];
  lathe(B,0x151517,tire,sg);
  lathe(B,0xb4b8bc,[[r*.58,-h*.92],[r*.5,-h*.7],[r*.5,h*.7],[r*.58,h*.92]],sg);
  lathe(B,0x1b1b1d,[[r*.2,-h*.8],[r*.5,-h*.6],[r*.5,h*.6],[r*.2,h*.8]],sg);
  tube(B,0xd0d4d8,[-h*.95,0,0],[h*.95,0,0],r*.17,r*.17,12);
  for(let i=0;i<5;i++)box(B,0xc6cacd,[0,0,0],[w*.86,r*.95,.04],[i*Math.PI/5,0,0]);
  return T.w;}
function buildCar(type){const d=CARS[type],T={},q=CARQ[type],s0=[CHK,SUBK,QE];if(q){CHK=q[0];SUBK=q[1];QE=q[2].slice();}
  try{d.build(T);}finally{CHK=s0[0];SUBK=s0[1];QE=s0[2];COLF=null;}
  const W=[],wc=d.wheel;for(const s of[-1,1]){const wx=wc.bw+.02-wc.w/2;W.push({x:s*wx,y:wc.r,z:wc.fz,r:wc.r,w:wc.w,s});W.push({x:s*wx,y:wc.r,z:wc.rz,r:wc.r,w:wc.w,s});}
  return{T,W,S:d.S,lamps:d.lamps,len:d.len,car:true};}
function buildBike(type){const d=BIKES[type],T={};const q0=QE.slice(),qb=(BIKEQ[type]||[QB])[0];QE=qb.slice();
  try{d.build(T,d.wb,d.rF,d.rR);if(!(PED3D.ready&&PED3D.base))rider(T,d.rider);}finally{QE=q0;COLF=null;}
  const W=[{x:0,y:d.rF,z:-d.wb/2,r:d.rF,w:d.wF,s:1},{x:0,y:d.rR,z:d.wb/2,r:d.rR,w:d.wR,s:1}];
  return{T,W,S:d.S,lamps:d.lamps,len:d.len,car:false,rd:d.rider};}
// ======================= ALTA FIDELIDADE: veículos e personagens jogáveis (3ª pessoa) =======================
// Pilotos/motoristas (Lucas e Mateus) modelados como no sprite original; veículos baseados nos modelos reais.
// Cores por triângulo (camuflado, listras, jeans) dão a "textura" sem imagens; resolução controlada por n (segmentos).
const lerp3=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
const vlen=v=>Math.hypot(v[0],v[1],v[2]),vsub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],vadd=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],vmul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],vdot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],vnorm=a=>{const l=vlen(a)||1;return[a[0]/l,a[1]/l,a[2]/l];};
const E=(B,col,c,r,n,rot)=>{const q=QE;QE=[2,2,2];try{n=Math.max(4,Math.round(n*HQK));ell(B,col,c,r,rot,n,Math.max(5,Math.round(n*.6)));}finally{QE=q;}};
const TB=(B,col,p0,p1,r0,r1,n,div)=>{const q=QE;QE=[2,2,2];try{div=div||1;n=Math.max(4,Math.round(n*HQK));for(let i=0;i<div;i++)tube(B,col,lerp3(p0,p1,i/div),lerp3(p0,p1,(i+1)/div),r0+(r1-r0)*i/div,r0+(r1-r0)*(i+1)/div,n,div>1&&i>0&&i<div-1);}finally{QE=q;}};
const BX=(B,col,c,s,r)=>box(B,col,c,s,r);
const tb=(B,col,p0,p1,r0,r1,n,nc)=>{const q=QE;QE=[2,2,2];try{tube(B,col,p0,p1,r0,r1,Math.max(4,Math.round((n||8)*HQK)),nc);}finally{QE=q;}};
function torus(B,col,c,R,r,sg,sd,ax){
  const M=(a,b,rr)=>{const ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b),q=rr+r*cb;let p=[q*ca,q*sa,r*sb];
    if(ax==='x')p=[p[2],p[0],p[1]];else if(ax==='y')p=[p[0],p[2],p[1]];return[p[0]+c[0],p[1]+c[1],p[2]+c[2]];};
  for(let i=0;i<sg;i++){const a0=2*Math.PI*i/sg,a1=2*Math.PI*(i+1)/sg,am=(a0+a1)/2;let rf=[R*Math.cos(am),R*Math.sin(am),0];if(ax==='x')rf=[rf[2],rf[0],rf[1]];else if(ax==='y')rf=[rf[0],rf[2],rf[1]];rf=vadd(rf,c);
    for(let j=0;j<sd;j++){const b0=2*Math.PI*j/sd,b1=2*Math.PI*(j+1)/sd;quad(B,M(a0,b0,R),M(a1,b0,R),M(a1,b1,R),M(a0,b1,R),col,rf);}}}
function fins(B,col,p0,p1,r,n,cnt,th){const d=vsub(p1,p0);for(let i=0;i<cnt;i++){const t=(i+.5)/cnt,a=vadd(p0,vmul(d,t)),L=vlen(d)/cnt*(th||.45);tb(B,col,vsub(a,vmul(vnorm(d),L/2)),vadd(a,vmul(vnorm(d),L/2)),r,r,n);}}


return{buildCar,buildBike,wheelGeo,normals,CARS,BIKES,wsg};
};
const V3G=V3GF();

// ---------- veículos 3D dos oponentes (geometria procedural, low-poly; 1 malha sólida + vidro + lanternas + rodas por veículo) ----------
const V3C={t:{},w:{},det:new THREE.MeshLambertMaterial({vertexColors:true}),
  glass:new THREE.MeshLambertMaterial({vertexColors:true,transparent:true,opacity:.6,depthWrite:false}),
  lamp:new THREE.MeshBasicMaterial({vertexColors:true})};
const v3rgb=h=>[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255],v3hex=s=>parseInt(String(s).slice(1),16);
function v3tmpl(car,type){const k=(car?'c':'b')+type;return V3C.t[k]||(V3C.t[k]=car?V3G.buildCar(type):V3G.buildBike(type));}
function v3wheel(r,w,sg,st){const k=r+'_'+w+'_'+sg+'_'+(st||'');
  if(!V3C.w[k]){const b=V3G.wheelGeo(r,w,sg,st),g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(V3G.normals(b.p),3));V3C.w[k]=g;}
  return V3C.w[k];}
