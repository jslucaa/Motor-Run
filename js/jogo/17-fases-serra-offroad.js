/* Motor Run — ambientes das Fases 3 (serra e mata) e 4 (off road) e montanhas
   (módulo de script clássico: compartilha o escopo global com os demais; ordem de carga em js/carregador.js) */
// ---------- AMBIENTES DAS FASES 3 (SERRA E MATA) E 4 (OFF ROAD) ----------
// Fase 3: acesso da direita da volta em u = F3J, estrada de serra curva em meio à mata e morros. Fase 4: acesso em u = F4J, circuito de lama com ondulações.
// O relevo (envH) entra no gy(): cenário, estradas, trânsito, pedestres e o jogador seguem o mesmo terreno.
var F3J=-1000,F4J=-2250,ENVTRN=null;
// peso (0..1) do farol alto do jogador: 1 nas áreas de deserto, off road e serra e 0 fora delas; rampa suave (260 m) nas transições, inclusive nos acessos
function envHB(u,lat){const R=[[-1190,-10,1230,2470],[-1150,-850,-3400,-330],[-2490,-2000,-2300,-340],[-2490,-2000,-140,90],[-2450,-1150,330,3500]];let w=0;
  for(const r of R){const du=Math.max(r[0]-u,0,u-r[1]),dl=Math.max(r[2]-lat,0,lat-r[3]);w=Math.max(w,1-ss(Math.hypot(du,dl)/260));}return w;}
function envPrep34(){const E=ENVD;
  E.c3=envCR([[F3J,-330],[F3J,-780],[F3J,-1000],[-950,-1350],[-1060,-1750],[-1010,-2150],[-930,-2550],[-1040,-2950],[F3J,-3350]],8);
  E.c4=envCR([[F4J,-330],[F4J,-780],[F4J,-950],[-2150,-1250],[-2330,-1500],[-2200,-1800],[-2300,-2100],[F4J,-2260]],8);E.on=true;}
function envDist(c,u,lat){let m=1e9,k=0;for(let i=0;i<c.length;i++){const du=c[i][0]-u,dl=c[i][1]-lat,d=du*du+dl*dl;if(d<m){m=d;k=i;}}return[Math.sqrt(m),k];}
function envH(u,lat){const E=ENVD;if(!E||!E.on)return 0;{const mh=mtH(u,lat);if(mh!==null)return mh;}
  if(u>=-1150&&u<=-850&&lat<=-330&&lat>=-3400&&E.c3){const e=ss(Math.min(u+1150,-850-u,-330-lat,3400+lat)/45);if(e<=0)return 0;const r=envDist(E.c3,u,lat),m=ss((r[0]-18)/55);if(m<=0)return 0;
    const n=.5+.5*Math.sin(u*.021+lat*.013)*Math.sin(lat*.017-u*.009+1.3);return e*m*(4+16*n*(.5+.5*Math.sin(lat*.005+u*.01)));}
  if(u>=-2490&&u<=-2000&&lat<=-340&&lat>=-2300&&E.c4){const e=ss(Math.min(u+2490,-2000-u,-340-lat,2300+lat)/40);if(e<=0)return 0;const r=envDist(E.c4,u,lat),w=1-ss((r[0]-26)/40),s=r[1]*8,
    roll=(1.5+1*Math.sin(s/200*Math.PI*2)+.25*Math.sin(s/110*Math.PI*2))*Math.max(0,Math.min(1,(s-450)/250)),hill=ss((r[0]-30)/60)*(2+4*(.5+.5*Math.sin(u*.03+lat*.02)));
    return e*(w*roll+hill);}
  return 0;}
