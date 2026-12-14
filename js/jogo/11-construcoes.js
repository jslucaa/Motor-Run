/* Motor Run — construções, árvores, marcos e efeitos de luz dos prédios (fase 2)
   (módulo de script clássico: compartilha o escopo global com os demais; ordem de carga em js/carregador.js) */
// ---------- construções, árvores e marcos ----------
const WALL={vivid:[0xf2c94c,0xeb7f9b,0x6fb6e0,0x7bc47f,0xf08a4b,0xefe3c8,0xb99be0,0xe8664d,0x5fbfb0],ochre:[0xe8d2a8,0xd98a5c,0x7fb8b0,0xefe3c8,0xc9a27a,0xe2b98a,0xcf9a72],
  colonial:[0xf4ecd8,0xe0b252,0x8fc1d9,0xd98a5c,0xf1d9d0,0xc86b5a,0x9bc4a0],modern:[0xeef1f4,0xe3e7eb,0xf4f1ea,0xd9dee3,0xe9e2d3]};
const ROOFC=[0xb5532f,0xc4623a,0xa8412a,0x9c4a30],WLIT=[0xffe9b0,0xffd98a,0xfff4d8,0xe9f2ff,0xffc980],TRIM=0xf6f1e6,SHOPC=[0xe8302a,0x2b7fd9,0x2fa84f,0xf2c230,0xff7a1a,0xc23fa0];
const DKG=[0x2c3a52,0x344560,0x26324a,0x3b4a63];
// janela com moldura, vidro (aceso à noite ou escuro) e peitoril. (nx,nz): normal da fachada
function win(nx,nz,x,y,z,w,h,pl,nosill){const ry=Math.atan2(nx,nz);
  QD('lam',TRIM,w+.36,h+.36,ry,x+nx*.02,y,z+nz*.02);
  if(Math.random()<pl)QD('lit',pick(WLIT),w,h,ry,x+nx*.05,y,z+nz*.05);else QD('lam',pick(DKG),w,h,ry,x+nx*.05,y,z+nz*.05);
  if(!nosill){if(Math.abs(nx)>.5)Bo(TRIM,.3,.1,w+.5,x+nx*.14,y-h/2-.18,z);else Bo(TRIM,w+.5,.1,.3,x,y-h/2-.18,z+nz*.14);}}
