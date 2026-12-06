/* Motor Run — carros adversários, frame loop e startGame
   (módulo de script clássico: compartilha o escopo global com os demais; ordem de carga em js/carregador.js) */
// ---------- carros adversários: o sprite acompanha o relevo real da pista (rodas sempre no chão) ----------
const BN=12;
function mkBoard(map){
  const g=new THREE.BufferGeometry(),n=(BN+1)*2,uv=new Float32Array(n*2),idx=[];
  g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));
  for(let i=0;i<=BN;i++){uv[i*2]=i/BN;uv[i*2+1]=0;uv[(BN+1+i)*2]=i/BN;uv[(BN+1+i)*2+1]=1;}
  for(let i=0;i<BN;i++){const a=i,b=i+1,c=BN+1+i,d=BN+2+i;idx.push(a,b,d,a,d,c);}
  g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setIndex(idx);
  const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map,alphaTest:.5,side:THREE.DoubleSide}));m.frustumCulled=false;scene.add(m);return m;
}
function attachBoard(o){o.bb=mkBoard(o.g.material.map);o.g.material.visible=false;o.bw=mkBoard(o.gw.material.map);o.gw.material.visible=false;}
// Contato real do pneu com a pista. O "wh" do atlas marca só o ARO (cy+ry): o pneu desce de 6 a 17 px além dele,
// então usar cy+ry como linha do chão enterrava o pneu na pista nas vistas 3/4 e laterais. Aqui a base do pneu é lida
// do alpha do próprio recorte (uma vez por atlas/carro/vista, em cache) em vez de confiar no aro.
const TLC={};
function tireContacts(V,kind){
  const key=V.ck+kind;if(TLC[key])return TLC[key];
  const wl=V.wh[kind]||[],out=[];
  if(wl.length){
    const src=V.base[kind],w=src.width,h=src.height,d=src.getContext('2d').getImageData(0,0,w,h).data;
    for(const[cx,cy,rx,ry]of wl){let best=0;
      for(const k of[-.45,-.2,0,.2,.45]){
        const x=Math.round(cx+k*rx);if(x<0||x>=w)continue;
        let y=Math.floor(cy);if(y>=h||d[(y*w+x)*4+3]<=20)continue;
        const lim=Math.min(h-1,Math.floor(cy+ry*1.7));
        while(y<lim&&d[((y+1)*w+x)*4+3]>20)y++;
        if(y+1>best)best=y+1;}
      if(best)out.push([cx,best]);}
  }
  return TLC[key]=out;
}
// âncora vertical do sprite do jogador (fração da altura, de baixo p/ cima): o pneu mais baixo toca a pista, sem afundar nem flutuar
function contactV(V,nm){
  const kind=KIND[nm][0];if(kind==='back'||kind==='front')return 0;
  const c=tireContacts(V,kind);if(!c.length)return 0;
  let m=0;for(const p of c)if(p[1]>m)m=p[1];
  const h=V.base[kind].height;return Math.max(0,(h-m)/h);
}
function groundLine(o){
  const nm=o.vk?o.vk.slice(0,-1):'';if(!o.views||!KIND[nm])return null;
  o.glc=o.glc||{};if(o.glc[nm])return o.glc[nm];
  const[kind,flip]=KIND[nm],src=o.views.base[kind],w=src.width,h=src.height,wl=o.views.wh[kind]||[],pts=[];
  if(kind==='back'||kind==='front')wl.forEach(([x0,y0,x1,y1])=>pts.push([(x0+x1)/2,y1]));else tireContacts(o.views,kind).forEach(([cx,yb])=>pts.push([flip?w-cx:cx,yb]));
  pts.sort((a,b)=>a[0]-b[0]);const gl=[];
  for(let i=0;i<=BN;i++){const X=i/BN*w;let y=h;
    if(pts.length){if(X<=pts[0][0])y=pts[0][1];else if(X>=pts[pts.length-1][0])y=pts[pts.length-1][1];else for(let k=0;k<pts.length-1;k++)if(X<=pts[k+1][0]){const t=(X-pts[k][0])/Math.max(1,pts[k+1][0]-pts[k][0]);y=pts[k][1]+(pts[k+1][1]-pts[k][1])*t;break;}}
    gl.push(Math.min(h,y));}
  return o.glc[nm]={gl,h};
}
function boardFill(b,spr,ys,rx,rz,W,H,a,G){
  const p=b.geometry.attributes.position.array,sa=Math.sin(a||0),ax=spr.position.x,ay=spr.position.y,az=spr.position.z;
  for(let i=0;i<=BN;i++){const x=(i/BN-.5)*W,bx=ax+rx*x,bz=az+rz*x,by=ay+ys[i]+(G?(G.gl[i]-G.h)*H/G.h:0)+.02,j=i*3,k=(BN+1+i)*3;
    p[j]=bx;p[j+1]=by;p[j+2]=bz;p[k]=bx-rx*sa*H;p[k+1]=by+H;p[k+2]=bz-rz*sa*H;}
  b.geometry.attributes.position.needsUpdate=true;
  const mt=spr.material;if(b.material.map!==mt.map)b.material.map=mt.map;b.material.color.copy(mt.color);b.visible=spr.visible;
}
function boardsUpdate(){
  cam.updateMatrixWorld();
  const e=cam.matrixWorld.elements;let rx=e[0],rz=e[2];const rl=Math.hypot(rx,rz)||1;rx/=rl;rz/=rl;
  for(const Ls of [opps,onc])for(const o of Ls){
    if(!o.bb||!o.g||!o.gw)continue;
    const lat=Ls===opps?o.lat:oncLat(o);if(!isFinite(lat))continue;
    const t=track(o.s,lat),sp=Math.sin(t.ph),cp=Math.cos(t.ph),W=o.g.scale.x,H=o.g.scale.y,ys=[];
    for(let i=0;i<=BN;i++){const x=(i/BN-.5)*W,dx=rx*x,dz=rz*x;ys.push(elev(clamp(o.s+dx*sp-dz*cp,0,SEND))-t.y);}
    const G=groundLine(o);boardFill(o.bb,o.g,ys,rx,rz,W,H,o.g.material.rotation,G);
    boardFill(o.bw,o.gw,ys,rx,rz,o.gw.scale.x,o.gw.scale.y,o.gw.material.rotation,G);
  }
}

