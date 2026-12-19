/* Motor Run — câmera interna (vista do motorista), interior do Uno em camadas e efeitos do piloto
   (módulo de script clássico: compartilha o escopo global com os demais; ordem de carga em js/carregador.js) */
// ---------- câmera interna (vista do motorista) ----------
// Cada interior é um overlay 2D com as janelas/para-brisa transparentes; o mundo 3D é renderizado por trás, com a câmera
// presa ao carro (no ponto de vista de quem está sentado dentro dele). h = posição do horizonte na imagem (fração da altura),
// eye = altura dos olhos (m). A projeção é ajustada (lens shift) para o horizonte cair exatamente no ponto certo do para-brisa.
const INTM={fusca:{h:.395,eye:1.15},escort:{h:.395,eye:1.18},kadett:{h:.395,eye:1.1},uno:{h:.395,eye:1.2},kombi:{h:.365,eye:1.55},
moto:{sy:2.3,sz:.24,h:.27,eye:1.40,xa:.53,ta:.12,pa:.45,k:.707,fx:1,lean:.30},biz:{sy:2.25,sz:.15,h:.27,eye:1.35,xa:.53,ta:.12,pa:.45,k:.707,fx:1,lean:.30},cb500:{sy:2.3,sz:-.08,h:.27,eye:1.40,xa:.56,ta:.12,pa:.45,k:.707,fx:1,lean:.30},hayabusa:{sy:1.8,sz:-.26,h:.27,eye:1.30,xa:.59,ta:.12,pa:.45,k:.707,fx:1,lean:.30,bb:1,dip:.12}};
// ---------- Uno do Lucas: interior em camadas (sprite stacking): interior -> mostradores -> volante -> jogador (3 poses) ----------
const UNOL={w:"assets/img/uno-volante.webp",p:["assets/img/uno-piloto-1.webp", "assets/img/uno-piloto-2.webp", "assets/img/uno-piloto-3.webp"],hx:422.8,hy:558.9,ws:269};
const UW={a:0,v:0,pose:0,op:[1,0,0],vis:0,prev:-1,fade:1,hold:0,top:null};
function unoPrep(){const on=PV.type==='uno'&&!PV.who,E=['intw','intp0','intp1','intp2'],S=[UNOL.w].concat(UNOL.p);
  E.forEach((id,i)=>{const e=$(id);if(on){e.src=S[i];warmImg(e);}else e.removeAttribute('src');e.style.display='none';});UW.a=0;UW.v=0;UW.pose=0;UW.op=[1,0,0];UW.vis=0;UW.prev=-1;UW.fade=1;UW.hold=0;['intp0','intp1','intp2'].forEach((id,i)=>{$(id).style.opacity=i?'0':'1';});}
