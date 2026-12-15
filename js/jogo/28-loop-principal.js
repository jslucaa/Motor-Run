/* Motor Run — atualização principal (update): física do veículo, noite, colisões, túnel, pausa
   (módulo de script clássico: compartilha o escopo global com os demais; ordem de carga em js/carregador.js) */
function hudSet(id,v,st){const k=id+(st||'');if(_hud[k]===v)return;_hud[k]=v;const e=$(id);if(st==='w')e.style.width=v;else if(st==='l')e.style.left=v;else e.textContent=v;}
function update(dt){
  if(hitStop>0){hitStop-=dt;dt*=.08;}
  tick+=dt;
  if(state==='run'||state==='slide')P.sim+=dt;
  const racing=state==='run'||state==='slide';
  const cf=_cf;cam.getWorldDirection(cf);const cyaw=Math.atan2(cf.x,-cf.z);
  const rf=phiAt(P.s);
  if(LV===2){sigUpdate();xcarsUpdate(dt);}pedUpdate(dt);
  if(SB)sbUpdate(dt);
  oppSeparate(dt);
  opps.forEach(o=>{
    if(racing){
      const rb=1+clamp((P.s-o.s)*.0007,-.07,.07);
      o.v+=(o.v0*rb-o.v)*Math.min(1,dt*o.ac);o.v=Math.min(o.v,capV(o.s));if(XING.length)o.v=sigCap(o,dt);o.v=Math.min(o.v,oppFollow(o));o.s+=o.v*dt;
      o.lt-=dt;
      if(o.lt<=0){o.lt=.45;
        const blk=(s,l,v)=>s>o.s&&s-o.s<9+o.v*.5&&Math.abs(l-o.lane)<2.6&&v<o.v+4;
        let b=opps.some(a=>a!==o&&blk(a.s,a.lat,a.v))||blk(P.s,P.lat,P.sp);
        if(b){const opts=(LV===5?[-27,-18,-9,0,9,18,27]:[-9,0,9]).map(l=>l*(LV===4?.42:1)).filter(l=>l!==o.lane&&Math.abs(l-o.lane)<=9*(LV===4?.42:1)+.01&&!opps.some(a=>a!==o&&((Math.abs(a.s-o.s)<11&&Math.abs(a.lat-l)<3.2)||(a.s<o.s&&o.s-a.s<20&&a.v>o.v+1&&Math.abs(a.lat-l)<3.2)))&&!((Math.abs(P.s-o.s)<11||(P.s<o.s&&o.s-P.s<20&&P.sp>o.v+1))&&Math.abs(P.lat-l)<3.2));if(opts.length)o.lane=pick(opts);}
      }
    }
    o.kick*=Math.exp(-dt*2.2);o.lc+=(o.lane-o.lc)*Math.min(1,dt*1.8);
    const f=fork(o.s);o.lat=o.lc*(1-f)+(o.bs*18+o.lc*.4)*f+(racing?Math.sin(tick*.6+o.ph)*.8:0)+o.kick;
    const t=track(o.s,o.lat);let yo=0;if(AIRON&&dt>0){airStep(o,t.y,o.v,dt,racing,roofAt(o.s,o.lat),ceilAt(o.s,o.lat));airRoll(o,dt,(o.lat-(o.pl===undefined?o.lat:o.pl))/dt,o.lat,0,o.car);yo=(o.air||0)+((racing&&!o.air)?jitY(o,dt,o.v,(LV===4?.05:.09)*roughAt(o.s)):0);}o.g.position.set(t.x,t.y+yo,t.z);o.sd.position.set(t.x,(o.sy!==undefined?o.sy:t.y)+.04,t.z);
    if(o.tm){o.tm.t-=dt;if(o.tm.t<=0)o.tm=null;}
    {const lv=dt>0?(o.lat-o.pl)/dt:0,tu=o.tm?1-o.tm.t/o.tm.d:0,hd=t.ph+Math.atan2(lv,Math.max(o.v,10)),
      spin=o.tm?o.tm.dir*2.95*Math.sin(Math.PI*tu):0,tilt=o.tm?Math.sin(tu*Math.PI*3)*.3*o.tm.dir:0,
      lt=clamp(-(lv*.012+curv(o.s)*o.v*.55),-.14,.14);
      o.ln=(o.ln||0)+(lt-(o.ln||0))*Math.min(1,dt*6);
      o.yw=o.yw===undefined?hd:o.yw+wrap(hd-o.yw)*Math.min(1,dt*7);
      o.sl=(o.sl||0)+((o.fly?Math.atan2(o.vy,Math.max(4,o.v))*.9:Math.atan(grade(o.s)))-(o.sl||0))*Math.min(1,dt*10);
      o.g.visible=o.sd.visible=Math.abs(o.s-P.s)<900;
      v3Pose(o,o.yw+spin,o.sl,tilt+o.ln*(o.car?0:1.8)+(o.at||0),dt);o.sd.rotation.z=-(o.yw+spin);}
    o.pl=o.lat;
  });
  onc.forEach(o=>{
    if(!onc._d){onc._d=1;for(const q of onc)for(let k=0;k<12&&onc.some(b=>b!==q&&b.lane===q.lane&&Math.abs(b.s-q.s)<16);k++)q.s=rnd(80,1500);}
    if(racing)o.s-=Math.min(o.v,oncCap(o))*dt;
    if(o.s<P.s-50)oncRespawn(o);
    if(!oncOk(o)){if(!o.hid){o.hid=1;o.g.visible=o.sd.visible=false;}return;}
    if(o.hid){o.hid=0;o.g.visible=o.sd.visible=true;}
    const t=track(o.s,oncLat(o));o.g.position.set(t.x,t.y,t.z);o.sd.position.set(t.x,t.y+.04,t.z);
    o.yw=t.ph+Math.PI;o.sl=(o.sl||0)+(-Math.atan(grade(o.s))-(o.sl||0))*Math.min(1,dt*10);
    v3Pose(o,o.yw,o.sl,0,dt);o.sd.rotation.z=-o.yw;
  });
  if(state==='count'){cdT-=dt;$('cd').textContent=cdT>0?Math.ceil(cdT):'';if(cdT<=0){state='run';$('cd').textContent='VAI!';setTimeout(()=>{if(state==='run')$('cd').textContent=''},700);beep(880,.3);}}
  if(state==='run'){
    P.t+=dt;
    const inp=((key.ArrowRight||key.KeyD||tch.r)?1:0)-((key.ArrowLeft||key.KeyA||tch.l)?1:0);
    const acc=key.ArrowUp||key.KeyW||tch.a,brk=key.ArrowDown||key.KeyS||tch.b;
    // aceleração com peso: o acelerador sobe devagar, a força cai com a velocidade e, ao soltar, arrasto + freio-motor reduzem aos poucos
    P.th=acc?Math.min(1,P.th+dt*(P.rc>0&&intActive()?3:.85)):Math.max(0,P.th-dt*1.6);
    P.bk=brk?Math.min(1,P.bk+dt*4):Math.max(0,P.bk-dt*6);
    const fk0=fork(P.s),dirt=LV>=4||(fk0>.6&&P.lat<-3),cf=dirt?.82:1;
    const sgn0=P.sp>=0?1:-1;
    let a=(P.sp<-.3?0:P.th*ACC*Math.max(0,1-P.sp/(MAXSP*cf+4)))-sgn0*(1.1+.0008*P.sp*P.sp)-P.bk*40*(P.sp>.3?1:0)-grade(P.s)*Math.cos(P.rv)*(LV===3?8:LV>=4?12:26)-sgn0*(dirt?2:0);
    if(P.sp<=.3&&P.bk>0)a-=P.bk*(PV.car?9:7);      // ré: segurar o freio parado
    if(P.sp<-.3&&P.th>0)a+=P.th*38;                // acelerar durante a ré freia
    if(P.boost>0){P.boost-=dt;a+=34;P.th=1;const tb=track(P.s,P.lat);fire.e(tb.x+rnd(-.3,.3),tb.y+rnd(.3,.7),tb.z+rnd(1,1.6),rnd(-.7,.7),rnd(0,.9),rnd(5,10),.3);flame.e(tb.x+rnd(-.3,.3),tb.y+rnd(.35,.65),tb.z+rnd(.9,1.3),rnd(-.5,.5),rnd(.3,1.2),rnd(4,8),.25);if(Math.random()<.2)sparks.e(tb.x+rnd(-.5,.5),tb.y+rnd(.2,.8),tb.z+rnd(1,2),rnd(-1,1),rnd(0,2),rnd(4,9),.25);}
    if(P.bcd>0)P.bcd-=dt;if(P.rc>0)P.rc-=dt;
    {const sp0=P.sp;let np=sp0+a*dt;if(sp0*np<0&&!(P.bk>0&&sp0<=.3))np=0;P.sp=clamp(np,-(PV.car?9:6),P.boost>0?MAXSP*1.28:Math.max(MAXSP*cf,Math.min(P.sp,MAXSP*1.3)));}
    {let cp=capV(P.s);if(LV===2&&VIA&&P.vz&&P.dk)cp=Math.min(cp,19+Math.sqrt(12*Math.max(0,(VQ.v||VIA).sT-P.vsg)));if(P.sp>cp){if(!P.cw&&P.s>L-50){P.cw=1;pop('REDUZA! LIMITE 80 km/h');beep(440,.2);}P.sp=Math.max(cp,P.sp-45*dt);}}
    if(dirt){if(LV<4)P.s+=P.sp*dt*.18;shake=Math.max(shake,LV>=4?.09:.06);}
    const br=fk0>.9?(P.lat<0?1:2):0;if(br&&br!==P.br){P.br=br;}if(!br&&fk0<.1)P.br=0;
    P.ex-=dt;if(P.ex<=0&&P.sp>1){P.ex=P.th>.3?.045:.13;const te=tkb(1.3,.45);smoke.e(te.x,te.y+.4,te.z,rnd(-.4,.4),rnd(.4,1),rnd(.5,1.5),P.th>.3?.7:.45);}
    P.acc+=(a-P.acc)*Math.min(1,dt*5);P.ca+=((P.boost>0?3.4:0)-P.ca)*Math.min(1,dt*(P.boost>0?5:2.5));
    // direção: o ângulo de deriva (P.rel) é medido em relação à PISTA. Sem comando o veículo acompanha a curva sozinho (rel volta a 0);
    // ao esterçar ele aponta um pouco para o lado e desliza para lá. O DRIFT (P.dr) só existe com Espaço segurado: mais ângulo, mais deslize.
    const dwant=(SPV()&&P.sp>14&&!P.tm)?1:0;P.dr+=(dwant-P.dr)*Math.min(1,dt*6);
    const relMax=.42+.5*P.dr,rl0=P.rel;
    // CÂMERA INTERNA = direção manual, sem trilho: o veículo tem rumo próprio (P.rel = rumo em relação à pista) e a pista gira por baixo dele.
    // Sem esterçar, ele segue reto e sai da curva. O esterço sobe e desce aos poucos (volante), o giro máximo cai com a velocidade e é
    // limitado pela aderência (GR, m/s²): acima do limite o carro "abre" (subesterço), perde velocidade e, se não reduzir, sai da pista.
    const IVm=intActive();
    if(IVm){
      const GR=(PV.car?9:10)*((P.zz===1||dirt)?.75:1)*(SB?1-.22*(WX.rn||0):1)*((P.s>LU-40&&P.s<SA_END)||(LV===2&&P.vz&&P.dk)?1.35:1)*(1+.1*P.dr)*(1+.55*Math.pow(Math.min(1,Math.abs(P.sp)/45),1.2)),sk=P.stI||0;P.gr=GR;
      // a aderência efetiva e a rapidez do volante crescem com a velocidade (carga aerodinâmica / direção mais direta), então curvas rápidas ficam mais leves
      const srt=(inp?(sk*inp<0?4.5:1.7+Math.min(1,Math.abs(P.sp)/40)):3.2)*(P.rc>0?2.2:1);
      P.stI=sk+clamp(inp-sk,-srt*dt,srt*dt);
      const asp=Math.abs(P.sp),yawMax=Math.min(1.3,GR*(1+.35*P.dr)/Math.max(asp,9))*Math.min(1,Math.max(asp,P.rc>0?7:0)/4);
      const wander=(Math.sin(tick*.9+1.3)+.6*Math.sin(tick*2.3))*.012*Math.min(1,P.sp/25);
      const yaw=P.stI*TURN*yawMax*(P.sp<-.2?-1:1)+wander,dem=Math.abs(yaw)*Math.abs(P.sp)/GR;
      if(dem>.97)P.sp*=Math.exp(-dt*1.2*(dem-.97)*(1-.9*P.dr));   // curva não tira velocidade: o limite de aderência só impede de fazer a curva mais fechada (o carro abre), quem reduz é o freio
      P.dem=dem;P.yawI=yaw;
      const kc=curv(P.s),rate=kc*P.sp*Math.cos(P.rv)/clamp(1-P.lat*kc,.6,1.7);
      P.rel=wrap(P.rel+(yaw-rate)*dt);P.wr=yaw-rate;P.hd=phiAt(P.s)+P.rel;
      if(dem>.97&&P.sp>20){P.wob=Math.max(P.wob,.06);if(Math.random()<.35){const tg=tkb(1.2,(yaw>0?-.7:.7));smoke.e(tg.x,tg.y+.15,tg.z,rnd(-.6,.6),rnd(.3,.9),rnd(0,1.5),.45);}}
    }else{
      P.stI=0;P.yawI=0;P.dem=0;
      const rtgt=inp*TURN*relMax*Math.min(1,P.sp/6);
      P.rel+=(rtgt-P.rel)*Math.min(1,dt*(inp?(6.5-3*P.dr):(1.6-.8*P.dr)));
      P.rel=clamp(P.rel,-1.1,1.1);P.wr=(P.rel-rl0)/Math.max(dt,1e-3);P.hd=phiAt(P.s)+P.rel;
    }
    {const sgn=IVm?clamp(P.stI,-1,1):clamp(P.rel/Math.max(.3,relMax),-1,1);
      // chute inicial do fundo: ao acionar o drift o traseiro é jogado para o lado oposto ao do esterço (esterça p/ esquerda -> fundo vai p/ direita)
      if(dwant&&!P.dkd&&Math.abs(sgn)>.25){P.dkd=1;P.kv+=-Math.sign(sgn)*clamp(P.sp*.3,3,9);}else if(!dwant&&P.dr<.2)P.dkd=0;
      if(dwant&&!P.dsn){P.dsn=1;driftSnd();}else if(!dwant)P.dsn=0;
      // CAVALO DE PAU: enquanto o drift está apertado o fundo do veículo vai escorregando para fora (P.da = ângulo do corpo em relação ao rumo, >0 = nariz p/ direita).
      // A taxa do giro é proporcional à velocidade (mais rápido = escorrega mais rápido e abre mais o ângulo). A velocidade quase não cai. Soltar o drift endireita.
      if(inp)P.ddir=inp;
      const dvr=clamp(P.sp/MAXSP,0,1.3),dDM=PV.car?1.45:1.2;
      if(dwant&&P.ddir){const dmx=dDM*(.4+.6*clamp((P.sp-14)/(MAXSP*.65),0,1));P.da=clamp(P.da+P.ddir*3.4*dvr*dt,-dmx,dmx);}
      else P.da*=Math.exp(-dt*(5+4*dvr));
      const dad=Math.abs(P.da);
      if(dad>.2&&P.sp>10){P.dsm=(P.dsm||0)-dt;if(P.dsm<=0){P.dsm=.045;for(const w of[-.55,.55]){const tg=tkb(1.1,w);smoke.e(tg.x,tg.y+.2,tg.z,rnd(-.8,.8),rnd(.4,1.1),rnd(0,1.8),.45+.3*dad);}if(Math.random()<.5){const tg=tkb(1.1,-Math.sign(P.da)*.6);sparks.e(tg.x,tg.y+.2,tg.z,rnd(-1.5,1.5),rnd(.5,2),rnd(0,3),.25);}}shake=Math.max(shake,.02+.03*dad*dvr);}
      P.rv=wrap(P.rv+wrap(RBS(P.rel)+(P.rel-RBS(P.rel))*(1-.7*P.dr)+P.da*.1-P.rv)*Math.min(1,dt*(14*(1-P.dr)+4*P.dr)));
      P.sp*=Math.exp(-dt*.03*dad);   // arrasto mínimo do deslize: a velocidade se mantém
      if(IVm)P.hd+=P.da*.25;}
    P.sp*=Math.exp(-dt*Math.abs(Math.sin(P.rv))*(IVm?.1:.6)*(1-.8*P.dr));
    const xt=P.sp*Math.sin(P.rv)+Math.sin(tick*26)*.004*P.bk*(P.sp>20?1:0)*8;P.xv+=(xt-P.xv)*Math.min(1,dt*(P.bk>.3?3:(IVm?9-4*clamp(P.dem,0,1)-3*P.dr:8-4*P.dr)));
    P.lat+=(P.xv+P.kv)*dt;P.kv*=Math.exp(-dt*(intActive()?4.5:3));
    if(P.dash>0){P.dash-=dt;P.lat+=P.dd*15*Math.sin((1-P.dash/.8)*Math.PI)*dt;P.sp=Math.max(0,P.sp-6*dt);const t0=track(P.s,P.lat);smoke.e(t0.x+rnd(-.4,.4),.3,t0.z+rnd(0,1.5),rnd(-1,1),rnd(.5,1.5),rnd(0,2),.7);if(Math.random()<.5)sparks.e(t0.x,.2,t0.z+.8,rnd(-2,2),rnd(1,3),rnd(0,3),.3);}
    const fk=fork(P.s),out=(LV===5?1e9:LV===4?6.2:13.3)+12.5*fk,inn=fk>.5957?23.5*fk-14:0,L0=-(22+12.5*fk),L1=LV>=3?1e9:-(50+12.5*fk),inU=P.s>LU-80&&P.s<SUB;
    // 0 = pista, 1 = acostamento/canteiro/grama, 2 = pista do sentido contrário
    const dsd=LV===2?(P.s<=LU?1:(P.s>=SUB?-1:0)):0,dtc=dsd&&P.lat>out?detOn(uOf(P.s),P.lat,dsd,1.5):false,dtb=dsd&&P.lat>out?detBox(uOf(P.s),P.lat,dsd,0):false,dtcL=dsd&&P.lat<-50?detOn(uOf(P.s),-36-P.lat,-dsd,1.5):false,dtbL=dsd&&P.lat<-50?detBox(uOf(P.s),-36-P.lat,-dsd,0):false;
    const vz=LV===2&&((!!P.vz&&!!P.dk)||!!P.vap),zq=vz?0:((P.lat>out&&!dtc)?1:(P.lat<-out?(P.lat>L0?1:(P.lat>=L1&&!inU?2:(dtcL?0:1))):0));
    const zz=SB?sbZ(zq):zq;
    if(zz!==P.zz){P.zz=zz;if(zz===1)pop(LV===5?'FORA DO PERCURSO':'FORA DA PISTA');else if(zz===2)pop('PISTA CONTRÁRIA!');}
    if(zz===1){P.sp*=Math.exp(-dt*(IVm?.22:.6));shake=Math.max(shake,.1);P.wob=Math.max(P.wob,.05);if(Math.random()<.5){const tg=tkb(1,0);smoke.e(tg.x+rnd(-.5,.5),tg.y+.2,tg.z+rnd(0,1.5),rnd(-1,1),rnd(.3,1),rnd(0,2),.5,0xcaa878);}}
    else if(zz===0&&Math.abs(P.lat)<inn-.6){P.sp*=Math.exp(-dt*(IVm?.7:1.6));shake=Math.max(shake,.08);}
    if(!SB&&P.inv<=0&&!vz&&((P.lat>out+(LV===4?3.4:LV===5?8:7)&&!dtb)||(P.lat<(LV===4?-(out+3.4):LV===5?-(out+8):LV===3?(P.s>6190?-16.6:-20.3):-(58+12.5*fk))&&!dtbL))){const sd=P.lat>0?1:-1,t2=track(P.s,P.lat);
      P.hits++;{const iv=intActive();P.sp=iv?Math.min(P.sp,Math.max(7,P.sp*.5)):Math.min(P.sp,7);P.th=iv?.3:0;P.kv=-sd*10*(iv?.6:1);P.stI=0;P.rc=1;}P.hd=phiAt(P.s);P.rel=0;P.rv=0;P.xv=0;P.inv=1.3;P.wob=1;P.dash=0;P.boost=0;P.tm={t:1.2,d:1.2,dir:sd};shake=1.2;hitStop=.12;pop('BATEU NO CENÁRIO');crashSnd();susKick(PS,-2.2,-.3,-sd*1.2);
      for(let i=0;i<22;i++)sparks.e(t2.x+rnd(-.6,.6),rnd(.3,1.2),t2.z+rnd(-1,1),rnd(-6,6),rnd(1,7),rnd(-4,4),rnd(.3,.7));P.lat-=sd*2;}
    P.s+=P.sp*dt*Math.cos(P.rv)/clamp(1-P.lat*curv(P.s),.6,1.7);
    P.rkc=Math.max(0,(P.rkc||0)-dt);
    lkWaterStep(dt);
    {const lo=SB?-UOFF+6:(P.leg===2?SA_END:(P.leg===1?L:0));if(P.s<lo){P.s=lo;if(P.sp*Math.cos(P.rv)<0)P.sp=0;}}
    if(LV===5)rockCollide(dt);
    detCollide(dt);pedHit(dt);if(LV===2){xcarHit(dt);viaSwitch();}
    if(P.inv>0)P.inv-=dt;
    vehSolve(dt);
    const rk=1+ahead();P.pass=opps.length+1-rk;
    if(!SB&&rk<prevRank){pop('POSIÇÃO '+rk+'º!');beep(660,.1);}prevRank=rk;
    const zn=zoneAt(uOf(P.s)),rt=P.s>LU;
    if(LV===3){const f=Math.min(ZC.length-1.001,Math.max(0,P.s/(L/(ZC.length-1)))),i=Math.floor(f),t=f-i;bgT.setHex(ZC[i].bg).lerp(_C3.setHex(ZC[i+1].bg),t);gT.setHex(ZC[i].gr).lerp(_C3.setHex(ZC[i+1].gr),t);nT=ZC[i].n+(ZC[i+1].n-ZC[i].n)*t;dirtT=0;}
    else if(zn!==P.zone){P.zone=zn;bgT.setHex(ZC[zn].bg);gT.setHex(ZC[zn].gr);dirtT=DIRT[zn];nT=ZC[zn].n;}
    // ida e volta: Brasília -> retorno em U -> pista contrária -> chegada em Salvador
    if(!SB&&LV<3&&P.leg===0&&P.s>=L){P.leg=1;banner('FAÇA O RETORNO');pop('RETORNO EM U ADIANTE');beep(520,.2);}
    else if(P.leg===1&&P.s>=SA_END){P.leg=2;P.cw=0;beep(740,.2);}
    if(!SB&&P.s>=SF){state='slide';slideT=0;P.slide=0;P.rank=1+ahead();beep(300,.3);}
  }
  if(state==='slide'){
    slideT+=dt;P.sp=Math.max(0,P.sp-(30+P.sp*1.1)*dt);P.s+=P.sp*dt;P.lat+=Math.sin(slideT*2)*.4*dt;P.xv*=.9;
    P.slide+=((slideT<1.0?-1.3:-2.5)-P.slide)*(1-Math.exp(-dt*3));
    const t=track(P.s,P.lat);
    if(P.sp>1){
      for(let i=0;i<3;i++)smoke.e(t.x+rnd(-.6,.6),.3,t.z+rnd(0,2.2),rnd(-2,2),rnd(.5,2),rnd(0,3),rnd(.6,1.2));
      for(let i=0;i<4;i++)sparks.e(t.x+rnd(-.3,.3),.15,t.z+rnd(-1.4,1.4),rnd(-3,3),rnd(2,6),rnd(-1,8),rnd(.25,.5));
      for(let i=0;i<2;i++){const s=skids[skI++%skids.length];s.visible=true;s.position.set(t.x+(i?.45:-.45)+rnd(-.1,.1),.04,t.z+1.2);}
    }
    if(nzG)nzG.gain.value=P.sp>1?.12:0;
    shake=Math.max(shake,P.sp>1?.12:0);
    if(slideT>2.6){state='done';finish();}
  }
  smoke.u(dt);fire.u(dt);flame.u(dt);sparks.u(dt);leafG.u(dt);leafY.u(dt);crushUpdate(dt);
  engineUpdate(dt);
  wxUpdate(dt);if(Math.abs(WX.w-WX.wa)>.01){WX.wa=WX.w;ntA=-1;}
  const kk=Math.min(1,dt*1.2);bg.lerp(wxBg(),kk);ground.material.color.lerp(wxGr(),kk);gU.uMix.value+=(dirtT-gU.uMix.value)*kk;gU.uWet.value=SB?(WX.rn||0):WX.w;{const fgT=(LV===2&&!SB&&(state==='run'||state==='slide')&&P.s>SA_END)?ss((P.s-SA_END)/1500):0;FG+=(fgT-FG)*Math.min(1,dt*.6);
  scene.fog.color.copy(bg);if(FG>.001)scene.fog.color.lerp(_FOGC,.55*FG);scene.fog.near=SB?110-12*WX.w:110-55*WX.w-92*FG;scene.fog.far=SB?760-70*WX.w:760-380*WX.w-560*FG;mtWeather(dt);}
  nt+=(nT-nt)*kk;if(Math.abs(nt-ntA)>.002||ntA<0){ntA=nt;applyNight();}
  stars.position.copy(cam.position);if(SKY){SKY.position.copy(cam.position);const tg=-phiAt(P.s);SKY.rotation.y+=wrap(tg-SKY.rotation.y)*.05;}
  sea.visible=uOf(P.s)<1700;
  // câmera atrás da moto, seguindo a curva
  if(state!=='run'){P.rel*=Math.exp(-dt*4);P.wr*=Math.exp(-dt*6);}
  let B=track(P.s,P.lat),fx=Math.sin(B.ph),fz=-Math.cos(B.ph),rx=Math.cos(B.ph),rz=Math.sin(B.ph),y0=B.y,gY=(LV===2?deckStep(dt,B.y+(SB?hubDyH(B.x,B.z,P.hd||0):0)+sbDrop(P.s,P.lat)):B.y)+((LV===5||SB)?duneH(P.s,B.x,B.z):0);B.y=gY;
  const WH=wheelsSample(B,y0,P.hd||0,dt);if(WH.on){gY+=WH.dm;B.y=gY;}   // suspensão roda por roda: a altura do carro é a média das 4 rodas
  SBRG=SB?.8*envHB(-B.z,B.x):0;
  if(AIRON&&dt>0){const ld=airStep(P,gY,P.sp,dt,state==='run'||state==='slide',roofAt(P.s,P.lat),ceilAt(P.s,P.lat));airRoll(P,dt,P.xv,P.lat,P.rel,!!PV.car);B.y=P.sy;
    if(ld>2){shake=Math.max(shake,Math.min(1.7,.55+ld*.1));hitStop=Math.max(hitStop,Math.min(.08,ld*.008));P.sp*=1-Math.min(.05,ld*.004);P.wob=Math.max(P.wob,Math.min(1,ld*.1));INT.dip=Math.max(INT.dip,Math.min(.5,ld*.04));landSnd(ld);for(let i=0;i<10;i++)smoke.e(B.x+rnd(-1,1),B.y+.3,B.z+rnd(-1,1),rnd(-3,3),rnd(.5,2),rnd(-3,3),rnd(.5,1.1),0xcaa878);for(let i=0;i<8;i++)sparks.e(B.x+rnd(-.6,.6),B.y+.2,B.z+rnd(-.6,.6),rnd(-4,4),rnd(1,5),rnd(-4,4),rnd(.2,.5));}
    const rg=roughAt(P.s);if(state==='run'&&rg>.05&&P.air<.05){const q=Math.min(1,P.sp/38);shake=Math.max(shake,(.05+.1*rg)*q);P.wob=Math.max(P.wob,.1*rg*q);}
    if(LV===5&&state==='run'){const k=Math.floor(P.s/500);if(k>P.ck&&k<=24){P.ck=k;if(Math.abs(P.lat)<=16){pop('CHECKPOINT '+k+'/24');beep(720,.12);}else{pop('PERDEU O CHECKPOINT '+k);beep(260,.18);}}}}
  B.y=gY+(AIRON?P.air:0)+((AIRON&&state==='run'&&P.air<.05)?jitY(P,dt,P.sp,(LV===4?.05:.09)*roughAt(P.s)):0);
  if(LKW.t>0)B.y-=LKW.dep;
  const tsl=terrSlope(B,gY,P.hd||0,dt);
  susStep(PS,pK(),dt,B.y,P.hd||0,P.sp||0,Math.atan(tsl),Math.max(0,.3+roughAt(P.s)+(P.zz===1?1.1:0)+(LV>=4?.5:0)-(P.air>.05?.3:0)),WH.on&&P.air<.3?WH.gp-Math.atan(tsl):0,WH.on&&P.air<.3?WH.gr:0);
  let tx,ty,tz,lx,ly,lz;
  const IVA=!INT.menu&&INT.ready&&PV.iv===1&&!!INTM[PV.type],FPf=false,IV=IVA,TU=0;
  const OV=IVA?1:0;
  {const cs=(!INT.menu&&state!=='done')?'block':'none';
    // moto com sprite de boost (Hayabusa): troca o piloto ereto pelo inclinado sobre o painel enquanto o boost está ativo
    const bb=IVA&&INTM[PV.type].bb&&state==='run'&&P.boost>0,gx=OV>0&&FX.rdy&&INTM[PV.type].fx,ds=OV>0?(gx?'g':(bb?'b':'n')):'x';
    if(INT.ds!==ds){INT.ds=ds;$('int').style.display=ds==='n'?'block':'none';$('intb').style.display=ds==='b'?'block':'none';$('intg').style.display=ds==='g'?'block':'none';}
    if(INT.ov!==OV){INT.ov=OV;const o=OV>=1?'':String(OV);for(const e of['int','intb','intg','intd'])$(e).style.opacity=o;}
    if(gx)fxDraw(bb?'b':'n');}
  unoStep(dt,IVA&&INT.ds==='n'&&PV.type==='uno'&&!PV.who);
  kadStep(dt,IVA&&INT.ds==='n'&&PV.type==='kadett'&&!PV.who);
  if(INT.hood)INT.hood.visible=!!IVA;
  if(IVA){
    {const show=!!PV.car&&PV.type!=='kombi';let H=INT.hood;
      if(!H&&show){H=INT.hood=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshLambertMaterial({color:0x444444}));scene.add(H);}
      if(H){H.visible=show;if(show){const hw=1.6,hl=1.725,st=.85,th=.14,dr=.27;H.material.color.set(CSW[PV.ci]||'#555');H.scale.set(hw,th,hl);INT.hoff=new THREE.Vector3(0,-(dr+th/2),-(st+hl/2));}}}
    // câmera presa ao carro: segue exatamente o rumo do veículo (inclui o giro do derrapar final), sem afastamento
    const hdg=(state==='slide'||state==='done')?B.ph+P.slide:P.hd;
    P.chd+=wrap(hdg-P.chd)*Math.min(1,dt*(state==='run'?18:8));
    const IM=INTM[PV.type];INT.dip+=((IM.bb&&state==='run'&&P.boost>0?IM.dip:0)-INT.dip)*Math.min(1,dt*8);
    const ch=Math.sin(P.chd),cz=-Math.cos(P.chd),ey=B.y+IM.eye-INT.dip+PS.h;
    tx=B.x;tz=B.z;ty=ey;lx=tx+ch*9;lz=tz+cz*9;ly=ey+9*tsl+PS.p*7;
  }else{
    P.chd+=wrap(P.hd-P.chd)*Math.min(1,dt*(5+13*TU));const ch=Math.sin(P.chd),cz=-Math.cos(P.chd),cd=5.0+PV.cam+P.ca;
    tx=B.x-ch*cd;tz=B.z-cz*cd;ty=B.y+2.05+PV.ch+P.ca*.12+PS.h*.5;lx=B.x+ch*9;lz=B.z+cz*9;ly=B.y+1.15+PS.p*6+tsl*9*.8;
  }
  const ck=1-Math.exp(-dt*(state==='run'?6:7));
  const c3=INT.c3||(INT.c3=cam.position.clone()),IM2=INTM[PV.type];
  if(IV){c3.set(tx,ty,tz);cam.position.copy(c3);}
  else{c3.x+=(tx-c3.x)*ck;c3.y+=(ty-c3.y)*ck;c3.z+=(tz-c3.z)*ck;
    cam.position.copy(c3);}
  if(shake>0){shake=Math.max(0,shake-dt*1.5);const sk=IV?.1:.3;cam.position.x+=rnd(-1,1)*shake*sk;cam.position.y+=rnd(-1,1)*shake*sk;}
  cam.up.set(0,1,0);
  cam.lookAt(lx,ly,lz);cam.rotation.z+=Math.sin(tick*28)*.06*P.wob*(IV?.5:1)+(IV?0:PS.r*.25)+TSL.r*(IV?.8:.4);
  const gw0=SB?Math.max((WX.rn||0)*.7,WX.wd||0):WX.w;if(gw0>.02){const gw=WX.g*gw0;cam.rotation.z+=(Math.sin(tick*2.3)*.012+Math.sin(tick*5.1)*.008)*gw;cam.position.x+=rnd(-1,1)*.025*gw;cam.position.y+=rnd(-1,1)*.02*gw;}
  if(IVA){
    // vista interna: FOV fixo (sem alargar no boost / na velocidade) e horizonte alinhado ao para-brisa da arte
    if(P.tm)cam.rotation.z+=Math.sin((1-P.tm.t/P.tm.d)*Math.PI*3)*.05*P.tm.dir;
    cam.rotation.z+=(P.at||0)*.7+PS.r*(PV.car?.85:.6);   // inclinação no ar também na vista interna
    if(INTM[PV.type].lean)cam.rotation.z+=P.lean*INTM[PV.type].lean;   // moto: o horizonte inclina junto com a curva
    cam.fov=INT.fov;cam.updateProjectionMatrix();const pe=cam.projectionMatrix.elements;pe[8]=-INT.xn;pe[9]=-INT.hn;cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();INT.lens=1;
    {const h=INT.hood;if(h&&h.visible&&INT.hoff){cam.updateMatrixWorld();h.quaternion.copy(cam.quaternion);h.position.copy(INT.hoff).applyQuaternion(cam.quaternion).add(cam.position);}}
  }else{
    if(INT.lens){INT.lens=0;cam.fov=BASEFOV;cam.updateProjectionMatrix();}
    const fov=BASEFOV+clamp(P.sp/MAXSP,0,1)*12+P.wob*7+(P.boost>0?12:0);if(Math.abs(cam.fov-fov)>.1){cam.fov+=(fov-cam.fov)*.1;cam.updateProjectionMatrix();}
  }
  // vista do personagem conforme o ângulo moto x câmera
  const camAz=Math.atan2(B.x-cam.position.x,-(B.z-cam.position.z));
  if(P.tm){P.tm.t-=dt;if(P.tm.t<=0)P.tm=null;}
  {const run=state==='run',va=PV.car?VANG.car:(PV.who?VANG.bikeM:VANG.bike),tg=(run&&!P.tm)?(P.dr>.5?clamp(P.rel*2.4,-1,1)*va:0)+Math.sign(va)*P.da*(PV.car?1:.9):0;P.sv+=(tg-P.sv)*Math.min(1,dt*9);}
  const th=P.tm?P.tm.dir*2.95*Math.sin(Math.PI*(1-P.tm.t/P.tm.d)):((state==='slide'||state==='done')?wrap(B.ph+P.slide-camAz):P.sv);
  const[vn,fl]=viewFor(th,!PV.who&&!PV.car);setView(vn,fl);
  pSpr.position.set(B.x,B.y,B.z);pShadow.position.set(B.x,(AIRON&&P.sy!==undefined?P.sy:gY)+.04,B.z);pShadow.rotation.z=-(B.ph+P.rel+P.da*.9);
  P.wob*=Math.exp(-dt*3);const lt=(state==='run'||state==='count')?(IV&&state==='run'?clamp(-(P.yawI||0)*P.sp/(P.gr||(PV.car?9:10))*.9,-.5,.5):clamp(-(P.rel*1.3),-.5,.5)):0;P.lean+=(lt-P.lean)*Math.min(1,dt*8);pSpr.quaternion.copy(cam.quaternion);pSpr.rotateZ((P.tm?Math.sin((1-P.tm.t/P.tm.d)*Math.PI*3)*.3*P.tm.dir:0)+(vn==='rear'?P.lean+PS.r:(state==='slide'&&P.sp>1?Math.sin(slideT*20)*.03:0))+Math.sin(tick*30)*.14*P.wob+(P.at||0));pSpr.userData.u.uTime.value=tick;pSpr.userData.u.uWheel.value+=P.sp*dt*.35;pSpr.userData.u.uOn.value=vn==='rear'?1:0;pSpr.userData.u.uAmp.value=(vn==='rear'&&state==='run')?clamp(P.sp/MAXSP,0,1.2)*(P.boost>0?1.5:1):0;
  if(!PV.car&&pSpr.userData.bw){const q=susVis(PS);pSpr.scale.set(pSpr.userData.bw*q.x,pSpr.userData.bh*q.y,1);}
  if(PV.car){const nm=carView(th);P.wp=(P.wp||0)+P.sp*dt*.3;const wk=Math.floor(P.wp)%3,vkey=nm+wk;
    if(pCar.userData.k!==vkey){pCar.userData.k=vkey;const v=frameTex(PV.views,nm,wk);pCar.material.map=v.t;pCar.userData.bw=v.w*pCar.userData.cs;pCar.userData.bh=v.h*pCar.userData.cs;pCar.scale.set(v.w*pCar.userData.cs,v.h*pCar.userData.cs,1);const cv=contactV(PV.views,nm);pCar.center.set(.5,cv);pCarW.material.map=v.tw;pCarW.scale.copy(pCar.scale);pCarW.center.set(.5,cv);}
    const tl=P.tm?Math.sin((1-P.tm.t/P.tm.d)*Math.PI*3)*.3*P.tm.dir:0;
    {const q=susVis(PS);if(pCar.userData.bw){pCar.scale.set(pCar.userData.bw*q.x,pCar.userData.bh*q.y,1);pCarW.scale.copy(pCar.scale);}}
    const sr=nm==='back'?PS.r*.8:0;   // rolagem da carroceria (para fora da curva); vidros acompanham o mesmo giro
    pCar.material.rotation=tl+sr+Math.sin(tick*30)*.14*P.wob+(P.at||0);pCarW.material.rotation=tl+sr+(P.at||0);
    pCar.position.set(B.x,B.y,B.z);
    {const dx=cam.position.x-B.x,dy=cam.position.y-B.y,dz=cam.position.z-B.z,dl=Math.hypot(dx,dy,dz)||1;pCarW.position.set(B.x+dx/dl*.06,B.y+dy/dl*.06,B.z+dz/dl*.06);}
    pShadow.scale.set(1.4,2.6,1);}else pShadow.scale.set(1.1,1.6,1);
  if(PV.car){pCar.visible=pCarW.visible=!IV;}else pSpr.visible=!IV;
  pShadow.visible=!IVA;
  if(FLAGS.length)for(const f of FLAGS)f.m.rotation.y=Math.sin(tick*2.2+f.p)*.3;
  sceneryFrame();
  // HUD
  const pr=clamp(P.s/SF,0,1);
  hudSet('tm',fmt(P.t));hudSet('ov2',SB?'SANDBOX · '+sbClock():'Posição '+(1+ahead())+'º/'+(opps.length+1));hudSet('sp',Math.round(Math.abs(P.sp)*3.6)+' km/h'+(P.sp<-.3?' (RÉ)':''));
  try{gpsDraw(performance.now());}catch(e){}
  if(zoneT>0){zoneT-=dt;if(zoneT<=0)$('zone').style.opacity=0;}
  if(popT>0){popT-=dt;if(popT<=0)$('pop').style.opacity=0;}
}
function applyNight(){
  const dw=1-.12*WX.w,r=(1-.55*nt)*dw,g=(1-.5*nt)*dw,b=(1-.3*nt)*dw,set=m=>{if(m&&m.color&&!m.isMeshStandardMaterial)m.color.setRGB(r,g,b);};
  hemi.intensity=(.85-.4*nt)*(1-.15*WX.w)*(PBR?.6:1);hemi.color.setRGB(1-.35*nt,1-.25*nt,1);sunL.intensity=.7*(1-.88*nt)*(1-.7*WX.w);
  stars.material.opacity=clamp((nt-.6)/.35,0,1)*(1-WX.w);if(SKY){const k=clamp((nt-.3)/.5,0,1);SKY.userData.moon.material.opacity=k*(1-.6*WX.w);for(const c of SKY.userData.cl)c.material.opacity=Math.max(k,SB?(WX.c||0):0)*c.userData.o;}
  TINTM.forEach(set);sceneryNight();
  for(const o of opps){if(o.g){set(o.g.material);if(o.gw)set(o.gw.material);}}
  for(const o of onc){if(o.g){set(o.g.material);if(o.gw)set(o.gw.material);}}
  if(pSpr)set(pSpr.material);if(pCar){set(pCar.material);set(pCarW.material);}
  {const q=PX.m===1?'url(#pxq) ':PX.m===5?'url(#paintq) ':PX.m>=6?'contrast(1.06) saturate(1.08) ':'',nz=PX.m===4?'grayscale(1) contrast(1.35) ':'',bf=(nt>.01||WX.w>.01)?'brightness('+((1-.55*nt)*(1-.1*WX.w)).toFixed(3)+')':'';$('int').style.filter=$('intb').style.filter=$('intg').style.filter=(q+nz+bf)||'none';for(const id of['intw'].concat(KE))$(id).style.filter=(q+nz+bf)||'none';$('intd').style.filter=(PX.m===5?'sepia(.3) saturate(.8)':PX.m>=6?'contrast(1.06) saturate(1.08)':q.trim())||'none';}
}
const AIRON=LV>=3||SB;
function duneH(s,x,z){if(LV!==5&&!SB)return 0;const k=Math.floor((SB?uOf(s):s)/RKN);let h=0;
  for(let b=k-2;b<=k+2;b++){const a=DNB[b];if(!a)continue;for(const d of a){const dx=x-d.x,dz=z-d.z;if(dx*dx+dz*dz>1200)continue;
    const lx=d.c*dx-d.s*dz,lz=d.s*dx+d.c*dz,r=Math.hypot(lx/d.rx,lz/d.rz);if(r<1){const u=1-r,v=d.ry*u*u*(3-2*u);if(v>h)h=v;}}}
  return h;}
