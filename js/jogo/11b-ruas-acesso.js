/* Motor Run — ruas de acesso, ruas dos cruzamentos e pavimentação dos lotes (SANDBOX)
   (módulo de script clássico: compartilha o escopo global com os demais; ordem de carga em js/carregador.js)
   O que faz, só no sandbox:
   1) Ruas de acesso: de tempos em tempos sai da avenida uma rua transversal (asfalto largo + calçadas + faixa central + postes), com construções
      dos dois lados (fachada para a rua), um retorno redondo no fim e um prédio grande fechando o fim da rua.
   2) Ruas dos cruzamentos tipo Shibuya: a rua do cruzamento continua para os dois lados, com a mesma largura (6 faixas), calçadas, prédios dos dois lados
      e, no fim, uma curva de mão dupla (retorno em U) que serve de entrada e saída do cruzamento.
   3) Lotes: toda casa/prédio/torre/galpão ganha um piso de concreto em volta e uma passagem até a calçada ou a rua mais próxima.
   4) Pessoas andando, conversando e paradas ao longo de todas essas ruas; e as ruas aparecem no mini-mapa/mapa completo.
   Tudo é desenhado em malhas simples com cor por vértice (mesma técnica das calçadas), seguindo o relevo do chão. */
var BFP=null;                         // pegada da última construção criada: ['c'|'p'|'t'|'g', profundidade (eixo x local), largura (eixo z local)]
var SBST=[];                          // ruas de acesso planejadas
var SBXE=[];                          // continuações das ruas dos cruzamentos
var SBENT=[];                         // entradas de construções (para colocar gente parada): [s, lat, intensidade]
const PVA={};                         // acumuladores de malha por trecho de 600 m
const PV_L0=[22.6,58.6];              // |lat| onde a rua começa depois da calçada da avenida: [lado direito, lado esquerdo]
const PV_E0=26;                       // distância (m) a partir daí até onde começam as construções dos dois lados da rua
const PV_SLOT=24;                     // espaço ao longo da rua reservado para cada construção
const PVLT=[-700,-460,-300,-200,-130,-90,-45,0,45,90,130,200,300,460,700];   // linhas laterais da malha do chão do sandbox (06-pbr-e-texturas.js)
const PVWG=a=>a<=70?1:a>=220?0:(()=>{const x=(a-70)/150;return 1-x*x*(3-2*x);})();
const PVMV=(s,lt)=>-1+(elevO(s)+1)*PVWG(Math.abs(lt))-.12;          // altura de um vértice da malha do chão
// quanto o terreno desce em relação à pista conforme se afasta dela (o jogo mantinha o carro na altura da pista: flutuava longe da avenida)
function sbDrop(s,lat){return(LV===2&&s>=0)?(elevO(s)+1)*(gwt(Math.abs(lat))-1):0;}
// altura da malha do chão em (s, lat), interpolando exatamente como a malha (triângulos) + 12 cm = onde o carro roda
function pvY(s,l){const i=Math.floor((s+180)/6),s0=-180+i*6,fs=(s-s0)/6;let j=0;while(j<PVLT.length-2&&l>PVLT[j+1])j++;const a=PVLT[j],b=PVLT[j+1],fl=Math.min(1,Math.max(0,(l-a)/(b-a))),
    va=PVMV(s0,a),vb=PVMV(s0,b),vc=PVMV(s0+6,a),vd=PVMV(s0+6,b);
  return(fs+fl<=1?va+fl*(vb-va)+fs*(vc-va):vd+(1-fl)*(vc-vd)+(1-fs)*(vb-vd))+.12;}
function pvP(s,l,dy){const t=trackO(s,l);return[t.x,pvY(s,l)+dy,t.z];}
function pvAcc(s){const k=Math.floor(s/600);return PVA[k]||(PVA[k]={pos:[],col:[],idx:[]});}
function pvJ(c,j){const k=1+(Math.random()-.5)*j;return[c[0]*k,c[1]*k,c[2]*k];}
// retângulo alinhado à pista (s0..s1 ao longo, l0..l1 de lado), dividido em células que acompanham o relevo
function pvRect(s0,s1,l0,l1,dy,c,jit){if(s1<s0){const t=s0;s0=s1;s1=t;}if(l1<l0){const t=l0;l0=l1;l1=t;}
  const ns=Math.max(1,Math.ceil((s1-s0)/14)),nl=Math.max(1,Math.ceil((l1-l0)/8)),A=pvAcc((s0+s1)/2);
  for(let i=0;i<ns;i++)for(let j=0;j<nl;j++){const a=s0+(s1-s0)*i/ns,b=s0+(s1-s0)*(i+1)/ns,e=l0+(l1-l0)*j/nl,f=l0+(l1-l0)*(j+1)/nl;
    swQuad(A,pvP(a,e,dy),pvP(b,e,dy),pvP(a,f,dy),pvP(b,f,dy),jit?pvJ(c,jit):c);}}
