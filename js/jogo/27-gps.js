/* Motor Run — GPS: mini-percurso
   (módulo de script clássico: compartilha o escopo global com os demais; ordem de carga em js/carregador.js) */
// ---------- GPS: mini-percurso (a rota gira para ficar sempre "para cima"; mostra um trecho atrás e à frente) ----------
const GPS={c:$('gps'),x:null,t:0,w:0,h:0,d:0};
function gpsDraw(now){
  const G=GPS;if(!G.c||now-G.t<40)return;G.t=now;
  const cw=G.c.clientWidth|0,ch=G.c.clientHeight|0;if(!cw||!ch)return;
  const dpr=Math.min(window.devicePixelRatio||1,2);
  if(G.w!==cw||G.h!==ch||G.d!==dpr){G.w=cw;G.h=ch;G.d=dpr;G.c.width=Math.round(cw*dpr);G.c.height=Math.round(ch*dpr);G.x=G.c.getContext('2d');}
  const g=G.x;g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,cw,ch);if(SB){sbGpsDraw(g,cw,ch);return;}
  const BACK=130,AHEAD=640,STEPM=10,s0=Math.max(P.s,-60),sEnd=Math.min(s0+AHEAD,SF+25);
  const a=track(s0,0),b=track(s0+8,0);let fx=b.x-a.x,fz=b.z-a.z;const fl=Math.hypot(fx,fz)||1;fx/=fl;fz/=fl;
  const sc=(ch-18)/(BACK+AHEAD),cx=cw/2,y0=ch-9-BACK*sc;
  const X=[],Y=[],S=[];
  for(let s=s0-BACK;s<=sEnd+.01;s+=STEPM){
    const p=track(s,0),dx=p.x-a.x,dz=p.z-a.z;
    X.push(cx+(dx*-fz+dz*fx)*sc);Y.push(y0-(dx*fx+dz*fz)*sc);S.push(s);
  }
  const n=X.length;if(n<3)return;
  let i0=0;while(i0<n-1&&S[i0]<s0)i0++;
  g.lineCap='round';g.lineJoin='round';
  const path=(from,to)=>{g.beginPath();g.moveTo(X[from],Y[from]);for(let i=from+1;i<=to;i++)g.lineTo(X[i],Y[i]);};
  path(0,n-1);g.strokeStyle='rgba(0,0,0,.8)';g.lineWidth=7;g.stroke();            // contorno
  path(0,i0);g.strokeStyle='#7f858f';g.lineWidth=4;g.stroke();                    // já percorrido
  path(i0,n-1);g.strokeStyle='#ffb347';g.lineWidth=4;g.stroke();                  // o que vem pela frente
  if(SF>=S[0]&&SF<=S[n-1]){                                                       // chegada (bandeira xadrez)
    let j=0;while(j<n-1&&S[j]<SF)j++;const fxp=X[j],fyp=Y[j];
    g.fillStyle='#fff';g.fillRect(fxp-5,fyp-5,10,10);g.fillStyle='#111';g.fillRect(fxp-5,fyp-5,5,5);g.fillRect(fxp,fyp,5,5);
    g.strokeStyle='#000';g.lineWidth=1;g.strokeRect(fxp-5,fyp-5,10,10);
  }
  g.fillStyle='#fff';g.strokeStyle='#000';g.lineWidth=2;                          // jogador
  g.beginPath();g.moveTo(cx,y0-8);g.lineTo(cx+6,y0+6);g.lineTo(cx,y0+3);g.lineTo(cx-6,y0+6);g.closePath();g.stroke();g.fill();
  // próxima curva: lado e distância
  const ang=i=>Math.atan2(X[i+1]-X[i],Y[i]-Y[i+1]),wr=d=>((d+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;
  const a0=ang(i0);let st=-1,dir=0;
  for(let i=i0+1;i<n-1;i++){const d=wr(ang(i)-a0);if(st<0&&Math.abs(d)>.08)st=i;if(Math.abs(d)>.3){dir=d>0?1:-1;break;}}
  const dist=dir?Math.max(0,S[st]-s0):0,txt=dir?(dist<25?'AGORA':(Math.round(dist/10)*10)+' m'):'RETA';
  g.font='700 12px ui-monospace,monospace';const tw=g.measureText(txt).width;
  g.fillStyle='rgba(0,0,0,.6)';g.fillRect(5,5,tw+34,22);
  g.save();g.translate(17,16);g.strokeStyle='#fff';g.fillStyle='#fff';g.lineWidth=3;
  g.beginPath();
  if(dir){g.moveTo(0,8);g.lineTo(0,-1);g.lineTo(dir*7,-1);g.stroke();g.beginPath();g.moveTo(dir*11,-1);g.lineTo(dir*5,-6);g.lineTo(dir*5,4);g.closePath();g.fill();}
  else{g.moveTo(0,8);g.lineTo(0,-3);g.stroke();g.beginPath();g.moveTo(0,-8);g.lineTo(-5,-2);g.lineTo(5,-2);g.closePath();g.fill();}
  g.restore();
  g.fillStyle=dir?'#ffe27a':'#cfd3da';g.textBaseline='middle';g.fillText(txt,29,17);
}
