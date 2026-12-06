/* Motor Run — carros NPC (modelos low-poly texturizados)
   (módulo de script clássico: compartilha o escopo global com os demais; ordem de carga em js/carregador.js) */
/* ===== Carros NPC (modelos low-poly texturizados enviados pelo usuário) ===== */
const NPCC={g:{},tx:{},wt:null};
function npcDec(b,A){const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return new A(u.buffer);}
function npcTex(src){const im=new Image(),t=new THREE.Texture(im);t.flipY=false;t.anisotropy=4;im.onload=()=>{t.needsUpdate=true;};im.src=src;return t;}
function npcGeo(d){ // d: {t:{p,u},s:{p,c}} -> {t:BufferGeometry|null,s:BufferGeometry|null}
  const r={t:null,s:null};
  if(d.t){const p=npcDec(d.t.p,Int16Array),u=d.t.u?npcDec(d.t.u,Uint16Array):new Uint16Array(p.length/3*2).fill(32768),P=new Float32Array(p.length),U=new Float32Array(u.length);
    for(let i=0;i<p.length;i++)P[i]=p[i]/6000;for(let i=0;i<u.length;i++)U[i]=u[i]/65535;
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('uv',new THREE.BufferAttribute(U,2));g.computeVertexNormals();r.t=g;}
  if(d.s){const p=npcDec(d.s.p,Int16Array),c=npcDec(d.s.c,Uint8Array),P=new Float32Array(p.length),C=new Float32Array(c.length);
    for(let i=0;i<p.length;i++)P[i]=p[i]/6000;if(d.s.m)for(let i=0;i<p.length;i+=3){P[i]=-P[i];P[i+2]=-P[i+2];}for(let i=0;i<c.length;i++)C[i]=c[i]/255;
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('color',new THREE.BufferAttribute(C,3));g.computeVertexNormals();r.s=g;}
  return r;}
function npcModel(t){
  if(NPCC.g[t])return NPCC.g[t];const M=NPCM[t];
  const o={body:npcGeo(M.body),wh:M.wh.map(w=>({c:w.c,r:w.r,g:npcGeo(w)})),tex:M.tex.map(npcTex),len:M.len,lamps:M.lamps};
  return NPCC.g[t]=o;}
function makeNpcCar(sp){
  const t0=sp.t;if(t0==='escort'&&sp.x3===undefined)sp.x3=Math.random()<.5;const t=(t0==='escort'&&sp.x3)?'xr3':t0,m=npcModel(t),SK=t0==='kombi'?SUSC.kombi:SUSC.car,g=new THREE.Group(),body=new THREE.Group(),sus=new THREE.Group(),whl=new THREE.Group();
  sus.position.y=SK.pv;body.position.y=-SK.pv;sus.add(body);g.add(sus);g.add(whl);
  const vi=((sp.ci|0)+(sp.ki|0)*3)%m.tex.length;
  if(!NPCC.tm)NPCC.tm={};
  const tm=(k,tx)=>NPCC.tm[k]||(NPCC.tm[k]=new THREE.MeshLambertMaterial({map:tx}));
  if(m.body.t)body.add(new THREE.Mesh(m.body.t,tm(t+vi,m.tex[vi])));
  if(m.body.s)body.add(new THREE.Mesh(m.body.s,V3C.det));
  if(!NPCC.wt)NPCC.wt=npcTex(NPCW);
  const wm=tm('w',NPCC.wt),wheels=[];
  for(const w of m.wh){const grp=new THREE.Group();
    if(w.g.t)grp.add(new THREE.Mesh(w.g.t,wm));if(w.g.s)grp.add(new THREE.Mesh(w.g.s,V3C.det));
    grp.position.set(w.c[0],w.c[1],w.c[2]);grp.userData.r=w.r;whl.add(grp);wheels.push(grp);}
  return{group:g,body,sus,SK,wheels,lamps:m.lamps,car:true,rm:null,sw:null,eye:null,solidMat:null};}
function makeVeh3D(sp){
  if(sp.car&&NPCM[sp.t])return makeNpcCar(sp);
  const car=sp.car,T=v3tmpl(car,car?sp.t:sp.bt),sgW=V3G.wsg(car,car?sp.t:sp.bt),g=new THREE.Group(),body=new THREE.Group(),sus=new THREE.Group(),whl=new THREE.Group(),
        SK=car?(sp.t==='kombi'?SUSC.kombi:SUSC.car):SUSC.bike;
  body.scale.setScalar(T.S);whl.scale.setScalar(T.S);sus.position.y=SK.pv;body.position.y=-SK.pv;sus.add(body);g.add(sus);g.add(whl);   // carroceria (suspensa) e rodas (no chão) separadas
  const paint=car?(CCOL[sp.ci]?v3hex(CCOL[sp.ci]):0x9b1f1f):v3hex(sp.b),
        shirt=car?v3hex(CSHIRT[sp.si<0?0:sp.si]):v3hex(sp.sh),helm=car?0:v3hex(sp.h),
        sk=CSKIN[sp.ki||0]||1,skin=((Math.min(255,185*sk)|0)<<16)|((Math.min(255,133*sk)|0)<<8)|(Math.min(255,99*sk)|0);
  const sMat=V3C.det;
  const 
        solid=v3mesh([[T.T.paint,v3rgb(paint)],[T.T.shirt,v3rgb(shirt)],[T.T.skin,v3rgb(skin)],[T.T.helm,v3rgb(helm||paint)],[T.T.det,null],[T.T.liner,null]],sMat,T,'s');
  if(solid)body.add(solid);
  if(!car&&T.rd&&PED3D.ready&&PED3D.base){try{const rg=pedRider(sp,T.rd,shirt,helm);if(rg)body.add(rg);}catch(e){console.warn(e);}}
  const rm=null,sw=null;
  const gl=v3mesh([[T.T.glass,null]],V3C.glass);if(gl){gl.renderOrder=2;body.add(gl);}
  const lp=v3mesh([[T.T.lampR,v3rgb(0xd2261a)],[T.T.lampF,v3rgb(0xf4ecd2)]],V3C.lamp);if(lp)body.add(lp);
  const wheels=[];
  for(const w of T.W){const m=new THREE.Mesh(v3wheel(w.r,w.w,sgW,w.st),V3C.det);m.position.set(w.x,w.y,w.z);m.userData.r=w.r*T.S;whl.add(m);wheels.push(m);}
  return{group:g,body,sus,SK,wheels,lamps:T.lamps,car,rm,sw,eye:null,solidMat:null};}