function pvFlush(){const mat=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});
  for(const k in PVT){const a=PVT[k];if(!a.pos.length)continue;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(a.pos,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(a.uv,2));g.setIndex(a.idx);g.computeVertexNormals();scene.add(new THREE.Mesh(g,pvTex(a.kind)));a.pos=[];a.uv=[];a.idx=[];}
  for(const k in PVA){const a=PVA[k];if(!a.pos.length)continue;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(a.pos,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(a.col,3));g.setIndex(a.idx);g.computeVertexNormals();scene.add(new THREE.Mesh(g,mat));a.pos=[];a.col=[];a.idx=[];}}
const PVT={},PVTX={};            // malhas com textura (asfalto com faixas) por tipo e trecho de 600 m
function pvTex(kind){if(PVTX[kind])return PVTX[kind];const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');
  g.fillStyle='#2b2b2f';g.fillRect(0,0,128,128);for(let i=0;i<900;i++){const v=36+Math.floor(Math.random()*24);g.fillStyle='rgb('+v+','+v+','+(v+3)+')';g.fillRect(Math.random()*128,Math.random()*128,1+Math.random()*2,1+Math.random()*2);}
  if(kind==='x6'){g.fillStyle='#e8e8e2';g.fillRect(3,0,3,128);g.fillRect(122,0,3,128);for(const x of[20,41,85,106])g.fillRect(x,0,3,64);g.fillStyle='#e8b923';g.fillRect(61,0,2,128);g.fillRect(66,0,2,128);}   // 6 faixas (igual ao cruzamento)
  else if(kind==='st'){g.fillStyle='#e8e8e2';g.fillRect(3,0,3,128);g.fillRect(122,0,3,128);g.fillStyle='#e8b923';g.fillRect(61,0,2,128);g.fillRect(66,0,2,128);}                                                  // rua de 2 faixas
  else{g.fillStyle='#d9c77a';g.fillRect(62,0,3,48);}                                                                                                                                                    // rua rural: tracejado central
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;
  return PVTX[kind]=new THREE.MeshLambertMaterial({map:t,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4});}
function pvTAcc(kind,s){const k=kind+':'+Math.floor(s/600);return PVT[k]||(PVT[k]={kind,pos:[],uv:[],idx:[]});}
// faixa de asfalto texturizada ao longo da rua: seções em |lat| (a0..a1), largura de s0 a s1; a textura repete a cada 16 m
function pvTStrip(kind,sd,s0,s1,a0,a1,step){const A=pvTAcc(kind,(s0+s1)/2),n=Math.max(1,Math.round((a1-a0)/step));
  for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n,v=(a-a0)/16,k=A.pos.length/3;
    for(const[s,u]of[[s0,0],[s1,1]]){const p=pvP(s,sd*a,0);A.pos.push(p[0],p[1],p[2]);A.uv.push(u,v);}
    if(i<n){A.idx.push(k,k+1,k+2,k+1,k+3,k+2);}}}
const PVC={asf:[.19,.19,.21],asf2:[.22,.22,.24],cal:[.7,.68,.64],cal2:[.75,.73,.69],meio:[.5,.49,.46],conc:[.58,.57,.53],fx:[.9,.82,.45],bco:[.86,.86,.84],rur:[.4,.36,.3]};
// faixa fina (linha pintada) entre dois pontos (s,|lat|) com largura w; sd dá o lado da avenida
function pvLine(A,sd,s0,a0,s1,a1,w,dy,c){const dx=s1-s0,dl=a1-a0,n=Math.hypot(dx,dl)||1,nx=-dl/n*w/2,nl=dx/n*w/2;
  swQuad(A,pvP(s0-nx,sd*(a0-nl),dy),pvP(s0+nx,sd*(a0+nl),dy),pvP(s1-nx,sd*(a1-nl),dy),pvP(s1+nx,sd*(a1+nl),dy),c);}

