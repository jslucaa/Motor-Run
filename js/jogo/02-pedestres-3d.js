/* Motor Run — pedestres 3D animados da Fase 2 (quadros de caminhada pré-calculados, instanciamento)
   (módulo de script clássico: compartilha o escopo global com os demais; ordem de carga em js/carregador.js) */
// ---------- FASE 2: pedestres 3D animados (personagens FBX -> quadros de caminhada pré-calculados, desenhados por instanciamento) ----------
const PED3D={ready:false,failed:false,nv:8,m:[],n:[],afr:[],atint:[],cap:260,K:8,dur:1.0416667};
const PED_DECL='attribute float aVid;attribute float aFr;attribute float aCls;attribute vec3 aTint;uniform highp sampler2D uAnim;uniform vec3 uDim;vec3 pedF(float r){return texture2D(uAnim,vec2((aVid+.5)/uDim.x,(r+.5)/uDim.y)).xyz;}';
const PED_COLOR='vColor=mix(vColor,aTint,aCls);';
const PED_NORMAL='float pf0=floor(aFr),pf1=pf0+1.,pft=aFr-pf0;if(pf0>.5&&pf1>uDim.z+.5)pf1=1.;vec3 objectNormal=normalize(mix(pedF(pf0*2.+1.),pedF(pf1*2.+1.),pft));';
const PED_VERTEX='vec3 transformed=mix(pedF(pf0*2.),pedF(pf1*2.),pft);';
function pedPatchVS(vs){
  return vs.replace('#include <common>','#include <common>\n'+PED_DECL)
           .replace('#include <color_vertex>','#include <color_vertex>\n'+PED_COLOR)
           .replace('#include <beginnormal_vertex>',PED_NORMAL)
           .replace('#include <begin_vertex>',PED_VERTEX);
}
function pedSit(P,V,h){const hy=.52*h,o=new Float32Array(V*3),D=hy-.12,Lt=.5*hy;
  for(let i=0;i<V;i++){const x=P[i*3];let y=P[i*3+1],z=P[i*3+2];
    if(y>=hy)y-=D;else if(Math.abs(x)>=.2)y-=D*Math.min(1,Math.max(0,(y-.5)/(hy-.5)));
    else{const L=hy-y;if(L<=Lt){y=.12+.16*(L/Lt);z+=L;}else{const q=L-Lt;y=Math.max(.02,.28-q*.6);z+=Lt+q*.45;}}
    o[i*3]=x;o[i*3+1]=y;o[i*3+2]=z;}return o;}
