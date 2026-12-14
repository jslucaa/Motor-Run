/* Motor Run — rádio (mini music player, tecla R = próxima música, teclas + e − = volume) e biblioteca de efeitos sonoros
   Músicas:  assets/audio/musica/  (lista em playlist.json)
   Efeitos:  assets/audio/sfx/     (nomes em sfx.json; use tocarSfx('nome') no código)
   O rádio começa a tocar quando a partida começa e só aparece quando uma música inicia ou é trocada. */
const RADIO={lista:[],i:-1,vol:.5,el:null,ui:null,iniciou:false,carregou:false,hideT:0,bloqueado:false,until:0,vvT:0,volSalvo:false,
  URL:'assets/audio/musica/'};
try{const v=parseFloat(localStorage.getItem('mr_radio_vol'));if(isFinite(v)){RADIO.vol=Math.max(0,Math.min(1,v));RADIO.volSalvo=true;}}catch(e){}   // volume escolhido pelo jogador fica guardado
function radioUI(){
  if(RADIO.ui)return RADIO.ui;
  const d=document.createElement('div');d.id='radio';
  d.innerHTML='<div class="re"><i></i><i></i><i></i><i></i></div><div class="rx"><div class="rl">RÁDIO</div><div class="rt"></div><div class="rv"><b class="vm">−</b><div class="rb"><i></i></div><b class="vp">+</b><span class="rn"></span></div><div class="rk"><b>R</b> próxima música &nbsp;<b>−</b><b>+</b> volume</div></div>';
  d.onclick=()=>radioProxima();            // no celular: toque no player para trocar
  d.querySelector('.re').onclick=e=>{e.stopPropagation();radioVolMostrar();};          // no celular: toque no equalizador para mostrar os botões de volume
  d.querySelector('.vm').onclick=e=>{e.stopPropagation();radioVol(-.05);};
  d.querySelector('.vp').onclick=e=>{e.stopPropagation();radioVol(.05);};
  document.body.appendChild(d);RADIO.ui=d;return d;
}
function radioMostrar(){
  const f=RADIO.lista[RADIO.i];if(!f)return;
  const d=radioUI();
  d.querySelector('.rt').textContent=(f.artista?f.artista+' — ':'')+f.titulo;
  radioPing(5000);
}
// mantém o cartão do rádio na tela por ms (sempre vale o prazo mais longo pedido)
function radioPing(ms){const d=radioUI(),agora=performance.now();d.classList.add('on');
  RADIO.until=Math.max(RADIO.until,agora+ms);clearTimeout(RADIO.hideT);
  RADIO.hideT=setTimeout(()=>{d.classList.remove('on');d.classList.remove('vv');},Math.max(0,RADIO.until-agora));}
// barra de volume: aparece dentro do cartão do rádio quando o volume é mexido e some sozinha
function radioVolDesenhar(){const d=radioUI(),p=Math.round(RADIO.vol*100);
  d.querySelector('.rb i').style.width=p+'%';d.querySelector('.rn').textContent=p===0?'mudo':p+'%';}
function radioVolMostrar(){radioVolDesenhar();const d=radioUI();d.classList.add('vv');radioPing(2600);
  clearTimeout(RADIO.vvT);RADIO.vvT=setTimeout(()=>d.classList.remove('vv'),2400);}
