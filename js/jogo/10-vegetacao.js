/* Motor Run — folhagem, capim, plantas rasteiras, árvores-aljava, pedras e árvore de copa larga
   (módulo de script clássico: compartilha o escopo global com os demais; ordem de carga em js/carregador.js) */
// ---------- textura de folhagem (copas de árvores e arbustos): folhas desenhadas + flores. Atlas com 4 variantes empilhadas ----------
// 0 = só folhas | 1 = folhas + flores esparsas | 2 = folhas + muitas flores | 3 = copa florida de ipê (pétalas) com folhas verdes
function mkFoliageTex(){
  const TW=1024,TH=512,NV=4,mkC=()=>{const c=document.createElement('canvas');c.width=TW;c.height=TH*NV;return c;},cc=mkC(),cm=mkC(),g=cc.getContext('2d'),m=cm.getContext('2d');
  let sd=77123;const R=()=>{sd=(Math.imul(sd,1664525)+1013904223)>>>0;return sd/4294967296;},rr=(a,b)=>a+R()*(b-a),pk=a=>a[Math.floor(R()*a.length)];
  const gray=l=>{const v=Math.max(0,Math.min(255,Math.round(l*255)));return'rgb('+v+','+v+','+v+')';};
  const wrapX=(x,r,fn)=>{for(let dx=-1;dx<=1;dx++){const ox=x+dx*TW;if(ox<-r||ox>TW+r)continue;fn(ox);}};
  const leaf=(c,x,y,len,wid,ang,fill,vein)=>{c.save();c.translate(x,y);c.rotate(ang);c.fillStyle=fill;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(len*.5,-wid,len,0);c.quadraticCurveTo(len*.5,wid,0,0);c.fill();
    if(vein){c.strokeStyle=vein;c.lineWidth=1.2;c.beginPath();c.moveTo(len*.08,0);c.lineTo(len*.9,0);c.stroke();}c.restore();};
  const flower=(c,x,y,s,col,cen,n)=>{c.save();c.translate(x,y);c.rotate(R()*6.28);c.fillStyle=col;for(let k=0;k<n;k++){c.save();c.rotate(k/n*6.2832);c.beginPath();c.ellipse(s*.5,0,s*.5,s*.3,0,0,7);c.fill();c.restore();}c.fillStyle=cen;c.beginPath();c.arc(0,0,s*.24,0,7);c.fill();c.restore();};
  const FC=['#f0629c','#d9489a','#ffd23a','#fff4e6','#e8452c','#a770e6','#ff9a3c','#ffffff','#ff6f91'],CEN=['#ffd23a','#fff2a0','#e8452c','#7a3b8c','#ff9a3c'];
  for(let v=0;v<NV;v++){
    const y0=v*TH;g.save();g.beginPath();g.rect(0,y0,TW,TH);g.clip();m.save();m.beginPath();m.rect(0,y0,TW,TH);m.clip();
    g.fillStyle=gray(.74);g.fillRect(0,y0,TW,TH);m.fillStyle='#000';m.fillRect(0,y0,TW,TH);
    const L=(n,lums,l0,l1,vein)=>{for(let i=0;i<n;i++){const x=R()*TW,y=y0+R()*TH,len=rr(l0,l1),wid=len*rr(.22,.34),ang=R()*6.28,f=gray(pk(lums));wrapX(x,len+2,ox=>leaf(g,ox,y,len,wid,ang,f,vein?gray(.5):null));}};
    L(1000,[.52,.58,.64],20,30,false);L(1200,[.7,.78,.86],17,27,true);L(800,[.92,.98,1],15,23,true);
    for(let i=0;i<300;i++){const x=R()*TW,y=y0+R()*TH,r=rr(3,6);wrapX(x,r,ox=>{g.fillStyle=gray(.5);g.beginPath();g.ellipse(ox,y,r,r*.7,R()*3,0,7);g.fill();});}
    if(v===1||v===2){const n=v===1?42:150;
      for(let i=0;i<n;i++){const x=R()*TW,y=y0+R()*TH,s=rr(v===1?13:11,v===1?19:17),col=pk(FC),cen=pk(CEN),np=pk([5,5,6]);
        wrapX(x,s,ox=>{flower(g,ox,y,s,col,cen,np);flower(m,ox,y,s,'#fff','#fff',np);});}}
    if(v===3){
      for(let i=0;i<2600;i++){const x=R()*TW,y=y0+R()*TH,s=rr(8,14),l=pk([.86,.95,1,1,1.0,.62]);
        wrapX(x,s,ox=>flower(g,ox,y,s,gray(l),gray(l*.8),5));}
      for(let i=0;i<110;i++){const x=R()*TW,y=y0+R()*TH,len=rr(18,26),wid=len*.3,ang=R()*6.28,f=pk(['#4f7f3a','#5f9144','#3f6a30']);
        wrapX(x,len,ox=>{leaf(g,ox,y,len,wid,ang,f,'#2f5624');leaf(m,ox,y,len,wid,ang,'#fff',null);});}}
    g.restore();m.restore();}
  const mk=c=>{const t=new THREE.CanvasTexture(c);t.wrapS=THREE.RepeatWrapping;t.wrapT=THREE.ClampToEdgeWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=4;return t;};
  return{map:mk(cc),mask:mk(cm),NV};
}
const FOLT=mkFoliageTex();let FVAR=0;
const JACT=(src,rep)=>{const im=new Image(),t=new THREE.Texture(im);t.anisotropy=4;t.minFilter=THREE.LinearMipmapLinearFilter;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;im.onload=()=>{t.needsUpdate=true;};im.src=src;return t;};
// ---------- capim: modelos "grass_medium_01" e "grass_medium_02" (Poly Haven, CC0), malhas simplificadas (~35 triângulos) + atlas de textura verde/seco (1024x512, esquerda=pacote 01, direita=pacote 02) + normal map ----------
// touceiras de grama removidas (muito pequenas e sem efeito perceptível; economizam memória, textura e vértices)
const TUF=()=>{};function scatterGrass(){}
const dryAt=s=>{const z=ZO[zoneAt(s)];return LV===5||z===1||(z===2&&Math.random()<.45)||(LV===4&&Math.random()<.5);};
const sbTuf=null,sbTud=null;
// ---------- plantas rasteiras da fase 4: folhas e flores do "celandine_01" e flor do "leipoldtia_schultzei" (atlas 1024x512) ----------
const PLM={"L1":{"x":6,"y":6,"w":192,"h":221},"L2":{"x":206,"y":6,"w":169,"h":165},"L3":{"x":383,"y":6,"w":211,"h":206},"L4":{"x":602,"y":6,"w":157,"h":163},"L5":{"x":767,"y":6,"w":163,"h":154},"F1":{"x":6,"y":235,"w":123,"h":131},"F2":{"x":137,"y":235,"w":128,"h":133},"F3":{"x":273,"y":235,"w":106,"h":111},"LF":{"x":387,"y":235,"w":237,"h":244}},PLNG={},PLC=[0xffffff,0xf2f6e8,0xe8f0da];
function plnG(k){if(PLNG[k])return PLNG[k];const m=PLM[k],u0=m.x/1024,u1=(m.x+m.w)/1024,vT=1-m.y/512,vB=1-(m.y+m.h)/512;
  return PLNG[k]={G:{p:[-.5,0,0,.5,0,0,.5,1,0,-.5,1,0],n:[0,0,1,0,0,1,0,0,1,0,0,1],i:[0,1,2,0,2,3],u:[u0,vB,u1,vB,u1,vT,u0,vT]},ar:m.w/m.h};}
