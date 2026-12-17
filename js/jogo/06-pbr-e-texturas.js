/* Motor Run — modo PBR 3D e texturas de asfalto, lama e chão
   (módulo de script clássico: compartilha o escopo global com os demais; ordem de carga em js/carregador.js) */
// =================== PBR 3D (modo 7) ===================
// materiais MeshStandard com mapas procedurais (normal + rugosidade), IBL a partir de um céu procedural e sombras reais do sol
const PBRL={mats:[],n:-1,det:null},_pbW=new THREE.Vector3(),_pbD=new THREE.Vector3();
function pbrNoise(sz,oct,seed){
  let sd=seed>>>0;const rr=()=>{sd=(Math.imul(sd,1664525)+1013904223)>>>0;return sd/4294967296;};
  const out=new Float32Array(sz*sz);let amp=1,tot=0;
  for(let o=0;o<oct;o++){const g=4<<o,gd=new Float32Array(g*g);for(let i=0;i<gd.length;i++)gd[i]=rr();
    for(let y=0;y<sz;y++)for(let x=0;x<sz;x++){const fx=x/sz*g,fy=y/sz*g,x0=Math.floor(fx),y0=Math.floor(fy),tx=fx-x0,ty=fy-y0,sx=tx*tx*(3-2*tx),sy=ty*ty*(3-2*ty),
      a=gd[(y0%g)*g+(x0%g)],b=gd[(y0%g)*g+((x0+1)%g)],c=gd[((y0+1)%g)*g+(x0%g)],d=gd[((y0+1)%g)*g+((x0+1)%g)];
      out[y*sz+x]+=((a+(b-a)*sx)*(1-sy)+(c+(d-c)*sx)*sy)*amp;}
    tot+=amp;amp*=.5;}
  for(let i=0;i<out.length;i++)out[i]/=tot;return out;}
function pbrNormalCanvas(h,w,hh,k){   // altura -> mapa normal tangente (bordas com wrap, como a textura)
  const c=document.createElement('canvas');c.width=w;c.height=hh;const x=c.getContext('2d'),im=x.createImageData(w,hh),d=im.data;
  for(let y=0;y<hh;y++)for(let xx=0;xx<w;xx++){
    const l=h[y*w+(xx+w-1)%w],r=h[y*w+(xx+1)%w],u=h[((y+hh-1)%hh)*w+xx],dn=h[((y+1)%hh)*w+xx];
    let nx=(l-r)*k,ny=(dn-u)*k,nz=1;const ln=Math.hypot(nx,ny,nz);nx/=ln;ny/=ln;nz/=ln;const i=(y*w+xx)*4;
    d[i]=(nx*.5+.5)*255;d[i+1]=(ny*.5+.5)*255;d[i+2]=(nz*.5+.5)*255;d[i+3]=255;}
  x.putImageData(im,0,0);return c;}
function pbrGrayCanvas(v,w,hh){const c=document.createElement('canvas');c.width=w;c.height=hh;const x=c.getContext('2d'),im=x.createImageData(w,hh),d=im.data;
  for(let i=0;i<w*hh;i++){const q=Math.max(0,Math.min(255,Math.round(v[i]*255)));d[i*4]=d[i*4+1]=d[i*4+2]=q;d[i*4+3]=255;}x.putImageData(im,0,0);return c;}
function pbrTex(c,like){const t=new THREE.CanvasTexture(c);t.wrapS=like?like.wrapS:THREE.RepeatWrapping;t.wrapT=like?like.wrapT:THREE.RepeatWrapping;if(like)t.repeat.copy(like.repeat);t.anisotropy=like?(like.anisotropy||8):8;return t;}
function pbrDetail(){   // granulação/relevo fino genérico (concreto, reboco, casca, rocha), usado com UV planar do mundo
  if(PBRL.det)return PBRL.det;const sz=256,h=pbrNoise(sz,5,7),f=pbrNoise(sz,6,91),hh=new Float32Array(sz*sz),r=new Float32Array(sz*sz);
  for(let i=0;i<sz*sz;i++){hh[i]=h[i]*.65+f[i]*.35;r[i]=.66+.3*h[i];}
  return PBRL.det={n:pbrTex(pbrNormalCanvas(hh,sz,sz,6)),r:pbrTex(pbrGrayCanvas(r,sz,sz))};}
function stdMat(o,det){
  try{const m=new THREE.MeshStandardMaterial(Object.assign({roughness:.9,metalness:0},o));
  if(det){const d=pbrDetail();m.normalMap=d.n;m.normalScale=new THREE.Vector2(.75,.75);m.roughnessMap=d.r;m.roughness=1;}
  m.envMapIntensity=.6;PBRL.mats.push(m);return m;}
  catch(e){console.error('stdMat falhou:',e);return new THREE.MeshLambertMaterial({color:o.color!==undefined?o.color:0xffffff,vertexColors:!!o.vertexColors});}}
