/* Motor Run — montanha e lago do sandbox
   (módulo de script clássico: compartilha o escopo global com os demais; ordem de carga em js/carregador.js) */
/* ===== MONTANHA DO SANDBOX: grande montanha a leste da rodovia (entre a saída da Fase 5 e a largada), com estrada em zigue-zague, neve no alto e cul-de-sac ===== */
var MTR=null,MTK=0,MTS=null;
const MT_UC=-600,MT_LC=1850,MT_R0=515,MT_HW=7.5,MT_WB=40;
function mtIn(u,l){return u>-1195&&u<-8&&l>1235&&l<2465;}
function mtN2(x,y){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,f=(a,b)=>{const q=Math.sin(a*127.1+b*311.7)*43758.5453;return q-Math.floor(q);},
  u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf),a=f(xi,yi),b=f(xi+1,yi),c=f(xi,yi+1),d=f(xi+1,yi+1);return(a+(b-a)*u+((c+(d-c)*u)-(a+(b-a)*u))*v)*2-1;}
function mtFbm(u,l){return .6*mtN2(u/160,l/160)+.3*mtN2(u/70+7,l/70+3)+.15*mtN2(u/30+1,l/30+9);}
function mtInit(){if(MTR)return MTR;const p=MTD.p,n=p.length/2,rg=MTD.r,nr=rg.length/2,N=n+nr,RU=new Float32Array(N),RL=new Float32Array(N),RH=new Float32Array(N),g=new Map();
  for(let i=0;i<n;i++){RU[i]=p[2*i];RL[i]=p[2*i+1];RH[i]=MTD.h[i];}
  for(let j=0;j<nr;j++){RU[n+j]=rg[2*j];RL[n+j]=rg[2*j+1];RH[n+j]=MTD.h[n-1];}
  for(let i=0;i<N;i++){const k=Math.floor((RU[i]+2600)/36)*1000+Math.floor(RL[i]/36);let a=g.get(k);if(!a)g.set(k,a=[]);a.push(i);}
  const tb=MTD.b,tt=MTD.t,ip=r=>{if(r<=tb[0])return tt[0];if(r>=tb[tb.length-1])return 0;const f=(r-tb[0])/8,i=Math.floor(f);return tt[i]+(tt[i+1]-tt[i])*(f-i);};
  return MTR={RU,RL,RH,N,n,g,ip,hk:ip(MT_R0-100)};}
function mtRoad(u,l){const R=MTR,cu=Math.floor((u+2600)/36),cl=Math.floor(l/36);let dm=1e9,sw=0,sh=0,cand=[];
  for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const q=R.g.get((cu+a)*1000+cl+b);if(!q)continue;for(const i of q){const d=Math.hypot(R.RU[i]-u,R.RL[i]-l);if(d<=MT_HW+MT_WB){cand.push(i,d);if(d<dm)dm=d;}}}
  for(let k=0;k<cand.length;k+=2){const w=Math.exp(-Math.pow((cand[k+1]-dm)/8,2));sw+=w;sh+=w*R.RH[cand[k]];}
  return sw?[dm,sh/sw]:[1e9,0];}
function mtBase(u,l){const R=MTR,r=Math.hypot(u-MT_UC,l-MT_LC),cw=(MT_LC-l)/Math.max(r,1),back=ss((.25-cw)/.9),ph=Math.atan2(u-MT_UC,MT_LC-l),
    re=r*(1+back*(.17*Math.sin(2*ph+1)+.09*Math.sin(3*ph+2.3)+.05*Math.sin(5*ph))),rk=MT_R0-100;
  let b=re>rk?R.hk*(1-ss((re-rk)/170)):R.ip(re);
  const A=(8+34*back)*ss((MT_R0+25-r)/120)*Math.min(1,b/60)*(.3+.7*ss(r/90));
  return Math.max(b+A*mtFbm(u,l),0);}
// altura do terreno da montanha (acima do chão); null fora da área
function mtH(u,l){if(!mtIn(u,l))return null;mtInit();const b=mtBase(u,l),q=mtRoad(u,l);if(q[0]>=1e8)return b;const k=1-ss((q[0]-MT_HW)/MT_WB);return b+(q[1]-b)*k;}
function mtDist(u,l){mtInit();return mtRoad(u,l)[0];}
function mtRoadTex(snow){const c=document.createElement('canvas');c.width=256;c.height=256;const g=c.getContext('2d'),P=snow?{b:'#d6dae0',n1:'#c6ccd4',n2:'#eef1f4',sh:'#e6e9ee',w:'#b4bac2',e:'#b9bec6',d:'#c9b45a'}:{b:'#3a3b40',n1:'#313237',n2:'#45464c',sh:'#2e2f34',w:'#34353a',e:'#e9e9e2',d:'#e0c040'};
  g.fillStyle=P.b;g.fillRect(0,0,256,256);
  for(let i=0;i<1600;i++){g.fillStyle=Math.random()<.5?P.n1:P.n2;g.fillRect(Math.random()*256,Math.random()*256,2,2);}
  g.fillStyle=P.w;g.fillRect(58,0,34,256);g.fillRect(164,0,34,256);
  g.fillStyle=P.sh;g.fillRect(0,0,13,256);g.fillRect(243,0,13,256);
  g.fillStyle=P.e;g.fillRect(19,0,6,256);g.fillRect(231,0,6,256);
  g.fillStyle=P.d;g.fillRect(125,0,6,64);g.fillRect(125,128,6,64);
  const tx=new THREE.CanvasTexture(c);tx.wrapS=tx.wrapT=THREE.RepeatWrapping;tx.anisotropy=8;return tx;}