function caixa(x,y,z,c){for(const a of[-.55,.55])for(const b of[-.55,.55])Bo(0x8f8a82,.14,1,.14,x+a,y+.5,z+b);CYL(c||0x2f86c8,.85,1.1,x,y+1.55,z);CON(0x8f8a82,.9,.35,x,y+2.3,z);}
function parabola(x,y,z){Bo(0x777777,.08,.7,.08,x,y+.35,z);Sp(0xe8e8e8,.5,.1,.5,x,y+.85,z);}
// ---- fase 2: efeitos de luz e cor nos prédios (LED, letreiros, halos que pulsam/piscam/mudam de cor) ----
const NEOC=[0xff3da8,0x2de2ff,0x8a5cff,0x35ff9a,0xffb02e,0xff5a3c,0x3d7bff];
function fxCasa(nx,dx,wz,h,fx){
  if(Math.random()<.3)return;const c=pick(NEOC),c2=pick(NEOC);
  BoL(c,.12,.14,wz*.92,fx+nx*.14,h+.62,0);GLWA(fx+nx*.3,h+.62,-wz*.35,c,'pa',1.1);GLWA(fx+nx*.3,h+.62,wz*.35,c,'pa',1.1);
  if(Math.random()<.55){const n=5;for(let k=0;k<n;k++){const z=(k-(n-1)/2)*(wz/n),cc=k%2?c:c2;BoL(cc,.16,.16,.16,fx+nx*.45,h-.35,z);GLWA(fx+nx*.5,h-.35,z,cc,'pb',.8);}}
  if(Math.random()<.35)GLWA(0,h+2.4,0,0xffffff,'pc',1.4);
}
function fxPredio(nx,dx,dz,h,fx,fl){
  const c=pick(NEOC),c2=pick(NEOC);
  BoL(c,.12,.12,dz+.2,fx+nx*.2,h+1.05,0);BoL(c,dx+.2,.12,.12,0,h+1.05,dz/2+.1);BoL(c,dx+.2,.12,.12,0,h+1.05,-dz/2-.1);
  GLWA(fx+nx*.3,h+1.1,0,c,'pa',1.4);GLWA(0,h+1.1,dz/2,c,'pa',1.1);GLWA(0,h+1.1,-dz/2,c,'pa',1.1);
  if(Math.random()<.6){const z=rnd(-dz*.3,dz*.3),hh=Math.min(h*.6,7);BoL(c2,.2,hh,.55,fx+nx*.55,4.7+hh/2,z);GLWA(fx+nx*.85,5+hh*.25,z,c2,'pb',1);GLWA(fx+nx*.85,5+hh*.75,z,c2,'pb',1);}
  if(fl>=3)BoL(c2,.1,.12,dz+.3,fx+nx*.36,4.2+Math.floor(fl/2)*3.1,0);
  if(Math.random()<.3){Bo(0x23262c,.25,2.4,dz*.6,0,h+2.6,0);BoL(pick(NEOC),.12,2,dz*.55,nx*.2,h+2.6,0);GLWA(nx*.6,h+2.6,0,0xffffff,'pc',2);}
}
function fxTorre(nx,dx,dz,h,fl){
  const c=pick(NEOC),c2=pick(NEOC);
  for(const a of[-1,1])for(const b of[-1,1])BoL(a*b>0?c:c2,.2,h,.2,a*(dx/2+.05),h/2+.5,b*(dz/2+.05));
  for(let f=5;f<fl;f+=7){const y=1.6+f*3.4+1.7;GLWA(0,y,dz/2,c,'pa',1.6);GLWA(0,y,-dz/2,c2,'pa',1.6);GLWA(dx/2,y,0,c,'pa',1.6);GLWA(-dx/2,y,0,c2,'pa',1.6);}
  BoL(c,dx+.9,.22,.18,0,h+.9,dz/2+.4);BoL(c,dx+.9,.22,.18,0,h+.9,-dz/2-.4);BoL(c,.18,.22,dz+.9,dx/2+.4,h+.9,0);BoL(c,.18,.22,dz+.9,-dx/2-.4,h+.9,0);
  GLWA(0,h+4,0,0xffffff,'pc',2.6);BoL(c2,dx+.3,.2,dz+.3,0,1.6+Math.floor(fl*.4)*3.4,0);
}
function casa(sd,pal,o){o=o||{};
  const nx=-sd,wz=o.wz||rnd(7,11),dx=o.dx||rnd(7,10),h=o.h||rnd(3.3,4.4),fx=nx*dx/2,col=pick(pal),y0=.2,flat=o.flat!==undefined?o.flat:Math.random()<.45;
  BFP=['c',dx,wz];
  Bo(0x8f887c,dx+.5,.4,wz+.5,0,.2,0);Bo(col,dx,h,wz,0,h/2+y0,0);
  for(const a of[-1,1])for(const b of[-1,1])Bo(TRIM,.32,h,.32,a*dx/2,h/2+y0,b*wz/2);
  Bo(TRIM,dx+.2,.28,wz+.2,0,h+y0,0);
  const nw=wz>9?3:2,zs=nw===3?[-wz*.3,0,wz*.3]:[-wz*.22,wz*.22],di=Math.floor(Math.random()*nw);
  zs.forEach((z,k)=>{if(k===di){Bo(TRIM,.16,2.5,1.45,fx+nx*.05,1.45,z);Bo(0x5c3b27,.2,2.3,1.1,fx+nx*.1,1.4,z);Bo(0xcfc7b8,.9,.18,1.8,fx+nx*.5,.3,z);
      BoL(0xfff0c0,.14,.3,.14,fx+nx*.25,2.95,z+.95);GLW(fx+nx*.5,2.95,z+.95,0xffd98a,false,.55);}
    else win(nx,0,fx,2.15,z,1.35,1.2,.72);});
  win(0,1,0,2.15,wz/2,1.3,1.2,.7);if(Math.random()<.5)win(0,-1,0,2.15,-wz/2,1.3,1.2,.7);
  if(Math.random()<.5){win(-nx,0,-fx,2.15,-wz*.25,1.3,1.2,.6);}
  if(flat){const mc=Math.random()<.5?col:TRIM;
    Bo(mc,dx+.2,.7,.2,0,h+y0+.5,wz/2);Bo(mc,dx+.2,.7,.2,0,h+y0+.5,-wz/2);Bo(mc,.2,.7,wz,dx/2,h+y0+.5,0);Bo(mc,.2,.7,wz,-dx/2,h+y0+.5,0);
    caixa(rnd(-dx*.25,dx*.25),h+y0+.1,rnd(-wz*.25,wz*.25),pick([0x2f86c8,0xf0f0f0,0x2f86c8]));if(Math.random()<.5)parabola(rnd(-dx*.3,dx*.3),h+y0+.1,rnd(-wz*.3,wz*.3));
    if(Math.random()<.28){for(const a of[-1,1])for(const b of[-1,1]){Bo(0x9a948a,.26,2.2,.26,a*dx*.38,h+y0+1.2,b*wz*.38);Bo(0x3a3a3a,.05,.9,.05,a*dx*.38,h+y0+2.6,b*wz*.38);}}
  }else{const rc=pick(ROOFC);if(Math.random()<.5)PRI(rc,dx+1.5,1.9,wz+1.4,0,h+y0+.12,0,0);else PRI(rc,wz+1.4,1.9,dx+1.5,0,h+y0+.12,0,Math.PI/2);
    if(Math.random()<.3)Bo(0x8a5a40,.6,1.4,.6,rnd(-1,1),h+y0+2,rnd(-1,1));if(Math.random()<.35)parabola(rnd(-dx*.3,dx*.3),h+y0+1.2,rnd(-wz*.3,wz*.3));}
  if(Math.random()<.85){const mx=fx+nx*2.7,mc=pick(pal),zg=zs[di],zA=-(wz/2+1.3),zB=wz/2+1.3,seg=(a,b)=>{if(b-a>.3)Bo(mc,.3,1.7,b-a,mx,.95,(a+b)/2);};
    seg(zA,zg-1.3);seg(zg+1.3,zB);Bo(TRIM,.55,2.1,.55,mx,1.1,zg-1.3);Bo(TRIM,.55,2.1,.55,mx,1.1,zg+1.3);Bo(0x2d2f34,.1,1.55,2.1,mx,.95,zg);Bo(0x2d2f34,.12,.12,2.2,mx,1.8,zg);
    Bo(TRIM,.4,.12,wz+2.6,mx,1.85,0);
    if(Math.random()<.5)Fo(pick([0x3f7a38,0x4f8a3c,0x5f9a45]),.9,.8,.9,fx+nx*1.4,.9,rnd(-2,2),pick([1,2]));}
  if(LV===2)fxCasa(nx,dx,wz,h,fx);
}
function predio(sd,pal,fl,dz,dx,o){o=o||{};
  const nx=-sd,fh=3.1,h=fl*fh+1.8,fx=nx*dx/2,col=pick(pal),band=pick([0xcfd4d9,0xe9e2d3,0xd8cfc0,0xb9c4cf]);
  BFP=['p',dx,dz];
  Bo(0x6f6c66,dx+.4,.5,dz+.4,0,.25,0);Bo(col,dx,h,dz,0,h/2+.2,0);
  Bo(band,dx+.3,.35,dz+.3,0,3.7,0);
  const ns=Math.max(2,Math.floor(dz/4.2));
  for(let k=0;k<ns;k++){const z=(k-(ns-1)/2)*(dz/ns),w=dz/ns*.78,sc=pick(SHOPC);
    QD('lam',TRIM,w+.3,2.45,Math.atan2(nx,0),fx+nx*.02,1.75,z);QD('lit',pick([0xfff4d8,0xffe9b0,0xe9f2ff]),w,2.2,Math.atan2(nx,0),fx+nx*.05,1.75,z);
    Bo(sc,1.5,.14,w+.2,fx+nx*.8,3.05,z,0,0,nx*-.32);BoL(pick(SHOPC),.12,.62,w*.75,fx+nx*.14,3.5,z);}
  const nc=Math.max(2,Math.floor(dz/3.3)),nc2=Math.max(2,Math.floor(dx/3.4));
  for(let f=0;f<fl-1;f++){const y=4.6+f*fh;
    for(let k=0;k<nc;k++)win(nx,0,fx,y,(k-(nc-1)/2)*(dz/nc),1.5,1.55,.62,1);
    for(let k=0;k<nc2;k++)win(0,1,(k-(nc2-1)/2)*(dx/nc2),y,dz/2,1.5,1.55,.6,1);
    Bo(TRIM,.7,.2,dz+.3,fx+nx*.35,y-1.05,0);Bo(0x6a7078,.06,.8,dz+.3,fx+nx*.68,y-.6,0);}
  Bo(band,dx+.3,.5,dz+.3,0,h+.45,0);
  for(const a of[-1,1]){Bo(col,dx+.2,.8,.2,0,h+.9,a*dz/2);}Bo(col,.2,.8,dz,dx/2,h+.9,0);Bo(col,.2,.8,dz,-dx/2,h+.9,0);
  caixa(rnd(-dx*.2,dx*.2),h+.7,rnd(-dz*.25,dz*.25),pick([0xf0f0f0,0x2f86c8]));Bo(0xbfc4c9,2.4,1.8,2.2,rnd(-dx*.2,dx*.2),h+1.7,rnd(-dz*.2,dz*.2));
  if(fl>=6){Bo(0x555555,.12,5,.12,dx*.25,h+3,dz*.25);GLW(dx*.25,h+5.6,dz*.25,0xff2a20,false,1.4);}
  if(LV===2)fxPredio(nx,dx,dz,h,fx,fl);
}
function torre(sd,fl,dz,dx,glass){const nx=-sd,fh=3.4,h=fl*fh,fx=nx*dx/2,gc=glass||pick([0x4d6d8e,0x5b7a99,0x3f5f80,0x6a8aa6]);
  BFP=['t',dx,dz];
  Bo(0x5a5a5e,dx+.6,1,dz+.6,0,.5,0);Bo(gc,dx,h,dz,0,h/2+.5,0);
  const ns=Math.max(3,Math.floor(dz/3.6)),ns2=Math.max(3,Math.floor(dx/3.6));
  for(let f=0;f<fl;f++){const y=1.6+f*fh;
    for(let k=0;k<ns;k++){const z=(k-(ns-1)/2)*(dz/ns),on=Math.random()<.55;QD(on?'lit':'lam',on?pick(WLIT):pick(DKG),dz/ns-.5,1.9,Math.atan2(nx,0),fx+nx*.04,y,z);}
    for(let k=0;k<ns2;k++){const x=(k-(ns2-1)/2)*(dx/ns2),on=Math.random()<.55;QD(on?'lit':'lam',on?pick(WLIT):pick(DKG),dx/ns2-.5,1.9,0,x,y,dz/2+.04);}
    if(f%4===3)Bo(0xd8dde2,dx+.3,.3,dz+.3,0,y+1.1,0);}
  for(const a of[-1,1]){Bo(0xd8dde2,.7,h,.7,a*dx/2,h/2+.5,dz/2);Bo(0xd8dde2,.7,h,.7,a*dx/2,h/2+.5,-dz/2);}
  Bo(0x6a6e74,dx*.6,2.2,dz*.6,0,h+1.6,0);Bo(0x555555,.2,9,.2,0,h+6,0);GLW(0,h+10.6,0,0xff2a20,true,1.1);
  if(LV===2)fxTorre(nx,dx,dz,h,fl);
}
function barraca(sd){Bo(0x8a5a36,3,1.2,6,0,.6,0);const cs=[0xd9362b,0xffffff];
  for(let i=0;i<5;i++)Bo(cs[i%2],3.6,.18,1.3,0,3.2,-2.6+i*1.3,0,0,sd*.16);
  for(const a of[-1,1]){Bo(0x5b4636,.2,3.2,.2,-sd*1.6,1.6,a*3);Bo(0x5b4636,.2,3.2,.2,sd*1.6,1.6,a*3);}
  [0xe8452c,0xf2c94c,0x5aa469,0xf08a4b,0xe8452c].forEach((c,i)=>{Sp(c,.45,.4,.45,0,1.55,-2.2+i*1.1);});
  BoL(0xffe9b0,.12,.6,2.2,-sd*1.55,2.8,0);GLW(0,3.4,0,0xffd98a,false,.7);}