// volante com inércia: mola + amortecimento atrás do comando de curva (P.stI), com tranco nas batidas e vibração fora da pista
function unoStep(dt,show){
  const E=['intw','intp0','intp1','intp2'];
  if(!show){if(UW.vis){UW.vis=0;for(const id of E)$(id).style.display='none';}return;}
  if(!UW.vis){UW.vis=1;for(const id of E)$(id).style.display='block';}
  const run=state==='run'||state==='count'||state==='slide',MAX=42*Math.PI/180,tg=run?clamp(P.stI||0,-1,1)*MAX:0;
  const h=Math.min(dt,.05),n=Math.max(1,Math.ceil(h/.008)),sd=h/n,now=performance.now()/1000;
  for(let i=0;i<n;i++){const sh=(Math.sin(now*47+i)+Math.sin(now*31))*(.9*Math.min(1,P.wob||0)+((P.zz===1&&P.sp>3)?.35:0));
    UW.v+=(170*(tg-UW.a)-20*UW.v+sh*14)*sd;UW.a+=UW.v*sd;}
  UW.a=clamp(UW.a,-MAX*1.35,MAX*1.35);const deg=UW.a*180/Math.PI;
  $('intw').style.transform='rotate('+deg.toFixed(2)+'deg)';
  // pose do jogador acompanha o lado da curva (com histerese): neutra, direita, esquerda
  // troca de pose sem piscar: a pose nova entra POR CIMA da antiga, que fica 100% opaca até a nova fechar (sem buraco de transparência);
  // tempo mínimo entre trocas evita tremer no limiar quando o volante vibra
  {const cur=UW.pose;let np=cur;
   if(cur===0){if(deg>9)np=1;else if(deg<-9)np=2;}
   else if(cur===1){if(deg<4)np=deg<-9?2:0;}
   else if(deg>-4)np=deg>9?1:0;
   UW.hold=Math.max(0,UW.hold-dt);
   if(np!==cur&&UW.hold<=0){UW.prev=cur;UW.pose=np;UW.fade=0;UW.hold=.14;
     if(!UW.top)UW.top=$('intp2');const ne=$('intp'+np);if(UW.top!==ne){UW.top.after(ne);UW.top=ne;}}
   UW.fade=Math.min(1,UW.fade+dt/.09);if(UW.fade>=1)UW.prev=-1;}
  for(let i=0;i<3;i++){const o=i===UW.pose?UW.fade:(i===UW.prev?1:0);if(UW.op[i]!==o){UW.op[i]=o;$('intp'+i).style.opacity=o<.01?'0':o.toFixed(3);}}
}
// ---------- Kadett do Lucas: interior em camadas (sprite stacking): interior -> mostradores -> volante -> jogador (8 poses) ----------
// p = números dos arquivos kadett-piloto-N na ORDEM do movimento, da esquerda para a direita:
//   8 = SÓ no drift para a esquerda | 2 = curva totalmente à esquerda | 11, 10 = esquerda crescendo (10 é a mais perto do reto)
//   3 = reto | 4, 5, 6, 7, 9 = direita crescendo | 1 = curva totalmente à direita.   Para reordenar, troque os números da lista p (não precisa renomear arquivos).
// n  = posição do quadro "reto" na lista (começando em 0)    hx,hy = centro do volante na arte (1186x880)    ws = tamanho do recorte do volante
// max = giro máximo do volante (graus)    th[i] = ângulo do volante (graus, + = direita) em que o jogador passa do quadro i para o i+1 (o primeiro, -999, é o do drift)
const KADL={w:"assets/img/kadett-volante.webp",p:["assets/img/kadett-piloto-8.webp","assets/img/kadett-lucas-01.webp","assets/img/kadett-lucas-02.webp","assets/img/kadett-lucas-03.webp","assets/img/kadett-lucas-04.webp","assets/img/kadett-lucas-05.webp","assets/img/kadett-lucas-06.webp","assets/img/kadett-lucas-07.webp","assets/img/kadett-lucas-08.webp","assets/img/kadett-lucas-09.webp","assets/img/kadett-lucas-10.webp","assets/img/kadett-lucas-11.webp","assets/img/kadett-lucas-12.webp","assets/img/kadett-lucas-13.webp","assets/img/kadett-lucas-14.webp","assets/img/kadett-lucas-15.webp","assets/img/kadett-lucas-16.webp","assets/img/kadett-lucas-17.webp","assets/img/kadett-lucas-18.webp","assets/img/kadett-lucas-19.webp","assets/img/kadett-lucas-20.webp","assets/img/kadett-lucas-21.webp","assets/img/kadett-lucas-22.webp","assets/img/kadett-lucas-23.webp","assets/img/kadett-lucas-24.webp","assets/img/kadett-lucas-25.webp","assets/img/kadett-lucas-26.webp","assets/img/kadett-lucas-27.webp","assets/img/kadett-lucas-28.webp","assets/img/kadett-lucas-29.webp","assets/img/kadett-lucas-30.webp","assets/img/kadett-lucas-31.webp","assets/img/kadett-lucas-32.webp","assets/img/kadett-lucas-33.webp","assets/img/kadett-lucas-34.webp","assets/img/kadett-lucas-35.webp","assets/img/kadett-lucas-36.webp","assets/img/kadett-lucas-37.webp","assets/img/kadett-lucas-38.webp","assets/img/kadett-lucas-39.webp","assets/img/kadett-lucas-40.webp","assets/img/kadett-lucas-41.webp","assets/img/kadett-lucas-42.webp","assets/img/kadett-lucas-43.webp","assets/img/kadett-lucas-44.webp","assets/img/kadett-lucas-45.webp"],n:23,hx:420,hy:553,ws:270,max:48,th:[-999,-44.0,-42.0,-39.9,-37.9,-35.8,-33.8,-31.7,-29.7,-27.6,-25.6,-23.5,-21.5,-19.4,-17.4,-15.3,-13.3,-11.3,-9.2,-7.2,-5.1,-3.1,-1.0,1.0,3.1,5.1,7.2,9.2,11.3,13.3,15.3,17.4,19.4,21.5,23.5,25.6,27.6,29.7,31.7,33.8,35.8,37.9,39.9,42.0,44.0]};
// p[0] é o quadro de drift (mão fora do volante); p[1..45] são os 45 quadros novos do Lucas (fotos kadett-lucas-01..45.webp), cobrindo esquerda->direita em sequência de upload;
// n=23 é o quadro usado como "reto" (meio aproximado da sequência). Se o sentido da curva parecer invertido, ou a transição parecer errada em algum trecho, é só avisar — a ordem é a melhor leitura
// visual que deu pra fazer das fotos; não há garantia de que bateu exatamente com o sentido que elas foram tiradas.
const KSUP=!!(window.CSS&&CSS.supports&&CSS.supports('mix-blend-mode','plus-lighter'));   // troca de quadro sem opacidade total: as duas imagens SOMAM 100%
const KE=KADL.p.map((_,i)=>'kdfr'+i);   // elementos próprios do Kadett (não reaproveitam intp0..intp2, que são do Uno), criados em kadPrep()
const KW={a:0,v:0,pose:KADL.n,tg:KADL.n,ch:[KADL.n],hold:0,vis:0,top:null,dl:0,op:KE.map((_,i)=>i===KADL.n?1:0)};
// cria logo (uma única vez, no carregamento) os elementos de imagem do Kadett dentro de #intpw, por cima do volante —
// assim existem desde o menu, antes mesmo de kadPrep() rodar (o próprio menu já limpa/zera esses elementos ao abrir)
(function kadMk(){const g=$('intpw');for(const id of KE){if(document.getElementById(id))continue;const e=document.createElement('img');e.id=id;e.alt='';
  e.style.cssText='position:fixed;left:0;top:0;display:none;pointer-events:none;max-width:none;user-select:none;-webkit-user-drag:none';
  g.appendChild(e);}})();