const _v3p=new THREE.Vector3(),_v3q=new THREE.Vector3();
function lampsOn3D(LS,o,nl){
  const b=o.m3.body;o.g.updateMatrixWorld(true);const e=b.matrixWorld.elements,
    rear=(e[8]*(cam.position.x-e[12])+e[9]*(cam.position.y-e[13])+e[10]*(cam.position.z-e[14]))>0,
    pts=rear?o.m3.lamps.r:o.m3.lamps.f,car=o.m3.car;
  for(let k=0;k<2;k++){const sp=LS.l[k];
    if(k<pts.length){_v3p.set(pts[k][0],pts[k][1],pts[k][2]);b.localToWorld(_v3p);
      _v3q.copy(cam.position).sub(_v3p).normalize().multiplyScalar(.25);_v3p.add(_v3q);sp.position.copy(_v3p);
      const z=(rear?.8:1.25)*(car?1:.6);sp.scale.set(z,z,1);sp.material.color.setHex(rear?0xff2a1a:0xfff0c8);sp.material.opacity=nl*(rear?.95:1);sp.visible=true;}
    else sp.visible=false;}}
// posição/atitude do modelo: guinada, inclinação da pista e rolagem; rodas giram conforme a velocidade
function v3Pose(o,yaw,pitch,roll,dt){
  o.g.rotation.set(pitch,-yaw,roll,'YXZ');
  if(dt>0){const ds=o.v*dt;for(const w of o.m3.wheels)w.rotation.x-=ds/w.userData.r;
    const m=o.m3;
    if(m.sus){const S=o.su||(o.su=susNew());
      if(!o.g.visible)S.ok=0;   // fora de vista: ressincroniza quando voltar
      else{susStep(S,m.SK,dt,o.g.position.y,yaw,Math.abs(o.v||0),pitch,.3+(o.s!==undefined?roughAt(o.s):0));
        m.sus.position.y=m.SK.pv+S.h;m.sus.rotation.set(S.p,0,S.r);}}}}

const onc=[];
for(let i=0;i<14;i++){const car=Math.random()<.72;onc.push({g:null,sd:null,views:null,vk:'',car,v:rnd(24,38),s:rnd(80,1500),lane:pick([-4.5,4.5]),wp:Math.random()*3,
  sp:{car,t:pick(['fusca','uno','kombi','escort','kadett']),ci:Math.floor(Math.random()*9),ri:0,si:Math.floor(Math.random()*6),ki:Math.floor(Math.random()*3),b:pick(['#2b4fd9','#1f8f4a','#e8c42b','#555555','#d9362b']),sh:pick(['#d9362b','#2b7fd9','#eeeeee','#e8c42b']),h:pick(['#2b4fd9','#d9362b','#eeeeee','#222222']),bt:pick(['moto','cb500','biz','hayabusa'])}});}
function buildOnc(){
  onc.forEach(o=>{
    const s=o.sp,m=makeVeh3D(s);o.m3=m;o.g=m.group;scene.add(o.g);
    const sd=new THREE.Mesh(OSG,OSM);sd.rotation.x=-Math.PI/2;sd.scale.set(s.car?(s.t==='kombi'?1.45:1.3):.6,s.car?(s.t==='kombi'?2.8:2.4):1.5,1);scene.add(sd);o.sd=sd;
  });
}
function buildOpps(){
  opps.forEach(o=>{
    const s=o.sp,m=makeVeh3D(s);o.m3=m;o.g=m.group;o.views=null;o.vk='';scene.add(o.g);
    const sd=new THREE.Mesh(OSG,OSM);sd.rotation.x=-Math.PI/2;sd.scale.set(s.car?(s.t==='kombi'?1.45:1.3):.6,s.car?(s.t==='kombi'?2.8:2.4):1.5,1);scene.add(sd);o.sd=sd;
  });
}
function viewFor(th,r34){
  const a=Math.abs(th);
  if(a<.14)return['rear',0];
  if(a<.62)return['rear34a',th>0?1:0];
  if(r34&&a<1.15)return['r34',th>0?0:1];
  if(a<1.85)return['rear34b',th>0?1:0];
  if(a<2.6)return['front34',th<0?1:0];
  return['front',0];
}
function setView(nm,fl){const bst=TEXB&&P.boost>0,v=(bst?TEXB:TEX)[nm+fl],kk=nm+fl+(bst?'B':'');if(!v||pSpr.userData.k===kk)return;pSpr.userData.k=kk;pSpr.material.map=v.t;pSpr.userData.bw=v.w*K;pSpr.userData.bh=v.h*K;pSpr.scale.set(v.w*K,v.h*K,1);}