function vaca(){const c=pick([0xf5efe6,0x8b5a3c,0xf5efe6]),d=0x2a2a2a;
  Bo6(c,1.1,1.1,2.4,0,1.35,0);Bo(c,.7,.7,.8,0,1.65,-1.55);Bo(0xd8b8a0,.5,.4,.3,0,1.45,-2);
  for(const a of[-.38,.38])for(const b of[-.8,.8])Bo(c,.28,.95,.28,a,.5,b);
  Bo(d,.5,.5,.1,.56,1.5,-.2);Bo(d,.4,.4,.1,-.56,1.5,.6);Bo(0xe8e0d0,.1,.35,.1,.3,2,-1.6);Bo(0xe8e0d0,.1,.35,.1,-.3,2,-1.6);Bo(c,.08,.9,.08,0,1.3,1.35);}
// árvore-aljava no lugar da palmeira (base no chão); ~42% usam o 2º modelo (quiver_tree_01).
// Portes sorteados árvore a árvore (alternam ao acaso pelo percurso): 0 pequeno (~3 a 5 m), 1 médio (~6,5 a 9 m), 2 grande (~11 a 15 m), 3 enorme (~18 a 25 m); a largura varia um pouco de forma independente
function palma(lod){const nw=Math.random()<.42,G=(nw?QVG2:QVG)[lod===true?1:0],r=Math.random(),cl=r<.24?0:r<.6?1:r<.86?2:3,
    s=[rnd(2.2,3.4),rnd(4.6,6.6),rnd(8,10.8),rnd(13,17.5)][cl],wf=[rnd(.95,1.2),rnd(.95,1.1),rnd(.85,1.05),rnd(.8,1)][cl];
  emit(nw?'qv2':'qvt',G,pick([0xffffff,0xf4f1e8,0xe9efe0]),s*wf,s*rnd(.95,1.08),s*wf*rnd(.94,1.06),0,0,0,rnd(-.04,.04),rnd(0,6.283),rnd(-.04,.04),.06,0);}