const PLN=(x,y,z,k,wd,rx,ry)=>{const t=plnG(k);emit('pln',t.G,pick(PLC),wd,wd/t.ar,wd,x,y,z,rx,ry,0,.08,0);};
const sbPln=(()=>{if(PBR)return stdMat({vertexColors:true,map:MUDX.pln,alphaTest:.5,side:THREE.DoubleSide,roughness:.7});
  const m=new THREE.MeshLambertMaterial({vertexColors:true,map:MUDX.pln,alphaTest:.5,side:THREE.DoubleSide});
  m.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace(/\( gl_FrontFacing \) \? vIndirectFront : vIndirectBack/g,'vIndirectFront').replace(/\( gl_FrontFacing \) \? vLightFront : vLightBack/g,'vLightFront');};
  return m;})();
function plantPatch(){   // roseta de folhas deitadas + flores amarelas + (às vezes) a flor magenta
  const n=3+Math.floor(Math.random()*3);
  for(let k=0;k<n;k++){const a=rnd(0,6.283),q=rnd(.05,.3);PLN(Math.cos(a)*q,rnd(.02,.07),Math.sin(a)*q,'L'+(1+Math.floor(Math.random()*5)),rnd(.2,.34),rnd(-1.45,-1),a+rnd(-.4,.4));}
  const nf=Math.random()<.65?1+Math.floor(Math.random()*2):0;
  for(let k=0;k<nf;k++){const a=rnd(0,6.283),q=rnd(.1,.35);PLN(Math.cos(a)*q,rnd(.1,.2),Math.sin(a)*q,'F'+(1+Math.floor(Math.random()*3)),rnd(.09,.14),rnd(-1.45,-1.05),rnd(0,6.283));}
  if(Math.random()<.28)PLN(rnd(-.3,.3),rnd(.06,.12),rnd(-.3,.3),'LF',rnd(.16,.24),rnd(-1.45,-1.1),rnd(0,6.283));}