function pbrFromAlbedo(map){   // gera normal + rugosidade a partir da própria textura de albedo (estrada, chão, faixas)
  if(!map)return null;if(map.userData.pbr!==undefined)return map.userData.pbr;
  let res=null;try{const im=map.image;const w=im&&im.width,hh=im&&im.height;
    if(w&&hh&&w<=2048&&hh<=2048){const c=document.createElement('canvas');c.width=w;c.height=hh;const x=c.getContext('2d');x.drawImage(im,0,0);const src=x.getImageData(0,0,w,hh).data;
      let H=new Float32Array(w*hh);for(let i=0;i<w*hh;i++)H[i]=(.3*src[i*4]+.59*src[i*4+1]+.11*src[i*4+2])/255;
      const B=new Float32Array(w*hh);   // suaviza 3x3 (wrap) p/ não serrilhar a normal
      for(let y=0;y<hh;y++)for(let xx=0;xx<w;xx++){let a=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)a+=H[((y+dy+hh)%hh)*w+(xx+dx+w)%w];B[y*w+xx]=a/9;}
      const r=new Float32Array(w*hh);for(let i=0;i<w*hh;i++)r[i]=Math.max(.45,Math.min(1,.98-.3*H[i]));
      res={n:pbrTex(pbrNormalCanvas(B,w,hh,3.2),map),r:pbrTex(pbrGrayCanvas(r,w,hh),map)};}}catch(e){res=null;}
  map.userData.pbr=res;return res;}
function RM(o){   // material de pista/chão: Standard no PBR (recebe sombras, normal e rugosidade), Basic nos outros modos
  if(!PBR)return new THREE.MeshBasicMaterial(o);
  try{const m=stdMat(Object.assign({roughness:1},o));if(!m.isMeshStandardMaterial)return new THREE.MeshBasicMaterial(o);if(!o.color)m.color.setRGB(.8,.8,.8);
  if(o.map){const p=pbrFromAlbedo(o.map);if(p){m.normalMap=p.n;m.normalScale=new THREE.Vector2(.8,.8);m.roughnessMap=p.r;}}
  return m;}catch(e){console.error('RM falhou:',e);return new THREE.MeshBasicMaterial(o);}}
// ---------- ASFALTO: texturas do pacote "asphalt_02" (Poly Haven, CC0). O jogo continua desenhando as faixas; a base de asfalto vem da foto ----------
const ASPH=(()=>{const T=src=>{const im=new Image(),t=new THREE.Texture(im);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;t.minFilter=THREE.LinearMipmapLinearFilter;im.onload=()=>{t.needsUpdate=true;};im.src=src;return t;};
  return{diff:T("assets/img/asfalto-diff.webp"),nor:T("assets/img/asfalto-nor.webp"),rgh:T("assets/img/asfalto-rgh.webp")};})();
function asphaltize(m,su,sv){   // su/sv = repetições da foto por unidade de UV (a foto cobre ~6 m)
  try{const std=!!m.isMeshStandardMaterial;
    if(std){m.normalMap=ASPH.nor;m.normalScale=new THREE.Vector2(1.1,1.1);m.roughnessMap=ASPH.rgh;m.roughness=1;}
    m.onBeforeCompile=sh=>{
      sh.uniforms.mapA={value:ASPH.diff};sh.uniforms.uAsp={value:new THREE.Vector2(su,sv)};
      let f=sh.fragmentShader.replace('#include <map_fragment>',`
#ifdef USE_MAP
  vec4 mkT=texture2D(map,vUv);vec2 pa=vUv*uAsp;
  vec3 ph=mix(texture2D(mapA,pa).rgb,texture2D(mapA,pa.yx*.43+vec2(.31,.77)).rgb,.35)*.85;
  float mkM=smoothstep(.45,.62,dot(mkT.rgb,vec3(.3,.59,.11)));
  diffuseColor.rgb*=mix(ph,mkT.rgb,mkM);
#endif`);
      if(std)f=f.replace('texture2D( normalMap, vUv )','texture2D( normalMap, vUv*uAsp )').replace('texture2D( roughnessMap, vUv )','texture2D( roughnessMap, vUv*uAsp )');
      sh.fragmentShader='uniform sampler2D mapA;uniform vec2 uAsp;\n'+f;};
    m.customProgramCacheKey=()=>'asph'+(std?'S':'B');
  }catch(e){console.error('asphaltize falhou:',e);}
  return m;}

function pbrUV(g,sc){   // UV planar (eixo dominante da normal) em coordenadas do mundo, para os mapas de detalhe
  sc=sc||.55;const p=g.attributes.position,n=g.attributes.normal,uv=new Float32Array(p.count*2);
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),ax=Math.abs(n.getX(i)),ay=Math.abs(n.getY(i)),az=Math.abs(n.getZ(i));let u,v;
    if(ay>=ax&&ay>=az){u=x;v=z;}else if(ax>=az){u=z;v=y;}else{u=x;v=y;}uv[i*2]=u*sc;uv[i*2+1]=v*sc;}
  g.setAttribute('uv',new THREE.BufferAttribute(uv,2));}