// fita de asfalto com a altura de projeto da estrada (não depende da malha do terreno): sem sobreposição nas curvas em U
function mtRibbon(P,Hh,hw,mat,vs){const n=P.length,pos=[],uv=[],idx=[];let cum=0;
  for(let i=0;i<n;i++){const a=P[Math.max(0,i-1)],b=P[Math.min(n-1,i+1)];let tu=b[0]-a[0],tl=b[1]-a[1];const m=Math.hypot(tu,tl)||1;tu/=m;tl/=m;const nu=-tl,nl=tu;
    if(i>0)cum+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);
    for(const sd of[1,-1]){const u=P[i][0]+sd*nu*hw[i],l=P[i][1]+sd*nl*hw[i];pos.push(l,-1+Hh[i]+.07,-u);uv.push(sd>0?0:1,cum/vs);}}
  for(let i=0;i<n-1;i++){const k=i*2;idx.push(k,k+1,k+2,k+1,k+3,k+2);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
  const me=new THREE.Mesh(g,mat);me.frustumCulled=false;scene.add(me);return me;}
function mtTerrain(){const u0=-1195,u1=-10,l0=1240,l1=2460,st=5,nu=Math.ceil((u1-u0)/st),nl=Math.ceil((l1-l0)/st),m=nl+1,H=new Float32Array((nu+1)*m);
  for(let i=0;i<=nu;i++)for(let j=0;j<=nl;j++){const u=u0+i*st,l=l0+j*st;H[i*m+j]=mtH(u,l)||0;}
  const D=new Float32Array(H.length);for(let i=0;i<=nu;i++)for(let j=0;j<=nl;j++)D[i*m+j]=mtRoad(u0+i*st,l0+j*st)[0];
  const pos=[],uv=[],aw=[],idx=[],gm=ground.material.map,mud=(typeof MUDX!=='undefined'&&MUDX&&MUDX.ground)||gm;
  for(let i=0;i<=nu;i++){const u=u0+i*st;for(let j=0;j<=nl;j++){const l=l0+j*st,h=H[i*m+j],hu=(H[Math.min(nu,i+1)*m+j]-H[Math.max(0,i-1)*m+j])/(st*(i>0&&i<nu?2:1)),hl=(H[i*m+Math.min(nl,j+1)]-H[i*m+Math.max(0,j-1)])/(st*(j>0&&j<nl?2:1)),sl=Math.hypot(hu,hl),
      nz=mtFbm(u*1.9,l*1.9),hh=h+30*nz;
    let sn=ss((hh-285)/50)*(1-.75*ss((sl-1.25)/.8)),rk=Math.max(ss((sl-.95)/.7)*(1-sn),ss((hh-190)/90)*.45*(1-sn)),md=Math.max(0,1-sn-rk)*ss((hh-75)/115),gr=Math.max(0,1-sn-rk-md);
    const sum=gr+md+rk+sn||1;pos.push(l,Math.max(h-1.16-.6*(1-ss((D[i*m+j]-6.2)/3.6)),-.98),-u);uv.push(l/TSZ,u/TSZ);aw.push(gr/sum,md/sum,rk/sum,sn/sum);}}
  for(let i=0;i<nu;i++)for(let j=0;j<nl;j++){const k=i*m+j;idx.push(k,k+1,k+m,k+1,k+m+1,k+m);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('aW',new THREE.Float32BufferAttribute(aw,4));g.setIndex(idx);g.computeVertexNormals();
  const mat=RM({map:gm,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});TINTM.push(mat);
  mat.customProgramCacheKey=()=>'mtn1';
  mat.onBeforeCompile=sh=>{sh.uniforms.tMud={value:mud};
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aW;varying vec4 vW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvW=aW;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec4 vW;uniform sampler2D tMud;').replace('#include <map_fragment>',
      'vec4 tg=mapTexelToLinear(texture2D(map,vUv));vec4 tm=mapTexelToLinear(texture2D(tMud,vUv*.93));float lg=dot(tg.rgb,vec3(.333)),lm=dot(tm.rgb,vec3(.333));'
      +'vec3 rkc=vec3(lm*1.2+.05)*vec3(.95,.93,.9);vec3 snc=vec3(.9,.93,.98)*(.92+.3*(lg-.25));diffuseColor.rgb*=tg.rgb*vW.x+tm.rgb*vW.y+rkc*vW.z+snc*vW.w;');};
  const me=new THREE.Mesh(g,mat);me.frustumCulled=false;scene.add(me);return me;}
