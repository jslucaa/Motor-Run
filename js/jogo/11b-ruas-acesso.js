/* Motor Run — ruas de acesso e pavimentação dos lotes (SANDBOX)
   (módulo de script clássico: compartilha o escopo global com os demais; ordem de carga em js/carregador.js)
   O que faz, só no sandbox:
   1) Ruas de acesso: de tempos em tempos sai da avenida uma rua transversal pequena (asfalto + calçadas + faixa central tracejada + postes),
      que termina num pequeno retorno redondo. As construções "de trás" (as antigas fileiras 2, 3 e 4) agora ficam DOS DOIS LADOS dessas ruas,
      com a fachada voltada para a rua, e não mais soltas no gramado.
   2) Lotes: toda casa/prédio/torre/galpão ganha um piso de concreto em volta e uma passagem até a calçada ou a rua mais próxima.
   Tudo é desenhado em malhas simples com cor por vértice (mesma técnica das calçadas), seguindo o relevo do chão. */
var BFP=null;                         // pegada da última construção criada: ['c'|'p'|'t'|'g', profundidade (eixo x local), largura (eixo z local)]
var SBST=[];                          // ruas de acesso planejadas: {u,sd,len,ur,n}
const PVA={};                         // acumuladores de malha por trecho de 600 m
const PVLT=[-700,-420,-260,-170,-110,-80,-62,-50,-40,-32,-26,-21,-17.5,-15,0,15,17.5,22,32,48,70,100,140,200,300,460,700];   // linhas laterais da malha do chão (strip3)
const PV_L0=[22.6,58.6];              // |lat| onde a rua começa depois da calçada da avenida: [lado direito, lado esquerdo]
const PV_E0=26;                       // distância (m) a partir daí até onde começam as construções dos dois lados da rua
const PV_SLOT=24;                     // espaço ao longo da rua reservado para cada construção
// altura da malha do chão em (s, lat): interpola entre as mesmas linhas laterais usadas para desenhar o terreno (+8 cm para ficar por cima)
function pvY(s,l){let j=0;while(j<PVLT.length-2&&l>PVLT[j+1])j++;const a=PVLT[j],b=PVLT[j+1],f=(l-a)/(b-a);return T3(s,a)*(1-f)+T3(s,b)*f-.12+.08;}
function pvP(s,l,dy){const t=trackO(s,l);return[t.x,pvY(s,l)+dy,t.z];}
function pvAcc(s){const k=Math.floor(s/600);return PVA[k]||(PVA[k]={pos:[],col:[],idx:[]});}
function pvJ(c,j){const k=1+(Math.random()-.5)*j;return[c[0]*k,c[1]*k,c[2]*k];}
// retângulo alinhado à pista (s0..s1 ao longo, l0..l1 de lado), dividido em células que acompanham o relevo
function pvRect(s0,s1,l0,l1,dy,c,jit){if(s1<s0){const t=s0;s0=s1;s1=t;}if(l1<l0){const t=l0;l0=l1;l1=t;}
  const ns=Math.max(1,Math.ceil((s1-s0)/14)),nl=Math.max(1,Math.ceil((l1-l0)/8)),A=pvAcc((s0+s1)/2);
  for(let i=0;i<ns;i++)for(let j=0;j<nl;j++){const a=s0+(s1-s0)*i/ns,b=s0+(s1-s0)*(i+1)/ns,e=l0+(l1-l0)*j/nl,f=l0+(l1-l0)*(j+1)/nl;
    swQuad(A,pvP(a,e,dy),pvP(b,e,dy),pvP(a,f,dy),pvP(b,f,dy),jit?pvJ(c,jit):c);}}
function pvFlush(){const mat=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});
  for(const k in PVA){const a=PVA[k];if(!a.pos.length)continue;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(a.pos,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(a.col,3));g.setIndex(a.idx);g.computeVertexNormals();scene.add(new THREE.Mesh(g,mat));a.pos=a.col=a.idx=null;}}
const PVC={asf:[.19,.19,.21],asf2:[.22,.22,.24],cal:[.7,.68,.64],cal2:[.75,.73,.69],meio:[.5,.49,.46],conc:[.58,.57,.53],fx:[.9,.82,.45],rur:[.4,.36,.3]};

// ---------- lotes ----------
// piso de concreto em volta da construção + passagem (largura w) até a calçada/rua: de lat a até lat b (em |lat|), centrada em s
function pvLot(s,lat,hs,hl){pvRect(s-hs,s+hs,lat-hl,lat+hl,.0,PVC.conc,.04);}
function pvWalk(s,la,lb,w){pvRect(s-w/2,s+w/2,la,lb,.0,PVC.conc,.03);}
// construção da fileira 1 (fachada para a avenida): piso e passagem até a calçada da avenida
function sbLotRow1(d,lat,bf){if(!SB||!bf)return;const sd=lat<0?-1:1,hl=bf[1]/2+2,hs=bf[2]/2+2,out=sd>0?20.4:56.4;
  pvLot(d,lat,hs,hl);
  const front=Math.abs(lat)-hl;if(front>out+.5)pvWalk(d,sd*front,sd*out,3.4);}