// ---------- lotes ----------
function pvLot(s,lat,hs,hl){pvRect(s-hs,s+hs,lat-hl,lat+hl,.0,PVC.conc,.04);}
function pvWalk(s,la,lb,w){pvRect(s-w/2,s+w/2,la,lb,.0,PVC.conc,.03);}
// construção da fileira 1 (fachada para a avenida): piso e passagem até a calçada da avenida
function sbLotRow1(d,lat,bf){if(!SB||!bf)return;const sd=lat<0?-1:1,hl=bf[1]/2+2,hs=bf[2]/2+2,out=sd>0?20.4:56.4;
  pvLot(d,lat,hs,hl);
  const front=Math.abs(lat)-hl;if(front>out+.5)pvWalk(d,sd*front,sd*out,3.4);}
// construção feita dentro de um at2/propsAt (ex.: blocos ao redor das ruas alternativas): piso de concreto em volta, respeitando a rotação (yaw) do bloco
function sbLotAt(){const bf=BFP;if(!SB||!bf)return;const t=trackO(CURS,CURL),th=Math.atan2(CMr[2],CMr[0]),yw=th+t.ph,swap=Math.abs(Math.sin(yw))>.7;
  const eS=swap?bf[1]:bf[2],eL=swap?bf[2]:bf[1];pvLot(CURS,CURL,eS/2+2,eL/2+2);}

// bloqueio só por ruas alternativas/viaduto (sem a regra de "perto do cruzamento", que impediria as construções ao longo das ruas dos cruzamentos)
function sbDetBlk(s,lat){if(VIA&&vBlk(s,lat))return true;for(const d of DET){const u=(s-d.uE)*d.dir,l=d.side>0?lat:-36-lat;if(u>-34&&u<d.Lp+d.Lr+34&&l>8&&l<d.W+64)return true;}return false;}
function sbProps(s,lat,fn,yaw){const c=DETALLOW;DETALLOW=true;try{propsAt(s,lat,fn,yaw);}finally{DETALLOW=c;}}

// ---------- escolha das construções (com tamanho definido antes, para encaixar na rua) ----------
function sbPieceDims(zn,k,urb){const big=BIGC[zn],pal=PALZ[zn],r=Math.random();
  if(urb){
    if(k===0){if(r<.38)return{t:'c',dx:rnd(7,10),dz:rnd(7,11),pal};if(r<(big?.72:.9))return{t:'p',fl:Math.floor(rnd(3,big?8:5)),dz:rnd(11,19),dx:rnd(10,14),pal};return{t:'t',fl:Math.floor(rnd(8,big?15:9)),dz:rnd(12,18),dx:rnd(12,18),pal};}
    if(big&&r<.55)return{t:'t',fl:Math.floor(rnd(10,zn===0||zn===10?28:18)),dz:rnd(14,20),dx:rnd(14,20),pal};
    if(r<.8)return{t:'p',fl:Math.floor(rnd(4,10)),dz:rnd(12,19),dx:rnd(11,15),pal};return{t:'c',dx:rnd(7,10),dz:rnd(7,11),pal};}
  if(r<.12&&zn>=2&&zn<=7)return{t:'f',dx:10,dz:12,pal};
  if(r<.3&&(zn===3||zn===4))return{t:'g',dx:10,dz:18,pal};
  return{t:'c',dx:rnd(7,10),dz:rnd(7,11),pal};}
function sbPieceDeep(P){return Math.max(P.dx,P.dz)+(P.t==='c'||P.t==='f'?4.2:P.t==='g'?0:2.4);}   // profundidade ocupada (o maior lado da construção, inclui cerca/toldos da frente — evita a construção invadir a pista quando dz>dx)
function sbPieceMake(P,q){if(P.t==='c')casa(q,P.pal,{dx:P.dx,wz:P.dz});else if(P.t==='p')predio(q,P.pal,P.fl,P.dz,P.dx);else if(P.t==='t')torre(q,P.fl,P.dz,P.dx);
  else if(P.t==='g')galpao(q);else fazenda(q);regBox(P.dx/2+.3,P.dz/2+.3);}

// até onde a rua do cruzamento (a de sempre + a extensão nova) vai de cada lado — usado por buildXCars/xcarsUpdate (12-cenario-composicao.js) para o trânsito alcançar a extensão toda
function sbXBound(u,sd){if(!SB)return sd>0?90:150;const e=SBXE.find(e=>e.u===u&&e.sd===sd);return e?e.a1+2*e.R+6:(sd>0?90:150);}

