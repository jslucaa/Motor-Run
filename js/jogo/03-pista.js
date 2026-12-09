/* Motor Run — traçado da pista com curvas e retorno em U (Brasília)
   (módulo de script clássico: compartilha o escopo global com os demais; ordem de carga em js/carregador.js) */
// ---------- traçado com curvas ----------
const CURVES=[[300,230,.75],[700,230,-.75],[1150,220,.75],[1550,220,-.75],[2000,230,.8],[2400,230,-.8],[2850,220,.8],[3250,220,-.8],[3700,230,.8],[4100,230,-.8],[4550,220,.8],[4950,220,-.8],[5400,230,.85],[5800,230,-.85],[6250,220,.85],[8980,230,.8],[9380,230,-.8],[9830,220,.85],[10230,220,-.85],[10730,230,.8],[11130,230,-.8],[11580,220,.85],[11930,200,-.8],[6680,230,-.8],[7180,220,.85],[7580,220,-.85],[8030,230,.8],[8430,230,-.8]];
const FORKS=[[230,650],[2300,2720],[4370,4790],[6880,7330],[8280,8730],[9630,10080],[10830,11280]];
if(LV===2){FORKS.length=0;CURVES.length=0;CURVES.push([300,230,.75],[700,230,-.75],[1150,220,.75],[1550,220,-.75],[2000,230,.8],[2400,230,-.8],[2850,220,.8],[3250,220,-.8],[3700,230,.8],[4100,230,-.8],[4550,220,.8],[4950,220,-.8],[5350,230,.7],[6700,230,-.8],[7150,220,.8],[7600,220,-.8],[8050,230,.85],[8500,230,-.85],[8950,220,.8],[9400,220,-.8],[9850,230,.85],[10300,230,-.85],[10750,220,.8],[11200,220,-.8],[11600,220,.85],[11930,200,-.8]);
  ZB.length=1;ZO.length=1;ZO[0]=10;ZN.length=1;const NZ=ZC[ZC.length-1];ZC.length=1;ZC[0]=NZ;}
if(LV===3){FORKS.length=0;CURVES.length=0;CURVES.push([300,230,.7],[700,230,-.7],[1150,220,.75],[1550,220,-.75],[2000,230,.8],[2400,230,-.8],[2850,220,.8],[3250,220,-.8],[3700,230,.8],[4100,230,-.8],[4550,220,.8],[4950,220,-.7],[6750,230,-.7],[7150,230,.8],[7600,220,-.8],[8050,230,.85],[8500,230,-.85],[8950,220,.8],[9400,220,-.8],[9850,230,.85],[10300,230,-.85],[10750,220,.8],[11200,220,-.8],[11600,220,.8]);
  ZB.length=1;ZO.length=1;ZO[0]=7;ZN.length=1;ZC.length=0;
  ZC.push({bg:0xbfe0f2,gr:0x6f9a50,n:0},{bg:0xa5d6f4,gr:0x76a257,n:0},{bg:0x8fd0f5,gr:0x76a257,n:0},{bg:0x9ccff0,gr:0x79a255,n:0},{bg:0xcfd2b0,gr:0x8d9a56,n:0},{bg:0xe9cf94,gr:0x93975a,n:0},{bg:0xf1b578,gr:0x8c8a52,n:.06},{bg:0xf29d68,gr:0x7a7a4a,n:.18},{bg:0xc0607a,gr:0x5f6444,n:.45},{bg:0x56477f,gr:0x3f4a38,n:.72},{bg:0x1f2a54,gr:0x2a362c,n:.92},{bg:0x070b20,gr:0x1a261f,n:1});}
if(LV===5){FORKS.length=0;CURVES.length=0;for(let i=0;i<22;i++)CURVES.push([400+i*520,380+(i%3)*40,(((i*5)%7<4)?1:-1)*(.55+(i%4)*.1)]);
  ZB.length=1;ZO.length=1;ZO[0]=2;ZN.length=1;ZC.length=0;ZC.push({bg:0xc9e1f0,gr:0xe0c48a,n:0});}
if(LV===4){FORKS.length=0;CURVES.length=0;for(let i=0;i<33;i++)CURVES.push([300+i*350,180+(i%3)*20,(((i*7)%5<3)?1:-1)*(.8+(i%4)*.05)]);
  ZB.length=1;ZO.length=1;ZO[0]=7;ZN.length=1;ZC.length=0;ZC.push({bg:0x8b9299,gr:0x7a5c3e,n:.08});}