function frame(t){
  const dt=Math.min(.05,(t-lastT)/1000||0);lastT=t;
  if(!paused)update(dt);try{cityPulse(t);}catch(e){}hbSync();try{boardsUpdate();}catch(e){}try{pxRender();}catch(e){pxFail(e);}try{intExtra();}catch(e){}requestAnimationFrame(frame);
}

const bikeImg2=new Image(),bikeImg3=new Image(),BIKEIMG={moto:bikeImg3,cb500:bikeImg3,biz:bikeImg3,hayabusa:bikeImg3,hayabusab:bikeImg3,hayabusa2:bikeImg2,cb500c:bikeImg2,hayabusa2b:bikeImg2,bizc:bikeImg2,motoc:bikeImg2},BIKEMETA={moto:BMETA3.moto,cb500:BMETA3.cb500,biz:BMETA3.biz,hayabusa:BMETA3.hayabusa,hayabusab:BMETA3.hayabusab,hayabusa2:BMETA2.hayabusa2,cb500c:BMETA2.cb500c,hayabusa2b:BMETA2.hayabusa2b,bizc:BMETA2.bizc,motoc:BMETA2.motoc};
const startGame=()=>{
  buildTex(bikeImg3,null,BMETA3.moto);if(SB){opps.length=0;onc.length=0;}buildOpps();buildOnc();if(LV===2)buildXCars();if(SB)sbBuild();
  const pU={uTime:{value:0},uAmp:{value:0},uWheel:{value:0},uOn:{value:0},uWh:{value:new THREE.Vector4(.38,.65,.115,79)}};
  const pMat=new THREE.MeshBasicMaterial({map:TEX.rear0.t,alphaTest:.5,transparent:true,depthTest:false,side:THREE.DoubleSide});
  pMat.onBeforeCompile=sh=>{sh.uniforms.uTime=pU.uTime;sh.uniforms.uAmp=pU.uAmp;sh.uniforms.uWheel=pU.uWheel;sh.uniforms.uOn=pU.uOn;sh.uniforms.uWh=pU.uWh;sh.fragmentShader='uniform float uWheel;uniform float uOn;uniform vec4 uWh;\n'+sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\nfloat tm=uOn*step(uWh.x,vUv.x)*(1.0-step(uWh.y,vUv.x))*(1.0-step(uWh.z,vUv.y));float lum=dot(diffuseColor.rgb,vec3(.3,.59,.11));float row=floor(vUv.y*uWh.w);float cell=floor((vUv.x-uWh.x)*26.0);float s=mod(row+floor(uWheel)+mod(cell,2.0)*1.5,3.0);diffuseColor.rgb+=tm*step(lum,.28)*step(s,1.0)*vec3(.1);');sh.vertexShader='uniform float uTime;uniform float uAmp;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfloat vy=uv.y;float w=smoothstep(.5,.57,vy)*(1.0-smoothstep(.78,.84,vy))*smoothstep(.16,.21,uv.x)*(1.0-smoothstep(.79,.84,uv.x));float hem=1.0-smoothstep(.5,.8,vy);transformed.x+=sin(uTime*34.0+vy*11.0+uv.x*5.0)*uAmp*.03*w*(.4+hem);transformed.y+=sin(uTime*29.0+uv.x*9.0)*uAmp*.01*w*hem;');};
  const pg=new THREE.PlaneGeometry(1,1,16,28);pg.translate(0,.5,0);
  pSpr=new THREE.Mesh(pg,pMat);pSpr.userData.u=pU;pxPatch(pMat);pSpr.renderOrder=10;pSpr.layers.set(1);scene.add(pSpr);
  pCar=new THREE.Sprite(new THREE.SpriteMaterial({map:TEX.rear0.t,alphaTest:.5,transparent:true,depthTest:false}));pxPatch(pCar.material);pCar.renderOrder=10;pCar.layers.set(1);pCar.center.set(.5,0);pCar.visible=false;scene.add(pCar);
  pCarW=new THREE.Sprite(new THREE.SpriteMaterial({map:TEX.rear0.t,alphaTest:.5,transparent:true,depthTest:false}));pxPatch(pCarW.material);pCarW.renderOrder=11;pCarW.layers.set(1);pCarW.center.set(.5,0);pCarW.visible=false;scene.add(pCarW);
  const sg=new THREE.CircleGeometry(1,20),sm=new THREE.MeshBasicMaterial({color:0,transparent:true,opacity:.35,depthWrite:false});
  pShadow=new THREE.Mesh(sg,sm);pShadow.rotation.x=-Math.PI/2;pShadow.scale.set(1.1,1.6,1);scene.add(pShadow);
  pShadow.rotation.order='YXZ';
  setView('rear',0);$('mk').src=TEX.rear0.url;
  gfxSync();
  
  
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&!paused)setPause(true);});
  INT.ready=true;
  cam.position.set(0,3.1,7.2);let cr=window.MR_SEL?{type:MR_SEL.type,ci:MR_SEL.ci,who:MR_SEL.who,iv:MR_SEL.iv,auto:!!window.MR_AUTO}:null;
  if(cr){Object.assign(PV,{type:cr.type,ci:cr.ci,who:cr.who});if(cr.iv!=null)PV.iv=cr.iv;}
  menu();
  if(cr&&cr.auto){applyVehicle();overlay('<h1>FASE '+LV+'</h1><p>'+['','ESTRADA','CIDADE NOTURNA','SERRA E MATA','OFF ROAD','DESERTO RALLY'][LV]+'</p><button id="go2">LARGAR</button>');$('go2').onclick=()=>{audio();setEngine(PV.type);start();};}
  else if(cr){audio();applyVehicle();setEngine(PV.type);start();}
  {const ldE=document.getElementById('ld');if(ldE)ldE.style.display='none';}
  requestAnimationFrame(frame);
};
(function(){let n=0;const u0=update;update=function(){const r=u0.apply(this,arguments);if(++n===30){try{localStorage.removeItem('mr_boot');}catch(e){}}return r;};})();
let _n=0;const _ok=()=>{if(++_n===4)startGame();};carImg.onload=_ok;carImg2.onload=_ok;bikeImg2.onload=_ok;bikeImg3.onload=_ok;bikeImg3.src=BIKE3;carImg.src=CARATLAS;carImg2.src=CARATLAS2;bikeImg2.src=BIKE2;