function mtBuild(am){mtInit();const R=MTR,n=R.n,P=[],Hh=[];
  for(let i=0;i<n;i++){P.push([R.RU[i],R.RL[i]]);Hh.push(R.RH[i]);}
  mtTerrain();
  // estrada: asfalto até 288 m, estrada nevada acima; boca larga junto à rodovia
  let cut=n-1;for(let i=0;i<n;i++)if(Hh[i]>=288){cut=i;break;}
  const hwOf=i=>i<9?7.2+22.8*(1-ss(i/8)):7.2;
  let iS=0;for(let i=0;i<n;i++)if(Hh[i]>.05){iS=Math.max(0,i-1);break;}
  {const a=P.slice(0,iS+2),r={pts:a,hw:a.map((_,i)=>hwOf(i)),vs:8};HACC.push(r);accRibbon(r,am);}   // acesso plano: asfalto do hub
  const asm=RM({map:mtRoadTex(false),side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-8,polygonOffsetUnits:-8}),sm=RM({map:mtRoadTex(true),side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-8,polygonOffsetUnits:-8});TINTM.push(asm,sm);
  {const a=P.slice(iS,cut+2),h=Hh.slice(iS,cut+2);HACC.push({pts:a,hw:a.map(()=>7.2)});mtRibbon(a,h,a.map(()=>7.2),asm,14.4);}
  {const b=P.slice(cut),h=Hh.slice(cut);HACC.push({pts:b,hw:b.map(()=>7.2)});mtRibbon(b,h,b.map(()=>7.2),sm,14.4);}
  const rg=[];for(let j=0;j<MTD.r.length/2;j++)rg.push([MTD.r[2*j],MTD.r[2*j+1]]);rg.push(rg[0]);{HACC.push({pts:rg,hw:rg.map(()=>7.2)});mtRibbon(rg,rg.map(()=>Hh[n-1]),rg.map(()=>7.2),sm,14.4);}
  // ilha central do cul-de-sac
  const cx=rg.reduce((a,p)=>a+p[0],0)/(rg.length),cy=rg.reduce((a,p)=>a+p[1],0)/(rg.length),HT=R.RH[n-1];
  {const t=trackO(cx,cy),ge=new THREE.CircleGeometry(9.4,28),im=new THREE.Mesh(ge,new THREE.MeshLambertMaterial({color:0xf2f5f8}));im.rotation.x=-Math.PI/2;im.position.set(t.x,gy(cx,cy)+.12,t.z);scene.add(im);
    ep(cx,cy,()=>{pedras(7,3.4);Bo(0x444444,.3,3,.3,0,1.5,0);Bo(0xd9362b,3.4,1.3,.2,0,3.3,0);},0);}
  // balizas nas bordas e pedras ao longo da estrada
  for(let i=R.nA?0:0;i<n-1;i+=3){if(Hh[i]<1)continue;const du=R.RU[i+1]-R.RU[i],dl=R.RL[i+1]-R.RL[i],m=Math.hypot(du,dl)||1,nu=-dl/m,nl=du/m;
    for(const sd of[-1,1])ep(R.RU[i]+sd*nu*7.2,R.RL[i]+sd*nl*7.2,()=>{Bo((i/3|0)%4===0?0xd9362b:0xf0f0f0,.22,1.0,.22,0,.5,0);},0);}
  for(let i=0;i<n-1;i+=7){if(Hh[i]<1)continue;const du=R.RU[i+1]-R.RU[i],dl=R.RL[i+1]-R.RL[i],m=Math.hypot(du,dl)||1,nu=-dl/m,nl=du/m;
    for(const sd of[-1,1])if(Math.random()<.7)ep(R.RU[i]+sd*nu*rnd(9,13),R.RL[i]+sd*nl*rnd(9,13),()=>pedras(2,1.5),rnd(0,6.28));}
  // árvores (até ~230 m; araucárias esparsas até ~290 m) e pedras por toda a montanha
  let nT=0,nR=0;
  for(let k=0;k<4200&&nT<760;k++){const u=rnd(-1150,-40),l=rnd(1290,2420),h=mtH(u,l);if(h===null||h<1.5)continue;if(mtDist(u,l)<11)continue;
    const sl=Math.hypot(mtH(u+3,l)-h,mtH(u,l+3)-h)/3,pt=(1-ss((h-215)/80))*(1-ss((sl-1)/.7))*(.95-.45*ss(h/200));if(Math.random()>pt)continue;nT++;
    const hi=h>205,lo=Math.random()<.6;ep(u,l,()=>{if(hi){TLOD=true;araucaria();}else braTree(lo);},rnd(0,6.28));}
  for(let k=0;k<4200&&nR<620;k++){const u=rnd(-1150,-40),l=rnd(1290,2420),h=mtH(u,l);if(h===null||h<1.2)continue;if(mtDist(u,l)<9)continue;
    const sl=Math.hypot(mtH(u+3,l)-h,mtH(u,l+3)-h)/3,pr=.16+.5*ss(sl/1.5)+.25*ss((h-150)/150);if(Math.random()>pr)continue;nR++;
    ep(u,l,()=>pedras(h>250?4:3,h>250?2.8:2.1),rnd(0,6.28));}
  // pórtico e placa de saída na rodovia
  gantry(-420,'MONTANHA · SAÍDA À DIREITA','#4a6a8f','#fff',30);
  hubGate(-250,330,26,Math.PI/2,'SERRA NEVADA · ESTRADA DA MONTANHA','#4a6a8f');}
// neve: flocos em volta da câmera acima de ~250 m, com névoa mais densa e clara
function mtWeather(dt){if(!SB)return;const cy=cam.position.y,u=-cam.position.z,l=cam.position.x,near=mtIn(u,l)&&cy>230;
  MTK+=((near?ss((cy-255)/70):0)-MTK)*Math.min(1,dt*.8);
  if(MTK<.01){if(MTS)MTS.visible=false;return;}
  if(!MTS){const N=2400,g=new THREE.BufferGeometry(),b=new Float32Array(N*3),o=new Float32Array(N*3);for(let i=0;i<N;i++){o[i*3]=rnd(-70,70);o[i*3+1]=rnd(-5,50);o[i*3+2]=rnd(-70,70);}
    g.setAttribute('position',new THREE.BufferAttribute(b,3));g.userData.o=o;MTS=new THREE.Points(g,new THREE.PointsMaterial({color:0xffffff,size:.32,sizeAttenuation:true,transparent:true,opacity:.92,depthWrite:false,fog:false}));MTS.frustumCulled=false;scene.add(MTS);}
  MTS.visible=true;const g=MTS.geometry,o=g.userData.o,b=g.attributes.position.array,t=performance.now()*.001;
  for(let i=0;i<o.length;i+=3){let y=o[i+1]-dt*(2.2+.8*((i/3)%5));if(y<-6)y+=56;o[i+1]=y;b[i]=cam.position.x+o[i]+Math.sin(t*.7+i)*.9+6*MTK;b[i+1]=cam.position.y+y;b[i+2]=cam.position.z+o[i+2];}
  g.attributes.position.needsUpdate=true;MTS.material.opacity=.92*(1-.55*clamp(nt,0,1));
  const f=scene.fog;if(f){f.color.lerp(_C3.setHex(0xdfe5ec),.5*MTK);f.near*=1-.55*MTK;f.far*=1-.5*MTK;}}
