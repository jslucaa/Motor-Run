/* Motor Run — caixa de erros na tela (carregada primeiro, no <head>). Remova este arquivo e a linha do index.html para desativar. */
(function(){function box(m){try{var d=document.getElementById('mrerr');if(!d){d=document.createElement('pre');d.id='mrerr';d.style.cssText='position:fixed;left:0;right:0;bottom:0;max-height:38vh;overflow:auto;z-index:2147483647;margin:0;padding:8px 10px;background:rgba(40,0,0,.92);color:#fdd;font:12px/1.35 monospace;white-space:pre-wrap;cursor:pointer';d.title='toque para fechar';d.onclick=function(){d.style.display='none';};(document.body||document.documentElement).appendChild(d);}
d.style.display='block';if(d.textContent.length<4000)d.textContent+=m+'\n';}catch(e){}}
function onde(e){   // o jogo roda como um único script (concatenado por js/carregador.js): traduz a linha para arquivo:linha
  var m=window.MR_MAP;
  if(m&&e.lineno&&/motor-run-jogo/.test(e.filename||'')){for(var i=0;i<m.length;i++)if(e.lineno>=m[i].ini&&e.lineno<m[i].ini+m[i].n)return ' ('+m[i].f+':'+(e.lineno-m[i].ini+1)+':'+e.colno+')';}
  return e.lineno?' (linha '+e.lineno+':'+e.colno+')':'';}
window.addEventListener('error',function(e){box('ERRO: '+(e.message||e)+onde(e));});
window.addEventListener('unhandledrejection',function(e){box('PROMESSA: '+(e.reason&&e.reason.message||e.reason));});
var ce=console.error;console.error=function(){try{box('console.error: '+Array.prototype.slice.call(arguments).join(' ').slice(0,700));}catch(e){}return ce.apply(console,arguments);};
window.__mrbox=box;})();