// ---------- morros com mato: preenchem o vazio atrás dos prédios, entre uma rua de acesso e a seguinte, e cercam o fim de cada rua ----------
var SBHIL=[];   // {s,lat,R,H} no sistema (s,lat) original da pista
function sbPlanHills(){SBHIL.length=0;if(!SB)return;
  for(const sd of[1,-1]){const L0=PV_L0[sd>0?0:1],list=SBST.filter(st=>st.sd===sd).sort((a,b)=>a.u-b.u);
    for(let i=0;i<list.length;i++){const st=list[i],nx=list[i+1],mid=nx?(st.u+nx.u)/2:null,gap=nx?nx.u-st.u:999;
      // morro no vão entre esta rua e a seguinte (atrás da fileira de prédios), só se sobrar espaço de verdade
      if(nx&&gap>70){const R=Math.min(55,gap/2-18),depth=L0+PV_E0+st.len*.55;
        if(R>14){SBHIL.push({s:mid,lat:sd*depth,R,H:rnd(5,9)});SBHIL.push({s:mid,lat:sd*(depth+R*.7),R:R*.75,H:rnd(4,7)});}}
      // cadeia de morros cercando o fim da rua, além do prédio que a fecha
      const aEnd=L0+st.len,Rr=st.ah+st.sw+8,back=aEnd+2*Rr+st.ah*2+26;
      for(const[du,dl,R,H]of[[0,0,30,11],[-34,10,24,8],[34,10,24,8],[-60,30,22,7],[60,30,22,7]])
        SBHIL.push({s:st.u+du,lat:sd*(back+dl),R,H});}}}
function sbHillH(s,lat){if(!SB||!SBHIL.length)return 0;let h=0;
  for(const H of SBHIL){if(Math.abs(s-H.s)>H.R+2)continue;const r=Math.hypot(s-H.s,lat-H.lat);if(r<H.R)h+=H.H*ss(1-r/H.R);}
  return h;}
function sbBuildHills(){if(!SB)return;for(const H of SBHIL){
    // vegetação por cima: mais densa perto do topo, árvores e arbustos variados
    const n=Math.max(4,Math.round(H.R*H.R/190));
    for(let k=0;k<n;k++){const a=Math.random()*6.283,r=Math.sqrt(Math.random())*H.R*.92,s=H.s+Math.cos(a)*r,lat=H.lat+Math.sin(a)*r;
      if(sbDetBlk(s,lat))continue;propsAt(s,lat,()=>Math.random()<.4?arbusto():treeFor(ZO[zoneAt(s)],false));}}}

// ---------- planejamento das ruas ----------
function sbStrNear(d,lat,rad){if(!SB||!SBST.length)return false;const sd=lat<0?-1:1,a=Math.abs(lat);
  for(const st of SBST){if(st.sd!==sd)continue;if(Math.abs(d-st.u)<st.hw+1.6+rad*.75+1&&a<PV_L0[sd>0?0:1]+st.len+6)return true;}return false;}
function sbPlanStreets(){SBST.length=0;SBXE.length=0;SBENT.length=0;SBHIL.length=0;if(!SB)return;
  // continuação das ruas dos cruzamentos: reta de ~300 m + retorno em U; área liberada para árvores/postes
  for(const x of XING)for(const sd of[1,-1]){const a0=sd>0?82:150,a1=a0+Math.round(rnd(95,130)),R=26;
    SBXE.push({u:x.u,sd,a0,a1,R,HW:20,SW:3.4});CLR.push([x.u-58,x.u+58,a0-2,a1+R+36,sd]);}
  for(const sd of[1,-1]){const L0=PV_L0[sd>0?0:1];let u=60+rnd(0,60);
    for(;u<L-60;u+=rnd(150,225)){
      if(sd<0&&u>-110&&u<170)continue;                                   // saída do hub: sem ruas do lado esquerdo
      if(XING.some(x=>Math.abs(u-x.u)<135))continue;                      // longe dos cruzamentos (que têm as próprias ruas)
      const ur=urbanAt(u)>.42,n=ur?4+Math.floor(rnd(0,3)):3+Math.floor(rnd(0,2)),len=PV_E0+PV_SLOT*n+9,ah=ur?4.6:3.6,sw=ur?2.2:0;
      let ok=true;
      for(const dl of[8,len*.4,len*.7,len+8,len+36,len+62]){for(const du of[-40,0,40]){const lt=sd*(L0+dl);if(detBlock(u+du,lt)||clrHit(u+du,lt)){ok=false;break;}}if(!ok)break;}
      if(!ok)continue;
      const st={u,sd,len,ur,n,ah,sw,hw:ah+sw+(ur?0:1.3)};SBST.push(st);
      // área liberada para árvores, postes e outros objetos: o corredor da rua (a partir do poste da calçada da avenida) e a faixa das construções
      CLR.push([u-st.hw-3,u+st.hw+3,L0-8,L0+len+60,sd]);CLR.push([u-st.hw-34,u+st.hw+34,L0+PV_E0-2,L0+len+76,sd]);}}}

