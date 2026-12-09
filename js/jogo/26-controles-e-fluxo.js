/* Motor Run — controles, menu in-game e fluxo da partida
   (módulo de script clássico: compartilha o escopo global com os demais; ordem de carga em js/carregador.js) */
// ---------- controles ----------
const key={},tch={l:0,r:0,a:0,b:0,d:0};
// vista 3/4 traseira (drift, só do jogador, só enquanto segura Espaço): ângulo-alvo por tipo de veículo (th>0: nariz para a direita, ou seja, para dentro de uma curva à direita)
const VANG={car:.62,bike:-.45,bikeM:-.45},SPV=()=>!!(key.Space||tch.d);
const lastTap={d:0,t:0};
function tap(d){const n=performance.now();if(lastTap.d===d&&n-lastTap.t<320){lastTap.t=0;}else{lastTap.d=d;lastTap.t=n;}}
addEventListener('keydown',e=>{key[e.code]=1;if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();if(!e.repeat){if(e.code==='KeyP'||e.code==='Escape')togglePause();if(e.code==='KeyG')toggleGfx();if(e.code==='ArrowLeft'||e.code==='KeyA')tap(-1);if(e.code==='ArrowRight'||e.code==='KeyD')tap(1);if(e.code==='ArrowUp'||e.code==='KeyW')tapA();}});

function boost(){if(state==='run'&&P.bcd<=0&&P.sp>3){P.boost=1.5;P.bcd=5;P.sp+=6;P.th=1;shake=Math.max(shake,.3);beep(700,.25);}}
let lastA=0;function tapA(){const n=performance.now();if(n-lastA<320){boost();lastA=0;}else lastA=n;}

addEventListener('keyup',e=>key[e.code]=0);