function pbrEnv(){   // céu procedural -> PMREM -> iluminação ambiente e reflexos (IBL) nos materiais Standard
  try{const sc=new THREE.Scene(),g=new THREE.SphereGeometry(50,32,16),pos=g.attributes.position,col=new Float32Array(pos.count*3),sun=new THREE.Vector3(-30,60,20).normalize(),v=new THREE.Vector3();
    for(let i=0;i<pos.count;i++){v.fromBufferAttribute(pos,i).normalize();const h=v.y,t=Math.pow(Math.max(h,0),.55),sd=Math.max(v.dot(sun),0);
      let r=.78+(.30-.78)*t,gg=.86+(.52-.86)*t,b=.95+(1-.95)*t;if(h<0){r=.42;gg=.40;b=.36;}
      const gl=Math.pow(sd,40)*1.6+Math.pow(sd,6)*.25;col[i*3]=r+gl;col[i*3+1]=gg+gl*.85;col[i*3+2]=b+gl*.6;}
    g.setAttribute('color',new THREE.BufferAttribute(col,3));
    sc.add(new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide})));
    const pm=new THREE.PMREMGenerator(rd),rt=pm.fromScene(sc,.04);scene.environment=rt.texture;pm.dispose();}catch(e){console.warn('PBR env',e);}}
if(PBR)try{
  sunL.castShadow=true;sunL.shadow.mapSize.set(2048,2048);const sc_=sunL.shadow.camera;sc_.left=-52;sc_.right=52;sc_.top=52;sc_.bottom=-52;sc_.near=1;sc_.far=330;sc_.updateProjectionMatrix();
  sunL.shadow.bias=-.0005;sunL.shadow.normalBias=.4;sunL.shadow.radius=2.5;scene.add(sunL.target);pbrEnv();}catch(e){console.error('PBR sombras/IBL falharam:',e);}
function pbrFrame(){   // a cada quadro: a caixa de sombra do sol acompanha a câmera; materiais novos recebem sombra/normais
  try{pbrFrame0();}catch(e){if(!pbrFrame.e){pbrFrame.e=1;console.error('pbrFrame:',e);}}}
function pbrFrame0(){
  cam.getWorldPosition(_pbW);cam.getWorldDirection(_pbD);
  const sn=.75,tx=Math.round((_pbW.x+_pbD.x*30)/sn)*sn,tz=Math.round((_pbW.z+_pbD.z*30)/sn)*sn,ty=_pbW.y-2;
  sunL.target.position.set(tx,ty,tz);sunL.position.set(tx-66,ty+132,tz+44);sunL.target.updateMatrixWorld();
  if(scene.children.length!==PBRL.n){PBRL.n=scene.children.length;
    scene.traverse(o=>{if(!o.isMesh||o.isInstancedMesh)return;const m=o.material;if(!m||!m.isMeshStandardMaterial)return;const g=o.geometry;
      if(g&&g.attributes&&g.attributes.position&&!g.attributes.normal)g.computeVertexNormals();o.receiveShadow=true;});}}

const mc={},mat=c=>mc[c]||(mc[c]=PBR?stdMat({color:c,roughness:.85}):new THREE.MeshLambertMaterial({color:c}));
const BX=new THREE.BoxGeometry(1,1,1),CY=new THREE.CylinderGeometry(.5,.5,1,12),SPH=new THREE.SphereGeometry(.5,10,8);
function mk(g,p,c,w,h,d,x,y,z,rx,ry,rz){const m=new THREE.Mesh(g,mat(c));m.scale.set(w,h,d);m.position.set(x,y,z);m.rotation.set(rx||0,ry||0,rz||0);p.add(m);return m;}
const bx=(p,c,w,h,d,x,y,z,rx,ry,rz)=>mk(BX,p,c,w,h,d,x,y,z,rx,ry,rz);
const cy=(p,c,r,h,x,y,z,rx,ry,rz)=>mk(CY,p,c,r*2,h,r*2,x,y,z,rx,ry,rz);
const sph=(p,c,r,x,y,z)=>mk(SPH,p,c,r*2,r*2,r*2,x,y,z);

const TSZ=22,DIRT=[0,0.35,0.48,0.61,0.74,0.87,1,1,1,1,1,1,1,0.97,0.96,0.95,0.94,0.92,0.91,0.9,0.7,0.8,0.7,0.6,0.3,0,0];let dirtT=0;
// ---------- FASE 4: texturas de lama (Poly Haven, CC0) — pista (aerial_mud_1), chão (muddy_tracks), poças (brown_mud_03) e plantas rasteiras (celandine_01 + leipoldtia_schultzei) ----------
const MUDX=(()=>{const T=(src,rep,en)=>{const im=new Image(),t=new THREE.Texture(im);if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;t.minFilter=THREE.LinearMipmapLinearFilter;if(en){im.onload=()=>{t.needsUpdate=true;};im.src=src;}return t;};
  const on=LV===4||SB;   // fase 4 e sandbox (ambiente da fase 4) decodificam estas imagens; na fase 1 só o piso de terra (road/roadN/roadR) da rota alternativa
  const o={road:T("assets/img/lama-road.webp",1,on||LV===1),roadN:T("assets/img/lama-roadn.webp",1,on||LV===1),roadR:T("assets/img/lama-roadr.webp",1,on||LV===1),
    ground:T("assets/img/lama-ground.webp",1,on),pud:T("assets/img/lama-pud.webp",1,on),pudN:T("assets/img/lama-pudn.webp",1,on),pudR:T("assets/img/lama-pudr.webp",1,on),
    pln:T("assets/img/lama-pln.webp",0,on)};
  o.road.repeat.set(1.94,2.3);o.roadN.repeat.set(1.94,2.3);o.roadR.repeat.set(1.94,2.3);   // 13,6 m de largura / ~7 m por repetição; 16 m de comprimento por unidade de v
  return o;})();