function radioVol(delta){
  RADIO.vol=Math.max(0,Math.min(1,Math.round((RADIO.vol+delta)*100)/100));
  if(RADIO.el)RADIO.el.volume=RADIO.vol;
  try{localStorage.setItem('mr_radio_vol',String(RADIO.vol));RADIO.volSalvo=true;}catch(e){}
  radioVolMostrar();
}
function radioTocar(i){
  const L=RADIO.lista;if(!L.length)return;
  RADIO.i=((i%L.length)+L.length)%L.length;
  if(!RADIO.el){
    RADIO.el=new Audio();RADIO.el.preload='auto';
    RADIO.el.addEventListener('ended',()=>radioTocar(RADIO.i+1));          // acabou: segue para a próxima
    RADIO.el.addEventListener('error',()=>{if(L.length>1)setTimeout(()=>radioTocar(RADIO.i+1),400);});   // arquivo faltando: pula
  }
  RADIO.el.src=RADIO.URL+encodeURIComponent(L[RADIO.i].arquivo);
  RADIO.el.volume=RADIO.vol;
  const p=RADIO.el.play();
  if(p&&p.catch)p.catch(()=>{               // navegador exigiu um toque/tecla antes de tocar: tenta de novo na próxima interação
    if(RADIO.bloqueado)return;RADIO.bloqueado=true;
    const retry=()=>{RADIO.bloqueado=false;removeEventListener('pointerdown',retry);removeEventListener('keydown',retry);
      try{RADIO.el.play().catch(()=>{});}catch(e){}};
    addEventListener('pointerdown',retry);addEventListener('keydown',retry);
  });
  radioMostrar();
}
function radioProxima(){if(RADIO.iniciou&&RADIO.lista.length)radioTocar(RADIO.i+1);}
function radioIniciar(){
  RADIO.iniciou=true;
  fetch(RADIO.URL+'playlist.json').then(r=>r.ok?r.json():null).then(j=>{
    if(!j||!Array.isArray(j.faixas))return;
    RADIO.lista=j.faixas.map(f=>typeof f==='string'?{arquivo:f}:f).filter(f=>f&&f.arquivo)
      .map(f=>({arquivo:f.arquivo,titulo:f.titulo||String(f.arquivo).replace(/\.[^.]+$/,''),artista:f.artista||''}));
    if(typeof j.volume==='number'&&!RADIO.volSalvo)RADIO.vol=Math.max(0,Math.min(1,j.volume));   // o volume que o jogador escolheu vale mais que o da lista
    RADIO.carregou=true;
    if(RADIO.lista.length)radioTocar(0);
  }).catch(()=>{});
}
addEventListener('keydown',e=>{if(e.code==='KeyR'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey)radioProxima();});
addEventListener('keydown',e=>{               // + e − (também as do teclado numérico) mudam o volume do som do carro; segurar a tecla repete
  if(e.ctrlKey||e.metaKey||e.altKey)return;const t=e.target&&e.target.tagName;if(t==='INPUT'||t==='TEXTAREA'||t==='SELECT')return;
  const mais=e.key==='+'||e.key==='='||e.code==='NumpadAdd',menos=e.key==='-'||e.key==='_'||e.code==='NumpadSubtract'||e.code==='Minus';
  if(!mais&&!menos)return;if(!RADIO.iniciou&&state==='menu')return;radioVol(mais?.05:-.05);});
setInterval(()=>{                                 // liga o rádio quando a partida começa e acompanha a pausa do jogo
  if(!RADIO.iniciou){if(state!=='menu')radioIniciar();return;}
  const a=RADIO.el;if(!a||RADIO.bloqueado)return;
  if(paused&&!a.paused)a.pause();
  else if(!paused&&a.paused&&!a.ended&&a.src)a.play().catch(()=>{});
  if(RADIO.ui)RADIO.ui.classList.toggle('pausado',a.paused);
},250);

/* ---------- efeitos sonoros ---------- */
const SFXLIB={sons:null,vol:.8,URL:'assets/audio/sfx/',cache:{},carregando:false};
function sfxCarregar(){
  if(SFXLIB.sons||SFXLIB.carregando)return;SFXLIB.carregando=true;
  fetch(SFXLIB.URL+'sfx.json').then(r=>r.ok?r.json():null).then(j=>{
    SFXLIB.sons=(j&&j.sons)||{};if(j&&typeof j.volume==='number')SFXLIB.vol=j.volume;
  }).catch(()=>{SFXLIB.sons={};});
}
function tocarSfx(nome,vol){                      // tocarSfx('buzina'); tocarSfx('batida',0.5)
  sfxCarregar();
  const arq=SFXLIB.sons&&SFXLIB.sons[nome];if(!arq)return;
  let a=SFXLIB.cache[nome];
  if(!a){a=SFXLIB.cache[nome]=new Audio(SFXLIB.URL+encodeURIComponent(arq));a.preload='auto';}
  const c=a.cloneNode();                          // permite o mesmo efeito sobreposto
  c.volume=Math.max(0,Math.min(1,(vol==null?1:vol)*SFXLIB.vol));
  c.play().catch(()=>{});
}
setTimeout(sfxCarregar,3000);