// ================= LAGO (do outro lado da montanha) =================
// Contorno natural em (u,lat), sentido anti-horário (normal externa = [dl,-du]). Fica na faixa reta da rodovia (u 20..290), a leste da montanha.
var LKS=[[71.2,1685.5],[73.9,1678.0],[76.9,1670.6],[79.8,1663.1],[82.1,1655.4],[83.6,1647.5],[84.3,1639.5],[84.5,1631.5],[84.1,1623.5],[83.2,1615.5],[82.0,1607.6],[80.5,1599.7],[79.0,1591.8],[77.7,1583.9],[76.9,1575.9],[76.8,1567.9],[77.2,1559.9],[78.4,1552.0],[80.1,1544.2],[82.5,1536.5],[85.5,1529.0],[89.1,1521.9],[93.4,1515.2],[98.6,1509.0],[104.4,1503.5],[111.1,1499.1],[118.5,1496.2],[126.5,1496.0],[133.8,1499.0],[139.6,1504.6],[144.2,1511.1],[148.0,1518.2],[151.6,1525.3],[154.8,1532.7],[157.7,1540.2],[160.1,1547.8],[162.1,1555.6],[163.9,1563.4],[165.9,1571.2],[168.5,1578.8],[171.7,1586.1],[175.6,1593.1],[179.9,1599.9],[184.1,1606.7],[187.8,1613.8],[190.8,1621.3],[193.2,1628.9],[195.2,1636.7],[197.3,1644.4],[199.7,1652.1],[202.3,1659.7],[205.2,1667.2],[208.0,1674.7],[210.4,1682.3],[212.3,1690.1],[213.8,1698.0],[215.2,1705.9],[217.0,1713.7],[219.3,1721.4],[222.4,1728.8],[225.7,1736.1],[228.9,1743.5],[231.3,1751.1],[232.6,1759.0],[232.7,1767.0],[231.6,1775.0],[229.8,1782.8],[227.3,1790.4],[224.4,1797.9],[221.3,1805.3],[218.3,1812.7],[215.4,1820.2],[212.9,1827.8],[210.7,1835.5],[208.5,1843.2],[206.2,1850.9],[203.3,1858.4],[199.8,1865.6],[195.5,1872.4],[190.7,1878.8],[186.0,1885.3],[181.7,1892.1],[178.2,1899.3],[175.6,1906.9],[174.0,1914.8],[173.3,1922.7],[173.2,1930.8],[173.5,1938.8],[173.8,1946.8],[174.1,1954.8],[174.2,1962.8],[174.5,1970.8],[175.4,1978.8],[177.4,1986.6],[181.0,1993.7],[186.0,2000.0],[191.7,2005.6],[197.2,2011.5],[201.9,2017.9],[205.1,2025.3],[206.9,2033.1],[207.3,2041.1],[206.6,2049.1],[205.1,2056.9],[203.1,2064.7],[200.8,2072.4],[198.8,2080.2],[197.6,2088.1],[197.3,2096.1],[198.1,2104.1],[199.4,2112.0],[200.5,2119.9],[201.1,2127.9],[200.8,2135.9],[200.1,2143.9],[199.0,2151.9],[197.9,2159.8],[197.2,2167.8],[197.0,2175.8],[197.3,2183.8],[197.8,2191.9],[198.4,2199.9],[198.7,2207.9],[198.3,2215.9],[196.9,2223.8],[194.3,2231.4],[190.2,2238.2],[184.7,2244.0],[177.6,2247.6],[169.7,2249.0],[161.8,2247.7],[154.3,2244.9],[147.7,2240.5],[142.0,2234.9],[137.6,2228.2],[134.6,2220.7],[132.7,2213.0],[131.4,2205.0],[130.3,2197.1],[128.8,2189.2],[126.2,2181.6],[122.4,2174.6],[117.3,2168.4],[111.8,2162.6],[106.3,2156.7],[101.3,2150.5],[96.9,2143.8],[93.5,2136.5],[90.8,2129.0],[88.9,2121.2],[87.9,2113.2],[87.4,2105.2],[87.5,2097.2],[88.0,2089.2],[88.7,2081.2],[89.4,2073.2],[90.1,2065.2],[90.7,2057.2],[91.0,2049.2],[91.0,2041.2],[90.5,2033.2],[89.3,2025.2],[87.2,2017.5],[84.7,2009.9],[82.1,2002.3],[79.8,1994.6],[78.1,1986.8],[77.1,1978.8],[76.8,1970.8],[76.9,1962.8],[77.4,1954.8],[78.2,1946.8],[79.2,1938.8],[80.6,1931.0],[82.5,1923.1],[84.9,1915.5],[88.1,1908.1],[91.9,1901.1],[96.1,1894.3],[100.4,1887.5],[104.3,1880.5],[107.4,1873.1],[109.6,1865.4],[110.8,1857.5],[111.2,1849.4],[111.2,1841.4],[111.1,1833.4],[111.2,1825.4],[111.5,1817.4],[112.0,1809.3],[112.4,1801.3],[112.6,1793.3],[112.2,1785.3],[110.6,1777.5],[108.0,1769.9],[104.2,1762.8],[99.8,1756.1],[95.0,1749.7],[90.0,1743.5],[85.0,1737.2],[80.1,1730.8],[75.7,1724.1],[72.1,1716.9],[69.7,1709.3],[68.8,1701.3],[69.3,1693.3]];
var LKW={t:0,dep:0,hd:0,u:0,l:0};
var LKN=null,LKGAP=new Set(),LKTIP=0,LKR=[],LKBR=[];
function lkInit(){if(LKN)return;const n=LKS.length;LKN=[];
  for(let i=0;i<n;i++){const a=LKS[(i+n-1)%n],b=LKS[(i+1)%n];let du=b[0]-a[0],dl=b[1]-a[1];const m=Math.hypot(du,dl)||1;LKN.push([dl/m,-du/m]);}
  for(let i=0;i<n;i++)if(LKS[i][1]<LKS[LKTIP][1])LKTIP=i;}