function mangueira(){if(Math.random()<.85){arvoreIsl('mid',TLOD);return;}const h=rnd(3,4.2);CYL(0x5b4636,.45,h,0,h/2,0);const cs=[0x2f6a2f,0x3a7a35,0x2a5a2c,0x417d3a];
  const fv=Math.random()<.15?1:0;for(let k=0;k<6;k++)Fo(pick(cs),rnd(2.2,3.2),rnd(1.5,2.2),rnd(2.2,3.2),rnd(-2.2,2.2),h+rnd(.8,2.2),rnd(-2.2,2.2),fv);}
function cerradoT(){if(Math.random()<.8){arvoreIsl('small',TLOD);return;}const h=rnd(2.8,4),l=rnd(-.5,.5);CYL(0x6b5a3a,.26,h,l*.4,h/2,0,0,-l*.25);CYL(0x6b5a3a,.16,h*.6,.7,h*.8,0,0,-.7);CYL(0x6b5a3a,.16,h*.55,-.6,h*.85,.2,0,.6);
  const cs=[0x70803c,0x7e8f46,0x657a38,0x8a9650];const fv=Math.random()<.3?1:0;for(let k=0;k<4;k++)Fo(pick(cs),rnd(1.5,2.4),rnd(.8,1.2),rnd(1.5,2.4),rnd(-1.5,1.5)+l*.4,h+rnd(.2,1),rnd(-1.5,1.5),fv);}