// ---------- texturas do chão (fora da pista): grama com folhas/tufos e areia com grãos e ondulações (procedurais, repetíveis) ----------
function mkGroundTex(kind){
  const N=1024,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d');
  let sd=kind==='grass'?20241114:8675309;const R=()=>{sd=(Math.imul(sd,1664525)+1013904223)>>>0;return sd/4294967296;},rr=(a,b)=>a+R()*(b-a),pk=a=>a[Math.floor(R()*a.length)];
  const W=(x,y,r,fn)=>{for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){const ox=x+dx*N,oy=y+dy*N;if(ox<-r||ox>N+r||oy<-r||oy>N+r)continue;fn(ox,oy);}};
  if(kind==='grass'){
    g.fillStyle='#c5cab6';g.fillRect(0,0,N,N);
    for(let i=0;i<260;i++){const x=R()*N,y=R()*N,r=rr(40,130),col=pk(['rgba(244,240,200,.26)','rgba(176,206,160,.30)','rgba(250,255,238,.18)','rgba(150,190,130,.20)']);
      W(x,y,r,(ox,oy)=>{const gr=g.createRadialGradient(ox,oy,0,ox,oy,r);gr.addColorStop(0,col);gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(ox-r,oy-r,r*2,r*2);});}
    for(let i=0;i<14000;i++){g.fillStyle=pk(['rgba(255,255,240,.5)','rgba(150,175,130,.45)','rgba(205,225,185,.5)','rgba(120,150,100,.35)']);g.fillRect(Math.floor(R()*N),Math.floor(R()*N),pk([1,1,2]),pk([1,2]));}
    const blade=(x,y,len,ang,w,col)=>{const ca=Math.cos(ang),sa=Math.sin(ang),px=-sa*w*.5,py=ca*w*.5,bend=rr(-.28,.28)*len,mx=x+ca*len*.55-sa*bend,my=y+sa*len*.55+ca*bend,tx=x+ca*len-sa*bend*.5,ty=y+sa*len+ca*bend*.5;
      W(x,y,len+4,(ox,oy)=>{const dx=ox-x,dy=oy-y;g.fillStyle=col;g.beginPath();g.moveTo(x+px+dx,y+py+dy);g.quadraticCurveTo(mx+px*.6+dx,my+py*.6+dy,tx+dx,ty+dy);g.quadraticCurveTo(mx-px*.6+dx,my-py*.6+dy,x-px+dx,y-py+dy);g.closePath();g.fill();});};
    const DK=['#9db487','#a8bf93','#b3c89e','#94ad80'],MD=['#c4d8ae','#cfe2b8','#bcd3a6'],LT=['#f7fceb','#ecf6d4','#ffffee','#f1f8de'];
    for(let i=0;i<9000;i++)blade(R()*N,R()*N,rr(5,11),-Math.PI/2+rr(-.7,.7),rr(1.4,2.2),pk(i%3?MD:DK));
    for(let i=0;i<1500;i++){const x=R()*N,y=R()*N,n=Math.floor(rr(6,11));
      W(x,y,12,(ox,oy)=>{g.fillStyle='rgba(70,100,55,.26)';g.beginPath();g.ellipse(ox,oy+1,rr(5,8),rr(2,3.4),0,0,7);g.fill();});
      for(let k=0;k<n;k++)blade(x+rr(-3,3),y+rr(-1,2),rr(9,16),-Math.PI/2+rr(-.95,.95),rr(1.8,2.8),pk(DK));
      for(let k=0;k<n;k++)blade(x+rr(-3,3),y+rr(-1,2),rr(14,26),-Math.PI/2+rr(-.8,.8),rr(1.6,2.4),pk(k%2?MD:LT));}
    for(let i=0;i<3200;i++)blade(R()*N,R()*N,rr(8,16),-Math.PI/2+rr(-.6,.6),rr(1.3,2),pk(LT));
  }else{
    const im=g.createImageData(N,N),d=im.data,T=Math.PI*2;
    for(let y=0;y<N;y++){const v=y/N;for(let x=0;x<N;x++){const u=x/N,
      dune=Math.sin(T*(2*u+v)+1.3*Math.sin(T*3*v))*.5+Math.sin(T*(3*v-u)+.7)*.5,
      ph=T*(5*u+2*v)+1.6*Math.sin(T*3*v)+1.1*Math.sin(T*2*u+1.3),rip=Math.sin(ph),
      ph2=T*(15*u-4*v)+.9*Math.sin(T*5*u),rip2=Math.sin(ph2);
      let k=1+.04*dune+.06*rip+.025*rip2+(R()-.5)*.15;const q=R();if(q<.012)k*=.72;else if(q>.985)k*=1.09;
      const o=(y*N+x)*4;d[o]=Math.min(255,(214+4*dune)*k);d[o+1]=Math.min(255,(181+1*dune)*k);d[o+2]=Math.min(255,(128-4*dune)*k);d[o+3]=255;}}
    g.putImageData(im,0,0);
    for(let i=0;i<90;i++){const x=R()*N,y=R()*N,rx=rr(1.5,3.6),ry=rr(1,2.4),a=R()*3,col=pk(['rgba(120,92,62,.55)','rgba(150,118,84,.5)','rgba(98,76,54,.5)','rgba(235,222,196,.55)']);
      W(x,y,6,(ox,oy)=>{g.fillStyle=col;g.beginPath();g.ellipse(ox,oy,rx,ry,a,0,7);g.fill();g.fillStyle='rgba(255,245,220,.35)';g.fillRect(ox-1,oy-1,1,1);});}
  }
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=8;
  if(kind==='grass'){const LS=new Image();LS.onload=()=>{try{
    const RC=[[0,0,20,128],[22,0,25,128],[49,0,14,128],[65,0,14,128],[81,0,29,128],[112,0,17,128],[131,0,26,128],[159,0,31,128],[192,0,31,128]];
    const mk=ov=>{const k=document.createElement('canvas');k.width=LS.width;k.height=LS.height;const q=k.getContext('2d');q.drawImage(LS,0,0);if(ov){q.globalCompositeOperation='source-atop';q.fillStyle=ov;q.fillRect(0,0,k.width,k.height);}return k;};
    const SV=[mk(0),mk('rgba(236,246,196,.28)'),mk('rgba(255,255,224,.48)'),mk('rgba(28,50,16,.4)')];
    const leaf=(x,y,len,ang,col,dry)=>{const r=dry?RC[7+Math.floor(R()*2)]:RC[Math.floor(R()*7)],w=r[2]*(len/r[3])*rr(.9,1.3);
      W(x,y,len+4,(ox,oy)=>{g.save();g.translate(ox,oy);g.rotate(ang+Math.PI/2);g.drawImage(col,r[0],r[1],r[2],r[3],-w/2,-len,w,len);g.restore();});};
    // touceiras de folhas reais (pacote grass_medium) com sombra, e folhas soltas deitadas em todas as direções
    for(let i=0;i<900;i++){const x=R()*N,y=R()*N,n=Math.floor(rr(5,10));
      W(x,y,14,(ox,oy)=>{g.fillStyle='rgba(34,56,24,.36)';g.beginPath();g.ellipse(ox,oy+1,rr(5,9),rr(2,3.6),0,0,7);g.fill();});
      for(let k=0;k<n;k++)leaf(x+rr(-3,3),y+rr(-1,2),rr(24,56),-Math.PI/2+rr(-1,1),SV[R()<.6?0:R()<.8?3:1],R()<.06);}
    for(let i=0;i<2600;i++)leaf(R()*N,R()*N,rr(14,32),R()*6.283,SV[R()<.55?0:R()<.7?3:R()<.9?1:2],R()<.05);
    t.needsUpdate=true;}catch(e){}};
    LS.src='assets/img/chao-grama.png';}
  return t;
}
const dirtTex=LV===4?MUDX.ground:mkGroundTex('sand');
const gU={uMix:{value:0},uWet:{value:0},uDS:{value:LV===4?5.5:1},mapD:{value:dirtTex}};
const grassTex=mkGroundTex('grass');
const gmat=new THREE.MeshLambertMaterial({color:ZC[0].gr,map:grassTex,side:THREE.DoubleSide});
gmat.onBeforeCompile=sh=>{sh.uniforms.uMix=gU.uMix;sh.uniforms.uWet=gU.uWet;sh.uniforms.mapD=gU.mapD;sh.uniforms.uDS=gU.uDS;sh.fragmentShader='uniform float uMix,uWet,uDS;uniform sampler2D mapD;\nfloat gh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}\nfloat gn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(gh(i),gh(i+vec2(1.,0.)),f.x),mix(gh(i+vec2(0.,1.)),gh(i+vec2(1.,1.)),f.x),f.y);}\n'+sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\nfloat mn=gn(vUv*.8)*.6+gn(vUv*2.3)*.4;diffuseColor.rgb*=.77*(.9+.2*mn);vec3 dcol=mix(texture2D(mapD,vUv*uDS).rgb,texture2D(mapD,vUv.yx*uDS*.37+.5).rgb,uDS>1.5?.3:0.)*(.94+.12*mn)*(1.-.18*uWet);float n2=(gn(vUv*.7+7.3)*.65+gn(vUv*1.9+3.1)*.35-.5)*1.7+.5;float mm=clamp((uMix-n2)*8.+.5,0.,1.)*smoothstep(0.,.06,uMix);diffuseColor.rgb=mix(diffuseColor.rgb,dcol,mm);');};
const GW=SB?9000:2800,GL=L+2800+(SB?3600:0),gpg=new THREE.PlaneGeometry(GW,GL);{const uv=gpg.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*GW/TSZ,uv.getY(i)*GL/TSZ);}
const ground=new THREE.Mesh(gpg,gmat);if(PBR)ground.receiveShadow=true;
ground.rotation.x=-Math.PI/2;ground.position.set(0,-1,-L/2+(SB?1800:0));scene.add(ground);
function buildGroundMesh(){if(LV===3){strip3();return;}const pos=[],uvs=[],idx=[],n=Math.floor((L+520+180)/6),LT=LV===5?[-1400,-700,-460,-300,-200,-130,-90,-45,0,45,90,130,200,300,460,700,1400]:[-700,-460,-300,-200,-130,-90,-45,0,45,90,130,200,300,460,700],m=LT.length,wg=a=>LV===5?1:a<=70?1:a>=220?0:(()=>{const x=(a-70)/150;return 1-x*x*(3-2*x);})();
  for(let i=0;i<=n;i++){const s=-180+i*6;for(const lt of LT){const p=trackO(s,lt);pos.push(p.x,-1+(p.y-hillH(s,lt)+1)*wg(Math.abs(lt))-.12+(SB?sbHillH(s,lt):0),p.z);uvs.push(lt/TSZ,s/TSZ);}
    if(i<n){const k=i*m;for(let j2=0;j2<m-1;j2++)idx.push(k+j2,k+j2+1,k+j2+m,k+j2+1,k+j2+m+1,k+j2+m);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));g.setIndex(idx);g.computeVertexNormals();
  scene.add(new THREE.Mesh(g,ground.material));}