function lkP(i,d){const n=LKS.length,k=((Math.round(i)%n)+n)%n,p=LKS[k],q=LKN[k];return[p[0]+q[0]*d,p[1]+q[1]*d];}
function lkQ(f,d){const n=LKS.length,i0=Math.floor(f),t=f-i0,a=lkP(i0,d),b=lkP(i0+1,d);return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];}
function lkNf(f){const n=LKS.length,i0=Math.floor(f),t=f-i0,a=LKN[((i0%n)+n)%n],b=LKN[(((i0+1)%n)+n)%n];let x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t;const m=Math.hypot(x,y)||1;return[x/m,y/m];}
function lkDist(u,l){let m=1e9;for(const p of LKS){const d=Math.hypot(p[0]-u,p[1]-l);if(d<m)m=d;}return m;}
function lkIn(u,l){let c=false;const n=LKS.length;for(let i=0,j=n-1;i<n;j=i++){const a=LKS[i],b=LKS[j];if((a[1]>l)!==(b[1]>l)&&u<(b[0]-a[0])*(l-a[1])/(b[1]-a[1])+a[0])c=!c;}return c;}
function lkW(u,l,y){const t=trackO(u,l);return[t.x,y,t.z];}
function lkMesh(A,po){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(A.pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(A.col,3));g.setIndex(A.idx);g.computeVertexNormals();
  const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:po,polygonOffsetUnits:po}));scene.add(m);return m;}
function lkStrip(A,d0,d1,y,c1,c2){const n=LKS.length;for(let i=0;i<n;i++){const a0=lkP(i,d0),a1=lkP(i,d1),b0=lkP(i+1,d0),b1=lkP(i+1,d1);
  swQuad(A,lkW(a0[0],a0[1],y),lkW(a1[0],a1[1],y),lkW(b0[0],b0[1],y),lkW(b1[0],b1[1],y),(i&1)?c1:(c2||c1));}}
function lkWall(A,d,y0,y1,c,skipGap){const n=LKS.length;for(let i=0;i<n;i++){if(skipGap&&LKGAP.has(i))continue;const a=lkP(i,d),b=lkP(i+1,d);swQuad(A,lkW(a[0],a[1],y0),lkW(a[0],a[1],y1),lkW(b[0],b[1],y0),lkW(b[0],b[1],y1),c);}}
// caixa de colisão orientada em (u,lat): direção (du,dl) unitária
function lkBox(u,l,du,dl,hx,hz,ty,lb){const t=trackO(u,l),t2=trackO(u+du,l+dl);let tx=t2.x-t.x,tz=t2.z-t.z;const m=Math.hypot(tx,tz)||1;tx/=m;tz/=m;
  const k=Math.floor(u/RKN),B=SOLB[k]||(SOLB[k]=[]);B.push({x:t.x,z:t.z,c:tx,s:-tz,hx,hz,kd:0,lb:lb||'BATEU NA MURETA',ty:ty||.6,gy:-1});}
function lkPierPts(f){const q=lkQ(f,1.2),nn=lkNf(f);return{u:q[0],l:q[1],nu:nn[0],nl:nn[1]};}
function lkBoat(sail){const c=pick([0xffffff,0xd9362b,0x2b7fd9,0xf2c230,0x2fa84f,0xf4f1e8]);Bo(c,5.2,.5,1.9,0,.24,0);Bo(0xf4f4f0,5.2,.1,1.9,0,.52,0);Bo(0x7a5a3a,3.6,.04,1.5,-.2,.58,0);
  if(sail){Bo(0xdddddd,.1,6,.1,.4,3.5,0);Bo(0xffffff,.05,4.6,1.5,.15,3.2,.05);Bo(0xe8e8e8,.05,2.2,.9,-.2,1.9,0);}else{Bo(0xf4f4f0,1.9,.9,1.4,.7,1.0,0);Bo(0x3a5a78,.1,.5,1.1,-.26,1.05,0);}}
function lkBench(){Bo(0x7a5a3a,.62,.1,2.2,0,.5,0);Bo(0x7a5a3a,.12,.55,2.2,.3,.78,0);Bo(0x44484c,.1,.5,.1,0,.25,-.9);Bo(0x44484c,.1,.5,.1,0,.25,.9);}

