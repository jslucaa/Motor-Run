/* Motor Run — tela de loading com personagens e veículos em pixel art
   (módulo de script clássico: compartilha o escopo global com os demais; ordem de carga em js/carregador.js) */
// ---------- tela de loading: personagens passando com seus veículos em pixel art ----------
const LD={on:0,sp:[],raf:0,t0:0};
function ldSprites(){return[];}
function ldDraw(){
  if(!LD.on)return;const t=(performance.now()-LD.t0)/1000,c=$('ldc'),g=c.getContext('2d'),W=320,H=180;g.imageSmoothingEnabled=false;
  const sky=['#1b0f33','#2d1650','#4a1d63','#7a2a6c','#b03f68','#e0605a','#f58a4e','#ffb35c'];
  for(let i=0;i<sky.length;i++){g.fillStyle=sky[i];g.fillRect(0,i*13,W,14);}
  g.fillStyle='#ffd27a';g.fillRect(238,70,28,28);g.fillStyle='#fff0b0';g.fillRect(242,74,20,20);
  for(let i=0;i<24;i++){const x=(i*37+Math.floor(t*3))%W,y=(i*53)%60;g.fillStyle='#ffffff';g.fillRect((x*7)%W,y,1,1);} // estrelas
  const hill=(sp,base,amp,col,k)=>{g.fillStyle=col;for(let x=0;x<W;x+=4){const u=(x+t*sp)*k,h=Math.round(base-amp*(.5+.5*Math.sin(u)*Math.sin(u*.37+1)));g.fillRect(x,h,4,104-h);}};
  hill(6,92,20,'#3a1f4f',.021);hill(14,100,14,'#27163a',.034);
  g.fillStyle='#1d3a2a';g.fillRect(0,104,W,16);g.fillStyle='#2b5a38';for(let x=0;x<W;x+=8){g.fillRect((x-Math.floor(t*60))&~7&511,104+((x>>3)&3)*4,4,2);}
  g.fillStyle='#3c3c46';g.fillRect(0,120,W,50);g.fillStyle='#55555f';g.fillRect(0,120,W,2);g.fillRect(0,168,W,2);
  g.fillStyle='#e8d070';for(let x=-40;x<W+40;x+=40){g.fillRect(((x-Math.floor(t*140))%360+360)%360-40,145,22,2);}
  const lanes=[{y:150,v:70,o:0},{y:132,v:105,o:.55}];
  for(let i=0;i<LD.sp.length&&i<2;i++){const s=LD.sp[i],L=lanes[i],span=W+s.width*2+60,x=Math.round(((t*L.v+L.o*span)%span)-s.width-30),bob=Math.round(Math.sin(t*16+i)*.8),y=L.y+bob-s.height;
    g.fillStyle='#00000055';g.fillRect(x+4,L.y-2,s.width-8,3);                                       // sombra
    for(let k=0;k<4;k++){const px=x-6-k*7,py=L.y-4-((Math.floor(t*14)+k*2+i)%3)*2;g.fillStyle=k%2?'#8a8a8a88':'#b0b0b0aa';g.fillRect(px,py,3+k%2,3);}   // poeira
    g.drawImage(s,x,y);}
  const n=(Math.floor(t*3)%4);$('ldt').textContent='CARREGANDO'+'.'.repeat(n);
  for(let i=0;i<10;i++){g.fillStyle=((Math.floor(t*8)+i)%10<3)?'#ffb347':'#4a2a1a';g.fillRect(110+i*10,172,8,4);}                // barra de blocos
  LD.raf=requestAnimationFrame(ldDraw);}
function loadShow(){LD.sp=ldSprites();LD.on=1;LD.t0=performance.now();$('ld').style.display='block';ldDraw();}
function loadHide(){LD.on=0;cancelAnimationFrame(LD.raf);$('ld').style.display='none';}
function v3mesh(parts,mt,T,nk){ // junta os baldes em uma geometria; parts=[[balde,[r,g,b]|null],...]
  let n=0;for(const[b]of parts)if(b)n+=b.p.length;if(!n)return null;
  const P=new Float32Array(n),C=new Float32Array(n);let o=0;
  for(const[b,col]of parts){if(!b)continue;P.set(b.p,o);
    if(col){for(let i=0;i<b.p.length;i+=3){C[o+i]=col[0];C[o+i+1]=col[1];C[o+i+2]=col[2];}}else C.set(b.c,o);o+=b.p.length;}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('color',new THREE.BufferAttribute(C,3));
  if(T&&nk){const c=T.N||(T.N={});g.setAttribute('normal',new THREE.BufferAttribute(c[nk]||(c[nk]=V3G.normals(P,null,T.hq)),3));}else g.computeVertexNormals();
  const m=new THREE.Mesh(g,mt);m.userData.own=1;return m;}