// ---------- desenho de uma rua de acesso ----------
function sbDrawStreet(st){const{u,sd,len,ur,ah,sw}=st,L0=PV_L0[sd>0?0:1],aEnd=L0+len,e0=elevO(u),inner=sd>0?14.7:50.7,outer=sd>0?20.4:56.4,A=pvAcc(u),Y=(s,a,dy)=>pvP(s,sd*a,dy);
  // junção com a avenida: rampa de subida, piso rebaixado na altura da calçada e rampa de descida até o nível da rua
  const prof=[[inner-1.5,e0+.02],[inner,e0+.16],[outer,e0+.16],[L0,null]];
  const pt=(s,a,y)=>{const t=trackO(s,sd*a);return[t.x,y===null?pvY(s,sd*a)+.0:y,t.z];};
  const ws=ah+sw;
  for(let i=0;i<prof.length-1;i++){const a0=prof[i][0],a1=prof[i+1][0],y0=prof[i][1],y1=prof[i+1][1];
    for(const[s0,s1,c]of[[-ah,ah,PVC.asf],[ah,ws,PVC.cal2],[-ws,-ah,PVC.cal2]]){
      swQuad(A,pt(u+s0,a0,y0),pt(u+s1,a0,y0),pt(u+s0,a1,y1),pt(u+s1,a1,y1),c);}}
  // rua propriamente dita: asfalto com textura (faixas dentro da textura) + calçadas e meio-fio em seções de ~6 m
  pvTStrip(ur?'st':'rur',sd,u-ah,u+ah,L0,aEnd,6);
  const n=Math.max(2,Math.round((aEnd-L0)/6));
  for(let i=0;i<n;i++){const a0=L0+(aEnd-L0)*i/n,a1=L0+(aEnd-L0)*(i+1)/n;
    if(ur){for(const q of[-1,1]){const sc=(i&1)?PVC.cal:PVC.cal2;
      swQuad(A,Y(u+q*ah,a0,.13),Y(u+q*(ah+sw),a0,.13),Y(u+q*ah,a1,.13),Y(u+q*(ah+sw),a1,.13),sc);   // calçada
      swQuad(A,Y(u+q*ah,a0,.13),Y(u+q*ah,a0,0),Y(u+q*ah,a1,.13),Y(u+q*ah,a1,0),PVC.meio);                      // meio-fio
      swQuad(A,Y(u+q*(ah+sw),a0,.13),Y(u+q*(ah+sw),a0,0),Y(u+q*(ah+sw),a1,.13),Y(u+q*(ah+sw),a1,0),PVC.meio);}}   // borda externa da calçada
    else for(const q of[-1,1])swQuad(A,Y(u+q*ah,a0,0),Y(u+q*(ah+1.3),a0,0),Y(u+q*ah,a1,0),Y(u+q*(ah+1.3),a1,0),PVC.rur);}   // acostamento de terra batida
  // retorno redondo no fim da rua (largo, para dar a volta com folga); a calçada em volta tem abertura na entrada da rua
  const R=ah+sw+8,cen=aEnd+R,seg=28,ring=[];
  for(let k=0;k<=seg;k++){const th=Math.PI*2*k/seg;ring.push([u+R*Math.cos(th),cen+R*Math.sin(th)]);}
  const c0=Y(u,cen,0);for(let k=0;k<seg;k++){const p=ring[k],q=ring[k+1];swQuad(A,c0,c0,Y(p[0],p[1],0),Y(q[0],q[1],0),PVC.asf);}
  if(ur){for(let k=0;k<seg;k++){const th0=Math.PI*2*k/seg,th1=Math.PI*2*(k+1)/seg,mid=(th0+th1)/2,ang=Math.atan2(Math.sin(mid+Math.PI/2),Math.cos(mid+Math.PI/2));
    if(Math.abs(ang)<.9)continue;   // abertura onde a rua entra no retorno (±50°)
    const p=ring[k],q=ring[k+1],R2=R+1.8,p2=[u+R2*Math.cos(th0),cen+R2*Math.sin(th0)],q2=[u+R2*Math.cos(th1),cen+R2*Math.sin(th1)];
    swQuad(A,Y(p[0],p[1],.13),Y(p2[0],p2[1],.13),Y(q[0],q[1],.13),Y(q2[0],q2[1],.13),PVC.cal);}}
  // postes de luz (só nas ruas urbanas), um de cada lado, alternando
  if(ur){let q=1;for(let a=L0+14;a<aEnd-6;a+=34,q=-q)sbProps(u+q*(ah+sw+.7),sd*a,()=>lampada(q,false),Math.PI/2);}}