function solidHit(nF,nL,ov,dt,wx,wz,lab,voF,voL){
  P.lat+=ov*nL;P.s+=ov*nF;
  const vS=P.sp*Math.cos(P.rv),vL=P.xv+P.kv,vn=-((vS-(voF||0))*nF+(vL-(voL||0))*nL);
  LASTHIT=vn;
  if(vn>0){const k=vn*1.25,h=Math.cos(P.rv),g=Math.sin(P.rv);P.sp=(vS+k*nF)*h+(vL+k*nL)*g;P.xv=P.sp*g;P.kv=0;}
  P.sp*=Math.exp(-dt*1.5);
  if(vn>5&&(P.rkc||0)<=0){P.rkc=.5;P.hits++;const side=nL>=0?1:-1;shake=Math.max(shake,.4+vn*.025);hitStop=Math.max(hitStop,.05);P.wob=1;susKick(PS,-Math.min(2.4,vn*.12),-.2,-side*Math.min(1.5,vn*.07));P.dash=0;P.boost=0;
    if(vn>12){P.tm={t:1.2,d:1.2,dir:side};P.stI=0;P.rc=1;}
    pop(lab);crashSnd();
    for(let i=0;i<16;i++)sparks.e(wx+rnd(-.6,.6),rnd(.3,1.2),wz+rnd(-.6,.6),rnd(-6,6),rnd(1,7),rnd(-4,4),rnd(.3,.7));
    for(let i=0;i<6;i++)smoke.e(wx+rnd(-.6,.6),.5,wz+rnd(-.6,.6),rnd(-2,2),rnd(.5,2),rnd(-2,2),rnd(.5,1));}}