function lkWaterStep(dt){if(!SB||!LKN)return;
  if(LKW.t>0){LKW.t+=dt;LKW.dep=Math.min(1.9,LKW.dep+dt*2.4);P.sp*=Math.exp(-dt*3.2);P.xv=0;P.kv=0;
    if(Math.random()<.6)smoke.e(P.lat+rnd(-1.4,1.4),-.8,-P.s+rnd(-1.4,1.4),rnd(-1.5,1.5),rnd(1,3),rnd(-1.5,1.5),rnd(.4,.8),0xcfe8f5);
    if(LKW.t>1.7){   // volta para a pista de contorno, no ponto mais próximo, na direção em que vinha
      let bi=0,bd=1e9;for(let i=0;i<LKR.length-1;i++){const d=Math.hypot(LKR[i][0]-LKW.u,LKR[i][1]-LKW.l);if(d<bd){bd=d;bi=i;}}
      const a=LKR[Math.max(0,bi-1)],b=LKR[Math.min(LKR.length-1,bi+1)];let tu=b[0]-a[0],tl=b[1]-a[1];const m=Math.hypot(tu,tl)||1;tu/=m;tl/=m;
      if(tl*Math.sin(LKW.hd)+tu*Math.cos(LKW.hd)<0){tu=-tu;tl=-tl;}
      P.s=LKR[bi][0];P.lat=LKR[bi][1];P.hd=Math.atan2(tl,tu);P.rel=wrap(P.hd-phiAt(P.s));P.rv=0;P.xv=0;P.kv=0;P.sp=0;P.th=0;P.inv=1.5;P.wob=.5;
      LKW.t=0;LKW.dep=0;}
    return;}
  if(P.s>0&&P.s<300&&(P.air||0)<.6&&lkIn(P.s,P.lat)){LKW.t=.01;LKW.dep=0;LKW.hd=P.hd||0;LKW.u=P.s;LKW.l=P.lat;
    for(let i=0;i<34;i++)smoke.e(P.lat+rnd(-1.6,1.6),-.8,-P.s+rnd(-2,2),rnd(-4,4),rnd(2,6),rnd(-4,4),rnd(.5,1),0xdff0fa);
    shake=Math.max(shake,.9);pop('CAIU NO LAGO!');try{beep(180,.3);}catch(e){}}}