// ---------- fluxo ----------
const fmt=t=>Math.floor(t/60)+':'+(t%60).toFixed(1).padStart(4,'0');
function overlay(html){const o=$('ov');o.style.display=html?'flex':'none';o.innerHTML=html||'';}
const VEH={moto:{n:'MOTO',acc:17,top:56,turn:1,car:0},cb500:{n:'CB500',acc:18,top:60,turn:1.02,car:0},biz:{n:'BIZ',acc:13,top:47,turn:1.12,car:0},hayabusa:{n:'HAYABUSA',acc:21,top:74,turn:.92,car:0},fusca:{n:'FUSCA',acc:13,top:50,turn:.9,car:1},uno:{n:'UNO',acc:15,top:53,turn:.95,car:1},kombi:{n:'KOMBI',acc:11,top:47,turn:.8,car:1},escort:{n:'ESCORT',acc:16,top:55,turn:1,car:1},kadett:{n:'KADETT',acc:17.5,top:57,turn:1.05,car:1}};
const PV={type:'moto',ci:0,who:0,car:0,cam:0,ch:0,views:null,iv:1};
const bkey=()=>PV.who?({hayabusa:'hayabusa2',cb500:'cb500c',biz:'bizc',moto:'motoc'}[PV.type]||PV.type):PV.type;
const swapBike=()=>0;
const warmImg=e=>{if(e&&e.getAttribute('src')&&e.decode)e.decode().catch(()=>{});};
function pvUpdate(){
  const V=VEH[PV.type];
  document.querySelectorAll('.vb').forEach(b=>b.classList.toggle('on',b.dataset.v===PV.type));
  document.querySelectorAll('.sw').forEach(b=>b.classList.toggle('on',+b.dataset.c===PV.ci));
  let url;
  if(V.car)url=frameTex(carViews(PV.type,PV.ci,0,-1,1,PV.who),'bl',0).full.toDataURL();else{buildTex(BIKEIMG[bkey()],CCOL[PV.ci],BIKEMETA[bkey()],swapBike());url=TEX.front340.url;}
  document.querySelectorAll('.cb').forEach(b=>b.classList.toggle('on',+b.dataset.w===PV.who));
  $('pv').src=url;
  const st=n=>'■'.repeat(n)+'□'.repeat(5-n);
  $('stats').textContent='Aceleração '+st(clamp(Math.round((V.acc-9)/2),1,5))+'  Vel. máx. '+st(clamp(Math.round((V.top-42)/3),1,5))+'  Agilidade '+st(clamp(Math.round((V.turn-.6)/.12),1,5));
}
function applyVehicle(){
  const V=VEH[PV.type];PV.car=V.car;MAXSP=V.top;ACC=V.acc;TURN=V.turn;PV.cam=V.car?1.6:0;PV.ch=V.car?.5:0;
  if(!V.car){buildTex(BIKEIMG[bkey()],CCOL[PV.ci],BIKEMETA[bkey()],swapBike());TEXB=null;if(PV.type==='hayabusa'){TEXB={};if(PV.who)buildTex(bikeImg2,CCOL[PV.ci],BMETA2.hayabusa2b,0,TEXB);else buildTex(bikeImg3,CCOL[PV.ci],BMETA3.hayabusab,0,TEXB);}{const bp=BIKEMETA[bkey()].p,wv=bp?bp.wh:[.38,.65,.115,79];pSpr.userData.u.uWh.value.set(wv[0],wv[1],wv[2],wv[3]);}pSpr.userData.k='';setView('rear',0);$('mk').src=TEX.rear0.url;pSpr.visible=true;pCar.visible=false;pCarW.visible=false;
    {const BS=PV.who?BINTIMG2:BINTIMG;$('int').src=BS[PV.type];if(BS[PV.type+'b'])$('intb').src=BS[PV.type+'b'];else $('intb').removeAttribute('src');warmImg($('int'));warmImg($('intb'));intLayout();fxPrep();}}
  else{TEXB=null;PV.views=carViews(PV.type,PV.ci,0,-1,1,PV.who);pCar.userData.cs=CWID[PV.type]/PV.views.base.back.width;pCar.userData.k='';pSpr.visible=false;pCar.visible=true;pCarW.visible=true;$('int').src=(PV.who?INTIMG2:INTIMG)[PV.type];warmImg($('int'));unoPrep();kadPrep();intLayout();$('mk').src=frameTex(PV.views,'back',0).full.toDataURL();}
}
function menu(){
  if(LV===4&&!VEH[PV.type].car)PV.type=Object.keys(VEH).find(k=>VEH[k].car);
  INT.menu=true;INT.tr=0;INT.ov=-1;$('int').style.display='none';$('intb').style.display='none';$('intg').style.display='none';$('intd').style.display='none';for(const id of['intw','intp0','intp1','intp2','intp3','intp4','intp5','intp6','intp7'])$(id).style.display='none';UW.vis=0;KW.vis=0;INT.ds='x';
  if(window.MR_SEL)return;   // a página inicial leve já escolheu tudo
  const vb=Object.keys(VEH).filter(k=>LV!==4||VEH[k].car).map(k=>`<button class="vb" data-v="${k}">${VEH[k].n}</button>`).join('');
  const sw=CSW.map((c,i)=>`<button class="sw" data-c="${i}" style="background:${c}"></button>`).join('');
  overlay(`<img id="pv"><h1 class="mr" data-t="MOTOR RUN"><i class="sl"><b></b><b></b><b></b><b></b><b></b></i><span>MOTOR RUN</span></h1><div id="chrow"><button class="cb" data-w="0">LUCAS</button><button class="cb" data-w="1">MATEUS</button></div><div id="vrow">${vb}</div><div id="srow">${sw}</div><div id="grow"><button class="gb" data-g="0">GRÁFICO ORIGINAL</button><button class="gb" data-g="1">GRÁFICO PIXEL ART</button><button class="gb" data-g="2">GRÁFICO CELL SHADE</button><button class="gb" data-g="3">GRÁFICO QUADRINHOS</button><button class="gb" data-g="4">GRÁFICO NOIR</button><button class="gb" data-g="5">GRÁFICO RENASCENTISTA</button><button class="gb" data-g="6">GRÁFICO REALISTA</button><button class="gb" data-g="7">GRÁFICO PBR 3D (RECARREGA)</button></div><div id="lvrow" style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center"><button class="gb" data-lv="1">FASE 1 - ESTRADA</button><button class="gb" data-lv="2">FASE 2 - CIDADE NOTURNA</button><button class="gb" data-lv="3">FASE 3 - SERRA E MATA</button><button class="gb" data-lv="4">FASE 4 - OFF ROAD</button><button class="gb" data-lv="5">FASE 5 - DESERTO RALLY</button></div><div id="stats"></div><p><b>←/→</b> ou A/D: direção. <b>↑</b>/W: acelerar. <b>↓</b>/S: freio (parado, segure para dar <b>ré</b>). Na câmera interna a direção é livre: dá para fazer retorno e andar na contramão. <b>Espaço</b> (segurar): drift / cavalo de pau — o fundo escorrega; quanto mais rápido, mais rápido o giro.  <b>C</b>: alterna câmera externa/interna.</p><button id="go">COMEÇAR</button>`);
  document.querySelectorAll('.vb').forEach(b=>b.onclick=()=>{PV.type=b.dataset.v;pvUpdate();});
  document.querySelectorAll('.sw').forEach(b=>b.onclick=()=>{PV.ci=+b.dataset.c;pvUpdate();});
  document.querySelectorAll('.cb').forEach(b=>b.onclick=()=>{PV.who=+b.dataset.w;pvUpdate();});
  document.querySelectorAll('.gb[data-g]').forEach(b=>b.onclick=()=>setGfx(+b.dataset.g));document.querySelectorAll('.gb[data-lv]').forEach(b=>{b.classList.toggle('on',+b.dataset.lv===LV);b.onclick=()=>{if(+b.dataset.lv!==LV)goLevel(+b.dataset.lv,false);};});gfxSync();
  pvUpdate();
  $('go').onclick=()=>{audio();applyVehicle();setEngine(PV.type);start();};
}
function resetRace(){
  Object.assign(P,{rv:0,chd:0,hd:0,wr:0,rel:0,zz:0,s:0,lat:0,sp:0,xv:0,inv:0,hits:0,pass:0,t:0,zone:0,sim:0,slide:0,th:0,bk:0,wob:0,ca:0,acc:0,lean:0,dash:0,dd:0,boost:0,bcd:0,br:0,yaw:0,kv:0,ex:0,sv:0,dr:0,da:0,ddir:0,leg:0,cw:0,tm:null,dk:0,ya2:undefined,vy2:0,vz:false,vap:false,vsg:0,vpop:0,gp:undefined,ya:0,vy:0,air:0,fly:false,roof:false,at:0,tf:0,cd:0,jy:0,ck:0,stI:0,yawI:0,dem:0,rc:0});onc.forEach(o=>{o.s=rnd(80,1500);o.hid=0;});prevPass=0;prevRank=opps.length+1;hitStop=0;opps.forEach(o=>{o.s=o.s0;o.v=0;o.kick=0;o.tm=null;o.lane=o.lane0;o.lc=o.lane0;o.lt=0;o.pl=o.lane0;o.gp=undefined;o.air=0;o.fly=false;o.roof=false;o.at=0;o.tf=0;o.vy=0;o.jy=0;});
  WX.reset();smoke.clear();fire.clear();flame.clear();sparks.clear();leafG.clear();leafY.clear();ragReset();crushReset();skids.forEach(s=>{s.position.y=-9;s.visible=false;});
  bgT.setHex(ZC[0].bg);gT.setHex(ZC[0].gr);dirtT=LV>=4?1:0;nT=nt=(LV===2?1:LV===4?.08:0);FG=0;gU.uMix.value=LV>=4?1:0;bg.copy(bgT);ground.material.color.copy(gT);if(SB)sbReset();
}
function start(){
  resetRace();
  INT.menu=false;INT.pm=PV.iv;INT.tr=(PV.iv===2&&INTM[PV.type])?1:0;INT.ov=-1;state='count';cdT=SB?.5:3.2;overlay('');
}
function banner(s){const z=$('zone');z.textContent=s;z.style.opacity=1;zoneT=2.6;}
function pop(s){const p=$('pop');p.textContent=s;p.style.opacity=1;popT=1;}
function crash(o,rel){
  let side=P.lat>=o.lat?1:-1,km=1;
  if(SB&&o.x!==undefined){const p0=track(P.s,P.lat),dx=p0.x-o.x,dz=p0.z-o.z,m=Math.hypot(dx,dz)||1,lc=(dx*Math.cos(p0.ph)+dz*Math.sin(p0.ph))/m;side=lc>=0?1:-1;km=.3+.7*Math.abs(lc);}   // sandbox: empurrão para longe do outro veículo, sem forçar rumo
  const imp=clamp(rel/26,.35,1.3),t=track(o.s===undefined?P.s:o.s,o.lat===undefined?P.lat:o.lat);
  P.tm={t:1.2,d:1.2,dir:side};o.tm=null;P.hits++;{const iv=intActive();P.sp=iv?Math.min(P.sp,Math.max(o.v*.35,P.sp*.55)):Math.min(P.sp,o.v*.35);P.th=iv?.3:0;P.kv=side*(9+imp*14)*km*(iv?.6:1);P.stI=0;P.rc=1;}P.yaw=0;P.lat+=side*.6;P.inv=1.1;P.wob=imp;P.dash=0;P.boost=0;
  shake=.5+imp*1.1;hitStop=.08+imp*.06;
  o.kick=-side*(5+imp*6);o.v=Math.min(o.v,o.v0)*.94;
  if(o.lc!==undefined){const st=(LV===4?.42:1)*9,mx=LV===5?27:st;o.lane=clamp(Math.round(o.lane/st-side)*st,-mx,mx);o.lt=.9;}
  for(let i=0;i<22;i++)sparks.e(t.x+rnd(-.6,.6),rnd(.3,1.2),t.z+rnd(-1,1),rnd(-6,6),rnd(1,7),rnd(-4,4),rnd(.3,.7));
  for(let i=0;i<6;i++)smoke.e(t.x+rnd(-.6,.6),.5,t.z+rnd(-1,1),rnd(-2,2),rnd(.5,2),rnd(-2,2),rnd(.5,1));
  crashSnd();if(!SB){P.hd=phiAt(P.s);P.rel=0;}   // sandbox (direção livre): mantém o rumo do carro após a batida
  susKick(PS,-1.8,-.35,-side*1.1);if(o.su)susKick(o.su,-1.2,.25,side*1.0);
}

const _cf=new THREE.Vector3();
const ahead=()=>{let n=0;for(const o of opps)if(o.s>P.s)n++;return n;};
const _hud={};