function rockCollide(dt){
  const k=Math.floor(P.s/RKN),pt=track(P.s,P.lat),fx=Math.sin(pt.ph),fz=-Math.cos(pt.ph),lx=Math.cos(pt.ph),lz=Math.sin(pt.ph),pr=PV.car?1.4:.7,py=P.ya||0;
  for(let b=k-1;b<=k+1;b++){const a=RKB[b];if(!a)continue;
    for(const q of a){const dx=pt.x-q.x,dz=pt.z-q.z,md=q.r+pr;
      if(dx*dx+dz*dz>=md*md||py>=q.top-.25)continue;
      const d=Math.max(.001,Math.hypot(dx,dz)),nx=dx/d,nz=dz/d;
      solidHit(nx*fx+nz*fz,nx*lx+nz*lz,md-d+.05,dt,q.x,q.z,'BATEU NA PEDRA');}}}
function deckStep(dt,g){   // fase 2: altitude do veículo sobre o viaduto (solo quando fora dele)
  let u=P.s,l=P.lat,ok=true;if(P.s>LU){if(P.s<SUB)ok=false;else{u=uOf(P.s);l=-36-P.lat;}}
  if(ok)viaQ(u,l);else VQ.in=false;
  const rf=VQ.in?VQ.h:-1e9;P.vz=VQ.in;P.vsg=VQ.sg;P.g0=g;P.vap=ok&&VIA?viaPaved(u,l):false;
  if(P.ya2===undefined)P.ya2=g;
  if(!(dt>0)){if(!P.dk)P.ya2=g;return P.ya2;}
  const near=rf>-1e8&&rf-g<=1.05;
  if(near||(P.dk&&rf>-1e8&&Math.abs(rf-P.ya2)<=1.3)){if(!P.dk&&!P.vpop&&state==='run'&&rf-g<=1.05&&P.leg===0){P.vpop=1;pop(SB?'VIADUTO':'VIADUTO - RETORNO DIRETO');}P.dk=1;const tg=near?Math.max(g,rf):rf;P.ya2+=clamp(tg-P.ya2,-14*dt,8*dt);P.vy2=0;}
  else{P.dk=0;if(P.ya2>g+.002){P.vy2-=16*dt;P.ya2=Math.max(g,P.ya2+P.vy2*dt);if(P.ya2<=g)P.vy2=0;}else{P.ya2=g;P.vy2=0;}}
  return P.ya2;}