function scatterPlants(){
  for(let d=-120;d<L+50;d+=rnd(2.6,4.2))for(const sd of[-1,1]){if(Math.random()>.7)continue;const a=RW+1.2+Math.pow(Math.random(),1.5)*28;
    if(a>40){const q=trackO(d,sd*a);if(roadNear(q.x,q.z,a*.72))continue;}
    at2(d+rnd(-1.4,1.4),sd*a,plantPatch);}}
let TLOD=false;
const leafMat=tex=>{   // material de folha com recorte alfa, iluminado igual dos dois lados
  if(PBR){const m=stdMat({vertexColors:true,map:tex,alphaTest:.45,side:THREE.DoubleSide,roughness:.62});return m;}
  const m=new THREE.MeshLambertMaterial({vertexColors:true,map:tex,alphaTest:.45,side:THREE.DoubleSide});
  m.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace(/\( gl_FrontFacing \) \? vIndirectFront : vIndirectBack/g,'vIndirectFront').replace(/\( gl_FrontFacing \) \? vLightFront : vLightBack/g,'vLightFront');};   // as duas faces da folha recebem a mesma luz
  return m;};
// ---------- ÁRVORE-ALJAVA (quiver tree, Poly Haven CC0): substitui as palmeiras/coqueiros; malha simplificada (3000 e 1200 triângulos) + textura difusa e normal ----------
const QVT={diff:JACT("assets/img/arvore-aljava-diff.webp"),nor:JACT("assets/img/arvore-aljava-nor.webp")};
const QVG=QVD.map(o=>{const by=Uint8Array.from(atob(o.b),c=>c.charCodeAt(0)),bf=by.buffer,nv=o.v,nt=o.t,
  pos=new Int16Array(bf,0,nv*3),uv=new Uint16Array(bf,nv*6,nv*2),ix=new Uint16Array(bf,nv*10,nt*3),nr=new Int8Array(bf,nv*10+nt*6,nv*3),G={p:[],n:[],i:Array.from(ix),u:[]};
  for(let k=0;k<nv*3;k++){G.p.push(pos[k]/16384);G.n.push(nr[k]/127);}
  for(let k=0;k<nv;k++)G.u.push(uv[k*2]/65535,1-uv[k*2+1]/65535);   // glTF tem v de cima p/ baixo; a textura aqui usa flipY
  return G;});
const sbQvt=(()=>{const o={vertexColors:true,map:QVT.diff,side:THREE.DoubleSide};
  if(PBR){const m=stdMat(Object.assign({roughness:.82},o));m.normalMap=QVT.nor;m.normalScale=new THREE.Vector2(.9,.9);return m;}
  return new THREE.MeshLambertMaterial(o);})();
// ---------- PEDRAS (Namaqualand stones 01, Poly Haven CC0): 5 malhas simplificadas (190 a 320 triângulos, base em y=0, largura 1) + textura difusa e normal ----------
const STG=STD.map(o=>{const by=Uint8Array.from(atob(o.b),c=>c.charCodeAt(0)),bf=by.buffer,nv=o.v,nt=o.t,
  pos=new Int16Array(bf,0,nv*3),uv=new Uint16Array(bf,nv*6,nv*2),ix=new Uint16Array(bf,nv*10,nt*3),nr=new Int8Array(bf,nv*10+nt*6,nv*3),G={p:[],n:[],i:Array.from(ix),u:[]};
  for(let k=0;k<nv*3;k++){G.p.push(pos[k]/16384);G.n.push(nr[k]/127);}
  for(let k=0;k<nv;k++)G.u.push(uv[k*2]/65535,1-uv[k*2+1]/65535);
  return{G,h:o.h};});