// ---------- construções ao longo da rua de acesso ----------
function sbBuildStreet(st){const{u,sd,len,ur,n,ah,sw}=st,L0=PV_L0[sd>0?0:1],zn=ZO[zoneAt(u)],urbp=urbanAt(u),aEnd=L0+len;
  for(const q of[-1,1])for(let k=0;k<n;k++){
    const urb=Math.random()<Math.min(1,urbp+(ur?.25:0)),P=sbPieceDims(zn,k,urb),dep=sbPieceDeep(P),
      a=L0+PV_E0+PV_SLOT*(k+.5)+rnd(-1.5,1.5),lat=sd*a,off=st.hw+1.6+dep/2,s=u+q*off;
    if(sbDetBlk(s,lat))continue;
    BLD.push([s,lat,Math.max(P.dx,P.dz)*.75]);
    sbProps(s,lat,()=>sbPieceMake(P,q),Math.PI/2);
    // piso do lote (do meio-fio da rua até os fundos da construção) e passagem de entrada
    const s0=u+q*(ah+sw+(ur?0:1.3)),s1=s+q*(P.dx/2+1.6);
    pvRect(s0,s1,lat-P.dz/2-1.6,lat+P.dz/2+1.6,.0,PVC.conc,.04);
    SBENT.push([u+q*(st.hw+.8),lat,P.t==='c'?1:2]);}
  // prédio grande fechando o fim da rua (de frente para ela), logo depois do retorno redondo
  {const R=ah+sw+8,front=aEnd+2*R+2.8,P=ur?{t:Math.random()<.5?'t':'p',fl:Math.floor(rnd(8,22)),dz:Math.min(30,2*st.hw+rnd(8,16)),dx:rnd(14,20),pal:PALZ[zn]}:{t:'g',dx:10,dz:18,pal:PALZ[zn]},
      lat=sd*(front+P.dx/2),s=u;
    if(!sbDetBlk(s,lat)){BLD.push([s,lat,Math.max(P.dx,P.dz)*.75]);
      sbProps(s,lat,()=>{if(P.t==='t')torre(sd,P.fl,P.dz,P.dx);else if(P.t==='p')predio(sd,P.pal,Math.floor(rnd(5,10)),P.dz,P.dx);else galpao(sd);regBox(P.dx/2+.3,P.dz/2+.3);});
      pvRect(s-P.dz/2-1.6,s+P.dz/2+1.6,sd*(front-3),sd*(front+P.dx+1.6),.0,PVC.conc,.04);
      SBENT.push([s,sd*(front-1.2),2]);}}}

// ---------- ruas dos cruzamentos: reta larga (6 faixas) + calçadas + retorno em U de mão dupla ----------
function sbDrawXExt(e){const{u,sd,a0,a1,R,HW,SW}=e,A=pvAcc(u),Y=(s,a,dy)=>pvP(s,sd*a,dy),n=Math.round((a1-a0)/8);
  for(let i=0;i<n;i++){const b0=a0+(a1-a0)*i/n,b1=a0+(a1-a0)*(i+1)/n;
    for(const q of[-1,1]){const sc=(i&1)?PVC.cal:PVC.cal2;
      swQuad(A,Y(u+q*HW,b0,.13),Y(u+q*(HW+SW),b0,.13),Y(u+q*HW,b1,.13),Y(u+q*(HW+SW),b1,.13),sc);
      swQuad(A,Y(u+q*HW,b0,.13),Y(u+q*HW,b0,0),Y(u+q*HW,b1,.13),Y(u+q*HW,b1,0),PVC.meio);
      swQuad(A,Y(u+q*(HW+SW),b0,.13),Y(u+q*(HW+SW),b0,0),Y(u+q*(HW+SW),b1,.13),Y(u+q*(HW+SW),b1,0),PVC.meio);
      }
  }
  pvTStrip('x6',sd,u-HW,u+HW,a0,a1,8);                                                                 // asfalto de 6 faixas (textura igual à do cruzamento)
  // retorno em U (meio disco com a largura da via): as duas pistas se ligam, servindo de entrada e saída do cruzamento
  const seg=28,pr=[],pr2=[],pr3=[];
  for(let k=0;k<=seg;k++){const th=Math.PI*k/seg;pr.push([u+R*Math.cos(th),a1+R*Math.sin(th)]);pr2.push([u+(R+SW)*Math.cos(th),a1+(R+SW)*Math.sin(th)]);pr3.push([u+R*.5*Math.cos(th),a1+R*.5*Math.sin(th)]);}
  const c0=Y(u,a1,0);for(let k=0;k<seg;k++){const p=pr[k],q=pr[k+1],p2=pr2[k],q2=pr2[k+1];
    swQuad(A,c0,c0,Y(p[0],p[1],0),Y(q[0],q[1],0),PVC.asf);
    swQuad(A,Y(p[0],p[1],.13),Y(p2[0],p2[1],.13),Y(q[0],q[1],.13),Y(q2[0],q2[1],.13),(k&1)?PVC.cal:PVC.cal2);
    swQuad(A,Y(p2[0],p2[1],.13),Y(p2[0],p2[1],0),Y(q2[0],q2[1],.13),Y(q2[0],q2[1],0),PVC.meio);
    swQuad(A,Y(p[0],p[1],.13),Y(p[0],p[1],0),Y(q[0],q[1],.13),Y(q[0],q[1],0),PVC.meio);}
  // postes ao longo das calçadas
  let q=1;for(let a=a0+20;a<a1;a+=42,q=-q)sbProps(u+q*(HW+SW-.8),sd*a,()=>lampada(q,false),Math.PI/2);}