function viaSwitch(){   // no alto do viaduto, sobre a pista de volta, o jogador passa para a pista de volta (pula o retorno em U)
  const V=VQ.v;if(!V||!V.sw||P.leg!==0||P.s>LU||!P.dk||P.lat>-36||!P.vz||P.vsg<V.sD0-15)return;
  const u=P.s,l=P.lat,S=retS(u),D=wrap(phiO(u)-phiAt(S));
  P.s=S;P.lat=-36-l;P.rel=wrap(P.rel+D);P.rv=wrap(P.rv+D);P.xv=P.sp*Math.sin(P.rv);P.kv=-P.kv;P.hd=phiAt(S)+P.rel;P.leg=2;P.cw=0;
  pop('ATALHO PELO VIADUTO!');banner('VOLTA ANTECIPADA');beep(740,.2);}
function detCollide(dt){   // fase 2: só construções e postes (caixas orientadas) são sólidos
  const u=uOf(P.s),k=Math.floor(u/RKN),pt=track(P.s,P.lat),fx=Math.sin(pt.ph),fz=-Math.cos(pt.ph),ax=Math.cos(pt.ph),az=Math.sin(pt.ph),pr=PV.car?1.4:.7;
  for(let b=k-1;b<=k+1;b++){const a=SOLB[b];if(!a)continue;
    for(const q of a){const dx=pt.x-q.x,dz=pt.z-q.z;if(dx*dx+dz*dz>900)continue;if(q.top!==undefined){const py=P.ya2!==undefined?P.ya2:0;if(py>q.top-.3||py<q.bot-.6)continue;}
      const lx=q.c*dx-q.s*dz,lz=q.s*dx+q.c*dz,cx=clamp(lx,-q.hx,q.hx),cz=clamp(lz,-q.hz,q.hz),ex=lx-cx,ez=lz-cz,d2=ex*ex+ez*ez;
      if(d2>=pr*pr)continue;
      if(q.kd===2){softHit(q,dt);continue;}
      let nxl,nzl,ov;
      if(d2>1e-6){const d=Math.sqrt(d2);nxl=ex/d;nzl=ez/d;ov=pr-d+.05;}
      else{const px=q.hx-Math.abs(lx),pz=q.hz-Math.abs(lz);if(px<pz){nxl=Math.sign(lx)||1;nzl=0;ov=px+pr+.05;}else{nxl=0;nzl=Math.sign(lz)||1;ov=pz+pr+.05;}}
      const nwx=q.c*nxl+q.s*nzl,nwz=-q.s*nxl+q.c*nzl;
      LASTHIT=0;solidHit(nwx*fx+nwz*fz,nwx*ax+nwz*az,ov,dt,q.x,q.z,q.lb||'BATEU NA CONSTRUÇÃO');
      if(q.kd===1&&LASTHIT>1.5&&tick-(q.lf||-9)>.5){q.lf=tick;treeLeaves(q,LASTHIT);}}}}
