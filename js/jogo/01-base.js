/* Motor Run — constantes, utilitários e flags de fase (LV, SB, DS0)
   (módulo de script clássico: compartilha o escopo global com os demais; ordem de carga em js/carregador.js) */
const META={};const MCHROME='#c9d1d8',MGOLD='#d4a02a';
// pintura metálica (cromado/dourado): reflexo de céu claro em cima, chão escuro embaixo, linha de horizonte ondulada e brilho especular;
// k = sombreamento original do sprite (volume), px/py = posição dentro da vista
function metalPix(kind,k,px,py){
  const sh=Math.min(1.4,Math.max(.2,k)),hz=.44+.05*Math.sin(px*9.4+1.3);
  let v=py<hz?.96-.36*Math.pow(py/hz,1.6):.10+.30*Math.pow((py-hz)/(1-hz),.8);
  if(Math.abs(py-hz)<.018)v=.04;
  v*=.45+.55*Math.min(1,sh);
  v+=.5*Math.pow(Math.max(0,Math.sin(px*15+py*3.2)),22)*Math.min(1,sh);
  if(sh>1)v+=(sh-1)*.5;
  v=v<0?0:v>1?1:v;
  if(kind===1)return[28+v*224,34+v*220,42+v*213];
  const lo=v<.5,A=lo?[62,36,4]:[218,166,38],B=lo?[218,166,38]:[255,244,176],t=lo?v*2:(v-.5)*2;
  return[A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t,A[2]+(B[2]-A[2])*t];
}

const SB=window.MR_LV===6,LV=SB?2:(window.MR_LV||1),DS0=SB?410:140;