const STN={diff:JACT("assets/img/pedras-diff.webp"),nor:JACT("assets/img/pedras-nor.webp")};
const sbStn=(()=>{const o={vertexColors:true,map:STN.diff,side:THREE.DoubleSide};
  if(PBR){const m=stdMat(Object.assign({roughness:.9},o));m.normalMap=STN.nor;m.normalScale=new THREE.Vector2(1,1);return m;}
  return new THREE.MeshLambertMaterial(o);})();
// ---------- ÁRVORE-ALJAVA, 2º modelo (quiver_tree_01, Poly Haven CC0): tronco bifurcado + 3 rosetas de folhas; 2 LODs (3,6 mil e 1,3 mil triângulos); atlas 1024x512 (tronco à esquerda, folhas à direita) ----------
const QVG2=QV2D.map(o=>{const by=Uint8Array.from(atob(o.b),c=>c.charCodeAt(0)),bf=by.buffer,nv=o.v,nt=o.t,
  pos=new Int16Array(bf,0,nv*3),uv=new Uint16Array(bf,nv*6,nv*2),ix=new Uint16Array(bf,nv*10,nt*3),nr=new Int8Array(bf,nv*10+nt*6,nv*3),G={p:[],n:[],i:Array.from(ix),u:[]};
  for(let k=0;k<nv*3;k++){G.p.push(pos[k]/16384);G.n.push(nr[k]/127);}
  for(let k=0;k<nv;k++)G.u.push(uv[k*2]/65535,1-uv[k*2+1]/65535);
  return G;});
const QVT2={diff:JACT("assets/img/arvore-aljava2-diff.webp"),nor:JACT("assets/img/arvore-aljava2-nor.webp")};
const sbQv2=(()=>{const o={vertexColors:true,map:QVT2.diff,side:THREE.DoubleSide};
  if(PBR){const m=stdMat(Object.assign({roughness:.82},o));m.normalMap=QVT2.nor;m.normalScale=new THREE.Vector2(.9,.9);return m;}
  return new THREE.MeshLambertMaterial(o);})();
// ---------- ÁRVORE DE COPA LARGA (island_tree_02, Poly Haven CC0): árvore comum de todas as zonas (mangueira, ipê, eucalipto, araucária, sumaúma, jequitibá, embaúba, cerrado) ----------
// tronco e galhos grossos: 2 LODs (1,3 mil e 520 triângulos, atlas 512). Copa: ~29 mil folhas do modelo viram 850 (ou 300) cartões com ramos de folhas (atlas 1024x512 com alfa),
// posicionados por k-means sobre a posição real das folhas e divididos em 3 grupos de sombreamento (copa interna/baixa mais escura)
const qdec=o=>{const by=Uint8Array.from(atob(o.b),c=>c.charCodeAt(0)),bf=by.buffer,nv=o.v,nt=o.t,
  pos=new Int16Array(bf,0,nv*3),uv=new Uint16Array(bf,nv*6,nv*2),ix=new Uint16Array(bf,nv*10,nt*3),nr=new Int8Array(bf,nv*10+nt*6,nv*3),G={p:[],n:[],i:Array.from(ix),u:[]};
  for(let k=0;k<nv*3;k++){G.p.push(pos[k]/16384);G.n.push(nr[k]/127);}
  for(let k=0;k<nv;k++)G.u.push(uv[k*2]/65535,1-uv[k*2+1]/65535);
  return G;};
const ITG=ITD.map(o=>({t:qdec(o.t),l:o.l.map(x=>({G:qdec(x),f:x.f}))}));
const ITX={td:JACT("assets/img/arvore-copa-larga-td.webp"),tn:JACT("assets/img/arvore-copa-larga-tn.webp"),lf:JACT("assets/img/arvore-copa-larga-lf.webp")};
const sbItt=(()=>{const o={vertexColors:true,map:ITX.td,side:THREE.DoubleSide};
  if(PBR){const m=stdMat(Object.assign({roughness:.95},o));m.normalMap=ITX.tn;m.normalScale=new THREE.Vector2(.9,.9);return m;}
  return new THREE.MeshLambertMaterial(o);})();