function kadPrep(){
  const on=PV.type==='kadett'&&!PV.who;
  KE.forEach((id,i)=>{const e=$(id);
    e.style.mixBlendMode=(on&&KSUP)?'plus-lighter':'';
    if(on){e.src=KADL.p[i];warmImg(e);e.style.display='none';e.style.opacity=i===KADL.n?'1':'0';}
    else{e.removeAttribute('src');e.style.display='none';e.style.opacity='0';}});
  if(on){const w=$('intw');w.src=KADL.w;warmImg(w);w.style.display='none';w.style.transform='';}
  KW.a=0;KW.v=0;KW.pose=KADL.n;KW.tg=KADL.n;KW.ch=[KADL.n];KW.hold=0;KW.vis=0;KW.top=null;KW.dl=0;KW.op=KE.map((id,i)=>i===KADL.n?1:0);
}
// mesma ideia do Uno: volante com inércia (mola + amortecimento atrás do comando de curva P.stI) e o jogador acompanha o giro.
// Como são 8 quadros, o jogador passa pelos quadros intermediários um a um (vira uma pequena animação de braços) em vez de pular.
function kadStep(dt,show){
  const EL=['intw'].concat(KE);
  if(!show){if(KW.vis){KW.vis=0;for(const id of EL)$(id).style.display='none';$('int').style.transform=$('intb').style.transform=$('intpw').style.transform='';}return;}
  if(!KW.vis){KW.vis=1;for(const id of EL)$(id).style.display='block';}
  const run=state==='run'||state==='count'||state==='slide',MAX=KADL.max*Math.PI/180,tg=run?clamp(P.stI||0,-1,1)*MAX:0;
  const h=Math.min(dt,.05),n=Math.max(1,Math.ceil(h/.008)),sd=h/n,now=performance.now()/1000;
  for(let i=0;i<n;i++){const sh=(Math.sin(now*47+i)+Math.sin(now*31))*(.9*Math.min(1,P.wob||0)+((P.zz===1&&P.sp>3)?.35:0));
    KW.v+=(170*(tg-KW.a)-20*KW.v+sh*14)*sd;KW.a+=KW.v*sd;}
  KW.a=clamp(KW.a,-MAX*1.35,MAX*1.35);const deg=KW.a*180/Math.PI;
  // balanço do carro: tremor leve e constante (motor/estrada) + mais forte com a velocidade e em terreno ruim — carroceria, painel, volante e Lucas se movem juntos, como se estivéssemos de fato dentro do carro
  const sp=Math.min(1,(P.sp||0)/26),rg=Math.min(1,(P.zz===1?1:0)+(LV>=4?.6:0)),
    bx=Math.sin(now*9.1)*.35+Math.sin(now*2.3)*.5*sp+Math.sin(now*13.7)*.4*rg,
    by=Math.sin(now*7.4+1.3)*.3+Math.cos(now*3.1)*.6*sp+Math.sin(now*16.1+.7)*.5*rg,
    br=Math.sin(now*2.9+.4)*.07*(1+sp)+Math.sin(now*11.3)*.09*rg;
  for(const id of['int','intb','intpw'])$(id).style.transform='translate('+bx.toFixed(2)+'px,'+by.toFixed(2)+'px) rotate('+br.toFixed(3)+'deg)';
  $('intw').style.transform='translate('+bx.toFixed(2)+'px,'+by.toFixed(2)+'px) rotate('+(deg+br).toFixed(2)+'deg)';
  // drift para a esquerda (Espaço segurado + volante à esquerda): só aí aparece o quadro 8 (primeiro da lista); sai dele com histerese
  const dr=P.dr||0;KW.dl=KW.dl?(dr>.2&&deg<-4?1:0):(dr>.35&&deg<-10?1:0);
  // o jogador "antecipa" o giro: usa o ponto entre o ângulo atual do volante e o ângulo pedido (assim os braços não ficam atrasados em relação ao volante)
  const pd=deg+(tg*180/Math.PI-deg)*.6;
  // quadro-alvo pelo ângulo (com histerese de 2° para não tremer no limite)
  const TH=KADL.th;let t=KW.tg;
  if(KW.dl)t=0;else{
    if(t===0)t=1;
    while(t<TH.length&&pd>=TH[t]+2)t++;
    while(t>1&&pd<TH[t-1]-2)t--;}
  KW.tg=t;
  // anda um quadro por vez até o alvo. Transição em "fusão": o quadro novo entra e o antigo sai ao mesmo tempo, com pesos que SEMPRE somam 100%
  // (modo plus-lighter dentro do grupo isolado #intpw) — o jogador não some nem pisca, e nenhuma imagem precisa ficar 100% opaca esperando.
  // Como os pesos sempre somam 100%, dá para trocar de quadro mais rápido do que a fusão dura sem acumular imagens "fantasma".
  KW.hold=Math.max(0,KW.hold-dt);
  if(KW.pose!==t&&KW.hold<=0){KW.pose+=t>KW.pose?1:-1;KW.hold=.03;
    KW.op[KW.pose]=0;KW.ch=KW.ch.filter(x=>x!==KW.pose);KW.ch.push(KW.pose);
    if(!KW.top)KW.top=$(KE[KE.length-1]);const ne=$(KE[KW.pose]);if(KW.top!==ne){KW.top.after(ne);KW.top=ne;}}
  const FD=.06,tp=KW.ch[KW.ch.length-1];
  KW.op[tp]=Math.min(1,KW.op[tp]+dt/FD);
  {let so=0;for(const k of KW.ch)if(k!==tp)so+=KW.op[k];const rest=1-KW.op[tp];
   for(const k of KW.ch)if(k!==tp)KW.op[k]=so>0?KW.op[k]*rest/so:0;
   KW.ch=KW.ch.filter(k=>k===tp||KW.op[k]>.01);for(let i=0;i<KE.length;i++)if(!KW.ch.includes(i))KW.op[i]=0;}
  for(let i=0;i<KE.length;i++){
    // sem suporte a plus-lighter (navegadores antigos): o quadro antigo fica 100% por baixo até o novo terminar (jeito anterior)
    const o=KSUP?KW.op[i]:(KW.ch.includes(i)?(i===tp?KW.op[i]:1):0);
    const e=$(KE[i]),v=o<.01?'0':o.toFixed(3);if(e._o!==v){e._o=v;e.style.opacity=v;}}
}
let _iv0=0;try{_iv0=+localStorage.getItem('mr_iv')||0;}catch(e){}
const INT={ready:false,menu:true,tr:0,pm:0,ov:0,c3:null,lens:0,fov:60,hn:0,xn:0,hf:78*Math.PI/180,iw:1186,ih:880,k:2,iv0:_iv0,dip:0};
function intLayout(){
  if(!INT.ready||!INTM[PV.type])return;
  const M=INTM[PV.type],W=innerWidth,H=innerHeight,s=Math.max(W/INT.iw,H/INT.ih)*(M.k||1),dw=INT.iw*s,dh=INT.ih*s,ax=W<H*1.1?(M.pa==null?.4:M.pa):.5,im=$('int');
  // motos (M.k<1): arte reduzida, colada no canto inferior esquerdo (as bordas cortadas do piloto coincidem com as da tela)
  const l=M.k?(dw>W?(W-dw)*(M.pa==null?.4:M.pa):0):(W-dw)*ax,t=M.k?(dh>H?(H-dh)*(M.ta==null?.12:M.ta):H-dh):(H-dh)*(M.ta==null?.45:M.ta);
  INT.l=l;INT.t=t;INT.s=dw/INT.iw;for(const e of [im,$('intb'),$('intg'),$('intd')].concat(KE.map($))){e.style.width=dw+'px';e.style.height=dh+'px';e.style.left=l+'px';e.style.top=t+'px';}
  {const R=(PV.type==='kadett'&&!PV.who)?KADL:UNOL,w=$('intw'),sz=R.ws*INT.s;w.style.width=w.style.height=sz+'px';w.style.left=(l+R.hx*INT.s-sz/2)+'px';w.style.top=(t+R.hy*INT.s-sz/2)+'px';}
  const f=dw/(2*Math.tan(INT.hf/2));              // distância focal em px, igual à da arte (cover)
  INT.fov=2*Math.atan(H/2/f)*180/Math.PI;
  INT.hn=1-2*(t+M.h*dh)/H;                          // horizonte (NDC y)
  INT.xn=2*(l+dw*(M.xa==null?.5:M.xa))/W-1;                            // eixo do carro (NDC x)
}
const intActive=()=>!!(INT.ready&&!INT.menu&&INTM[PV.type]&&(PV.iv===1||(PV.iv===2&&INT.tr>=.999)));   // câmera presa ao veículo (interna ou 1ª pessoa)
// ---------- efeitos do piloto/moto na visão interna (WebGL 2D): camisa ao vento, cabelo ao vento, cor da moto ----------
// Cada sprite tem um "mapa" (PNG RGBA): R = pintura da moto (recolorível), G = peso de movimento da camisa, B = peso de movimento do cabelo.
// O shader desloca a imagem só onde o peso é > 0 (ondas + rajadas, mais forte com a velocidade/boost) e recolore a pintura
// com a mesma regra usada nas motos externas (cor do menu * r/150).
const FX={ok:null,gl:null,pr:null,u:{},tex:{},job:0,rdy:false,set:'n'};
const FXV='attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}';
const FXF='#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n'+
'varying vec2 v;uniform sampler2D uT,uM;uniform vec2 uR;uniform float uTm,uWd,uSh,uHr,uOn;uniform vec3 uCol;\n'+
'void main(){\n'+
'  vec2 p=v*uR;vec4 m=texture2D(uM,v);\n'+
'  float gust=.5+.5*sin(uTm*2.1)*sin(uTm*.9+1.3);float amp=uWd*(.55+.7*gust);\n'+
'  float s1=sin(p.y*.042-uTm*8.5+p.x*.011),s2=sin(p.y*.105+uTm*12.5-p.x*.019),s3=sin(p.x*.028+uTm*6.5+p.y*.02);\n'+
'  vec2 d=vec2(s1+.45*s2,.8*s3+.3*s2)*m.g*uSh*amp+vec2(-.6,.45)*m.g*uSh*uWd*.6;\n'+
'  float h1=sin(p.x*.055+p.y*.047+uTm*15.),h2=sin(p.x*.105-p.y*.085-uTm*19.+1.7),h3=sin(p.y*.075+uTm*11.+p.x*.03);\n'+
'  d+=vec2(h1*.7+h3*.5,h2*.8+h1*.25)*m.b*uHr*amp+vec2(-.5,.9)*m.b*uHr*uWd*.6;\n'+
'  vec2 q=v+d/uR;vec4 c=texture2D(uT,q);vec4 mm=texture2D(uM,q);\n'+
'  vec3 rgb=c.a>.001?c.rgb/c.a:vec3(0.);\n'+
'  if(uOn>.5){float k=smoothstep(.35,.65,mm.r);vec3 t=min(uCol*rgb.r*1.7,vec3(1.));rgb=mix(rgb,t,k);}\n'+
'  gl_FragColor=vec4(rgb*c.a,c.a);\n'+
'}';
function fxInit(){
  if(FX.ok!==null)return FX.ok;
  FX.ok=false;
  try{
    const cv=$('intg');cv.width=INT.iw*INT.k;cv.height=INT.ih*INT.k;
    const gl=cv.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,stencil:false});
    if(!gl)return false;
    const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));return o;};
    const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,FXV));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FXF));gl.linkProgram(pr);
    if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(pr));
    gl.useProgram(pr);
    const bf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,bf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
    const loc=gl.getAttribLocation(pr,'a');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
    for(const n of['uT','uM','uR','uTm','uWd','uSh','uHr','uOn','uCol'])FX.u[n]=gl.getUniformLocation(pr,n);
    gl.uniform1i(FX.u.uT,0);gl.uniform1i(FX.u.uM,1);gl.uniform2f(FX.u.uR,INT.iw,INT.ih);
    gl.viewport(0,0,INT.iw*INT.k,INT.ih*INT.k);gl.clearColor(0,0,0,0);gl.disable(gl.BLEND);
    cv.addEventListener('webglcontextlost',e=>{e.preventDefault();FX.ok=false;FX.rdy=false;});
    FX.gl=gl;FX.pr=pr;FX.ok=true;
  }catch(e){FX.ok=false;FX.gl=null;}
  return FX.ok;
}
const fxLoad=src=>new Promise(res=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>res(null);i.src=src;});
function fxTex(img,pm){
  const gl=FX.gl,t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,pm);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  return t;
}
// chamado ao começar a corrida com uma moto: carrega sprite(s) + mapa(s) do piloto escolhido
function fxPrep(){
  FX.rdy=false;
  if(!INTM[PV.type]||!INTM[PV.type].fx||!fxInit())return;
  const id=++FX.job,CS=PV.who?BINTIMG2:BINTIMG,MS=BINTMAP[PV.who?'m':'l'],ks=PV.type==='hayabusa'?[[PV.type,'n'],['hayabusab','b']]:[[PV.type,'n']];
  Promise.all(ks.map(([k,s])=>Promise.all([fxLoad(CS[k]),fxLoad(MS[k])]).then(([a,b])=>({s,a,b})))).then(rs=>{
    if(id!==FX.job||!FX.gl||!FX.ok)return;
    if(rs.some(r=>!r.a||!r.b))return;
    const gl=FX.gl;for(const s in FX.tex){gl.deleteTexture(FX.tex[s][0]);gl.deleteTexture(FX.tex[s][1]);}FX.tex={};
    for(const r of rs)FX.tex[r.s]=[fxTex(r.a,true),fxTex(r.b,false)];
    FX.rdy=true;
  });
}
function fxDraw(set){
  const gl=FX.gl,T=FX.tex[set]||FX.tex.n;if(!gl||!T)return;
  const spf=Math.min(1,P.sp/MAXSP),wd=.14+.86*spf+(P.boost>0?.6:0);
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,T[0]);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,T[1]);
  const col=CCOL[PV.ci];
  gl.uniform1f(FX.u.uTm,tick);gl.uniform1f(FX.u.uWd,wd);gl.uniform1f(FX.u.uSh,8);gl.uniform1f(FX.u.uHr,7);
  if(col){const c=hx(col);gl.uniform1f(FX.u.uOn,1);gl.uniform3f(FX.u.uCol,c[0]/255,c[1]/255,c[2]/255);}else gl.uniform1f(FX.u.uOn,0);
  gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
}
let BASEFOV=66;
function rs(){rd.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;BASEFOV=Math.min(80,Math.max(66,2*Math.atan(Math.tan(50*Math.PI/180)/cam.aspect)*180/Math.PI));cam.fov=BASEFOV;cam.updateProjectionMatrix();pxResize();intLayout();}
addEventListener('resize',rs);rs();
const hemi=new THREE.HemisphereLight(0xffffff,0x887766,.85);scene.add(hemi);
const TINTM=[],_C3=new THREE.Color();let nt=LV===2&&!SB?1:0,nT=LV===2&&!SB?1:0,ntA=-1;let FG=0;const _FOGC=new THREE.Color(0x7f98c0);const DET=[],XING=[],SOLB={};let DETALLOW=false;
function detBlock(s,lat){if(VIA&&vBlk(s,lat))return true;for(const d of DET){const u=(s-d.uE)*d.dir,l=d.side>0?lat:-36-lat;if(u>-34&&u<d.Lp+d.Lr+34&&l>8&&l<d.W+64)return true;}
  for(const x of XING)if(Math.abs(s-x.u)<34)return true;return false;}