function envTerrain(u0,u1,l0,l1,step,mat,uvs){const nu=Math.ceil((u1-u0)/step),nl=Math.ceil((l1-l0)/step),pos=[],uv=[],idx=[],m=nl+1;
  for(let i=0;i<=nu;i++){const u=u0+(u1-u0)*i/nu;for(let j=0;j<=nl;j++){const l=l0+(l1-l0)*j/nl,t=trackO(u,l);pos.push(t.x,Math.max(gy(u,l)-.16,-.98),t.z);uv.push(l/uvs,u/uvs);}}
  for(let i=0;i<nu;i++)for(let j=0;j<nl;j++){const k=i*m+j;idx.push(k,k+1,k+m,k+1,k+m+1,k+m);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
  const me=new THREE.Mesh(g,mat);scene.add(me);return me;}
function envF3(am){const c=ENVD.c3,rd=c.filter(p=>p[1]<=-780);
  envTerrain(-1150,-850,-3400,-330,10,ground.material,TSZ);
  {const r={pts:rd,hw:rd.map(()=>10)};HACC.push(r);accRibbon(r,am);}
  for(const[a0,a1,st,lod]of[[16,28,16,false],[28,56,22,false],[56,100,34,true]])for(const sd of[-1,1]){let acc=0;
    for(let i=1;i<c.length;i++){acc+=8;if(acc<st*rnd(.7,1.3))continue;acc=0;const p=c[i],pa=c[i-1];if(p[1]>-400)continue;let du=p[0]-pa[0],dl=p[1]-pa[1];const m=Math.hypot(du,dl)||1,a=rnd(a0,a1),u=p[0]+sd*a*(-dl/m),lat=p[1]+sd*a*(du/m);
      if(u<-1145||u>-855)continue;ep(u,lat,()=>braTree(lod));}}
  for(let i=0;i<60;i++){const p=c[Math.floor(rnd(60,c.length-10))],sd=Math.random()<.5?1:-1,a=rnd(12,24);ep(p[0]+sd*a,p[1],()=>pedras(3,2));}}
function envPud(pos,col,idx,u,lat,r){const n=14,asp=rnd(1,1.9),ang=rnd(0,Math.PI),ca=Math.cos(ang),sa=Math.sin(ang),ph=rnd(0,6),k=rnd(.18,.34);
  const ring=(sc,cC,cE,dy)=>{const base=pos.length/3,c=trackO(u,lat);pos.push(c.x,gy(u,lat)+dy,c.z);col.push(...cC);
    for(let i=0;i<n;i++){const a=i/n*Math.PI*2,rr=r*sc*(1+k*Math.sin(a*2+ph)+.5*k*Math.sin(a*3+ph*1.7)+.25*k*Math.sin(a*5+ph*.6)),ex=Math.cos(a)*rr*asp,ey=Math.sin(a)*rr,du=ex*ca-ey*sa,dv=ex*sa+ey*ca,q=trackO(u+du,lat+dv);pos.push(q.x,gy(u+du,lat+dv)+dy,q.z);col.push(...cE);}
    for(let i=0;i<n;i++)idx.push(base,base+1+i,base+1+(i+1)%n);};
  ring(1.3,[.92,.86,.8],[.86,.8,.74],.062);ring(1,[.5,.46,.42],[.68,.63,.58],.08);}
function envF4(){const c=ENVD.c4,rd=c.filter(p=>p[1]<=-780),inR=(u,l)=>u>-2485&&u<-2005&&l<-345&&l>-2295;
  const nrm=i=>{const a=c[Math.max(0,i-1)],b=c[Math.min(c.length-1,i+1)];let du=b[0]-a[0],dl=b[1]-a[1];const m=Math.hypot(du,dl)||1;return[-dl/m,du/m];};
  const side=(i,sd,a)=>{const n=nrm(i),p=c[i];if(p[1]>-800)a=Math.max(a,15);return[p[0]+sd*a*n[0],p[1]+sd*a*n[1]];};
  // chão e pista com as mesmas texturas da fase 4 original (MUDX: lama, pista com sulcos, poças, plantas)
  const mud=RM({map:MUDX.ground,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});TINTM.push(mud);envTerrain(-2490,-2000,-2300,-340,8,mud,22);
  const rm=RM({map:MUDX.road,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-8,polygonOffsetUnits:-8});
  if(rm.isMeshStandardMaterial){rm.normalMap=MUDX.roadN;rm.normalScale=new THREE.Vector2(1.2,1.2);rm.roughnessMap=MUDX.roadR;rm.roughness=1;}
  TINTM.push(rm);{const r={pts:rd,hw:rd.map(()=>6.8),vs:16};HACC.push(r);accRibbon(r,rm);}
  // poças de lama: no meio da pista e nas laterais
  {const pos=[],col=[],idx=[];
    for(let i=0;i<c.length;){if(c[i][1]<=-800){const n=nrm(i),a=rnd(-4.6,4.6),r=rnd(1.1,2.8);envPud(pos,col,idx,c[i][0]+a*n[0],c[i][1]+a*n[1],r);}i+=Math.max(1,Math.round(rnd(26,52)/8));}
    for(let i=0;i<c.length;i+=Math.max(1,Math.round(rnd(22,40)/8)))for(const sd of[-1,1])if(c[i][1]<=-420&&Math.random()<.7){const q=side(i,sd,rnd(14,26));if(inR(q[0],q[1]))envPud(pos,col,idx,q[0],q[1],rnd(1.8,6.5));}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(idx);
    {const uv=new Float32Array(pos.length/3*2);for(let i=0;i<pos.length/3;i++){uv[i*2]=pos[i*3]*.28;uv[i*2+1]=pos[i*3+2]*.28;}g.setAttribute('uv',new THREE.BufferAttribute(uv,2));}
    const m=RM({vertexColors:true,map:MUDX.pud,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-12,polygonOffsetUnits:-12});
    if(m.isMeshStandardMaterial){m.normalMap=MUDX.pudN;m.normalScale=new THREE.Vector2(1,1);m.roughnessMap=MUDX.pudR;m.roughness=1;m.envMapIntensity=1.3;}
    TINTM.push(m);const me=new THREE.Mesh(g,m);me.frustumCulled=false;scene.add(me);}
  // árvores, montes, troncos e pedras ao longo do percurso (como na fase 4 original)
  for(let i=0;i<c.length;i+=Math.max(1,Math.round(rnd(24,42)/8)))for(const sd of[-1,1]){if(c[i][1]>-400||Math.random()<.25)continue;const q=side(i,sd,rnd(10,33));if(inR(q[0],q[1])&&envDist(c,q[0],q[1])[0]>9)ep(q[0],q[1],()=>braTree(true));}
  for(let i=0;i<c.length;i+=Math.max(1,Math.round(rnd(18,34)/8)))for(const sd of[-1,1]){if(c[i][1]>-400||Math.random()>.6)continue;const q=side(i,sd,rnd(9.5,21));if(inR(q[0],q[1]))ep(q[0],q[1],mound);}
  for(let i=0;i<c.length;i+=Math.max(1,Math.round(rnd(70,130)/8)))for(const sd of[-1,1]){if(c[i][1]>-400)continue;const q=side(i,sd,rnd(12,24));if(inR(q[0],q[1]))ep(q[0],q[1],()=>Math.random()<.5?pedras(3,1.6):logT());}
  // plantas rasteiras (celandine / leipoldtia) e tufos de grama
  for(let i=0;i<c.length;i+=Math.max(1,Math.round(rnd(2.6,4.2)/8)||1))for(const sd of[-1,1]){if(c[i][1]>-400||Math.random()>.7)continue;const q=side(i,sd,9+Math.pow(Math.random(),1.5)*28);if(inR(q[0],q[1]))ep(q[0]+rnd(-1.4,1.4),q[1],plantPatch);}
}
function envPeds34(){if(!envPedOK())return;
  const c3=ENVD.c3,c4=ENVD.c4;
  for(let k=0;k<12;k++){const i=Math.floor(rnd(70,c3.length-30)),p=c3[i],pa=c3[i-1];let du=p[0]-pa[0],dl=p[1]-pa[1];const m=Math.hypot(du,dl)||1,sd=k%2?1:-1,u=p[0]+sd*13*(-dl/m),lat=p[1]+sd*13*(du/m);
    if(Math.random()<.7)scpTalk(u,lat,2+Math.floor(Math.random()*3));else envStand(u,lat,rnd(0,6.28));}
  {const E=c3[c3.length-1];envCrowd(E[0],E[1],E[0]-45,E[0]+45,-3395,-3290,60,(u,l)=>envDist(c3,u,l)[0]<14);}
  for(let k=0;k<5;k++){const i=Math.floor(rnd(80,c4.length-30)),p=c4[i];envCrowd(p[0],p[1],p[0]-30,p[0]+30,p[1]-14,p[1]+14,24,(u,l)=>envDist(c4,u,l)[0]<11);}
  {const E=c4[c4.length-1];envCrowd(E[0],E[1],E[0]-45,E[0]+45,-2290,-2200,80,(u,l)=>envDist(c4,u,l)[0]<13);}}
// ---- rotas do trânsito (chamadas por sbBuildRoutes) ----
function envBez(p0,p1,p2,n){const a=[];for(let i=0;i<=n;i++){const t=i/n,k=1-t;a.push([k*k*p0[0]+2*k*t*p1[0]+t*t*p2[0],k*k*p0[1]+2*k*t*p1[1]+t*t*p2[1]]);}return a;}
function envLane(cl,offF){return cl.map((p,i)=>{const a=cl[Math.max(0,i-1)],b=cl[Math.min(cl.length-1,i+1)];let du=b[0]-a[0],dl=b[1]-a[1];const m=Math.hypot(du,dl)||1;du/=m;dl/=m;const o=offF(p);return[p[0]+o*(-dl),p[1]+o*du];});}
function envTurn(Po,Pi,h){const M=[(Po[0]+Pi[0])/2,(Po[1]+Pi[1])/2],R=Math.hypot(Po[0]-Pi[0],Po[1]-Pi[1])/2,a=[];
  for(let i=1;i<12;i++){const t=Math.PI*i/12;a.push([M[0]+(Po[0]-M[0])*Math.cos(t)+h[0]*R*Math.sin(t),M[1]+(Po[1]-M[1])*Math.cos(t)+h[1]*R*Math.sin(t)]);}return a;}
function envLoop(cl,offF,pIn,pOut,main,mainD,brU,v,name,mainLat){
  const out=envLane(cl,offF),back=envLane(cl.slice().reverse(),offF),o1=out[out.length-2],o2=out[out.length-1];let hu=o2[0]-o1[0],hl=o2[1]-o1[1];const hm=Math.hypot(hu,hl)||1;
  const arr=[].concat(envBez(pIn(out[0]),[out[0][0],mainLat],out[0],10),out,envTurn(o2,back[0],[hu/hm,hl/hm]),back,envBez(back[back.length-1],[back[back.length-1][0],mainLat],pOut(back[back.length-1]),10));
  const r=sbPoly(arr.map(p=>[p[0],p[1],0]),v,name);let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const p of arr){a=Math.min(a,p[0]);b=Math.max(b,p[0]);c=Math.min(c,p[1]);d=Math.max(d,p[1]);}
  r.zr=[a-30,b+30,c-30,d+30];const e=arr[arr.length-1];r.next=main;r.nextD=mainD(main,e[0]);return r;}
