/* Motor Run — página inicial leve (sem three.js, sem fases): só escolhe as opções.
   O jogo pesado só é carregado ao clicar em COMEÇAR (ver js/carregador.js). */
(function(){
  /* ARTE DA CAPA: cole aqui o data URI (data:image/jpeg;base64,...) da imagem estática. Vazio = fundo degradê provisório. */
  var MENU_ART="";

  var VEHS=[['moto','MOTO',0],['cb500','CB500',0],['biz','BIZ',0],['hayabusa','HAYABUSA',0],['fusca','FUSCA',1],['uno','UNO',1],['kombi','KOMBI',1],['escort','ESCORT',1],['kadett','KADETT',1]];
  var COLS=['#b52330','#2b5fb0','#2f8a4a','#d9a62a','#e8e8e8','#222428','#c8501e','#6b3fa0','#2aa6a0',
            'linear-gradient(135deg,#ffffff 0%,#9fb0bd 38%,#e9eff3 52%,#56626d 78%,#c7d2da 100%)',
            'linear-gradient(135deg,#fff3b8 0%,#e0b034 35%,#8a5a00 58%,#f4cf5a 80%,#b98a1a 100%)'];
  var COLN=['Vermelho','Azul','Verde','Amarelo','Branco','Preto','Laranja','Roxo','Turquesa','Cromado','Dourado metálico'];
  var GFX=['ORIGINAL','PIXEL ART','CELL SHADE','QUADRINHOS','NOIR','RENASCENTISTA','REALISTA','PBR 3D'];
  var LVS=['FASE 1 - ESTRADA','FASE 2 - CIDADE NOTURNA','FASE 3 - SERRA E MATA','FASE 4 - OFF ROAD','FASE 5 - DESERTO RALLY','SANDBOX - CIDADE LIVRE'];
  var $=function(id){return document.getElementById(id);};

  var S={lv:1,type:'moto',ci:0,who:0,gfx:0,iv:null};
  try{
    var o=JSON.parse(localStorage.getItem('mr_sel')||'null');
    if(o){if(o.lv>=1&&o.lv<=6)S.lv=o.lv|0;if(o.who===0||o.who===1)S.who=o.who;if(o.ci>=0&&o.ci<COLS.length)S.ci=o.ci|0;
      if(VEHS.some(function(v){return v[0]===o.type;}))S.type=o.type;}
    var g=+localStorage.getItem('mr_gfx')||0;S.gfx=(g>=0&&g<=7)?g:0;
  }catch(e){}
  var hm=/fase([1-6])/.exec(location.hash||'');if(hm)S.lv=+hm[1];if(/sandbox/i.test(location.hash||''))S.lv=6;

  function isCar(t){for(var i=0;i<VEHS.length;i++)if(VEHS[i][0]===t)return !!VEHS[i][2];return false;}
  function mk(box,cls,txt,fn,title){var b=document.createElement('button');b.className=cls||'';if(txt)b.textContent=txt;if(title)b.title=title;b.onclick=fn;$(box).appendChild(b);return b;}

  var wb=[],vb=[],cb=[],gb=[],lb=[];
  ['LUCAS','MATEUS'].forEach(function(n,i){wb.push(mk('st-who','',n,function(){S.who=i;refresh();}));});
  VEHS.forEach(function(v){vb.push(mk('st-veh','',v[1],function(){S.type=v[0];refresh();}));});
  COLS.forEach(function(c,i){var b=mk('st-col','sw','',function(){S.ci=i;refresh();},COLN[i]);b.style.background=c;cb.push(b);});
  GFX.forEach(function(n,i){gb.push(mk('st-gfx','','GRÁFICO '+n,function(){S.gfx=i;try{localStorage.setItem('mr_gfx',String(i));}catch(e){}refresh();}));});
  LVS.forEach(function(n,i){lb.push(mk('st-lv','',n,function(){S.lv=i+1;refresh();}));});

  function refresh(){
    if(S.lv===4&&!isCar(S.type))S.type='fusca';                 // fase 4 (off road): só carros
    wb.forEach(function(b,i){b.classList.toggle('on',S.who===i);});
    vb.forEach(function(b,i){b.classList.toggle('on',VEHS[i][0]===S.type);b.disabled=(S.lv===4&&!VEHS[i][2]);});
    cb.forEach(function(b,i){b.classList.toggle('on',S.ci===i);});
    gb.forEach(function(b,i){b.classList.toggle('on',S.gfx===i);});
    lb.forEach(function(b,i){b.classList.toggle('on',S.lv===i+1);});
  }

  var st=$('start');
  if(MENU_ART)st.style.backgroundImage='url("'+MENU_ART+'")';else st.classList.add('noart');

  function launch(auto){
    st.style.display='none';
    var ld=$('ld');ld.style.display='flex';
    window.MR_SEL={type:S.type,ci:S.ci,who:S.who,iv:S.iv};window.MR_LV=S.lv;window.MR_AUTO=!!auto;
    try{localStorage.setItem('mr_sel',JSON.stringify({lv:S.lv,type:S.type,ci:S.ci,who:S.who}));localStorage.setItem('mr_gfx',String(S.gfx));}catch(e){}
    if(!auto){try{var AC=window.AudioContext||window.webkitAudioContext,a=new AC();if(a.resume)a.resume();window.__preAC=a;}catch(e){}}   // criado dentro do clique, para o som liberar
    MR_CARREGADOR.iniciar(function(msg){      // baixa three.js + módulos + dados e inicia o jogo (ver js/carregador.js)
      ld.innerHTML='<div style="color:#fff;font:700 16px ui-monospace,monospace;text-align:center;padding:24px">'+msg+'</div>';
    });
  }
  $('st-go').onclick=function(){launch(false);};

  var cr=null;try{cr=JSON.parse(sessionStorage.getItem('mr_carry')||'null');sessionStorage.removeItem('mr_carry');}catch(e){}
  if(cr&&cr.auto){                                               // próxima fase / troca de gráfico em corrida: pula a página inicial
    if(cr.lv>=1&&cr.lv<=6)S.lv=cr.lv|0;if(cr.type)S.type=cr.type;if(cr.ci>=0)S.ci=cr.ci|0;if(cr.who===0||cr.who===1)S.who=cr.who;if(cr.iv!=null)S.iv=cr.iv;
    refresh();launch(true);
  }else{refresh();st.style.display='block';MR_CARREGADOR.prebuscar();}
})();
