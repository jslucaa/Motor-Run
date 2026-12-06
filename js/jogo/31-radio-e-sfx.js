/* Motor Run — rádio (mini music player, tecla R = próxima música) e biblioteca de efeitos sonoros
   Músicas:  assets/audio/musica/  (lista em playlist.json)
   Efeitos:  assets/audio/sfx/     (nomes em sfx.json; use tocarSfx('nome') no código)
   O rádio começa a tocar quando a partida começa e só aparece quando uma música inicia ou é trocada. */
const RADIO={lista:[],i:-1,vol:.5,el:null,ui:null,iniciou:false,carregou:false,hideT:0,bloqueado:false,
  URL:'assets/audio/musica/'};
function radioUI(){
  if(RADIO.ui)return RADIO.ui;
  const d=document.createElement('div');d.id='radio';
  d.innerHTML='<div class="re"><i></i><i></i><i></i><i></i></div><div class="rx"><div class="rl">RÁDIO</div><div class="rt"></div><div class="rk"><b>R</b> próxima música</div></div>';
  d.onclick=()=>radioProxima();            // no celular: toque no player para trocar
  document.body.appendChild(d);RADIO.ui=d;return d;
}
function radioMostrar(){
  const f=RADIO.lista[RADIO.i];if(!f)return;
  const d=radioUI();
  d.querySelector('.rt').textContent=(f.artista?f.artista+' — ':'')+f.titulo;
  d.classList.add('on');
  clearTimeout(RADIO.hideT);RADIO.hideT=setTimeout(()=>d.classList.remove('on'),5000);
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
    if(typeof j.volume==='number')RADIO.vol=Math.max(0,Math.min(1,j.volume));
    RADIO.carregou=true;
    if(RADIO.lista.length)radioTocar(0);
  }).catch(()=>{});
}
addEventListener('keydown',e=>{if(e.code==='KeyR'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey)radioProxima();});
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