function sbBuildXExt(e){const{u,sd,a0,a1,R,HW,SW}=e,zn=ZO[zoneAt(u)];
  for(const q of[-1,1])for(let a=a0+30;a<a1-8;a+=28){
    const P=sbPieceDims(zn,1,true),P2=P.t==='c'?{t:'p',fl:Math.floor(rnd(4,10)),dz:rnd(14,20),dx:rnd(11,15),pal:P.pal}:P,dep=sbPieceDeep(P2),lat=sd*(a+rnd(-1.5,1.5)),off=HW+SW+1.8+dep/2,s=u+q*off;
    if(sbDetBlk(s,lat))continue;BLD.push([s,lat,Math.max(P2.dx,P2.dz)*.75]);
    sbProps(s,lat,()=>sbPieceMake(P2,q),Math.PI/2);
    pvRect(u+q*(HW+SW),s+q*(P2.dx/2+1.6),lat-P2.dz/2-1.6,lat+P2.dz/2+1.6,.0,PVC.conc,.04);
    SBENT.push([u+q*(HW+SW+.8),lat,2]);}
  // fechando a curva: três grandes prédios de frente para o retorno (clareado o bastante para nunca invadir o disco do retorno, raio R+SW)
  const cen=a1+R;
  for(const[ds,w]of[[0,30],[-34,24],[34,24]]){const P={t:'t',fl:Math.floor(rnd(12,26)),dz:w,dx:rnd(16,22),pal:PALZ[zn]},s=u+ds,
      distOK=Math.max(0,R+SW+4-Math.abs(ds)),   // quanto falta, em LAT, para o ponto (s,·) sair do disco do retorno (0 se |ds|>=R+SW+4, já fora)
      lat0=cen+distOK+P.dz/2+2,front=lat0-P.dx/2,sd2=sd*lat0;
    if(sbDetBlk(s,sd2))continue;BLD.push([s,sd2,Math.max(P.dx,P.dz)*.75]);
    sbProps(s,sd2,()=>{torre(sd,P.fl,P.dz,P.dx);regBox(P.dx/2+.3,P.dz/2+.3);});
    pvRect(s-P.dz/2-1.6,s+P.dz/2+1.6,sd*(lat0-P.dx/2-1.6),sd*(lat0+P.dx/2+1.6),.0,PVC.conc,.04);SBENT.push([s,sd*(lat0-P.dx/2-1.2),2]);}}

function sbStreetsBuild(){if(!SB)return;for(const st of SBST){sbDrawStreet(st);sbBuildStreet(st);}for(const e of SBXE){sbDrawXExt(e);sbBuildXExt(e);}sbPlanHills();sbBuildHills();}   // as malhas são fechadas por pvFlush() no fim do cenário; os morros entram no relevo via gy() (07-cenario-geometria.js)