const ss=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x);};
function fork(s){return s>LU?0:forkP(s);}   // na volta (S > LU) não há atalho de terra
function forkP(s){let f=0;for(const[a,b]of FORKS)f=Math.max(f,ss((s-a)/100)*ss((b-s)/100));return f;}
// ---------- fase 1: relevo dos trechos de rota alternativa ----------
// Faixa do meio entre a rota alternativa e a via principal (a que reduz a velocidade): vira um morro, mesma forma de antes (|lat| < 23,5f-14),
// com HILL_MED m no topo. O canteiro central (borda externa da rota alternativa, eixo em -(19+12,5f), 7 m de largura) ganha um morro menor.
const HILLON=LV===1,HILL_MED=3.2,HILL_CAN=1.4;
function hillH(s,lat){
  if(!HILLON||s<0||s>LU)return 0;
  const f=forkP(s);if(f<=0)return 0;
  let h=0;const w=23.5*f-14;
  if(w>0){const a=Math.abs(lat);if(a<w)h+=HILL_MED*ss((w-a)/(w*.9))*ss(w/9.5);}
  const cd=Math.abs(lat+19+12.5*f);
  if(cd<3.4)h+=HILL_CAN*ss((3.4-cd)/3.4)*ss(f/.5);
  return h;
}
function elev3(s){if(s<0)s=0;const k=Math.min(1,s/200),b=k*k*(3-2*k)*(4.6+2.5*Math.sin(s*2*Math.PI/700)+1.5*Math.sin(s*2*Math.PI/310+1));
  return b+105*Math.pow(Math.min(1,Math.max(0,(s-5500)/155)),1.5)+(s>6300?26*ss((s-6300)/5200)+2.5*Math.sin(s/230)*ss((s-6300)/400):0);}
// altura do terreno: vale/floresta, morro com túnel (s 5698-6196), depois encosta (direita sobe, esquerda = despenhadeiro)
function T3(s,lat){const r=elevO(s),a=Math.abs(lat);let y=-1+(r+1)*(a<=70?1:a>=220?0:1-ss((a-70)/150));
  const ws=ss((s-5560)/140)*(1-ss((s-6196)/60)),wt=a<=15?0:ws*ss((a-15)/2.5);
  if(wt>0)y+=wt*(10.8+.2*Math.max(0,Math.min(a,60)-14))*(1-ss((a-60)/120));
  const wm=ss((s-6200)/120);
  if(wm>0){const m=lat>=0?r+55*ss((a-16)/104)+20*ss((a-120)/180):Math.max(-1,r-125*ss((a-16)/34));y+=(m-y)*wm;}
  return y;}
function strip3(){const LT=[-700,-420,-260,-170,-110,-80,-62,-50,-40,-32,-26,-21,-17.5,-15,0,15,17.5,22,32,48,70,100,140,200,300,460,700],m=LT.length,n=Math.floor((L+520+180)/6),pos=[],uvs=[],idx=[],TA=5698,TB=6196,rows=[];
  for(let i=0;i<=n;i++)rows.push(-180+i*6);rows.push(TA,TB);rows.sort((u,v)=>u-v);
  rows.forEach((s,i)=>{for(const lt of LT){const p=trackO(s,lt);pos.push(p.x,T3(s,lt)-.12,p.z);uvs.push(lt/TSZ,s/TSZ);}
    if(i<rows.length-1){const k=i*m,tun=s>=TA&&rows[i+1]<=TB;for(let j=0;j<m-1;j++){if(tun&&LT[j]>=-15&&LT[j+1]<=15)continue;idx.push(k+j,k+j+1,k+j+m,k+j+1,k+j+m+1,k+j+m);}}});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));g.setIndex(idx);g.computeVertexNormals();
  scene.add(new THREE.Mesh(g,ground.material));
  // tampa do morro sobre o túnel (vista de fora; por dentro o forro do túnel fica na frente)
  const cp=[],cu=[],ci=[],nc=Math.ceil((TB-TA)/6);
  for(let i=0;i<=nc;i++){const s=TA+i*(TB-TA)/nc,y=elevO(s)+10.9;for(const lt of[-15,15]){const p=trackO(s,lt);cp.push(p.x,y,p.z);cu.push(lt/TSZ,s/TSZ);}if(i<nc){const k=i*2;ci.push(k,k+1,k+2,k+1,k+3,k+2);}}
  const cg=new THREE.BufferGeometry();cg.setAttribute('position',new THREE.Float32BufferAttribute(cp,3));cg.setAttribute('uv',new THREE.Float32BufferAttribute(cu,2));cg.setIndex(ci);cg.computeVertexNormals();scene.add(new THREE.Mesh(cg,ground.material));}