function ipe(){if(Math.random()<.75){arvoreIsl('mid',TLOD);return;}const h=rnd(3,4.6),c=pick([0xf2c230,0xf0b820,0xf7d54a,0xe86aa0,0xd98fc8]);CYL(0x6b5a3a,.28,h,0,h/2,0);CYL(0x6b5a3a,.17,h*.5,.6,h*.85,0,0,-.6);
  for(let k=0;k<5;k++)Fo(k===0?pick([0x5a7a3a,0x6a8a3f]):c,rnd(1.2,1.9),rnd(.9,1.3),rnd(1.2,1.9),rnd(-1.6,1.6),h+rnd(.1,1.2),rnd(-1.6,1.6),k===0?0:3);}
function eucalipto(){if(Math.random()<.92){arvoreIsl('tall',TLOD);return;}const h=rnd(11,16);CYL(0xd8cfc0,.28,h,0,h/2,0);for(let k=0;k<3;k++)Fo(pick([0x4a6a3a,0x56763f]),rnd(1.1,1.7),rnd(1.6,2.4),rnd(1.1,1.7),rnd(-.5,.5),h-1.5-k*2.4,rnd(-.5,.5),0);}
function arbusto(){const r=Math.random(),fv=r<.25?0:r<.6?1:2;for(let k=0;k<3;k++)Fo(pick([0x5a7a3a,0x6a8a3f,0x4a6a35,0x8a8f4c]),rnd(.8,1.3),rnd(.6,.9),rnd(.8,1.3),rnd(-.9,.9),.55,rnd(-.9,.9),fv);
  {const dry=dryAt(CURS),n=3+Math.floor(Math.random()*3);for(let k=0;k<n;k++){const a=rnd(0,6.283),q=rnd(.7,1.9);TUF(Math.cos(a)*q,0,Math.sin(a)*q,rnd(.34,.6),dry);}}}
function mandacaru(){const h=rnd(3,5);CYL(0x4f7a3a,.3,h,0,h/2,0);for(const a of[-1,1]){const y=rnd(1.2,2.4);CYL(0x4f7a3a,.18,.9,a*.65,y,0,0,0,Math.PI/2);CYL(0x4f7a3a,.2,rnd(1.2,2),a*1.0,y+.9,0);}}
function pedras(n,r){for(let k=0;k<n;k++)ROCK(pick([0x8a7f72,0x9a8a78,0x7a6e62,0xa0907c]),rnd(.5,r),rnd(-4,4),.3,rnd(-4,4));}
function treeFor(zn,lod){TLOD=!!lod;const r=Math.random();
  if(zn===0)return r<.7?palma(lod):r<.9?mangueira():arbusto();
  if(zn===1)return r<.3?mandacaru():r<.6?cerradoT():r<.8?arbusto():palma(true);
  if(zn===2)return r<.45?cerradoT():r<.6?ipe():r<.8?palma(true):arbusto();
  if(zn<=4)return r<.35?eucalipto():r<.65?cerradoT():r<.8?ipe():r<.9?mangueira():arbusto();
  if(zn<=7)return r<.45?cerradoT():r<.65?ipe():r<.8?palma(true):r<.9?mangueira():arbusto();
  return r<.35?ipe():r<.6?mangueira():r<.8?cerradoT():arbusto();}