function pedDecode(buf){   // buf: ArrayBuffer de assets/data/pedestres.bin (baixado por js/carregador.js antes do jogo)
  const u8=new Uint8Array(buf);
  const hl=new DataView(u8.buffer).getUint32(0,true),H=JSON.parse(new TextDecoder().decode(u8.subarray(4,4+hl)));
  let off=4+hl;const p4=n=>(n+3)&~3,out=[];
  for(const v of H.v){
    const V=v.V,T=v.T,F=v.F,n3=F*V*3;
    const pos=new Int16Array(u8.buffer,off,n3);off+=p4(n3*2);
    const nrm=new Int8Array(u8.buffer,off,n3);off+=p4(n3);
    const col=new Uint8Array(u8.buffer,off,V*3);off+=p4(V*3);
    const cls=new Uint8Array(u8.buffer,off,V);off+=p4(V);
    const idx=new Uint16Array(u8.buffer,off,T*3);off+=p4(T*6);
    // textura de animação: por quadro, uma linha de posições (m) e uma de normais; uma coluna por vértice
    const rows=(F+1)*2,tex=new Float32Array(V*rows*4);
    for(let f=0;f<F;f++)for(let i=0;i<V;i++){
      const a=(f*V+i)*3,r0=((f*2)*V+i)*4,r1=((f*2+1)*V+i)*4;
      tex[r0]=pos[a]*v.ps;tex[r0+1]=pos[a+1]*v.ps;tex[r0+2]=pos[a+2]*v.ps;
      tex[r1]=nrm[a]/127;tex[r1+1]=nrm[a+1]/127;tex[r1+2]=nrm[a+2]/127;
    }
    const pos0=Float32Array.from(pos.subarray(0,V*3),x=>x*v.ps),nrm0=Float32Array.from(nrm.subarray(0,V*3),x=>x/127);let hh=0;for(let i=0;i<V;i++)hh=Math.max(hh,pos0[i*3+1]);
    const sit=pedSit(pos0,V,hh);
    for(let i=0;i<V;i++){const r0=((F*2)*V+i)*4,r1=((F*2+1)*V+i)*4;tex[r0]=sit[i*3];tex[r0+1]=sit[i*3+1];tex[r0+2]=sit[i*3+2];tex[r1]=nrm0[i*3];tex[r1+1]=nrm0[i*3+1];tex[r1+2]=nrm0[i*3+2];}
    out.push({n:v.n,V,T,F,rows,tex,idx,col,cls,pos0,nrm0,h:hh});
  }
  return {K:H.K,dur:H.dur,v:out};
}
function pedInit(){
  if(PED3D.ready||PED3D.failed)return;
  try{
    const buf=window.MR_PED;if(!buf)throw new Error('sem dados');
    const D=pedDecode(buf);window.MR_PED=null;
    PED3D.K=D.K;PED3D.dur=D.dur;PED3D.nv=D.v.length;PED3D.sitF=D.v[0].F;PED3D.base=D.v.map(v=>({V:v.V,pos0:v.pos0,col:v.col,cls:v.cls,idx:v.idx,h:v.h}));
    for(const v of D.v){
      const g=new THREE.BufferGeometry(),V=v.V;
      g.setAttribute('position',new THREE.BufferAttribute(v.pos0,3));
      g.setAttribute('normal',new THREE.BufferAttribute(v.nrm0,3));
      g.setAttribute('color',new THREE.BufferAttribute(Float32Array.from(v.col,x=>x/255),3));
      g.setAttribute('aVid',new THREE.BufferAttribute(Float32Array.from({length:V},(_,i)=>i),1));
      g.setAttribute('aCls',new THREE.BufferAttribute(Float32Array.from(v.cls),1));
      g.setIndex(new THREE.BufferAttribute(v.idx.slice(),1));
      const fr=new THREE.InstancedBufferAttribute(new Float32Array(PED3D.cap),1),ti=new THREE.InstancedBufferAttribute(new Float32Array(PED3D.cap*3),3);
      fr.setUsage(THREE.DynamicDrawUsage);ti.setUsage(THREE.DynamicDrawUsage);
      g.setAttribute('aFr',fr);g.setAttribute('aTint',ti);
      g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,.9,0),2);
      const tex=new THREE.DataTexture(v.tex,V,v.rows,THREE.RGBAFormat,THREE.FloatType);
      tex.minFilter=tex.magFilter=THREE.NearestFilter;tex.generateMipmaps=false;tex.needsUpdate=true;
      const mat=new THREE.MeshLambertMaterial({vertexColors:true}),dim=new THREE.Vector3(V,v.rows,D.K);
      mat.onBeforeCompile=sh=>{sh.uniforms.uAnim={value:tex};sh.uniforms.uDim={value:dim};sh.vertexShader=pedPatchVS(sh.vertexShader);};
      mat.customProgramCacheKey=()=>'ped3d';
      const im=new THREE.InstancedMesh(g,mat,PED3D.cap);im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      im.frustumCulled=false;im.count=0;im.visible=false;scene.add(im);
      PED3D.m.push(im);PED3D.n.push(0);PED3D.afr.push(fr);PED3D.atint.push(ti);
    }
    PED3D.ready=true;
  }catch(e){PED3D.failed=true;console.warn('pedestres 3D indisponíveis, usando blocos:',e);}
}
const RW=LV===4?6.8:14;var CLR=[],CLRON=false,BLD=[],VIEWS=[],GST=[];const FLAGS=[];
var SBST=[],SBXE=[],SBENT=[],SBHIL=[];const PV_L0=[22.6,58.6],PV_E0=26,PV_SLOT=24;   // 11b-ruas-acesso.js: declaradas cedo para o relevo (06-pbr-e-texturas.js) poder usar sbHillH() antes do cenário ser montado
var CVSV=null;   // 12-cenario-composicao.js (planDet): precisa existir antes, já que planDet() agora também é chamada cedo em 06-pbr-e-texturas.js
const CARATLAS="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGNgYGBgAAAABQABpfZFQAAAAABJRU5ErkJggg==",CMETA={"fusca": {"wh": {"back": [[2, 127, 25, 153], [133, 127, 155, 153]], "front": [[4, 127, 27, 153], [142, 127, 164, 153]], "sideL": [[58.5, 108.5, 19.2, 19.2], [267.5, 99.5, 19.2, 19.2]], "sideR": [[62.5, 101.5, 17.2, 17.2], [258.5, 101.5, 17.2, 17.2]], "r34L": [[18.4, 86.3, 6.0, 11.5], [123.0, 108.5, 9.0, 16.5]], "f34L": [[130.1, 114.7, 9.5, 17.0], [231.5, 85.7, 5.5, 13.5]]}, "back": [0, 0, 158, 153], "front": [160, 0, 167, 153], "r34L": [329, 0, 243, 133], "f34L": [574, 0, 251, 140], "sideL": [827, 0, 326, 136], "sideR": [1155, 0, 314, 131]}, "uno": {"wh": {"back": [[14, 114, 33, 137], [132, 114, 151, 137]], "front": [[14, 115, 32, 139], [142, 115, 161, 139]], "sideL": [[53.5, 93.5, 13.9, 13.9], [238.5, 92.5, 13.9, 13.9]], "sideR": [[45.5, 81.5, 12.8, 12.8], [223.5, 80.5, 12.8, 12.8]], "r34L": [[15.2, 69.1, 5.0, 9.0], [96.8, 85.1, 7.0, 13.5]], "f34L": [[127.0, 88.4, 7.0, 12.0], [195.5, 69.2, 4.0, 10.0]]}, "back": [0, 155, 165, 137], "front": [167, 155, 175, 139], "r34L": [344, 155, 210, 107], "f34L": [556, 155, 207, 112], "sideL": [765, 155, 284, 117], "sideR": [1051, 155, 274, 102]}, "kombi": {"wh": {"back": [[18, 179, 39, 194], [161, 179, 182, 194]], "front": [[18, 177, 39, 192], [161, 177, 182, 192]], "sideL": [[59.5, 111.5, 15.3, 15.3], [259.5, 117.5, 15.3, 15.3]], "sideR": [[60.5, 117.5, 18.1, 18.1], [266.5, 115.5, 18.1, 18.1]], "r34L": [[21.2, 106.0, 5.5, 8.5], [104.3, 130.6, 6.5, 13.5]], "f34L": [[23.1, 115.3, 5.5, 11.5], [113.3, 135.8, 9.0, 14.0]]}, "back": [0, 296, 200, 194], "front": [202, 296, 200, 192], "r34L": [404, 296, 246, 155], "f34L": [652, 296, 254, 161], "sideL": [908, 296, 320, 142], "sideR": [1230, 296, 324, 145]}, "escort": {"wh": {"back": [[8, 124, 32, 149], [154, 124, 178, 149]], "front": [[10, 124, 34, 149], [166, 124, 190, 149]], "sideL": [[59.5, 95.5, 14.4, 14.4], [249.5, 96.5, 14.4, 14.4]], "sideR": [[64.5, 90.5, 14.1, 14.1], [252.5, 89.5, 14.1, 14.1]], "r34L": [[15.4, 76.9, 4.5, 12.0], [87.4, 93.1, 6.5, 16.5]], "f34L": [[154.3, 100.7, 7.0, 17.0], [232.7, 76.9, 4.0, 10.5]]}, "back": [0, 492, 186, 149], "front": [188, 492, 199, 149], "r34L": [389, 492, 235, 119], "f34L": [626, 492, 251, 127], "sideL": [879, 492, 315, 119], "sideR": [1196, 492, 310, 115]}, "kadett": {"wh": {"back": [[6, 105, 27, 127], [144, 105, 165, 127]], "front": [[5, 118, 26, 130], [148, 118, 169, 130]], "sideL": [[58.5, 93.5, 14.3, 14.3], [267.5, 91.5, 14.3, 14.3]], "sideR": [[64.5, 87.5, 14.5, 14.5], [258.5, 88.5, 14.5, 14.5]], "r34L": [[14.3, 76.8, 5.0, 13.0], [100.4, 97.5, 7.5, 16.5]], "f34L": [[158.4, 102.4, 7.5, 15.5], [234.8, 79.7, 5.0, 10.5]]}, "back": [0, 643, 170, 127], "front": [172, 643, 174, 130], "r34L": [348, 643, 247, 123], "f34L": [597, 643, 251, 127], "sideL": [850, 643, 326, 116], "sideR": [1178, 643, 318, 111]}};
const CARATLAS2="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGNgYGBgAAAABQABpfZFQAAAAABJRU5ErkJggg==",CMETA2={"fusca": {"wh": {"back": [[2, 93, 19, 109], [95, 93, 112, 109]], "front": [[3, 93, 20, 109], [101, 93, 118, 109]], "r34L": [[87.5, 77.0, 5.5, 11.0]], "f34L": [[92.5, 81.5, 5.5, 11.5]], "sideL": [[186.0, 79.0, 11.0, 11.0], [41.0, 79.0, 11.0, 11.0]], "sideR": [[42.0, 76.0, 11.0, 10.0], [181.5, 76.0, 10.5, 10.0]]}, "back": [0, 0, 114, 109], "front": [116, 0, 121, 109], "r34L": [239, 0, 174, 95], "f34L": [415, 0, 178, 100], "sideL": [595, 0, 230, 97], "sideR": [827, 0, 221, 93]}, "uno": {"wh": {"back": [[10, 96, 28, 112], [104, 96, 122, 112]], "front": [[10, 96, 28, 112], [113, 96, 131, 112]], "r34L": [], "f34L": [[103.0, 71.5, 5.0, 10.5]], "sideL": [[190.5, 77.0, 11.5, 11.0], [42.5, 77.0, 11.5, 11.0]], "sideR": [[181.5, 63.5, 9.5, 9.5], [38.5, 63.5, 9.5, 9.5]]}, "back": [0, 111, 129, 112], "front": [131, 111, 141, 112], "r34L": [274, 111, 173, 86], "f34L": [449, 111, 167, 88], "sideL": [618, 111, 229, 95], "sideR": [849, 111, 223, 79]}, "kombi": {"wh": {"back": [[13, 115, 30, 134], [113, 115, 131, 134]], "front": [[13, 114, 31, 133], [113, 114, 130, 133]], "r34L": [], "f34L": [[97.5, 93.5, 5.5, 10.5]], "sideL": [[41.0, 80.0, 11.0, 11.0], [182.5, 81.0, 10.5, 10.0]], "sideR": [[182.0, 80.0, 11.0, 11.0], [40.5, 81.0, 10.5, 10.0]]}, "back": [0, 225, 143, 134], "front": [145, 225, 143, 133], "r34L": [290, 225, 175, 108], "f34L": [467, 225, 175, 111], "sideL": [644, 225, 223, 98], "sideR": [869, 225, 223, 98]}, "escort": {"wh": {"back": [[6, 89, 24, 104], [108, 89, 126, 104]], "front": [[7, 90, 25, 105], [118, 90, 136, 105]], "r34L": [[66.5, 67.0, 4.5, 11.0]], "f34L": [[108.5, 70.0, 4.5, 11.0]], "sideL": [[43.5, 65.5, 10.5, 10.5], [180.0, 65.5, 10.0, 10.5]], "sideR": [[181.0, 63.0, 10.0, 11.0], [46.0, 63.5, 10.0, 10.5]]}, "back": [0, 361, 132, 104], "front": [134, 361, 142, 105], "r34L": [278, 361, 174, 85], "f34L": [454, 361, 178, 88], "sideL": [634, 361, 226, 82], "sideR": [862, 361, 222, 80]}, "kadett": {"wh": {"back": [[3, 78, 21, 91], [101, 78, 119, 91]], "front": [[3, 78, 21, 91], [104, 78, 122, 91]], "r34L": [[73.0, 68.0, 5.0, 11.0]], "f34L": [], "sideL": [[182.5, 63.5, 10.5, 10.5], [44.5, 63.5, 10.5, 10.5]], "sideR": [[181.5, 61.5, 10.5, 10.5], [47.0, 61.5, 10.0, 10.5]]}, "back": [0, 468, 122, 91], "front": [124, 468, 125, 91], "r34L": [251, 468, 176, 87], "f34L": [429, 468, 178, 89], "sideL": [609, 468, 229, 80], "sideR": [840, 468, 224, 78]}};
const BIKE2="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGNgYGBgAAAABQABpfZFQAAAAABJRU5ErkJggg==",BMETA2={"hayabusa2": {"rear": [0, 0, 132, 257], "rear34a": [134, 0, 131, 257], "rear34b": [267, 0, 268, 236], "front34": [537, 0, 198, 254], "front": [537, 0, 198, 254], "p": {"sh": [0.189, 0.811, 0.698, 0.798], "wh": [0.364, 0.636, 0.12, 79]}}, "cb500c": {"rear": [0, 259, 131, 257], "rear34a": [133, 259, 131, 257], "rear34b": [266, 259, 259, 245], "front34": [527, 259, 192, 254], "front": [527, 259, 192, 254], "p": {"sh": [0.183, 0.893, 0.429, 0.798], "wh": [0.382, 0.634, 0.12, 79]}}, "hayabusa2b": {"rear": [0, 518, 132, 218], "rear34a": [134, 518, 132, 224], "rear34b": [268, 518, 268, 197], "front34": [538, 518, 198, 218], "front": [538, 518, 198, 218], "p": {"sh": [0.189, 0.811, 0.698, 0.798], "wh": [0.364, 0.636, 0.12, 79]}}, "bizc": {"rear": [0, 744, 132, 257], "rear34a": [134, 744, 131, 257], "rear34b": [267, 744, 263, 236], "front34": [532, 744, 189, 254], "front": [532, 744, 189, 254], "p": {"wh": [0.432, 0.538, 0.12, 80]}}, "motoc": {"rear": [0, 1003, 131, 257], "rear34a": [133, 1003, 131, 257], "rear34b": [266, 1003, 266, 233], "front34": [534, 1003, 204, 254], "front": [534, 1003, 204, 254], "p": {"wh": [0.382, 0.634, 0.12, 80]}}};
const BIKE3="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGNgYGBgAAAABQABpfZFQAAAAABJRU5ErkJggg==",BMETA3={"moto": {"rear": [0, 0, 128, 249], "rear34a": [130, 0, 129, 249], "r34": [261, 0, 198, 244], "rear34b": [689, 0, 260, 220], "front34": [461, 0, 226, 233], "front": [461, 0, 226, 233], "p": {"wh": [0.344, 0.664, 0.12, 79]}}, "cb500": {"rear": [0, 251, 133, 251], "rear34a": [135, 251, 133, 252], "r34": [270, 251, 190, 248], "rear34b": [688, 251, 260, 228], "front34": [462, 251, 224, 236], "front": [462, 251, 224, 236], "p": {"wh": [0.353, 0.617, 0.12, 79]}}, "biz": {"rear": [0, 505, 130, 251], "rear34a": [132, 505, 131, 251], "r34": [265, 505, 189, 248], "rear34b": [682, 505, 260, 227], "front34": [456, 505, 224, 234], "front": [456, 505, 224, 234], "p": {"wh": [0.385, 0.654, 0.12, 79]}}, "hayabusa": {"rear": [0, 758, 131, 251], "rear34a": [133, 758, 131, 224], "r34": [266, 758, 197, 217], "rear34b": [692, 758, 265, 216], "front34": [465, 758, 225, 229], "front": [465, 758, 225, 229], "p": {"wh": [0.344, 0.641, 0.12, 79]}}, "hayabusab": {"rear": [0, 1011, 134, 225], "rear34a": [136, 1011, 132, 223], "r34": [270, 1011, 198, 210], "rear34b": [700, 1011, 267, 197], "front34": [470, 1011, 228, 203], "front": [470, 1011, 228, 203], "p": {"wh": [0.343, 0.634, 0.12, 79]}}};
const INTIMG={fusca:"assets/img/interior-lucas-fusca.webp",escort:"assets/img/interior-lucas-escort.webp",kadett:"assets/img/kadett-interior.webp",uno:"assets/img/interior-lucas-uno.webp",kombi:"assets/img/interior-lucas-kombi.webp"};
const INTIMG2={fusca:"assets/img/interior-mateus-fusca.webp",escort:"assets/img/interior-mateus-escort.webp",kadett:"assets/img/interior-mateus-kadett.webp",uno:"assets/img/interior-mateus-uno.webp",kombi:"assets/img/interior-mateus-kombi.webp"};
// Visão do piloto (1ª pessoa) das motos: um sprite por moto. Lucas = BINTIMG, Mateus = BINTIMG2.
// hayabusa = velocidade normal (piloto ereto); hayabusab = boost (piloto inclinado sobre o painel).
const BINTIMG={moto:"assets/img/interior-moto-lucas-moto.webp",biz:"assets/img/interior-moto-lucas-biz.webp",cb500:"assets/img/interior-moto-lucas-cb500.webp",hayabusa:"assets/img/interior-moto-lucas-hayabusa.webp",hayabusab:"assets/img/interior-moto-lucas-hayabusab.webp"};
const BINTIMG2={moto:"assets/img/interior-moto-mateus-moto.webp",biz:"assets/img/interior-moto-mateus-biz.webp",cb500:"assets/img/interior-moto-mateus-cb500.webp",hayabusa:"assets/img/interior-moto-mateus-hayabusa.webp",hayabusab:"assets/img/interior-moto-mateus-hayabusab.webp"};
// mapas dos sprites das motos: R=pintura recolorível, G=peso de movimento da camisa, B=peso de movimento do cabelo
const BINTMAP={l:{moto:"assets/img/cabelo-lucas-moto.webp",biz:"assets/img/cabelo-lucas-biz.webp",cb500:"assets/img/cabelo-lucas-cb500.webp",hayabusa:"assets/img/cabelo-lucas-hayabusa.webp",hayabusab:"assets/img/cabelo-lucas-hayabusab.webp"},m:{moto:"assets/img/cabelo-mateus-moto.webp",biz:"assets/img/cabelo-mateus-biz.webp",cb500:"assets/img/cabelo-mateus-cb500.webp",hayabusa:"assets/img/cabelo-mateus-hayabusa.webp",hayabusab:"assets/img/cabelo-mateus-hayabusab.webp"}};
let MAXSP=56,ACC=17,TURN=1;
const L=12180,LU=L+380,ZL=1400,STEP=2,AVG=46,$=id=>document.getElementById(id);
// início de cada cidade (m): Salvador, Simões Filho, Candeias, São Sebastião do Passé, Amélia Rodrigues, Conceição do Jacuípe, Feira de Santana, Tanquinho, Paraguaçu, Itaberaba, Iaçu, Boa Vista do Tupim, Lençóis, Palmeiras, Seabra, Ibitiara, Oliveira dos Brejinhos, Ibotirama, Cristópolis, Barreiras, Luís Eduardo Magalhães, Correntina, Posse, Buritinópolis, Planaltina, Sobradinho, Brasília
const ZB=[0,760,1040,1320,1600,1880,2160,2830,3110,3390,3670,3950,4230,4900,5180,5460,5740,6020,6300,6580,7380,8030,8830,9430,10180,10630,11430];
// zona de estilo original (paisagem/vegetação/montanhas) usada por cada cidade: 0 Salvador, 1 Feira, 2 Lençóis, 3 Barreiras, 4 LEM ... 10 Brasília
const ZO=[0,0,1,1,1,1,1,1,1,1,2,2,2,2,2,2,2,3,3,3,4,5,6,7,8,9,10];
const zoneAt=s=>{let z=0;for(let i=1;i<ZB.length;i++)if(s>=ZB[i])z=i;return z;};
const ZN=[['Salvador, BA'],['Simões Filho, BA'],['Candeias, BA'],['São Sebastião do Passé, BA'],['Amélia Rodrigues, BA'],['Conceição do Jacuípe, BA'],['Feira de Santana, BA'],['Tanquinho, BA'],['Paraguaçu, BA'],['Itaberaba, BA'],['Iaçu, BA'],['Boa Vista do Tupim, BA'],['Lençóis, BA'],['Palmeiras, BA'],['Seabra, BA'],['Ibitiara, BA'],['Oliveira dos Brejinhos, BA'],['Ibotirama, BA'],['Cristópolis, BA'],['Barreiras, BA'],['Luís Eduardo Magalhães, BA'],['Correntina, BA','A TARDE CAI...'],['Posse, GO','ANOITECENDO'],['Buritinópolis, GO'],['Planaltina, DF'],['Sobradinho, DF'],['Brasília, DF','NOITE EM BRASÍLIA']];
// bg: céu/neblina, gr: chão, n: nível de noite (0 = dia, 1 = noite fechada)
const ZC=[{bg:0x8fd0f5,gr:0x76a257,n:0},{bg:0xb1cece,gr:0x909f5b,n:0},{bg:0xbecdbf,gr:0x9a9e5c,n:0},
{bg:0xcaccb1,gr:0xa49d5e,n:0},{bg:0xd7cba2,gr:0xae9c5f,n:0},{bg:0xe3ca94,gr:0xb79b61,n:0},
{bg:0xf0c985,gr:0xc19a62,n:0},{bg:0xf1bb7c,gr:0xc59e6a,n:0},{bg:0xf1b578,gr:0xc7a06d,n:0},
{bg:0xf1af74,gr:0xc8a270,n:0},{bg:0xf1a970,gr:0xcaa374,n:0},{bg:0xf2a36c,gr:0xcba577,n:0},
{bg:0xf29d68,gr:0xcda77a,n:0},{bg:0xddad8e,gr:0xc2a16f,n:0},{bg:0xd4b39e,gr:0xbe9f6a,n:0},
{bg:0xccbaae,gr:0xba9c65,n:0},{bg:0xc3c0be,gr:0xb59a60,n:0},{bg:0xbac7ce,gr:0xb1975c,n:0},
{bg:0xb2cdde,gr:0xac9557,n:0},{bg:0xa9d4ee,gr:0xa89252,n:0},{bg:0xb4d8ee,gr:0x86a653,n:0},
{bg:0xf6c27a,gr:0xa8985a,n:.12},{bg:0xf08a5d,gr:0x8a7a4e,n:.32},{bg:0xc0607a,gr:0x6a6444,n:.52},
{bg:0x56477f,gr:0x4a5638,n:.72},{bg:0x1f2a54,gr:0x2f3d2f,n:.9},{bg:0x070b20,gr:0x1a261f,n:1}];
const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.floor(Math.random()*a.length)],clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const wrap=a=>{while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a;};