function xcarHit(dt){
  if(!XING.length)return;const side=P.s<=LU?1:(P.s>=SUB?-1:0);if(!side)return;
  const u=uOf(P.s),lm=side>0?P.lat:-36-P.lat,pr=PV.car?1.4:.7;
  for(const x of XING){if(Math.abs(u-x.u)>26)continue;
    for(const c of x.cars){const du=u-c.u,dl=lm-c.lat,hu=1.1+pr,hl=2.4+pr*.8;if(Math.abs(du)>=hu||Math.abs(dl)>=hl)continue;
      let nU=0,nLm=0,ov;if(Math.abs(dl)/hl>Math.abs(du)/hu){nLm=dl>=0?1:-1;ov=hl-Math.abs(dl)+.05;}else{nU=du>=0?1:-1;ov=hu-Math.abs(du)+.05;}
      const t=trackO(u,lm);solidHit(side*nU,side*nLm,ov,dt,t.x,t.z,'BATEU NO TRÂNSITO',0,side*c.dir*c.v);c.stun=1.2;c.v*=.3;}}}
let SBRG=0;const roughAt=s=>LV===4?1:LV===5?ss((Math.sin(s/330)-.15)/.35):SB?SBRG:0;
const GRAV=16,JMAX=30,VMAXJ=Math.sqrt(2*GRAV*JMAX);   // altura máxima de pulo padrão (30 m acima do ponto de decolagem), igual em qualquer pista
// ---- teto do túnel (fase 3): superfície sólida para quem passa por cima (não atravessa e cai dentro do túnel) ----
const TUN0=5698,TUN1=6196;
function roofAt(s,lat){   // altura absoluta do topo sólido do túnel/pórticos nesse ponto (ou -1e9 se não há nada)
  if(LV!==3)return -1e9;
  const a=Math.abs(lat);
  if((s>=TUN0-4&&s<=TUN0+1)||(s>=TUN1-1&&s<=TUN1+4)){   // pórticos de concreto nas duas bocas
    if(a<=15)return elevO(s)+14.4;if(a<=22)return elevO(s)+16;if(a<=26)return elevO(s)+14.4;return -1e9;}
  if(s>TUN0+1&&s<TUN1-1){const r=elevO(s)+10.9;return a<=15?r:Math.max(r,T3(s,lat)-.12);}   // tampa do morro (mesma altura da malha) + encosta
  return -1e9;}