function silo(){const c=pick([0xdfe3e6,0xcfd5da]);for(let i=0;i<3;i++){CYL(c,2.3,12,i*5.2-5.2,6,0);CON(0x9aa3a8,2.45,2.4,i*5.2-5.2,13.2,0);Bo(0xbfc5ca,.3,12,.3,i*5.2-5.2,6,2.4);}
  Bo(0x7a8086,18,1.2,5,0,.6,3.6);Bo(0x8a9096,2.4,18,2.4,8.5,9,-1);Bo(0x6a7076,12,.5,.5,2.6,17,-1,0,0,-.12);BoL(0xffe9b0,.5,.4,.5,8.5,15,-2.3);GLW(8.5,16,-2.3,0xffe9b0,false,.7);
  Bo(0xbfc5ca,3,4,5,-8.5,2,4);Bo(0x555a60,3.2,.4,5.2,-8.5,4.2,4);}
function galpao(sd){const nx=-sd,c=pick([0xc9ccd0,0xd4cfc6,0xbfc7ce]),w=18,d=10,fx=nx*d/2;
  BFP=['g',d,w];
  Bo(c,d,5.2,w,0,2.6,0);PRI(0x8e949a,d+1,2.2,w+.6,0,5.2,0,0);
  for(let k=-3;k<=3;k++)Bo(0xb0b5ba,.2,5,.3,fx+nx*.05,2.5,k*2.4);
  QD('lit',0xffe9b0,7,.9,Math.atan2(nx,0),fx+nx*.08,4.2,3);Bo(0x3a3d42,.2,3.4,4.6,fx+nx*.12,1.7,-3.2);
  QD('lit',0xffe9b0,3.4,.9,0,0,4.2,w/2+.06);
  const lamp=(x,z)=>{Bo(0x44484c,.2,6,.2,x,3,z);BoL(0xfff2b0,.8,.2,.5,x,6.1,z);GLW(x,6.1,z,0xfff2b0,true,.9);};lamp(nx*(d/2+3),9.5);lamp(nx*(d/2+3),-9.5);}
function pivot(){const r=rnd(15,21),k=pick([0x5fa050,0x7fb35a,0xb8a24a,0x4d8f46]);
  emit('lam',U.cyc,k,r*2,.12,r*2,0,.05,0,0,0,0,.04,0);emit('lam',U.cyc,pick([0x6fb060,0x9fbf6a,0xc8b25a]),r*1.35,.12,r*1.35,0,.1,0,0,0,0,.05,0);emit('lam',U.cyc,pick([0x4d8f46,0x8fa85a,0xa89a44]),r*.7,.12,r*.7,0,.15,0,0,0,0,.05,0);
  const a=rnd(0,3.14);Bo(0xe6e6e6,r*.96,.5,.5,Math.cos(a)*r*.48,.9,-Math.sin(a)*r*.48,a);Bo(0xe6e6e6,.5,2.4,.5,Math.cos(a)*r*.96,1.2,-Math.sin(a)*r*.96);
  for(let q=1;q<=3;q++)Bo(0xe6e6e6,.3,1.8,.3,Math.cos(a)*r*q*.24,.9,-Math.sin(a)*r*q*.24);}
function fazenda(sd){casa(sd,WALL.colonial,{dx:10,wz:12,h:3.8,flat:false});
  const nx=-sd;Bo(0xb5532f,3,.18,12.6,nx*6.4,3.1,0);for(const z of[-5.5,-2,2,5.5])Bo(0x6b3f26,.25,3,.25,nx*7.7,1.6,z);
  Bo(0xb5532f,12,6,8,-nx*14,3,-2);PRI(0x8e949a,8.8,2.6,13,-nx*14,6,-2,Math.PI/2);QD('lam',0xf4f0e6,3,3.4,0,-nx*14,2.2,2.05);
  for(let z=-10;z<=10;z+=2.6){Bo(0x6b3f26,.2,1.4,.2,nx*11,.7,z);}Bo(0x6b3f26,.12,.12,22,nx*11,1.2,0);Bo(0x6b3f26,.12,.12,22,nx*11,.7,0);
  Bo(0x9a948a,.5,9,.5,-nx*8,4.5,12);CYL(0xcfd5da,2,2.4,-nx*8,10.2,12);CON(0x8f8a82,2.1,1,-nx*8,11.9,12);}