function envRoutes(R,A,B,mainD){
  // fase 1: sai da pista externa da volta (lat -45) e volta a ela; faixas a 6 m do eixo
  {const cl=[];for(let q=60;q<=F1Q1+60;q+=10)cl.push([F1J,-q]);
   const r=envLoop(cl,()=>6,o=>[o[0]+15,-45],o=>[o[0]-15,-45],B[2],mainD,0,21,'F1',-45);R.push(r);B[2].br.push({u:F1J+21,route:r,p:.12});}
  // fase 5: sai da pista externa da ida (lat +9); acesso com faixas a 6 m, deserto com faixas a 9 m
  {const cl=[];for(let l=30;l<780;l+=10)cl.push([F5J,l]);for(const p of ENVD.cl5)cl.push(p);
   const r=envLoop(cl,p=>6+3*ss((p[1]-780)/120),o=>[o[0]-21,9],o=>[o[0]+21,9],A[2],mainD,0,20,'F5',9);R.push(r);A[2].br.push({u:F5J-27,route:r,p:.12});}
  for(const[J,cc,off,v,nm]of[[F3J,ENVD.c3,5,18,'F3'],[F4J,ENVD.c4,3.5,14,'F4']]){const cl=[];for(let q=60;q<780;q+=10)cl.push([J,-q]);for(const p of cc)if(p[1]<=-780)cl.push(p);
    const r=envLoop(cl,()=>off,o=>[o[0]+15,-45],o=>[o[0]-15,-45],B[2],mainD,0,v,nm,-45);R.push(r);B[2].br.push({u:J+off+15,route:r,p:.12});}}