function lakeBuild(am){lkInit();const n=LKS.length,YB=-.88,YW=-.93;
  // ---- água (rasa mais clara nas margens) ----
  {const sh=new THREE.Shape();LKS.forEach((p,i)=>{const t=trackO(p[0],p[1]);if(i)sh.lineTo(t.x,-t.z);else sh.moveTo(t.x,-t.z);});
    const wm=new THREE.Mesh(new THREE.ShapeGeometry(sh),new THREE.MeshPhongMaterial({color:0x2a7fae,specular:0x9bb8d0,shininess:90,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));
    wm.rotation.x=-Math.PI/2;wm.position.y=YW;scene.add(wm);
    const A={pos:[],col:[],idx:[]};lkStrip(A,-9,0,-.91,[.31,.70,.78],[.28,.66,.76]);lkStrip(A,-3,0,-.905,[.45,.80,.82],[.42,.77,.80]);lkMesh(A,-6);}
  // ---- píeres (vão na mureta) ----
  const pf=[.13,.37,.62,.87].map(k=>{let i=Math.round(n*k);if(Math.abs(i-LKTIP)<9||Math.abs(i-LKTIP-n)<9)i+=14;return i%n;});
  for(const i of pf){LKGAP.add(i);}
  // ---- calçadão (orla), mureta, calçada externa ----
  {const A={pos:[],col:[],idx:[]};
    lkStrip(A,1.4,7,YB,[.80,.77,.71],[.74,.71,.66]);lkStrip(A,7,9.6,YB,[.80,.52,.38],[.76,.48,.35]);lkStrip(A,9.6,14,YB,[.80,.77,.71],[.74,.71,.66]);
    lkWall(A,14,-1,YB,[.52,.50,.47]);
    lkStrip(A,33,39,YB,[.74,.72,.68],[.69,.67,.63]);lkWall(A,33,-1,YB,[.52,.50,.47]);
    lkMesh(A,-3);}
  {const A={pos:[],col:[],idx:[]},H=-.4,c=[.90,.88,.83];
    for(let i=0;i<n;i++){if(LKGAP.has(i))continue;const a0=lkP(i,.6),a1=lkP(i,1.4),b0=lkP(i+1,.6),b1=lkP(i+1,1.4);
      swQuad(A,lkW(a0[0],a0[1],H),lkW(a1[0],a1[1],H),lkW(b0[0],b0[1],H),lkW(b1[0],b1[1],H),c);}
    lkWall(A,.6,-1,H,[.78,.76,.71],true);lkWall(A,1.4,-1,H,[.70,.68,.63],true);lkMesh(A,-4);
    for(let i=0;i<n;i++){if(LKGAP.has(i))continue;const a=lkP(i,1),b=lkP(i+1,1),du=b[0]-a[0],dl=b[1]-a[1],L=Math.hypot(du,dl);lkBox((a[0]+b[0])/2,(a[1]+b[1])/2,du/L,dl/L,L/2+.15,.5,.6,'BATEU NA MURETA');}}
  // ---- estrada de contorno + acesso a partir da estrada da montanha ----
  {const ring=[];for(let i=0;i<=n;i++)ring.push(lkP(i,24));LKR=ring;const r={pts:ring,hw:ring.map(()=>9),vs:8};HACC.push(r);accRibbon(r,am);}
  {const t=LKS[LKTIP],tip=lkP(LKTIP,24);
    LKBR=envCR([[-309.1,1099.6],[-250,1099],[-170,1102],[-90,1118],[tip[0]-70,1190],[tip[0]-30,1310],[tip[0]-6,1400],[tip[0],tip[1]-30],[tip[0],tip[1]]],8);
    const r={pts:LKBR,hw:LKBR.map(()=>9),vs:8};HACC.push(r);accRibbon(r,am);
    let g=LKBR[LKBR.length-1];for(const p of LKBR)if(p[1]>=1380){g=p;break;}
    hubGate(g[0],g[1],26,Math.PI/2,'LAGO AZUL · ORLA E PASSEIO','#1f7f9f');
    for(let k=2;k<LKBR.length-3;k+=3){const p=LKBR[k],q=LKBR[k+1];let tu=q[0]-p[0],tl=q[1]-p[1];const m=Math.hypot(tu,tl)||1;tu/=m;tl/=m;
      for(const sd of[-1,1])if(Math.random()<.85){const o=sd*rnd(13,16),pu=p[0]-tl*o+tu*rnd(-3,3),pl=p[1]+tu*o+tl*rnd(-3,3);ep(pu,pl,()=>Math.random()<.6?palma(true):treeFor(0,true),rnd(0,6.28));}}}
  // ---- píeres: deck, estacas, grades laterais e ponta com colisão, barcos atracados ----
  for(const i of pf){const P=lkPierPts(i+.5),a=Math.atan2(P.nu,P.nl),L=26,W=4.4;
    ep(P.u,P.l,()=>{Bo(0x8b6b4a,L,.14,W,-L/2+1,.13,0);for(let x=0;x<L;x+=3.2)for(const z of[-1,1])CYL(0x5a4630,.17,1.5,-x+1.4,.1,z*(W/2-.1));
      Bo(0x6a4f36,.3,1.0,W+.2,-L+.8,.6,0);for(const z of[-1,1])Bo(0x6a4f36,L,.08,.1,-L/2+1,1.0,z*(W/2));
      if(Math.random()<.9){Bo(0xf4f4f0,3,.1,3,-L+4,2.6,0);for(const x of[-1,1])for(const z of[-1,1])Bo(0x8b6b4a,.15,2.5,.15,-L+4+x*1.3,1.3,z*1.3);}
      },a);
    const ax=-P.nu,al=-P.nl,px=-al,pl=ax;   // eixo para dentro do lago e perpendicular
    for(const z of[-1,1]){const cu=P.u+ax*(L/2-1)+px*z*(W/2),cl=P.l+al*(L/2-1)+pl*z*(W/2);lkBox(cu,cl,ax,al,L/2,.2,1,'BATEU NA GRADE DO PÍER');}
    {const cu=P.u+ax*(L-.8),cl=P.l+al*(L-.8);lkBox(cu,cl,px,pl,W/2+.2,.3,1,'BATEU NA GRADE DO PÍER');}
    for(const z of[-1,1])for(const k of[.45,.75]){if(Math.random()<.75){const bu=P.u+ax*(L*k)+px*z*(W/2+2.4),bl=P.l+al*(L*k)+pl*z*(W/2+2.4);ep(bu,bl,()=>lkBoat(Math.random()<.4),Math.atan2(ax,al)+Math.PI/2+rnd(-.1,.1));}}}
  // ---- barcos soltos no lago ----
  for(let k=0,c=0;k<400&&c<16;k++){const u=rnd(60,240),l=rnd(1490,2255);if(!lkIn(u,l)||lkDist(u,l)<22)continue;c++;ep(u,l,()=>lkBoat(Math.random()<.55),rnd(0,6.28));}
  // ---- postes, palmeiras, bancos, quiosques na orla ----
  for(let i=0;i<n;i+=5){const q=lkQ(i+.5,14.4),nn=lkNf(i+.5);ep(q[0],q[1],()=>lampada(1,true),Math.atan2(nn[0],nn[1]));}
  for(let i=0;i<n;i+=2){if(LKGAP.has(i)||LKGAP.has(i-1))continue;const q=lkQ(i+.2,rnd(10.6,12)),nn=lkNf(i);if(Math.random()<.8)ep(q[0],q[1],()=>palma(true),rnd(0,6.28));}
  for(let i=1;i<n;i+=4){const q=lkQ(i,12.6),nn=lkNf(i);if(Math.random()<.85)ep(q[0],q[1],lkBench,Math.atan2(nn[0],nn[1]));}
  LKR.kiosks=[];for(let i=Math.round(n*.05);i<n;i+=Math.round(n/12)){const q=lkQ(i,8.5),nn=lkNf(i);if(Math.abs(i-LKTIP)<6)continue;LKR.kiosks.push({u:q[0],l:q[1],nu:nn[0],nl:nn[1]});ep(q[0],q[1],()=>barraca(1),Math.atan2(nn[0],nn[1]));}
  // ---- construções voltadas para o lago ----
  const pal=PALZ[0],placed=[],sq=[];let tries=0;
  const near=(u,l,r)=>{for(const b of placed)if(Math.hypot(b[0]-u,b[1]-l)<r+b[2]+3)return true;for(const p of LKBR)if(Math.hypot(p[0]-u,p[1]-l)<r+11)return true;
    for(const p of LKR)if(Math.hypot(p[0]-u,p[1]-l)<r*.8+10)return true;return false;};
  for(let f=0;f<n;f+=rnd(2.2,4.6)){const nn=lkNf(f),r0=Math.random();
    let kind,dz,dx,fl;if(r0<.28){kind='c';dz=rnd(8,11);dx=rnd(8,10);}else if(r0<.7){kind='p';fl=Math.floor(rnd(3,7));dz=rnd(12,19);dx=rnd(9,12);}else if(r0<.88){kind='t';fl=Math.floor(rnd(8,15));dz=rnd(14,18);dx=rnd(13,17);}else{kind='c';dz=rnd(9,12);dx=rnd(9,11);}
    const d=41+dx/2+rnd(0,3),q=lkQ(f,d),r=Math.hypot(dz,dx)/2+1.5;
    if(q[0]<22||q[0]>286)continue;if(lkIn(q[0],q[1])||lkDist(q[0],q[1])<d-5)continue;if(near(q[0],q[1],r))continue;
    placed.push([q[0],q[1],r]);const yaw=Math.atan2(nn[0],nn[1]);
    ep(q[0],q[1],()=>{if(kind==='c')casa(1,pal,{wz:dz,dx:dx});else if(kind==='p')predio(1,pal,fl,dz,dx);else torre(1,fl,dz,dx);},yaw);}
  LKR.placed=placed;
  // ---- árvores no entorno ----
  for(let k=0,c=0;k<900&&c<150;k++){const u=rnd(24,288),l=rnd(1440,2300);if(lkIn(u,l))continue;const d=lkDist(u,l);if(d<41||d>95)continue;if(near(u,l,3))continue;c++;ep(u,l,()=>treeFor(0,true),rnd(0,6.28));}
}
function lakePeds(){if(!envPedOK())return;lkInit();const n=LKS.length,YB=-.88;
  const face=(nn)=>Math.atan2(-nn[1],nn[0]);   // olhando para o lago (yaw de pedestre, mundo x=lat z=-u)
  const lane=(f0,len,d,sp)=>{const k=Math.max(2,Math.round(len/6)),path=[];for(let i=0;i<=k;i++){const q=lkQ(f0+len/8*i/k,d),t=trackO(q[0],q[1]);path.push([t.x,YB,t.z]);}envWalk(path,sp);};
  // caminhantes no calçadão (duas passadas) e na calçada externa
  for(let pass=0;pass<2;pass++)for(let f=rnd(0,3);f<n;f+=rnd(2,4))lane(f,rnd(30,80),rnd(3,12.5));
  for(let f=rnd(0,5);f<n;f+=rnd(5,9))lane(f,rnd(30,70),rnd(34,38));
  // grupos conversando e pessoas paradas olhando o lago
  SCPDY=.12;try{for(let k=0;k<38;k++){const f=rnd(0,n),nn=lkNf(f),q=lkQ(f,rnd(3,12));scpTalk(q[0],q[1],2+Math.floor(Math.random()*3));}}finally{SCPDY=null;}
  for(let k=0;k<50;k++){const f=rnd(0,n),nn=lkNf(f),q=lkQ(f,rnd(2.5,12)),p=envStand(q[0],q[1],face(nn)+rnd(-.5,.5),.12);}
  // sentados na mureta e nos bancos (virados para a água)
  for(let i=0;i<n;i++){if(LKGAP.has(i)||Math.random()>.2)continue;const q=lkQ(i+.5,1),nn=lkNf(i+.5);scpMk(q[0],q[1],{m:2,dy:.6}).yaw=face(nn);}
  for(let i=1;i<n;i+=4){if(Math.random()>.5)continue;const nn=lkNf(i),q=lkQ(i,12.6),c=1+Math.floor(Math.random()*2);for(let j=0;j<c;j++){const qq=lkQ(i+(j?.15:-.1),12.6);scpMk(qq[0],qq[1],{m:2,dy:.6}).yaw=face(nn);}}
  // aglomerações nos quiosques
  for(const ks of(LKR.kiosks||[])){const t=trackO(ks.u,ks.l),c=6+Math.floor(Math.random()*6);
    for(let j=0,tr=0;j<c&&tr<80;tr++){const a=rnd(0,6.28),r=rnd(3.5,7),u=ks.u+Math.cos(a)*r,l=ks.l+Math.sin(a)*r;if(lkDist(u,l)>13.2||lkDist(u,l)<2)continue;j++;
      const p=scpMk(u,l,{m:3,dy:.12});p.yaw=Math.atan2(t.x-p.x,t.z-p.z);}}
  // gente nos píeres
  for(let i=0;i<n;i++)if(LKGAP.has(i)){const f=i+.5,nn=lkNf(f);for(let j=0;j<4;j++){const q=lkQ(f,-rnd(2,24)),p=scpMk(q[0],q[1]+rnd(-1.4,1.4),{m:0,dy:.2,sw:rnd(.04,.1)});p.yaw=face(nn)+rnd(-.5,.5);}}
}

function envBuild(){
  envPrep34();
  const am=hubAsphalt(),add=(pts,hw)=>{const r={pts,hw};HACC.push(r);accRibbon(r,am);};
  add([[F1J,-780],[F1J,-3300]],[12,12]);add([[F1J,-3300],[F1J,-3360]],[30,30]);
  for(const x of F1X){add([[F1J-150,-x],[F1J-12,-x]],[9,9]);add([[F1J+12,-x],[F1J+150,-x]],[9,9]);}
  HACC.push({pts:ENVD.cl5=envCR([[F5J,780],[F5J,1000],[-1730,1320],[-1790,1660],[-1930,2020],[-1840,2420],[-1690,2800],[-1760,3150],[-1800,3380]],8),hw:ENVD.cl5.map(()=>3)});
  hubGate(F1J,-3290,26,Math.PI/2,'FIM DA ESTRADA · RETORNO','#1f6fb2');hubGate(F5J,790,26,Math.PI/2,'FASE 5 · LARGADA DO RALLY','#c98b2b');
  envF1();envF5();envF3(am);envF4();try{mtBuild(am);}catch(e){console.error('montanha: '+e);}try{lakeBuild(am);}catch(e){console.error('lago: '+e);}envPeds1();envPeds34();try{lakePeds();}catch(e){console.error('pedestres do lago: '+e);}}