function ceilAt(s,lat){   // forro interno (arco) do túnel: quem está por dentro não sobe através dele
  if(LV!==3||s<=TUN0+1||s>=TUN1-1)return 1e9;const a=Math.abs(lat);if(a>=15)return 1e9;
  return elevO(s)+5.5+4*Math.sqrt(1-a*a/225);}
function airStep(o,g,sp,dt,on,rf,cl){   // rf = topo sólido (teto do túnel), cl = forro do túnel
  if(rf===undefined)rf=-1e9;if(cl===undefined)cl=1e9;
  if(o.gp===undefined){o.gp=g;o.ya=g;o.vy=0;o.air=0;o.fly=false;o.cd=0;o.roof=false;}
  const gv=dt>0?(g-o.gp)/dt:0;o.gp=g;o.sy=g;if(!(dt>0))return 0;
  if(!on){o.ya=g;o.vy=gv;o.air=0;o.fly=false;o.roof=false;return 0;}
  o.cd=Math.max(0,(o.cd||0)-dt);let land=0;const hr=rf>g+1,prev=o.ya;
  if(o.roof){   // andando em cima do teto do túnel
    if(hr&&rf>=o.ya-.4){const ny=Math.min(rf,o.ya+14*dt);o.vy=(ny-o.ya)/dt;o.ya=ny;}
    else{o.roof=false;o.fly=true;o.vy=0;}}   // passou da borda do teto: cai
  if(o.roof){}
  else if(o.fly){o.vy-=GRAV*dt;o.ya+=o.vy*dt;if(o.ya>o.yc){o.ya=o.yc;if(o.vy>0)o.vy=0;}
    if(hr&&prev>=rf-.05&&o.ya<=rf){land=Math.max(0,-o.vy);o.ya=rf;o.vy=0;o.fly=false;o.roof=true;o.cd=.4;}   // pousou sobre o teto
    else{
      if(cl<1e8&&o.ya>cl-1.6&&o.ya<rf){o.ya=cl-1.6;if(o.vy>0)o.vy=0;}   // bateu a cabeça no forro por dentro
      if(o.ya<=g){land=Math.max(0,-(o.vy-gv));o.ya=g;o.vy=gv;o.fly=false;o.cd=.4;}}}
  else{const vp=o.vy;if(o.cd<=0&&sp>14&&vp>2.5&&g<o.ya+vp*dt-.5*GRAV*dt*dt-.04){o.fly=true;o.vy=Math.min(vp*.7,VMAXJ);o.yc=o.ya+JMAX;o.ya+=o.vy*dt;}else{o.ya=g;o.vy=gv;}}
  o.air=Math.max(0,o.ya-g);o.sy=(hr&&o.ya>=rf-.05)?rf:g;   // sy = superfície sob o veículo (chão ou teto), usada na sombra
  return land;}   // a altura no ar é absoluta: o alcance depende só de onde o chão volta a encontrar a trajetória