function outdoor(sd){const nx=-sd,c=pick([0xe8302a,0x2b7fd9,0x2fa84f,0xf2c230,0xff7a1a]),c2=pick([0xffffff,0xfff2b0,0x1a1a1a]);
  Bo(0x5a5a5e,.5,9,.5,0,4.5,-6);Bo(0x5a5a5e,.5,9,.5,0,4.5,6);Bo(0x3a3a40,.4,5.4,13,nx*.25,7,0);
  QD('lam',c,12.4,4.8,Math.atan2(nx,0),nx*.5,7,0);QD('lam',c2,7,1.4,Math.atan2(nx,0),nx*.52,7.6,0);QD('lam',c2,9,.7,Math.atan2(nx,0),nx*.52,6.2,0);
  GLW(nx*.8,9.8,-5,0xfff2c0,false,.6);GLW(nx*.8,9.8,5,0xfff2c0,false,.6);}
function poste(){Bo(0x6b5a3a,.3,10,.3,0,5,0);Bo(0x6b5a3a,3.4,.25,.25,0,9.4,0);for(const a of[-1.4,0,1.4])CYL(0xd8d0c0,.1,.3,a,9.7,0);}
function lampada(sd,dbl){CYL(0x44484c,.13,8,0,4,0);const a=dbl?[-1,1]:[-sd];for(const q of a){Bo(0x44484c,3.2,.14,.14,q*1.6,7.9,0);BoL(0xfff2b0,.9,.22,.5,q*3.1,7.75,0);GLW(q*3.1,7.7,0,0xffe9a8,true,.95);}}
function igreja(h2){const w=11,d=22,hh=8;Bo(0xf0e8d6,w,hh,d,0,hh/2,0);PRI(0xb5532f,w+1,3,d+1,0,hh,0,0);
  Bo(0xf6efe0,5,h2+hh,5,0,(h2+hh)/2,-d/2-1.5);Bo(0xf6efe0,5.6,.6,5.6,0,h2+hh,-d/2-1.5);CON(0x8a3d28,3.6,5,0,h2+hh+3,-d/2-1.5);Bo(0xd8c9a8,.35,2.6,.35,0,h2+hh+7,-d/2-1.5);Bo(0xd8c9a8,1.5,.35,.35,0,h2+hh+7.6,-d/2-1.5);
  QD('lit',0xffe9b0,1.4,2.6,0,0,h2+hh-4,-d/2+1.02);QD('lit',0xffe9b0,1.4,2.6,0,0,hh*.55,d/2+.05);
  for(const a of[-1,1])for(const z of[-5,0,5])QD('lit',0xffd98a,1.1,2.4,a*Math.PI/2,a*(w/2+.05),hh*.55,z);
  QD('lit',0xfff4d8,2,2,0,0,hh-1.2,-d/2-1.5+2.53);GLW(0,3.5,-d/2-1.5+2.9,0xffd98a,true,.8);}
function farol(){CYL(0xfafafa,2.6,6,0,3,0);CYL(0xd9362b,2.4,5,0,8.5,0);CYL(0xfafafa,2.2,5,0,13.5,0);CYL(0x333333,2.7,.8,0,16.4,0);CYL(0xbfe8ff,1.5,2.2,0,17.9,0);CON(0xd9362b,1.9,1.6,0,19.8,0);
  Bo(0xefefef,14,3,14,0,1.5,0);GLW(0,17.9,0,0xfff2c0,true,2);}
function elevador(){Bo(0xe9dcc0,4,40,4,0,20,0);Bo(0xc9b894,8,4,8,0,41,0);Bo(0xe9dcc0,8.5,.6,8.5,0,43.3,0);Bo(0x6e8a55,14,12,14,-9,6,0);Bo(0xbfb090,1.4,36,1.4,3.5,18,0);
  for(let f=0;f<9;f++)for(const a of[-.9,.9]){QD('lit',pick(WLIT),.9,1.4,Math.PI/2,2.05,4+f*4.2,a);}GLW(0,44.5,0,0xffe9b0,true,1);}