if(!SB)buildGroundMesh();   // no sandbox, só depois que 11b-ruas-acesso.js planejar ruas/morros (chamada em buildScenery, 12-cenario-composicao.js), senão o relevo nasceria sem os morros novos
const sea=new THREE.Mesh(new THREE.PlaneGeometry(1300,2300),new THREE.MeshLambertMaterial({color:0x3d93c9}));
sea.rotation.x=-Math.PI/2;sea.position.set(-700,-.02,-950);scene.add(sea);
(function(){
  const c=document.createElement('canvas');c.width=512;c.height=1024;const g=c.getContext('2d');g.scale(4,4);
  g.fillStyle='#3b3b40';g.fillRect(0,0,128,256);
  for(let i=0;i<900;i++){g.fillStyle=`rgba(${Math.random()<.5?255:0},${Math.random()<.5?255:0},0,.04)`;g.fillRect(Math.random()*128,Math.random()*256,2,2);}
  g.fillStyle='#fff';g.fillRect(4,0,4,256);g.fillRect(120,0,4,256);
  g.fillStyle='#ffffffcc';[43,85].forEach(x=>{for(let y=0;y<256;y+=64)g.fillRect(x-2,y,4,32);});
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;
  const dc=document.createElement('canvas');dc.width=64;dc.height=128;const dg=dc.getContext('2d');
  dg.fillStyle='#9a7a52';dg.fillRect(0,0,64,128);
  for(let i=0;i<500;i++){dg.fillStyle=Math.random()<.5?'#8a6a44':'#ac8c62';dg.fillRect(Math.random()*64,Math.random()*128,2,2);}
  dg.fillStyle='#7d5f3c';dg.fillRect(16,0,6,128);dg.fillRect(42,0,6,128);
  const dt=new THREE.CanvasTexture(dc);dt.wrapS=dt.wrapT=THREE.RepeatWrapping;
  const rib=(s0,s1,ed,mt,T)=>{const pos=[],uv=[],idx=[],n=Math.ceil((s1-s0)/4);
    for(let i=0;i<=n;i++){const s=Math.min(s1,s0+i*4),e=ed(s),p=(T||trackO)(s,e[0]),q=(T||trackO)(s,e[1]);pos.push(p.x,p.y,p.z,q.x,q.y,q.z);uv.push(0,s/16,1,s/16);if(i<n){const k=i*2;idx.push(k,k+1,k+2,k+1,k+3,k+2);}}
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(idx);scene.add(new THREE.Mesh(geo,mt));};
  const po={side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2};
  const m1=asphaltize(RM(Object.assign({map:t},po)),4.7,2.7),m2=RM(Object.assign({map:dt},po));TINTM.push(m1,m2);
  const mdc=document.createElement('canvas');mdc.width=128;mdc.height=256;const mdg=mdc.getContext('2d');mdg.fillStyle='#6a4a2e';mdg.fillRect(0,0,128,256);
  for(let i=0;i<1400;i++){mdg.fillStyle=Math.random()<.5?'#5a3e26':'#7a5838';mdg.fillRect(Math.random()*128,Math.random()*256,2+Math.random()*3,2);}
  for(const x of[34,94]){const gr=mdg.createLinearGradient(x-14,0,x+14,0);gr.addColorStop(0,'rgba(40,26,16,0)');gr.addColorStop(.5,'rgba(36,24,14,.85)');gr.addColorStop(1,'rgba(40,26,16,0)');mdg.fillStyle=gr;mdg.fillRect(x-14,0,28,256);mdg.fillStyle='rgba(150,120,90,.35)';mdg.fillRect(x-1,0,2,256);}
  for(let i=0;i<9;i++){const x=10+Math.random()*108,y=Math.random()*256,rx=8+Math.random()*14,ry=14+Math.random()*26,gr=mdg.createRadialGradient(x,y,1,x,y,ry);gr.addColorStop(0,'rgba(48,34,22,.9)');gr.addColorStop(1,'rgba(48,34,22,0)');mdg.fillStyle=gr;mdg.save();mdg.translate(x,y);mdg.scale(rx/ry,1);mdg.translate(-x,-y);mdg.beginPath();mdg.arc(x,y,ry,0,7);mdg.fill();mdg.restore();}
  mdg.fillStyle='rgba(70,60,30,.55)';mdg.fillRect(0,0,6,256);mdg.fillRect(122,0,6,256);
  const mudT=LV===4?MUDX.road:new THREE.CanvasTexture(mdc);mudT.wrapS=mudT.wrapT=THREE.RepeatWrapping;mudT.anisotropy=8;const mudM=RM(Object.assign({map:mudT},po));
  if(LV===4&&mudM.isMeshStandardMaterial){mudM.normalMap=MUDX.roadN;mudM.normalScale=new THREE.Vector2(1.2,1.2);mudM.roughnessMap=MUDX.roadR;mudM.roughness=1;}
  TINTM.push(mudM);
  // fase 1: piso da rota alternativa = terra da fase off road (foto) com manchas de grama; se algo falhar, cai no piso de terra antigo
  const mAlt=(()=>{if(LV!==1)return m2;try{
    const dc4=document.createElement('canvas');dc4.width=dc4.height=4;const dg4=dc4.getContext('2d');dg4.fillStyle='#fff';dg4.fillRect(0,0,4,4);
    const m=RM(Object.assign({map:new THREE.CanvasTexture(dc4)},po)),std=!!m.isMeshStandardMaterial;
    if(std){m.normalMap=MUDX.roadN;m.normalScale=new THREE.Vector2(1.1,1.1);m.roughnessMap=MUDX.roadR;m.roughness=1;}
    m.onBeforeCompile=sh=>{
      sh.uniforms.mapM={value:MUDX.road};sh.uniforms.mapG={value:grassTex};sh.uniforms.uGC={value:gmat.color};
      let f=sh.fragmentShader.replace('#include <map_fragment>',`
#ifdef USE_MAP
  vec2 q=vUv;float ed=abs(q.x-.5)*2.;
  float gm=ah2(vec2(q.x*3.4,q.y*.9))*.62+ah2(vec2(q.x*8.,q.y*2.6)+4.1)*.38+.22*ed*ed*ed-.04;
  float gk=smoothstep(.60,.70,gm);
  vec3 mud=mix(texture2D(mapM,q*vec2(2.4,2.3)).rgb,texture2D(mapM,q.yx*vec2(.9,1.1)+vec2(.31,.77)).rgb,.3);
  vec3 grs=texture2D(mapG,q*vec2(1.3,1.)).rgb*uGC*.95;
  diffuseColor.rgb*=mix(mud,grs,gk);
#endif`);
      if(std)f=f.replace('texture2D( normalMap, vUv )','texture2D( normalMap, vUv*vec2(2.4,2.3) )').replace('texture2D( roughnessMap, vUv )','texture2D( roughnessMap, vUv*vec2(2.4,2.3) )');
      sh.fragmentShader='uniform sampler2D mapM,mapG;uniform vec3 uGC;\nfloat ah1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}\nfloat ah2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ah1(i),ah1(i+vec2(1.,0.)),f.x),mix(ah1(i+vec2(0.,1.)),ah1(i+vec2(1.,1.)),f.x),f.y);}\n'+f;};
    m.customProgramCacheKey=()=>'altr'+(std?'S':'B');
    TINTM.push(m);return m;}catch(e){console.error('piso da rota alternativa:',e);return m2;}})();
  // fase 1: malhas dos morros (mesmo material do chão; a altura vem de hillH via trackO)
  const mkHill=(sA,sB,latsOf,m)=>{const pos=[],uvs=[],idx=[],n=Math.max(1,Math.ceil((sB-sA)/3));
    for(let i=0;i<=n;i++){const s=sA+(sB-sA)*i/n;for(const lt of latsOf(s)){const p=trackO(s,lt);pos.push(p.x,p.y,p.z);uvs.push(lt/TSZ,s/TSZ);}
      if(i<n){const k=i*m;for(let j=0;j<m-1;j++)idx.push(k+j,k+j+1,k+j+m,k+j+1,k+j+m+1,k+j+m);}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));g.setIndex(idx);g.computeVertexNormals();
    scene.add(new THREE.Mesh(g,ground.material));};
  let cur=-UOFF;
  FORKS.forEach(([a,b])=>{let sa=a,sb=b;while(fork(sa)<.5957)sa++;while(fork(sb)<.5957)sb--;
    if(HILLON)try{
      mkHill(sa,sb,s=>{const w=Math.max(0,23.5*fork(s)-14);return Array.from({length:15},(_,j)=>-w+2*w*j/14);},15);          // morro central
      let ca=a,cb=b;while(fork(ca)<.04)ca++;while(fork(cb)<.04)cb--;
      mkHill(ca,cb,s=>{const c=-(19+12.5*fork(s));return Array.from({length:9},(_,j)=>c-3.4+6.8*j/8);},9);                    // morro do canteiro
    }catch(e){console.error('morros dos atalhos:',e);}
    rib(cur,sa,s=>{const f=fork(s);return[-(RW+12.5*f),RW+12.5*f];},m1);
    rib(sa,sb,s=>{const f=fork(s);return[-(RW+12.5*f),Math.min(0,14-23.5*f)];},mAlt);
    rib(sa,sb,s=>{const f=fork(s);return[Math.max(0,23.5*f-14),RW+12.5*f];},m1);
    cur=sb;});
  if(LV!==5)rib(cur,LU,s=>{const f=fork(s);return[-(RW+12.5*f),RW+12.5*f];},LV===4?mudM:m1);
  if(LV<3){
  // pista contrária: agora com a mesma largura (28 m) da principal, pois na volta ela vira a pista da corrida
  rib(-UOFF,UB,s=>{const f=fork(s),eL=-(RW+12.5*f);return[eL-36,eL-8];},m1);
  // retorno em U + curva em S que leva à pista de volta (percorridos no sistema S da corrida)
  rib(LU,SUB,s=>[-14,14],m1,track);
  // acostamento pavimentado ao lado da pista de volta em Salvador (ali o terreno fica abaixo do mar)
  {const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.fillStyle='#8d8c86';g.fillRect(0,0,64,64);
    for(let i=0;i<500;i++){g.fillStyle=Math.random()<.5?'#7d7c76':'#9d9c95';g.fillRect(Math.random()*64,Math.random()*64,2,2);}
    g.fillStyle='#e8e4d0';g.fillRect(0,0,3,64);
    const tx=new THREE.CanvasTexture(c);tx.wrapS=tx.wrapT=THREE.RepeatWrapping;const msh=RM(Object.assign({map:tx},po));TINTM.push(msh);
    rib(-UOFF-20,150,s=>{const f=fork(s),eL=-(RW+12.5*f)-36;return[eL-26,eL];},msh);}
  }
})();
function at(s,lat,fn){const t=trackO(s,lat),g=new THREE.Group();g.position.set(t.x,t.y,t.z);g.rotation.y=-t.ph;scene.add(g);fn(g,Math.sign(lat)||1);return g;}