// Inclinação (rolamento) no ar: ao decolar o veículo ganha um leve giro para um dos lados, conforme o jeito de acessar a rampa
// (movimento lateral, esterço e posição na pista); sem isso o carro ficaria perfeitamente nivelado no ar.
function airRoll(o,dt,xv,lat,rel,car){
  if(!(dt>0))return;
  if(o.fly&&!o.tf){o.tf=1;o.ft=0;
    let sc=(xv||0)*.6+(rel||0)*6+lat*.12;if(Math.abs(sc)<.3)sc=(Math.random()<.5?-1:1)*.3;
    o.tr=-Math.sign(sc)*((car?.07:.05)+Math.min(car?.04:.03,Math.abs(sc)*.02));}
  else if(!o.fly)o.tf=0;
  let tg=0;if(o.fly){o.ft+=dt;tg=o.tr*Math.min(1,o.ft/.3)*(1+.25*Math.sin(o.ft*2.4));}
  o.at=(o.at||0)+(tg-(o.at||0))*Math.min(1,dt*(o.fly?6:9));}
function jitY(o,dt,sp,amp){const t=amp*Math.min(1,sp/40);o.jy=(o.jy||0)+((Math.random()*2-1)*t-(o.jy||0))*Math.min(1,dt*14);return o.jy;}
function mrCarrySave(lv){try{sessionStorage.setItem('mr_carry',JSON.stringify({lv:lv||(SB?6:LV),type:PV.type,ci:PV.ci,who:PV.who,iv:PV.iv,auto:true}));}catch(e){}}
function goLevel(n,auto){mrCarrySave(n);try{localStorage.setItem('mr_sel',JSON.stringify({lv:n,type:PV.type,ci:PV.ci,who:PV.who}));}catch(e){}location.reload();}
function goStart(){try{sessionStorage.removeItem('mr_carry');localStorage.setItem('mr_sel',JSON.stringify({lv:LV,type:PV.type,ci:PV.ci,who:PV.who}));}catch(e){}location.reload();}
function finish(){
  if(nzG)nzG.gain.value=0;
  overlay(`<h1>${P.rank===1?'VITÓRIA!':'CHEGADA!'}</h1><p>Posição final: <b>${P.rank}º</b> de ${opps.length+1}<br>Tempo: <b>${fmt(P.t)}</b><br>Posições ganhas: <b>${opps.length+1-P.rank}</b><br>Batidas: <b>${P.hits}</b></p><button id="nextb">${LV<5?'PRÓXIMA FASE ▶':'VOLTAR À FASE 1 ↺'}</button> <button id="again">JOGAR DE NOVO</button> <button id="chg">TROCAR VEÍCULO</button>`);
  $('nextb').onclick=()=>goLevel(LV<5?LV+1:1,true);$('again').onclick=start;$('chg').onclick=()=>{goStart();};
}
const racingNow=()=>!INT.menu&&(state==='count'||state==='run'||state==='slide');
function pauseScreen(confirm){
  if(confirm)overlay('<h1>VOLTAR AO MENU?</h1><p>A corrida atual será perdida.</p><button id="pmenu">SIM, VOLTAR AO MENU</button><button id="pres">CONTINUAR</button>');
  else overlay('<h1>PAUSA</h1><button id="pres">CONTINUAR</button><button id="prst">REINICIAR</button><button id="pmenu">MENU INICIAL</button>');
  $('pres').onclick=()=>setPause(false);
  $('pmenu').onclick=backToMenu;
  if($('prst'))$('prst').onclick=()=>{unpauseAudio();paused=false;start();};
}
function unpauseAudio(){try{if(ac&&ac.state==='suspended')ac.resume();}catch(e){}}
function setPause(on,confirm){
  if(on){
    if(!racingNow())return;
    if(paused){pauseScreen(confirm);return;}
    paused=true;try{if(ac)ac.suspend();}catch(e){}
    pauseScreen(confirm);
  }else if(paused){paused=false;overlay('');unpauseAudio();}
}
function togglePause(){if(paused)setPause(false);else setPause(true);}
function backToMenu(){
  unpauseAudio();paused=false;goStart();return;
  resetRace();state='menu';
  if(nzG)nzG.gain.value=0;
  $('cd').textContent='';$('zone').style.opacity=0;$('pop').style.opacity=0;
  menu();
}
let _hbS='';
function hbSync(){}