const sbItl=leafMat(ITX.lf);
const TBC=[0xffffff,0xf1e8dc,0xe4d9c8],TGC=[0xffffff,0xf6f8ea,0xeaf3da,0xfff4de];
const tintShade=(h,f)=>((Math.min(255,(h>>16&255)*f)|0)<<16)|((Math.min(255,(h>>8&255)*f)|0)<<8)|(Math.min(255,(h&255)*f)|0);
// Portes: 0 pequeno (4 a 7 m), 1 médio (7 a 11 m), 2 grande (12 a 18 m), 3 enorme (21 a 29 m); a largura da copa varia de forma independente (mais larga nas pequenas, mais estreita nas enormes)
// Orçamento de vértices: a fase 3 (mata densa) e a sandbox geravam geometria demais na inicialização (cada árvore detalhada tem ~4.400 vértices,
// a versão distante ~1.800) e estouravam a memória no meio da montagem. Nessas duas fases, parte das árvores usa o modelo distante e a maioria
// vira uma árvore-aljava (quiver tree, modelo leve de ~1.200 a ~2.000 vértices) bem alta, para dar a sensação de mata frondosa e densa.
// A quantidade e a posição das árvores continuam as mesmas; as demais fases não mudam.
function arvoreAlta(){const nw=Math.random()<.35,G=(nw?QVG2:QVG)[1],s=rnd(14,22),wf=rnd(.8,1);   // s 14 a 22 -> cerca de 20 a 31 m de altura
  emit(nw?'qv2':'qvt',G,pick([0xffffff,0xf4f1e8,0xe9efe0]),s*wf,s*rnd(.95,1.08),s*wf*rnd(.94,1.06),0,0,0,rnd(-.04,.04),rnd(0,6.283),rnd(-.04,.04),.06,0);}
function arvoreIsl(kind,lod){
  if(LV===3||SB){
    const a=Math.abs(CURL),u=Math.random();
    let ph,pl;   // ph = chance do modelo detalhado; pl = chance do modelo distante; o resto vira árvore-aljava alta
    if(SB){ph=lod?0:.4;pl=lod?.5:.15;}
    else if(lod||a>=56){ph=0;pl=a<100?.15:.08;}
    else if(a<30){ph=.15;pl=.2;}
    else{ph=.1;pl=.15;}
    if(u<ph)return arvoreIsl0(kind,false);
    if(u<ph+pl)return arvoreIsl0(kind,true);
    return arvoreAlta();
  }
  return arvoreIsl0(kind,lod);}
function arvoreIsl0(kind,lod){
  const r=Math.random(),cl=kind==='tall'?(r<.5?2:r<.82?3:1):kind==='mid'?(r<.2?0:r<.72?1:r<.95?2:3):(r<.6?0:r<.92?1:2),
    H=[rnd(4.2,6.6),rnd(7.2,10.8),rnd(12.5,17.5),rnd(21,29)][cl],wf=[rnd(.9,1.3),rnd(.75,1.1),rnd(.55,.8),rnd(.42,.6)][cl],
    sx=H*wf*rnd(.92,1.08),sz=H*wf*rnd(.92,1.08),sy=H*rnd(.92,1.1),yaw=Math.random()*6.283,rx=rnd(-.03,.03),rz=rnd(-.03,.03),M=ITG[lod?1:0],gc=pick(TGC);
  emit('itt',M.t,pick(TBC),sx,sy,sz,0,0,0,rx,yaw,rz,.06,0);
  for(const g of M.l)emit('itl',g.G,tintShade(gc,Math.min(1,g.f*1.02)),sx,sy,sz,0,0,0,rx,yaw,rz,.07,0);}
const sbFol=new THREE.MeshLambertMaterial({vertexColors:true,map:FOLT.map});
sbFol.onBeforeCompile=sh=>{sh.uniforms.mapM={value:FOLT.mask};sh.fragmentShader='uniform sampler2D mapM;\n'+sh.fragmentShader.replace('#include <map_fragment>','vec4 tx=texture2D(map,vUv);float mk=smoothstep(.35,.65,texture2D(mapM,vUv).r);diffuseColor.rgb=mix(diffuseColor.rgb*tx.rgb*1.25,tx.rgb,mk);');};