const GANT=[];
function gantry(s,text,c1,c2,fs,ret){if(!ret&&s>0&&!/ATALHO|CHEGADA|RETORNO|LIMITE|LARGADA/.test(text))GANT.push([s,text,c1,c2,fs]);at(s,ret?retLat(s):0,g=>{
  bx(g,0x555555,.6,9,.6,-15.5,4.5,0);bx(g,0x555555,.6,9,.6,15.5,4.5,0);bx(g,0x333333,32,3.4,.5,0,8.4,0);
  const c=document.createElement('canvas');c.width=512;c.height=96;const x=c.getContext('2d');
  x.fillStyle=c1;x.fillRect(0,0,512,96);x.strokeStyle='#fff';x.lineWidth=6;x.strokeRect(4,4,504,88);
  x.fillStyle=c2;x.font='bold '+(fs||44)+'px monospace';x.textAlign='center';x.textBaseline='middle';x.fillText(text,256,50);
  const p=new THREE.Mesh(new THREE.PlaneGeometry(31.4,3.2),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c)}));p.position.set(0,8.4,ret?-.3:.3);if(ret)p.rotation.y=Math.PI;g.add(p);});}
if(LV<3)gantry(L,'RETORNO','#111','#fff',40);if(LV<3){gantry(L+95,'RETORNO EM U - 280 m','#a11d1d','#fff',32);gantry(LU-45,'RETORNO EM U ◀','#a11d1d','#fff',36);}
if(!SB)at(LV>=3?L:UFIN,LV>=3?0:-36,g=>{const c=document.createElement('canvas');c.width=16;c.height=4;const x=c.getContext('2d');
  for(let i=0;i<16;i++)for(let j=0;j<4;j++){x.fillStyle=(i+j)%2?'#fff':'#111';x.fillRect(i,j,1,1);}
  const t=new THREE.CanvasTexture(c);t.magFilter=THREE.NearestFilter;
  const m=new THREE.Mesh(new THREE.PlaneGeometry(RW*2,3),new THREE.MeshBasicMaterial({map:t}));m.rotation.x=-Math.PI/2;m.position.y=.03;g.add(m);});