// construção feita dentro de um at2/propsAt (ex.: blocos ao redor das ruas alternativas): piso de concreto em volta, respeitando a rotação (yaw) do bloco
function sbLotAt(){const bf=BFP;if(!SB||!bf)return;const t=trackO(CURS,CURL),th=Math.atan2(CMr[2],CMr[0]),yw=th+t.ph,swap=Math.abs(Math.sin(yw))>.7;
  const eS=swap?bf[1]:bf[2],eL=swap?bf[2]:bf[1];pvLot(CURS,CURL,eS/2+2,eL/2+2);}

// ---------- planejamento das ruas ----------
function sbStrNear(d,lat,rad){if(!SB||!SBST.length)return false;const sd=lat<0?-1:1,a=Math.abs(lat);
  for(const st of SBST){if(st.sd!==sd)continue;if(Math.abs(d-st.u)<st.hw+1.6+rad*.75+1&&a<PV_L0[sd>0?0:1]+st.len+6)return true;}return false;}
function sbPlanStreets(){SBST.length=0;if(!SB)return;
  for(const sd of[1,-1]){const L0=PV_L0[sd>0?0:1];let u=-DS0+70+rnd(0,40);
    for(;u<L-60;u+=rnd(105,160)){
      if(sd<0&&u>-110&&u<170)continue;                                   // saída do hub: sem ruas do lado esquerdo
      if(XING.some(x=>Math.abs(u-x.u)<75))continue;                       // longe dos cruzamentos com semáforo
      const ur=urbanAt(u)>.42,n=ur?(Math.random()<.3?3:2):(Math.random()<.5?2:1),len=PV_E0+PV_SLOT*n+9;
      let ok=true;
      for(const dl of[8,len*.5,len,len+10]){for(const du of[-36,0,36]){const lt=sd*(L0+dl);if(detBlock(u+du,lt)||clrHit(u+du,lt)){ok=false;break;}}if(!ok)break;}
      if(!ok)continue;
      const st={u,sd,len,ur,n,hw:ur?4.8:2.7};SBST.push(st);
      // área liberada para árvores, postes e outros objetos: o corredor da rua (a partir do poste da calçada da avenida) e a faixa das construções
      CLR.push([u-7.5,u+7.5,L0-8,L0+len+10,sd]);CLR.push([u-34,u+34,L0+PV_E0-2,L0+len+8,sd]);}}}

// ---------- desenho de uma rua ----------
function sbDrawStreet(st){const{u,sd,len,ur}=st,L0=PV_L0[sd>0?0:1],hw=ur?3.2:2.7,sw=ur?1.6:0,aEnd=L0+len,e0=elevO(u),
    inner=sd>0?14.7:50.7,outer=sd>0?20.4:56.4,A=pvAcc(u),Y=(s,a,dy)=>pvP(s,sd*a,dy);
  // junção com a avenida: rampa de subida, piso rebaixado na altura da calçada e rampa de descida até o nível da rua
  const prof=[[inner-1.5,e0+.02],[inner,e0+.16],[outer,e0+.16],[L0,null]];
  const pt=(s,a,y)=>{const t=trackO(s,sd*a);return[t.x,y===null?pvY(s,sd*a)+.0:y,t.z];};
  const ws=ur?hw+sw:hw;
  for(let i=0;i<prof.length-1;i++){const a0=prof[i][0],a1=prof[i+1][0],y0=prof[i][1],y1=prof[i+1][1];
    for(const[s0,s1,c]of[[-hw,hw,PVC.asf],[hw,ws,PVC.cal2],[-ws,-hw,PVC.cal2]]){
      swQuad(A,pt(u+s0,a0,y0),pt(u+s1,a0,y0),pt(u+s0,a1,y1),pt(u+s1,a1,y1),c);}}
  // rua propriamente dita: seções de ~6 m
  const n=Math.max(2,Math.round((aEnd-L0)/6));
  for(let i=0;i<n;i++){const a0=L0+(aEnd-L0)*i/n,a1=L0+(aEnd-L0)*(i+1)/n,cA=(i&1)?PVC.asf:PVC.asf2;
    swQuad(A,Y(u-hw,a0,0),Y(u+hw,a0,0),Y(u-hw,a1,0),Y(u+hw,a1,0),cA);
    if(ur){for(const q of[-1,1]){const sc=(i&1)?PVC.cal:PVC.cal2;
      swQuad(A,Y(u+q*hw,a0,.13),Y(u+q*(hw+sw),a0,.13),Y(u+q*hw,a1,.13),Y(u+q*(hw+sw),a1,.13),sc);   // calçada
      swQuad(A,Y(u+q*hw,a0,.13),Y(u+q*hw,a0,0),Y(u+q*hw,a1,.13),Y(u+q*hw,a1,0),PVC.meio);                      // meio-fio
      swQuad(A,Y(u+q*(hw+sw),a0,.13),Y(u+q*(hw+sw),a0,0),Y(u+q*(hw+sw),a1,.13),Y(u+q*(hw+sw),a1,0),PVC.meio);}}   // borda externa da calçada
    else for(const q of[-1,1])swQuad(A,Y(u+q*hw,a0,0),Y(u+q*(hw+1.3),a0,0),Y(u+q*hw,a1,0),Y(u+q*(hw+1.3),a1,0),PVC.rur);   // acostamento de terra batida
    if(ur&&!(i&1)){const m=(a1-a0)*.42;swQuad(A,Y(u-.09,a0+1,.015),Y(u+.09,a0+1,.015),Y(u-.09,a0+1+m,.015),Y(u+.09,a0+1+m,.015),PVC.fx);}}
  // retorno redondo no fim da rua
  const R=hw+(ur?sw:0)+2.4,cen=aEnd+R*.55,seg=18,ring=[];
  for(let k=0;k<=seg;k++){const th=Math.PI*2*k/seg;ring.push([u+R*Math.cos(th),cen+R*Math.sin(th)]);}
  const c0=Y(u,cen,0);for(let k=0;k<seg;k++){const p=ring[k],q=ring[k+1];swQuad(A,c0,c0,Y(p[0],p[1],0),Y(q[0],q[1],0),PVC.asf);}
  if(ur){for(let k=0;k<seg;k++){const p=ring[k],q=ring[k+1],p2=[u+(R+1.3)*Math.cos(Math.PI*2*k/seg),cen+(R+1.3)*Math.sin(Math.PI*2*k/seg)],q2=[u+(R+1.3)*Math.cos(Math.PI*2*(k+1)/seg),cen+(R+1.3)*Math.sin(Math.PI*2*(k+1)/seg)];
    swQuad(A,Y(p[0],p[1],.13),Y(p2[0],p2[1],.13),Y(q[0],q[1],.13),Y(q2[0],q2[1],.13),PVC.cal);}}
  // postes de luz (só nas ruas urbanas), um de cada lado, alternando
  if(ur){let q=1;for(let a=L0+14;a<aEnd-6;a+=34,q=-q)propsAt(u+q*(hw+sw+.7),sd*a,()=>lampada(q,false),Math.PI/2);}}

