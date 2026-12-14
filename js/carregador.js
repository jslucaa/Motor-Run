/* Motor Run — carregador
   Baixa o three.js, os dados dos pedestres e TODOS os módulos do jogo em paralelo e depois executa os módulos
   na ordem da lista abaixo, como um único script. (O código original depende de "hoisting" de funções e de ordem
   de execução no carregamento — por isso não são <script> separados nem módulos ES.)
   Para adicionar/remover um módulo, edite a lista ARQUIVOS (a ordem importa). */
(function(){
  'use strict';
  var THREE_URL='https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
  var PED_URL='assets/data/pedestres.bin';
  var ARQUIVOS=[
    'js/dados/suculentas.js',
    'js/dados/montanha-sandbox.js',
    'js/dados/arvores-e-pedras.js',
    'js/dados/carros-npc.js',
    'js/dados/retrovisores.js',
    'js/jogo/01-base.js',
    'js/jogo/02-pedestres-3d.js',
    'js/jogo/03-pista.js',
    'js/jogo/04-cena-e-estilos.js',
    'js/jogo/05-camera-interna.js',
    'js/jogo/06-pbr-e-texturas.js',
    'js/jogo/07-cenario-geometria.js',
    'js/jogo/08-fisica-cenario.js',
    'js/jogo/09-terreno.js',
    'js/jogo/10-vegetacao.js',
    'js/jogo/11-construcoes.js',
    'js/jogo/11b-ruas-acesso.js',
    'js/jogo/12-cenario-composicao.js',
    'js/jogo/13-pedestres-calcadas.js',
    'js/jogo/14-colisao-veiculos.js',
    'js/jogo/15-sandbox.js',
    'js/jogo/16-sandbox-montanha-lago.js',
    'js/jogo/17-fases-serra-offroad.js',
    'js/jogo/18-luzes-e-farois.js',
    'js/jogo/19-personagem-pixel.js',
    'js/jogo/20-veiculos-3d.js',
    'js/jogo/21-tela-loading.js',
    'js/jogo/22-suspensao.js',
    'js/jogo/23-carros-npc.js',
    'js/jogo/24-estado-particulas-clima.js',
    'js/jogo/25-audio.js',
    'js/jogo/26-controles-e-fluxo.js',
    'js/jogo/27-gps.js',
    'js/jogo/28-loop-principal.js',
    'js/jogo/29-retrovisores-instrumentos.js',
    'js/jogo/30-adversarios-e-partida.js',
    'js/jogo/31-radio-e-sfx.js'
  ];
  var cache={};

  function buscar(url,tipo){                      // fetch com cache em memória (a pré-busca reaproveita o mesmo pedido)
    if(cache[url])return cache[url];
    return cache[url]=fetch(url).then(function(r){
      if(!r.ok)throw new Error(r.status+' '+url);
      return tipo==='bin'?r.arrayBuffer():r.text();
    }).catch(function(e){delete cache[url];throw e;});
  }
  function scriptExterno(url){
    return new Promise(function(ok,erro){
      var s=document.createElement('script');s.src=url;s.onload=ok;s.onerror=function(){erro(new Error('three.js'));};
      document.head.appendChild(s);
    });
  }
  function executar(textos){                      // concatena na ordem e roda como um único script
    var mapa=[],linha=1,partes=[];
    textos.forEach(function(t,i){
      if(t.charAt(t.length-1)!=='\n')t+='\n';
      var n=t.split('\n').length-1;
      mapa.push({f:ARQUIVOS[i].replace('js/',''),ini:linha,n:n});linha+=n;partes.push(t);
    });
    window.MR_MAP=mapa;                            // usado por js/depuracao.js para mostrar arquivo:linha nos erros
    var sc=document.createElement('script');
    sc.text=partes.join('')+'//# sourceURL=motor-run-jogo.js';
    document.body.appendChild(sc);                 // aqui o jogo (fase escolhida) é de fato construído
  }

  window.MR_CARREGADOR={
    /* chamado em segundo plano na página inicial: deixa tudo em cache para o clique em COMEÇAR ser quase imediato */
    prebuscar:function(){
      var go=function(){
        ARQUIVOS.forEach(function(u){buscar(u).catch(function(){});});
        buscar(PED_URL,'bin').catch(function(){});
      };
      if(window.requestIdleCallback)requestIdleCallback(go,{timeout:2500});else setTimeout(go,1200);
    },
    /* falha(msg): mostra o erro na tela de loading */
    iniciar:function(falha){
      var local=location.protocol==='file:';
      Promise.all([
        scriptExterno(THREE_URL),
        Promise.all(ARQUIVOS.map(function(u){return buscar(u);})),
        buscar(PED_URL,'bin').catch(function(){return null;})      // sem dados de pedestres o jogo segue sem eles
      ]).then(function(r){
        window.MR_PED=r[2];
        requestAnimationFrame(function(){setTimeout(function(){executar(r[1]);},80);});   // deixa a tela de loading pintar antes do trabalho pesado
      }).catch(function(e){
        falha(String(e&&e.message).indexOf('three.js')===0
          ?'Não foi possível carregar o three.js.<br>Verifique a conexão e recarregue a página.'
          :local?'Abra o jogo por um servidor web (GitHub Pages ou <code>python -m http.server</code>):<br>navegadores bloqueiam arquivos locais (file://).'
               :'Não foi possível carregar os arquivos do jogo.<br>Verifique a conexão e recarregue a página.<br><small>'+(e&&e.message)+'</small>');
      });
    }
  };
})();
