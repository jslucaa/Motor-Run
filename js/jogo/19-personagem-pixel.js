/* Motor Run — personagem em pixel art (folha de sprites)
   (módulo de script clássico: compartilha o escopo global com os demais; ordem de carga em js/carregador.js) */
// ---------- personagem em pixel art (folha enviada) ----------
const K=2.7/253,TEX={};let TEXB=null;let pSpr,pShadow,pCar,pCarW,ready=false;
// segundo personagem: cabelo cacheado no topo da cabeça, camisa listrada azul e branca, calça jeans
function charSwap(d,w,h,kind){
  const hair=[[58,38,26],[92,62,40]],bike=kind==='bike',lim=bike?.30:.55,minRun=bike?5:4,rad=bike?2:1,hs=new Uint8Array(w*h);
  const skin=i=>{const r=d[i],g=d[i+1],b=d[i+2];return d[i+3]>20&&r>g*1.22&&g>b*1.1&&r>70&&r<215&&g>r*.45;};
  for(let x=0;x<w;x++){let y=0;while(y<h*lim){
    if(skin((y*w+x)*4)){let y2=y;while(y2<h&&skin((y2*w+x)*4))y2++;const n=y2-y;
      if(n>=minRun){const hh=Math.max(1,Math.round(n*.45));for(let k=0;k<hh;k++){const i=((y+k)*w+x)*4,c=hair[(x+y+k)%2];d[i]=c[0];d[i+1]=c[1];d[i+2]=c[2];hs[(y+k)*w+x]=1;}}
      y=y2;}else y++;}}
  for(let r=0;r<rad;r++){const add=[];   // volume do cabelo cacheado
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(hs[i]||d[i*4+3]>20||((x*7+y*13)%3)===0)continue;if((y<h-1&&hs[i+w])||(x>0&&hs[i-1])||(x<w-1&&hs[i+1]))add.push(i);}
    add.forEach(i=>{const x=i%w,y=(i-x)/w,c=hair[(x+y)%2];d[i*4]=c[0];d[i*4+1]=c[1];d[i*4+2]=c[2];d[i*4+3]=255;hs[i]=1;});}
  const sw=bike?4:2;
  for(let i=0;i<d.length;i+=4){
    if(d[i+3]<20)continue;const px=(i/4)%w,py=Math.floor(i/4/w)/h,r=d[i],g=d[i+1],b=d[i+2],lum=.3*r+.59*g+.11*b,sat=Math.max(r,g,b)-Math.min(r,g,b);
    if(py<(bike?.46:.42)&&Math.abs(r-g)<16&&Math.abs(g-b)<16&&g>85&&g<175&&sat<22){
      const wh=(Math.floor(px/sw)%2)===0,k=Math.max(.78,lum/135),c=wh?[240,244,250]:[70,125,205];
      d[i]=Math.min(255,c[0]*k);d[i+1]=Math.min(255,c[1]*k);d[i+2]=Math.min(255,c[2]*k);continue;}
    if(bike&&py>.3&&py<.85&&sat>=7&&sat<=58&&lum>40&&lum<135&&r>=b+7&&g>=r-8){
      const k=Math.max(.6,lum/90);d[i]=Math.min(255,52*k);d[i+1]=Math.min(255,88*k);d[i+2]=Math.min(255,142*k);}
  }
}
function buildTex(img,col,meta,ch,into){
  const B=col?hx(col):null,MK=col===MCHROME?1:col===MGOLD?2:0;
  for(const[nm,[x,y,w,h]]of Object.entries(meta||META).filter(e=>Array.isArray(e[1])))for(const fl of[0,1]){
    const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');
    if(fl){g.translate(w,0);g.scale(-1,1);}g.drawImage(img,x,y,w,h,0,0,w,h);
    if(B||ch){const im=g.getImageData(0,0,w,h),d=im.data;for(let i=0;i<d.length;i+=4){if(d[i+3]<20)continue;const r=d[i],gg=d[i+1],b=d[i+2];if(B&&r>60&&r<232&&gg<r*.4&&b<r*.55){const k=r/150;if(MK){const m=metalPix(MK,k,(i/4)%w/w,Math.floor(i/4/w)/h);d[i]=m[0];d[i+1]=m[1];d[i+2]=m[2];}else{d[i]=Math.min(255,B[0]*k);d[i+1]=Math.min(255,B[1]*k);d[i+2]=Math.min(255,B[2]*k);}}}if(ch)charSwap(d,w,h,'bike');g.putImageData(im,0,0);}
    const t=new THREE.CanvasTexture(c);t.magFilter=THREE.NearestFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=4;
    (into||TEX)[nm+fl]={t,w,h,url:fl?null:c.toDataURL()};
  }
}
// escolhe a vista conforme o ângulo da moto em relação à câmera (th>0: nariz para a direita)
const OSG=new THREE.CircleGeometry(1,16),OSM=new THREE.MeshBasicMaterial({color:0,transparent:true,opacity:.35,depthWrite:false});
function hx(h){const n=parseInt(h.slice(1),16);return[n>>16,(n>>8)&255,n&255];}
function mkTex(c){const t=new THREE.CanvasTexture(c);t.magFilter=THREE.NearestFilter;t.minFilter=THREE.LinearMipmapLinearFilter;return{t,w:c.width,h:c.height,c};}
// moto de oponente: a mesma arte do personagem, recolorida (moto, camisa e capacete)
const carImg=new Image(),carImg2=new Image(),CWID={fusca:2.5,uno:2.5,kombi:2.8,escort:2.5,kadett:2.5},cvCache={};
const CCOL=[null,'#2b5fb0','#2f8a4a','#d9a62a','#e8e8e8','#222428','#c8501e','#6b3fa0','#2aa6a0',MCHROME,MGOLD],CSW=['#b52330','#2b5fb0','#2f8a4a','#d9a62a','#e8e8e8','#222428','#c8501e','#6b3fa0','#2aa6a0',MCHROME,MGOLD],CROOF=['#ece4cf','#ffffff','#f2d27a','#cfd8e0','#26324a'],CSHIRT=['#3a6fb0','#b8402e','#3f8f4f','#d9c34a','#e0e0e0','#7a4aa0'],CSKIN=[.8,1,1.3];
// carros das folhas enviadas, recoloridos (carroceria, teto, camisa e tom de pele do motorista)
const isShirt=(r,g,b)=>{const mx=Math.max(r,g,b),mn=Math.min(r,g,b),lum=.3*r+.59*g+.11*b;return mx-mn>=6&&mx-mn<=50&&lum>50&&lum<170&&g>=b+8&&r<=g+26;};
function carViews(type,ci,ri,si,ki,ch){
  const key=type+ci+ri+si+ki+(ch?'c':'');if(cvCache[key])return cvCache[key];
  const meta=(ch?CMETA2:CMETA)[type],B=CCOL[ci]?hx(CCOL[ci]):null,MK=CCOL[ci]===MCHROME?1:CCOL[ci]===MGOLD?2:0,S=si<0?null:hx(CSHIRT[si]),sk=CSKIN[ki],V={base:{},wh:meta.wh,fc:{},ck:(ch?'b':'a')+type};
  for(const kind of['back','front','r34L','f34L','sideL','sideR']){
    const[x,y,w,h]=meta[kind],c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');
    g.drawImage(ch?carImg2:carImg,x,y,w,h,0,0,w,h);
    const im=g.getImageData(0,0,w,h),d=im.data;
    for(let i=0;i<d.length;i+=4){
      if(d[i+3]<20)continue;const r=d[i],gg=d[i+1],b=d[i+2],lum=.3*r+.59*gg+.11*b,py=Math.floor(i/4/w)/h;let T=null,k=1;
      if(B&&r>45&&r<215&&gg<r*.5&&b<r*.6){T=B;k=r/150;}
      else if(r>gg*1.22&&gg>b*1.1&&r>70&&r<215&&gg>r*.45){d[i]=Math.min(255,r*sk);d[i+1]=Math.min(255,gg*sk);d[i+2]=Math.min(255,b*sk);continue;}
      else if(S&&!ch&&py<.42&&isShirt(r,gg,b)){T=S;k=lum/105;}
      if(T){if(MK&&T===B){const m=metalPix(MK,k,(i/4)%w/w,py);d[i]=m[0];d[i+1]=m[1];d[i+2]=m[2];}else{d[i]=Math.min(255,T[0]*k);d[i+1]=Math.min(255,T[1]*k);d[i+2]=Math.min(255,T[2]*k);}}
    }
    g.putImageData(im,0,0);V.base[kind]=c;
  }
  return cvCache[key]=V;
}
// vista -> [recorte do atlas, espelhar?]; o atlas guarda os carros com o nariz para a esquerda (laterais A/B nos dois sentidos)
const KIND={back:['back',0],front:['front',0],bl:['r34L',1],br:['r34L',0],right:['sideR',0],left:['sideL',0],fr:['f34L',1],fl:['f34L',0]};
function frameTex(V,nm,k){
  const key=nm+k;if(V.fc[key])return V.fc[key];
  const[kind,flip]=KIND[nm],src=V.base[kind],w=src.width,h=src.height,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');
  if(flip){g.translate(w,0);g.scale(-1,1);}
  g.drawImage(src,0,0);
  if(k>0){
    const wl=V.wh[kind]||[];
    if(kind==='back'||kind==='front'){
      wl.forEach(([x0,y0,x1,y1])=>{const ww=x1-x0,hh=y1-y0;if(ww<=0||hh<=0)return;
        const im=g.getImageData(x0,y0,ww,hh),dd=im.data;
        for(let y=0;y<hh;y++)if((y+k)%3===0)for(let x=0;x<ww;x++){const i=(y*ww+x)*4;if(dd[i+3]&&dd[i]+dd[i+1]+dd[i+2]<270){dd[i]+=22;dd[i+1]+=22;dd[i+2]+=22;}}
        g.putImageData(im,x0,y0);});
    }else wl.forEach(([cx,cy,rx,ry])=>{g.save();g.beginPath();g.ellipse(cx,cy,rx*.92,ry*.92,0,0,Math.PI*2);g.clip();g.translate(cx,cy);g.scale(rx/ry,1);g.rotate(k*.42);g.scale(ry/rx,1);g.translate(-cx,-cy);g.drawImage(src,0,0);g.restore();});
  }
  const full=document.createElement('canvas');full.width=w;full.height=h;full.getContext('2d').drawImage(c,0,0);
  const wl2=V.wh[kind]||[],im=g.getImageData(0,0,w,h),d=im.data,ov=g.createImageData(w,h),o=ov.data;
  const mark=(x,y)=>{const i=(y*w+x)*4;if(!d[i+3])return;const r=d[i],gg=d[i+1],b=d[i+2];if(Math.max(r,gg,b)-Math.min(r,gg,b)>45)return;o[i]=r;o[i+1]=gg;o[i+2]=b;o[i+3]=255;d[i]=14;d[i+1]=12;d[i+2]=12;};
  if(kind==='back'||kind==='front')wl2.forEach(([x0,y0,x1,y1])=>{for(let y=Math.max(0,y0);y<h;y++)for(let x=Math.max(0,x0);x<Math.min(w,x1);x++)mark(x,y);});
  else wl2.forEach(([cx,cy,rx,ry])=>{const X=flip?w-cx:cx,a=rx*1.5,b=ry*1.5;for(let y=Math.max(0,Math.floor(cy-b));y<Math.min(h,Math.ceil(cy+b));y++)for(let x=Math.max(0,Math.floor(X-a));x<Math.min(w,Math.ceil(X+a));x++){const dx=(x-X)/a,dy=(y-cy)/b;if(dx*dx+dy*dy<=1)mark(x,y);}});
  g.putImageData(im,0,0);
  const cw=document.createElement('canvas');cw.width=w;cw.height=h;cw.getContext('2d').putImageData(ov,0,0);
  const body=mkTex(c);body.tw=mkTex(cw).t;body.full=full;return V.fc[key]=body;
}
const VSH={back:0,front:0,bl:0,br:0,right:0,left:0,fr:0,fl:0};
// vista do carro conforme o ângulo (th>0: nariz para a direita): costas, 3/4 de costas e perfil
function carView(th){const a=Math.abs(th);
  if(a<.2)return'back';
  if(a<.95)return th>0?'bl':'br';
  if(a<1.9)return th>0?'right':'left';
  if(a<2.7)return th>0?'fr':'fl';
  return'front';}