// ---------- construções ao longo da rua ----------
function sbPieceDims(zn,k,urb){const big=BIGC[zn],pal=PALZ[zn],r=Math.random();
  if(urb){
    if(k===0){if(r<.38)return{t:'c',dx:rnd(7,10),dz:rnd(7,11),pal};if(r<(big?.72:.9))return{t:'p',fl:Math.floor(rnd(3,big?8:5)),dz:rnd(11,19),dx:rnd(10,14),pal};return{t:'t',fl:Math.floor(rnd(8,big?15:9)),dz:rnd(12,18),dx:rnd(12,18),pal};}
    if(big&&r<.55)return{t:'t',fl:Math.floor(rnd(10,zn===0||zn===10?28:18)),dz:rnd(14,20),dx:rnd(14,20),pal};
    if(r<.8)return{t:'p',fl:Math.floor(rnd(4,10)),dz:rnd(12,19),dx:rnd(11,15),pal};return{t:'c',dx:rnd(7,10),dz:rnd(7,11),pal};}
  if(r<.12&&zn>=2&&zn<=7)return{t:'f',dx:10,dz:12,pal};
  if(r<.3&&(zn===3||zn===4))return{t:'g',dx:10,dz:18,pal};
  return{t:'c',dx:rnd(7,10),dz:rnd(7,11),pal};}
function sbBuildStreet(st){const{u,sd,len,ur,n}=st,L0=PV_L0[sd>0?0:1],zn=ZO[zoneAt(u)],urbp=urbanAt(u);
  for(const q of[-1,1])for(let k=0;k<n;k++){
    const urb=Math.random()<Math.min(1,urbp+(ur?.25:0)),P=sbPieceDims(zn,k,urb),dep=P.dx+(P.t==='c'||P.t==='f'?4.2:P.t==='g'?0:2.4),
      a=L0+PV_E0+PV_SLOT*(k+.5)+rnd(-1.5,1.5),lat=sd*a,off=st.hw+1.6+dep/2,s=u+q*off;
    if(detBlock(s,lat))continue;
    BLD.push([s,lat,Math.max(P.dx,P.dz)*.75]);
    propsAt(s,lat,()=>{
      if(P.t==='c')casa(q,P.pal,{dx:P.dx,wz:P.dz});else if(P.t==='p')predio(q,P.pal,P.fl,P.dz,P.dx);else if(P.t==='t')torre(q,P.fl,P.dz,P.dx);
      else if(P.t==='g')galpao(q);else fazenda(q);
      regBox(P.dx/2+.3,P.dz/2+.3);},Math.PI/2);
    // piso do lote (do meio-fio da rua até os fundos da construção) e passagem de entrada
    const s0=u+q*(st.hw+(ur?1.6:1.3)),s1=s+q*(P.dx/2+1.6);
    pvRect(s0,s1,lat-P.dz/2-1.6,lat+P.dz/2+1.6,.0,PVC.conc,.04);}}

function sbStreetsBuild(){if(!SB)return;for(const st of SBST){sbDrawStreet(st);sbBuildStreet(st);}}   // as malhas são fechadas por pvFlush() no fim do cenário