function detOn(u,ell,side,m){const hw=14+m;for(const d of DET){if(d.side!==side)continue;const q=(u-d.uE)*d.dir;if(q<-hw||q>d.Lp+d.Lr+m)continue;if(detDist(d.W,d.Lp,d.Lr,q,ell)<=hw)return true;}return false;}
function detBox(u,ell,side,m){for(const d of DET){if(d.side!==side)continue;const q=(u-d.uE)*d.dir;if(q>-34-m&&q<d.Lp+d.Lr+34+m&&ell>8&&ell<d.W+64+m)return true;}return false;}
const stars=(()=>{const n=420,p=new Float32Array(n*3);for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,e=.12+Math.random()*1.25,r=870;p[i*3]=Math.cos(a)*Math.cos(e)*r;p[i*3+1]=Math.sin(e)*r;p[i*3+2]=Math.sin(a)*Math.cos(e)*r;}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));
  const o=new THREE.Points(g,new THREE.PointsMaterial({color:0xffffff,size:2.2,sizeAttenuation:false,fog:false,transparent:true,opacity:0,depthWrite:false}));o.frustumCulled=false;scene.add(o);return o;})();
const SKY=(()=>{if(LV<2)return null;const g=new THREE.Group(),R=860,mk=(c,w,h)=>{const t=new THREE.CanvasTexture(c);return t;};
  const mc=document.createElement('canvas');mc.width=mc.height=256;{const x=mc.getContext('2d'),gr=x.createRadialGradient(128,128,40,128,128,128);gr.addColorStop(0,'rgba(210,225,255,.55)');gr.addColorStop(.5,'rgba(150,180,255,.16)');gr.addColorStop(1,'rgba(150,180,255,0)');x.fillStyle=gr;x.fillRect(0,0,256,256);
    x.beginPath();x.arc(128,128,58,0,7);x.fillStyle='#f4f1e2';x.fill();x.save();x.clip();for(const[cx,cy,r,a]of[[108,106,14,.16],[148,120,18,.14],[122,152,12,.17],[150,92,8,.15],[100,138,9,.12],[136,142,7,.13]]){x.beginPath();x.arc(cx,cy,r,0,7);x.fillStyle='rgba(120,120,110,'+a+')';x.fill();}x.restore();}
  const moon=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(mc),transparent:true,depthWrite:false,fog:false}));moon.scale.set(300,300,1);moon.renderOrder=1;
  const E=.3,A=.32,put=(o,a,e,r)=>o.position.set(Math.sin(a)*Math.cos(e)*r,Math.sin(e)*r,-Math.cos(a)*Math.cos(e)*r);put(moon,A,E,R);g.add(moon);
  const cc=document.createElement('canvas');cc.width=256;cc.height=128;{const x=cc.getContext('2d');for(let i=0;i<22;i++){const px=40+Math.random()*176,py=44+Math.random()*40,r=16+Math.random()*26,gr=x.createRadialGradient(px,py,0,px,py,r);gr.addColorStop(0,'rgba(40,48,78,.55)');gr.addColorStop(1,'rgba(40,48,78,0)');x.fillStyle=gr;x.beginPath();x.arc(px,py,r,0,7);x.fill();}}
  const ct=new THREE.CanvasTexture(cc);g.userData.cl=[];
  for(const[da,de,w,h,o]of[[-.12,-.02,330,120,.85],[.05,.04,360,120,.7],[.2,-.03,300,100,.8],[.42,.08,380,130,.75],[-.4,.06,420,140,.8],[.0,.2,340,110,.55],[.65,.0,360,120,.7],[-.7,-.02,380,130,.7],[.3,.17,300,100,.5],[-.25,.14,320,110,.55]]){const c=new THREE.Sprite(new THREE.SpriteMaterial({map:ct,transparent:true,depthWrite:false,fog:false,opacity:0}));c.scale.set(w,h,1);c.userData.o=o;c.renderOrder=2;put(c,A+da,E+de,R-5);g.add(c);g.userData.cl.push(c);}
  g.userData.moon=moon;scene.add(g);return g;})();
const sunL=new THREE.DirectionalLight(0xfff0d0,.7);sunL.position.set(-30,60,20);scene.add(sunL);