scpBuild();
sbScenery();

// ---------- montanhas ----------
const mtnMat=PBR?stdMat({vertexColors:true,roughness:1},true):new THREE.MeshLambertMaterial({vertexColors:true}),MTV={mesa:[],peak:[],hill:[],mesaF:[],peakF:[],hillF:[]},MTM=[];
function mkMtnGeo(m){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(m.pos,3));g.setAttribute('color',new THREE.BufferAttribute(m.col,3));if(m.idx)g.setIndex(m.idx);g.computeVertexNormals();if(PBR)pbrUV(g,.045);return g;}
[['mesa',48,240,190,118],['peak',48,220,190,125],['hill',38,190,160,50]].forEach(([k,N,W,D,H])=>{for(let i=0;i<4;i++){const m=genMountain(k,101+i*37+k.length*13,N,W,D,H);MTV[k].push({geo:mkMtnGeo(m),W,D,H});}
  for(let i=0;i<3;i++){const m=genMountain(k,977+i*53+k.length*7,Math.round(N*.55),W,D,H);MTV[k+'F'].push({geo:mkMtnGeo(m),W,D,H});}});
function roadNear(x,z,r){const r2=r*r;for(let i=0;i<NP;i+=6){const dx=TX[i]-x,dz=TZ[i]-z;if(dx*dx+dz*dz<r2)return true;}return false;}
function placeMtn(kind,s,sd,edge,scl,sy,far,tries){tries=tries||0;const pool=MTV[far?kind+'F':kind],v=pool[Math.floor(Math.random()*pool.length)],sz=scl*rnd(.85,1.2),hw=v.W*scl*.5*.78,lat=sd*(edge+hw*rnd(.95,1.35)),t=trackO(s,lat);
  if(roadNear(t.x,t.z,hw+75))return;
  const m=new THREE.Mesh(v.geo,mtnMat);m.scale.set(scl,sy,sz);m.rotation.y=rnd(0,6.283);m.position.set(t.x,gy(s,lat),t.z);m.userData.s=s;
  // confere os vértices reais da montanha contra o eixo da pista (as pistas de ida e volta ficam a até ~50 m do eixo); se invadir, afasta ou descarta
  if(!far&&mtnOnRoad(m,v,s)){if(tries<4)placeMtn(kind,s,sd,edge+70,scl,sy,far,tries+1);return;}
  scene.add(m);MTM.push(m);}