function cachoeira(){Bo(0x7b5a46,13,24,7,0,12,0);for(let i=0;i<5;i++){Bo(0x6a4c3a,rnd(2,4),rnd(4,9),rnd(2,4),rnd(-6,6),rnd(10,20),rnd(-3.8,-3));}
  for(let i=0;i<4;i++)Bo(0xffffff,.8,21,.25,-3.5+i*2.4,11.5,3.7);for(let i=0;i<5;i++)Sp(0xe8f4ff,1.4,.8,1.4,-4+i*2,.9,4.8);
  emit('lam',U.cylL,0x3d93c9,16,.1,12,0,.06,7,0,0,0,0,0);for(let i=0;i<7;i++)ROCK(pick([0x8a7f72,0x7a6e62]),rnd(1,2),rnd(-9,9),.5,rnd(8,13));}
function congresso(){Bo(0xdfe3e6,48,4,32,2,2,0);Bo(0xcfd4d9,28,1.2,16,0,4.3,18);
  for(const x of[-3.5,3.5]){Bo(0xe8ecef,6,42,24,x,25,-4);for(let f=0;f<12;f++){for(const z of[-12,-8,-4,0,4]){QD('lit',pick(WLIT),3.6,1.6,Math.PI/2,x+3.05,6+f*3.2,z-4);QD('lit',pick(WLIT),3.6,1.6,-Math.PI/2,x-3.05,6+f*3.2,z-4);}}}
  Bo(0xe8ecef,13,2.4,6,0,45,-4);Sp(0xf0f0f0,14,6,14,-17,5,8,1);Sp(0xf0f0f0,14,6,14,17,5,8,1);Bo(0xdfe3e6,20,3,20,-17,3.5,8);Bo(0xdfe3e6,20,3,20,17,3.5,8);}
function catedral(){const n=16;for(let k=0;k<n;k++){const a=k/n*Math.PI*2;Bo(0xefefef,.8,22,.8,Math.cos(a)*7,11,Math.sin(a)*7,a,0,0);}
  emit('lam',U.catg,0xbfe0f0,16,18,16,0,10,0,0,0,0,0,0);CYL(0xefefef,9.5,1.2,0,.6,0);CYL(0xefefef,4.7,.9,0,21.5,0);BoL(0xfff4d8,6,.3,6,0,21.2,0);}
function torreTV(){Bo(0x9aa0a6,2,50,2,0,25,0);Bo(0xefefef,10,3,10,0,38,0);Bo(0xefefef,7,2.4,7,0,41.5,0);Bo(0x9aa0a6,.5,25,.5,0,62,0);GLW(0,75,0,0xff2a20,true,1.4);
  for(let k=0;k<8;k++)QD('lit',0xffe9b0,1.2,.8,k*Math.PI/4,Math.sin(k*Math.PI/4)*5.05,38,Math.cos(k*Math.PI/4)*5.05);}
function aguaTorre(){CYT(0xf4f0e6,10,6,24,0,12,0);CYL(0x7fa8c8,5,1,0,23,0);Bo(0xe9e6df,2,28,2,18,14,0);GLW(0,25.5,0,0xff2a20,false,1.2);}
// arcos de Correntina: portais que atravessam as DUAS pistas e o canteiro; os pés ficam FORA da pista (esq. -51 / dir. +23)
function arco(rise,col,txt){const xl=-56,xr=23,cx=(xl+xr)/2,a=(xr-xl)/2,sp=15;
  for(const x of[xl,xr]){Bo(0xb9bec4,4.2,1.2,4.2,x,.6,0);Bo(col,2.8,sp,2.8,x,sp/2+.6,0);Bo(0xe9e6df,3.4,.8,3.4,x,sp+.9,0);Bo(0xe9e6df,3.2,.4,3.2,x,3.2,0);GLW(x,2,-2.2,0xffe9b0,true,.7);BoL(0xffe9b0,.5,.5,.5,x,2,-1.7);}
  const N=30;let pxp=xl,pyp=sp+1.3;
  for(let k=1;k<=N;k++){const t=k/N*Math.PI,x=cx-Math.cos(t)*a,y=sp+1.3+Math.sin(t)*rise,dxv=x-pxp,dyv=y-pyp,len=Math.hypot(dxv,dyv);
    Bo(col,len+.3,1.6,1.6,(x+pxp)/2,(y+pyp)/2,0,0,0,Math.atan2(dyv,dxv));if(k%2===0)BoL(0xfff2c0,.5,.5,.5,x,y-.95,0);if(k%4===0)GLW(x,y-1,0,0xffe9b0,true,.6);pxp=x;pyp=y;}
  Bo(0xe9e6df,3.2,.5,1.9,xl,sp+1.2,0);Bo(0xe9e6df,3.2,.5,1.9,xr,sp+1.2,0);}
