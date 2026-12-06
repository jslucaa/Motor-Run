/* Motor Run — suspensão dos veículos
   (módulo de script clássico: compartilha o escopo global com os demais; ordem de carga em js/carregador.js) */
// ================= SUSPENSÃO =================
// A carroceria é uma massa suspensa sobre molas e amortecedores (3 modos independentes e subamortecidos, por isso "balança" e assenta):
//   h = sacudida vertical (m) · p = arfagem (rad, + = nariz p/ cima) · r = rolagem (rad, + = topo p/ a esquerda)
// Forças: aceleração/frenagem -> arfagem; aceleração lateral (velocidade x guinada) -> rolagem (carro rola PARA FORA da curva, moto se inclina para dentro);
// variação da velocidade vertical das rodas (lombadas, cristas, aterrissagens) -> sacudida; vibração do piso (asfalto, grama, terra).
// As rodas ficam no chão (massa não suspensa); só a carroceria se move por cima delas.
const SUSC={
 car:  {fh:1.5,zh:.30,fp:1.25,zp:.26,fr:1.7, zr:.28,kp:.0024,kr:.0075, hm:.10,pm:.060,rm:.10, pv:.45},
 kombi:{fh:1.2,zh:.26,fp:1.0, zp:.22,fr:1.35,zr:.23,kp:.0031,kr:.0085, hm:.12,pm:.085,rm:.14, pv:.60},
 fusca:{fh:1.85,zh:.37,fp:1.55,zp:.35,fr:2.0, zr:.33,kp:.0019,kr:.0063,hm:.08, pm:.048,rm:.085,pv:.45},
 uno:  {fh:1.75,zh:.36,fp:1.5, zp:.34,fr:1.85,zr:.31,kp:.0016,kr:.0066,hm:.085,pm:.042,rm:.088,pv:.45},
 escort:{fh:2.05,zh:.40,fp:1.8,zp:.38,fr:2.25,zr:.35,kp:.0015,kr:.0052,hm:.07, pm:.038,rm:.07, pv:.45},
 kadett:{fh:2.1, zh:.41,fp:1.85,zp:.39,fr:2.3, zr:.36,kp:.0014,kr:.0050,hm:.068,pm:.036,rm:.068,pv:.45},
 bike: {fh:2.0,zh:.34,fp:1.7, zp:.28,fr:2.2, zr:.30,kp:.0030,kr:-.0022,hm:.06,pm:.050,rm:.06, pv:.50}};
function susNew(){return{h:0,hv:0,p:0,pv:0,r:0,rv:0,py:0,pw:0,pyw:0,pvl:0,pp:0,ppr:0,aL:0,aT:0,ok:0};}
function susKick(S,vz,vp,vr){if(!S)return;S.hv+=vz||0;S.pv+=vp||0;S.rv+=vr||0;}   // pancada (batida/aterrissagem): empurra a carroceria
function susStep(S,K,dt,wy,yaw,spd,pitch,rough){
  if(!(dt>0))return;
  if(!S.ok||dt>.3||Math.abs(wy-S.py)>1.6){S.ok=1;S.py=wy;S.pw=0;S.pyw=yaw;S.pvl=spd;S.pp=pitch;S.ppr=0;return;}   // teleporte/primeiro quadro: só sincroniza
  const wv=(wy-S.py)/dt,dv=clamp(wv-S.pw,-14,14);S.py=wy;S.pw=wv;
  S.hv-=dv*.30;                                           // o solo sobe/desce de repente e a carroceria demora a acompanhar (compressão/extensão)
  const pr=(pitch-S.pp)/dt,dpr=clamp(pr-S.ppr,-1.5,1.5);S.pp=pitch;S.ppr=pr;
  S.pv-=dpr*.45;                                          // mudança de inclinação da pista (crista/vale): a carroceria "flutua" um instante
  const yr=wrap(yaw-S.pyw)/dt;S.pyw=yaw;
  const f=Math.min(1,dt*14);
  S.aT+=(clamp(spd*yr,-16,16)-S.aT)*f;
  S.aL+=(clamp((spd-S.pvl)/dt,-45,45)-S.aL)*f;S.pvl=spd;
  const vib=rough*Math.min(1,spd/35)+(spd<2?.12:0);       // vibração do piso / motor em marcha lenta
  if(vib>0){const q=Math.min(1,dt*60);S.hv+=(Math.random()-.5)*.11*vib*q;S.rv+=(Math.random()-.5)*.035*vib*q;S.pv+=(Math.random()-.5)*.02*vib*q;}
  const wh=6.2832*K.fh,wp=6.2832*K.fp,wr=6.2832*K.fr,pt=clamp(K.kp*S.aL,-K.pm,K.pm),rt=clamp(K.kr*S.aT,-K.rm,K.rm);
  const n=Math.max(1,Math.ceil(dt/.008)),h=dt/n;
  for(let i=0;i<n;i++){
    S.hv+=(-wh*wh*S.h-2*K.zh*wh*S.hv)*h;S.h+=S.hv*h;
    S.pv+=(wp*wp*(pt-S.p)-2*K.zp*wp*S.pv)*h;S.p+=S.pv*h;
    S.rv+=(wr*wr*(rt-S.r)-2*K.zr*wr*S.rv)*h;S.r+=S.rv*h;}
  // batentes de fim de curso (com um pouco de rebote)
  if(S.h<-K.hm){S.h=-K.hm;if(S.hv<0)S.hv*=-.25;}else if(S.h>K.hm*.8){S.h=K.hm*.8;if(S.hv>0)S.hv*=-.25;}
  const pl=K.pm*1.6,rl=K.rm*1.6;
  if(S.p<-pl){S.p=-pl;if(S.pv<0)S.pv*=-.25;}else if(S.p>pl){S.p=pl;if(S.pv>0)S.pv*=-.25;}
  if(S.r<-rl){S.r=-rl;if(S.rv<0)S.rv*=-.25;}else if(S.r>rl){S.r=rl;if(S.rv>0)S.rv*=-.25;}}
const PS=susNew();   // suspensão do jogador (o jogador é um sprite 2D: o efeito aparece como achatamento/inclinação do sprite e movimento da câmera)
const pK=()=>PV.car?(SUSC[PV.type]||SUSC.car):SUSC.bike;
function susVis(S){const y=clamp(1+S.h*.75-S.p*.9,.9,1.08);return{y,x:1-(y-1)*.45};}   // comprime/agacha = sprite mais baixo; mergulho = mais alto