function mtnOnRoad(m,v,s){
  const A=v.geo.attributes.position.array,c=Math.cos(m.rotation.y),n=Math.sin(m.rotation.y),sx=m.scale.x,sy=m.scale.y,sz=m.scale.z,px=m.position.x,pz=m.position.z,py=m.position.y;
  const i0=Math.max(0,Math.floor((s-600)/STEP)),i1=Math.min(NP-1,Math.ceil((s+600)/STEP));
  for(let k=0;k<A.length;k+=6){if(py+A[k+1]*sy<-.3)continue;const x=A[k]*sx,z=A[k+2]*sz,wx=px+x*c+z*n,wz=pz-x*n+z*c;
    for(let i=i0;i<=i1;i+=4){const dx=TX[i]-wx,dz=TZ[i]-wz;if(dx*dx+dz*dz<3600)return true;}}
  return false;}
(function buildMountains(){if(LV===2)return;
  const MZ=[{k:[['hill',1]],st:[120,180],sc:[.9,1.6],sy:[.9,1.5]},{k:[['peak',.6],['hill',.4]],st:[120,190],sc:[.9,1.7],sy:[.8,1.4]},{k:[['mesa',.7],['peak',.3]],st:[85,140],sc:[1.1,2.2],sy:[1,1.7]},
    {k:[['mesa',.5],['hill',.5]],st:[200,300],sc:[1.2,2.4],sy:[.3,.55]},{k:[['hill',.6],['mesa',.4]],st:[220,320],sc:[1.2,2.2],sy:[.3,.5]},{k:[['mesa',.6],['hill',.4]],st:[150,230],sc:[1.2,2.4],sy:[.4,.75]},
    {k:[['peak',.5],['hill',.5]],st:[120,190],sc:[1,1.9],sy:[.6,1.1]},{k:[['peak',.5],['hill',.5]],st:[110,180],sc:[1,2],sy:[.6,1.2]},{k:[['hill',.7],['mesa',.3]],st:[160,240],sc:[1,1.8],sy:[.4,.8]},
    {k:[['hill',1]],st:[190,290],sc:[1,1.8],sy:[.35,.7]},{k:[['hill',1]],st:[210,310],sc:[1,2],sy:[.3,.6]}];
  const kindOf=z=>{let r=Math.random(),a=0;for(const[k,w]of MZ[z].k){a+=w;if(r<=a)return k;}return MZ[z].k[0][0];};
  for(let d=-40;d<L+420;d+=rnd(70,110)){const z=ZO[zoneAt(Math.max(0,Math.min(L,d)))],M=MZ[z];
    for(const sd of[-1,1]){
      if(z===0&&sd<0){if(Math.random()<.22)placeMtn('hill',d,-1,560,rnd(.5,.9),rnd(.5,.9));continue;}     // ilhas no mar
      if(Math.random()<(M.st[0]<150?.85:.55))placeMtn(kindOf(z),d,sd,sd<0?165:125,rnd(M.sc[0],M.sc[1]),rnd(M.sy[0],M.sy[1]));
      if(Math.random()<.5)placeMtn(kindOf(z),d+rnd(-30,30),sd,rnd(260,330),rnd(M.sc[0],M.sc[1])*1.3,rnd(M.sy[0],M.sy[1])*1.15,true);
      if(Math.random()<.6)placeMtn(kindOf(z),d+rnd(-40,40),sd,rnd(430,520),rnd(M.sc[0],M.sc[1])*1.7,rnd(M.sy[0],M.sy[1])*1.4,true);}}
})();