function elev4(s){if(s<0)s=0;const k=ss(s/200);return k*(11+5*Math.sin(s*2*Math.PI/540)+3.5*Math.sin(s*2*Math.PI/230+1.3)+1.5*Math.sin(s*2*Math.PI/97));}
function elev5(s){if(s<0)s=0;const k=ss(s/200);let h=14+7*Math.sin(s*2*Math.PI/900)+4*Math.sin(s*2*Math.PI/370+.8);
  for(let i=0;i<15;i++){const c=700+i*760,u=s-c;if(u>0&&u<72)h+=3.6*(u<22?Math.pow(u/22,1.5):1-ss((u-22)/50));}
  return k*h;}
function elevO(s){if(LV===5)return elev5(s);if(LV===3)return elev3(s);if(LV===4)return elev4(s);if(s<0)s=0;const k=Math.min(1,s/200),e=Math.min(1,Math.max(0,(L-s)/260)),r=k*k*(3-2*k)*e*e*(3-2*e);return r*(LV===2?.3:1)*(5.5+3.5*Math.sin(s*2*Math.PI/460)+1.8*Math.sin(s*2*Math.PI/240+1));}
const grade=s=>(elev(s+3)-elev(s-3))/6;
function phiO(s){let a=0;for(const[c,l,A]of CURVES)if(s>c&&s<c+l)a+=A*Math.pow(Math.sin(Math.PI*(s-c)/l),2);if(LV===2)a+=Math.PI/2*ss((s-5950)/320);if(LV===3)a+=Math.PI/2*ss((s-6250)/320);return a;}
const curv=s=>(phiAt(s+5)-phiAt(s-5))/10;
const NP=Math.ceil((L+560)/STEP)+2,TX=new Float32Array(NP),TZ=new Float32Array(NP);
for(let i=1;i<NP;i++){const p=phiO((i-.5)*STEP);TX[i]=TX[i-1]+Math.sin(p)*STEP;TZ[i]=TZ[i-1]-Math.cos(p)*STEP;}
// trackO: traçado "físico" da pista principal (u = distância ao longo dela; antes da largada a pista segue reta)
var XCUT=[],VIA=null,VIAS=[];const MEDH=.45;
// fase 2: canteiro central elevado (perfil com bordas em rampa curta); some nos cruzamentos
function medH(s,lat){if(LV!==2||lat>=-14||lat<=-22||s<-140||s>LU-330)return 0;let k=ss((s+140)/24)*ss((LU-330-s)/24);for(let i=0;i<XCUT.length;i++){const d=Math.abs(s-XCUT[i]);if(d<44)k*=ss((d-30)/14);}return MEDH*k*ss(Math.min(-14-lat,lat+22)/.7);}
function trackO(s,lat){
  if(s<0)return{x:lat,z:-s,ph:0,y:medH(s,lat)};
  s=Math.min(s,L+540);const f=s/STEP,i=Math.floor(f),t=f-i,ph=phiO(s);
  return {x:TX[i]+(TX[i+1]-TX[i])*t+Math.cos(ph)*lat,z:TZ[i]+(TZ[i+1]-TZ[i])*t+Math.sin(ph)*lat,ph,y:elevO(s)+medH(s,lat)+hillH(s,lat)};
}
// ---------- RETORNO EM U (Brasília) + PISTA DE VOLTA ----------
// S = distância percorrida na corrida. Na ida S = u (posição ao longo da pista principal). Em S = LU a pista principal faz um
// retorno em U (semicírculo de raio UR) que desemboca numa curva em S e entra na pista de sentido contrário (36 m à esquerda),
// por onde o jogador volta a Salvador. A chegada fica em u = UFIN, na pista de volta. Nesse trecho o referencial lateral
// (lat) é o do jogador: 0 = eixo da pista de volta, + = direita dele.
const UR=45,USC=300,UOFF=SB?2500:150,DSL=SB?UOFF-40:DS0,UFIN=10,UV=22.2,UB=LU-USC,SA_END=LU+Math.PI*UR;
const retLat=u=>-(36+12.5*forkP(u));            // eixo da pista de volta no referencial da pista principal
let RX,RZ,RPH,RU,SUB=0,SF=0,SEND=0;
(function(){
  const px=[],pz=[],pu=[],add=(u,v)=>{const t=trackO(u,v);px.push(t.x);pz.push(t.z);pu.push(u);};
  const na=Math.ceil(Math.PI*UR);
  for(let k=0;k<=na;k++){const th=k/na*Math.PI;add(LU+UR*Math.sin(th),-UR*(1-Math.cos(th)));}          // semicírculo
  for(let u=LU-1;u>UB;u--)add(u,-2*UR+(2*UR-36)*ss((LU-u)/USC));                                        // curva em S até a pista contrária
  for(let u=UB;u>=-UOFF;u--)add(u,retLat(u));                                                           // pista de volta, paralela à de ida
  const n=px.length,cl=new Float64Array(n);for(let i=1;i<n;i++)cl[i]=cl[i-1]+Math.hypot(px[i]-px[i-1],pz[i]-pz[i-1]);
  const M=Math.floor(cl[n-1]/STEP)+1;RX=new Float32Array(M+1);RZ=new Float32Array(M+1);RU=new Float32Array(M+1);RPH=new Float32Array(M+1);
  let j=0;for(let k=0;k<=M;k++){const d=Math.min(k*STEP,cl[n-1]);while(j<n-2&&cl[j+1]<d)j++;const t=(d-cl[j])/Math.max(1e-9,cl[j+1]-cl[j]);
    RX[k]=px[j]+(px[j+1]-px[j])*t;RZ[k]=pz[j]+(pz[j+1]-pz[j])*t;RU[k]=pu[j]+(pu[j+1]-pu[j])*t;}
  let pv=0;for(let k=0;k<=M;k++){const a=Math.max(0,k-1),b=Math.min(M,k+1);let p=Math.atan2(RX[b]-RX[a],-(RZ[b]-RZ[a]));
    while(p-pv>Math.PI)p-=2*Math.PI;while(p-pv<-Math.PI)p+=2*Math.PI;RPH[k]=p;pv=p;}
  for(let k=1;k<=M;k++){if(!SUB&&RU[k]<=UB)SUB=LU+k*STEP;if(!SF&&RU[k]<=UFIN)SF=LU+k*STEP;}
  SEND=LU+M*STEP;
})();
if(LV>=3)SF=L;
function uOf(s){if(s<=LU)return s;const f=Math.min((s-LU)/STEP,RU.length-1.001),i=Math.floor(f);return RU[i]+(RU[i+1]-RU[i])*(f-i);}
function phiAt(s){if(s<=LU)return phiO(s);const f=Math.min((s-LU)/STEP,RPH.length-1.001),i=Math.floor(f);return RPH[i]+(RPH[i+1]-RPH[i])*(f-i);}
function elev(s){return elevO(uOf(s));}
function track(s,lat){
  if(s<=LU)return trackO(Math.max(s,-UOFF),lat);
  s=Math.min(s,SEND-.01);const f=(s-LU)/STEP,i=Math.floor(f),t=f-i,ph=RPH[i]+(RPH[i+1]-RPH[i])*t;
  return {x:RX[i]+(RX[i+1]-RX[i])*t+Math.cos(ph)*lat,z:RZ[i]+(RZ[i+1]-RZ[i])*t+Math.sin(ph)*lat,ph,y:elevO(RU[i]+(RU[i+1]-RU[i])*t)+medH(RU[i]+(RU[i+1]-RU[i])*t,lat)};
}
// limite de velocidade no retorno: freia suave na aproximação (~5,5 m/s²), mantém UV na curva e libera depois
function capV(s){if(SB)return 1e9;if(s<LU-10)return Math.sqrt(UV*UV+11*(LU-10-s));if(s<=SA_END)return UV;return UV+.35*(s-SA_END);}
// lateral (referencial do jogador) de um carro do tráfego contrário: na ida ele vem pela pista da esquerda; na volta, pela pista principal
function oncLat(o){
  if(o.s<=LU)return -(36+12.5*fork(o.s))+o.lane;
  const f=forkP(uOf(o.s));return -(36+12.5*f+18*ss(f)+o.lane);
}
const oncOk=o=>LV>=3?false:P.s<=LU?o.s<=UB:(o.s<=UB||o.s>=SUB);