// ---------- pessoas nas ruas novas ----------
// caminhante que anda de um lado para o outro num trecho do caminho (mesmo modelo dos pedestres das ruas alternativas: m=4)
function sbWalkPath(pts,s0,len){const path=[],cl=[];let acc=0;
  for(let i=0;i<pts.length;i++){if(i)acc+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][2]-pts[i-1][2]);
    if(acc>=s0-4&&acc<=s0+len+4){path.push(pts[i]);cl.push(acc);}}
  if(path.length<3)return;const base=cl[0];for(let i=0;i<cl.length;i++)cl[i]-=base;
  SCP.a.push({m:4,path,cl,len:Math.min(len,cl[cl.length-1]-.5),q:rnd(0,len),d:Math.random()<.5?1:-1,sp:rnd(1,1.5),pf:Math.random(),pause:0,k:0,v:Math.floor(Math.random()*PED3D.nv),sc:.94+Math.random()*.12,tc:scpTint(),w:Math.random()*6.28,x:path[0][0],z:path[0][2],y:path[0][1],yaw:0});}
function sbWalkLine(pts,dens){let tot=0;for(let i=1;i<pts.length;i++)tot+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][2]-pts[i-1][2]);
  for(let s=rnd(2,10);s<tot-14;s+=rnd(20,34)/dens)sbWalkPath(pts,s,Math.min(rnd(14,34),tot-s-2));}
function sbPedStand(s,lat,n){   // grupo conversando (n>1) ou pessoa parada (n=1) numa calçada/entrada
  const t=trackO(s,lat),y=pvY(s,lat)+.13+.04;
  if(n<=1){const p=scpMk(s,lat,{m:0,sw:rnd(.04,.12),y,dy:0});p.yaw=rnd(0,6.28);return;}
  const r=n===2?.62:.5+.11*n,a0=Math.random()*6.28,ps=[];
  for(let i=0;i<n;i++){const a=a0+i/n*6.28318;ps.push(scpMk(s+Math.cos(a)*r,lat+Math.sin(a)*r,{m:0,sw:rnd(.05,.12),y,dy:0}));}
  for(const p of ps)p.yaw=Math.atan2(t.x-p.x,t.z-p.z)+rnd(-.25,.25);}
function sbStreetPeds(){if(!SB||!PED3D.ready)return;
  for(const st of SBST){const{u,sd,len,ur,ah,sw}=st,L0=PV_L0[sd>0?0:1],aEnd=L0+len,mid=ah+sw/2+(ur?0:.9);
    for(const q of[-1,1]){const pts=[];for(let a=L0+2;a<=aEnd;a+=6)pts.push(pvP(u+q*mid,sd*a,.2));sbWalkLine(pts,1.1);}}
  for(const e of SBXE){const{u,sd,a0,a1,R,HW,SW}=e,mid=HW+SW/2;
    // calçada esquerda -> volta da curva -> calçada direita: um caminho contínuo para as pessoas passearem
    const pts=[];for(let a=a0+2;a<=a1;a+=6)pts.push(pvP(u-mid,sd*a,.2));
    for(let k=0;k<=28;k++){const th=Math.PI-Math.PI*k/28;pts.push(pvP(u+(R+SW/2)*Math.cos(th),sd*(a1+(R+SW/2)*Math.sin(th)),.2));}
    for(let a=a1;a>=a0+2;a-=6)pts.push(pvP(u+mid,sd*a,.2));
    sbWalkLine(pts,2.2);
    const pts2=[];for(let a=a0+2;a<=a1;a+=6)pts2.push(pvP(u+mid,sd*a,.2));sbWalkLine(pts2,1.2);}
  for(const[s,lat,k]of SBENT){const r=Math.random();if(r<.34*k)sbPedStand(s,lat,r<.1*k?3:r<.22*k?2:1);}}

// ---------- ruas no mini-mapa / mapa completo ----------
function sbMapLines(add){if(!SB)return;
  for(const st of SBST){const L0=PV_L0[st.sd>0?0:1],pts=[];for(const a of[L0-8,L0+st.len+st.ah+st.sw]){const t=trackO(st.u,st.sd*a);pts.push([t.x,t.z]);}add(pts,'#9fb4c8',2.4);}
  for(const e of SBXE){const pts=[];for(const a of[e.a0,e.a1]){const t=trackO(e.u,e.sd*a);pts.push([t.x,t.z]);}
    for(let k=1;k<=16;k++){const th=Math.PI*k/16,t=trackO(e.u+e.R*Math.cos(th),e.sd*(e.a1+e.R*Math.sin(th)));pts.push([t.x,t.z]);}   // retorno em U
    add(pts,'#9fb4c8',2.8);
    const t0=trackO(e.u,e.sd*e.a1),t1=trackO(e.u,e.sd*(e.a1+e.R));add([[t0.x,t0.z],[t1.x,t1.z]],'#9fb4c8',2.4);}}
