/* Motor Run — áudio e motor
   (módulo de script clássico: compartilha o escopo global com os demais; ordem de carga em js/carregador.js) */
// ---------- áudio ----------
let ac,mst,nzBuf,nzG,wnG,skG,skN,skO,EV=null,TV=null;
const EP={
 fusca:{cyl:4,idle:850,red:4600,g:[.2,.38,.62,1],a:1.2,lp:[700,2600],boom:130,lope:.38,grit:2.6,nz:.02,top:50},
 kombi:{cyl:4,idle:780,red:4200,g:[.18,.34,.56,1],a:1.1,lp:[600,2100],boom:105,lope:.42,grit:3.2,nz:.025,top:47},
 uno:{cyl:4,idle:900,red:6300,g:[.17,.31,.47,.69,1],a:1.0,lp:[900,3900],boom:150,lope:.08,grit:2,nz:.03,top:53},
 escort:{cyl:4,idle:850,red:5900,g:[.17,.31,.48,.7,1],a:1.15,lp:[800,3300],boom:140,lope:.12,grit:2.2,nz:.03,top:52},
 kadett:{cyl:4,idle:850,red:6200,g:[.17,.31,.48,.7,1],a:.95,lp:[900,4300],boom:165,lope:.1,grit:2.8,nz:.035,top:54},
 moto:{cyl:1,idle:1500,red:8800,g:[.2,.36,.55,.76,1],a:.85,lp:[1100,4300],boom:230,lope:.28,grit:3.2,nz:.05,top:56},
 biz:{cyl:1,idle:1600,red:8200,g:[.25,.47,.73,1],a:.8,lp:[1300,4800],boom:270,lope:.2,grit:2,nz:.06,top:47},
 cb500:{cyl:2,idle:1300,red:9500,g:[.17,.3,.45,.62,.8,1],a:.9,lp:[1000,5200],boom:200,lope:.15,grit:2.6,nz:.05,top:60},
 hayabusa:{cyl:4,idle:1200,red:11800,g:[.14,.24,.36,.5,.7,1],a:.7,lp:[1400,7800],boom:260,lope:0,grit:1.6,nz:.07,whine:1,top:74}
};
const WV={},SHC={};
function waveFor(k){return WV[k]||(WV[k]=(()=>{const n=30,re=new Float32Array(n+1),im=new Float32Array(n+1);for(let i=1;i<=n;i++)im[i]=Math.pow(i,-EP[k].a);return ac.createPeriodicWave(re,im);})());}
function shaperFor(k){return SHC[k]||(SHC[k]=(()=>{const c=new Float32Array(1024),g=EP[k].grit*1.4,d=Math.tanh(g);for(let i=0;i<1024;i++)c[i]=Math.tanh((i/512-1)*g)/d;return c;})());}
const ENGVOL=.72;   // volume geral dos motores (1 = como era antes; menor = mais baixo)
class EngVoice{
  constructor(){
    const mkO=(t)=>{const o=ac.createOscillator();o.type=t;return o;};
    this.o=mkO('sawtooth');this.lfo=mkO('sine');this.ld=ac.createGain();this.ld.gain.value=0;
    this.am=ac.createGain();this.am.gain.value=1;this.lfo.connect(this.ld);this.ld.connect(this.am.gain);
    this.sh=ac.createWaveShaper();this.hp=ac.createBiquadFilter();this.hp.type='highpass';this.hp.frequency.value=45;
    this.pk=ac.createBiquadFilter();this.pk.type='peaking';this.pk.gain.value=8;this.pk.Q.value=1.1;
    this.lp=ac.createBiquadFilter();this.lp.type='lowpass';this.lp.Q.value=1.4;
    this.g=ac.createGain();this.g.gain.value=0;
    this.pan=ac.createStereoPanner?ac.createStereoPanner():null;
    this.o.connect(this.sh);this.sh.connect(this.am);this.am.connect(this.hp);this.hp.connect(this.pk);this.pk.connect(this.lp);this.lp.connect(this.g);
    this.sub=mkO('sine');this.sg=ac.createGain();this.sg.gain.value=.5;this.sub.connect(this.sg);this.sg.connect(this.hp);
    this.ns=ac.createBufferSource();this.ns.buffer=nzBuf;this.ns.loop=true;this.nb=ac.createBiquadFilter();this.nb.type='bandpass';this.nb.frequency.value=900;this.nb.Q.value=.8;this.ng=ac.createGain();this.ng.gain.value=0;this.ns.connect(this.nb);this.nb.connect(this.ng);this.ng.connect(this.g);
    this.w=mkO('sine');this.wg=ac.createGain();this.wg.gain.value=0;this.w.connect(this.wg);this.wg.connect(this.g);
    if(this.pan){this.g.connect(this.pan);this.pan.connect(mst);}else this.g.connect(mst);
    [this.o,this.lfo,this.sub,this.ns,this.w].forEach(n=>n.start());
    this.key='';this.setProfile('uno');
  }
  setProfile(k){if(!EP[k])k='uno';if(k===this.key)return;this.key=k;this.pr=EP[k];this.o.setPeriodicWave(waveFor(k));this.sh.curve=shaperFor(k);this.pk.frequency.value=this.pr.boom;}
  update(rpm,th,frac,gm,pitch,pan){
    const pr=this.pr,t=ac.currentTime,f=clamp(rpm/60*pr.cyl/2*pitch,18,900);
    this.o.frequency.setTargetAtTime(f,t,.03);this.sub.frequency.setTargetAtTime(f*.5,t,.03);
    this.lfo.frequency.setTargetAtTime(Math.max(2,f*.5),t,.05);
    this.ld.gain.setTargetAtTime(pr.lope*(1-frac)*(th<.2?1.25:.7),t,.1);
    this.lp.frequency.setTargetAtTime(pr.lp[0]+(pr.lp[1]-pr.lp[0])*clamp(frac*.7+th*.3,0,1),t,.05);
    this.nb.frequency.setTargetAtTime(500+frac*2200,t,.08);
    this.g.gain.setTargetAtTime(gm*.22*ENGVOL*(.32+.68*th)*(.7+.3*frac),t,.03);
    this.ng.gain.setTargetAtTime(pr.nz*(.2+th)*frac*3*ENGVOL,t,.05);
    this.wg.gain.setTargetAtTime(pr.whine?.05*frac*th:0,t,.05);this.w.frequency.setTargetAtTime(f*5.5,t,.05);
    if(this.pan)this.pan.pan.setTargetAtTime(pan,t,.05);
  }
}
function audio(){
  if(ac){if(ac.state==='suspended')ac.resume();return;}
  try{ac=window.__preAC||new(window.AudioContext||window.webkitAudioContext)();
  const cp=ac.createDynamicsCompressor();cp.threshold.value=-14;cp.ratio.value=6;mst=ac.createGain();mst.gain.value=.9;mst.connect(cp);cp.connect(ac.destination);
  nzBuf=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=nzBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const nz=ac.createBufferSource();nz.buffer=nzBuf;nz.loop=true;const f=ac.createBiquadFilter();f.type='bandpass';f.frequency.value=1800;nzG=ac.createGain();nzG.gain.value=0;nz.connect(f);f.connect(nzG);nzG.connect(mst);nz.start();
  const wn=ac.createBufferSource();wn.buffer=nzBuf;wn.loop=true;const wf=ac.createBiquadFilter();wf.type='lowpass';wf.frequency.value=700;wnG=ac.createGain();wnG.gain.value=0;wn.connect(wf);wf.connect(wnG);wnG.connect(mst);wn.start();
  {const rn=ac.createBufferSource();rn.buffer=nzBuf;rn.loop=true;const rf=ac.createBiquadFilter();rf.type='highpass';rf.frequency.value=2600;wxG=ac.createGain();wxG.gain.value=0;rn.connect(rf);rf.connect(wxG);wxG.connect(mst);rn.start();
   const wd=ac.createBufferSource();wd.buffer=nzBuf;wd.loop=true;wwF=ac.createBiquadFilter();wwF.type='bandpass';wwF.frequency.value=400;wwF.Q.value=.8;wwG=ac.createGain();wwG.gain.value=0;wd.connect(wwF);wwF.connect(wwG);wwG.connect(mst);wd.start();}
  // chiado de pneu em freada (contínuo, só audível enquanto o drift está ativo): ruído em banda estreita + guincho serrilhado com leve tremor
  skG=ac.createGain();skG.gain.value=0;skG.connect(mst);
  const sn=ac.createBufferSource();sn.buffer=nzBuf;sn.loop=true;skN=ac.createBiquadFilter();skN.type='bandpass';skN.frequency.value=1700;skN.Q.value=5;sn.connect(skN);skN.connect(skG);sn.start();
  skO=ac.createOscillator();skO.type='sawtooth';skO.frequency.value=1300;const sof=ac.createBiquadFilter();sof.type='bandpass';sof.frequency.value=1900;sof.Q.value=3.5;const sog=ac.createGain();sog.gain.value=.22;skO.connect(sof);sof.connect(sog);sog.connect(skG);
  const lf=ac.createOscillator();lf.frequency.value=11;const lg=ac.createGain();lg.gain.value=70;lf.connect(lg);lg.connect(skO.frequency);lf.start();skO.start();
  EV=new EngVoice();TV=new EngVoice();}catch(e){ac=null;}
}
function setEngine(t){if(!EV)return;EV.setProfile(t);EV.gear=0;EV.shT=0;EV.rpm=EP[EV.key].idle;}
function rpmFromSpeed(pr,v){let i=0;while(i<pr.g.length-1&&v>pr.top*pr.g[i]*.93)i++;return pr.idle+(pr.red-pr.idle)*clamp(v/(pr.top*pr.g[i]),0,1);}
function engineUpdate(dt){
  const SPA=Math.abs(P.sp);
  if(!ac||!EV)return;
  const run=state==='run',cnt=state==='count',sl=state==='slide',on=run||cnt,t=ac.currentTime,pr=EV.pr;
  const th=cnt?((key.ArrowUp||key.KeyW||tch.a)?1:0):(P.boost>0?1:P.th);
  const n=pr.g.length,top=MAXSP;let gi=EV.gear||0;
  const fr=i=>SPA/(top*pr.g[i]);
  if(gi<n-1&&fr(gi)>.95){gi++;EV.shT=.16;EV.rpm*=.74;}
  else if(gi>0&&SPA<top*pr.g[gi-1]*.78){gi--;EV.shT=.12;EV.rpm*=1.2;}
  EV.gear=gi;let frac=clamp(fr(gi),0,1.03);
  if(gi===0&&SPA<top*pr.g[0]*.3)frac=Math.max(frac,th*.3+.04);
  const tg=pr.idle+(pr.red-pr.idle)*Math.min(1,frac);
  EV.rpm=(EV.rpm||pr.idle);EV.rpm+=(tg-EV.rpm)*Math.min(1,dt*(th>.1?8:4.5));
  EV.shT=Math.max(0,(EV.shT||0)-dt);
  let rpm=EV.rpm*(1+Math.sin(tick*40)*.004);if(frac>1)rpm*=.985+Math.random()*.015;
  const rf=clamp((rpm-pr.idle)/(pr.red-pr.idle),0,1);
  EV.update(rpm,th,rf,on?(EV.shT>0?.25:1):0,1,0);
  // pneu, cascalho e vento
  const sk=sl?(SPA>1?.12:0):(run?((P.bk>.5&&SPA>25?.05:0)+(P.zz===1&&SPA>3?.09*clamp(SPA/40,0,1):0)+(Math.abs(P.xv)>12&&SPA>15?.04:0)):0);
  nzG.gain.setTargetAtTime(sk,t,.05);
  if(skG){const dv=clamp(SPA/MAXSP,0,1.2),dg=(run&&P.dr>.25&&SPA>8&&!P.tm)?(.08+.1*dv)*clamp(P.dr,0,1):0;
    skG.gain.setTargetAtTime(dg,t,dg>0?.03:.1);skN.frequency.setTargetAtTime(1300+1100*dv,t,.1);skO.frequency.setTargetAtTime(900+900*dv,t,.1);}
  wnG.gain.setTargetAtTime((run||sl)?Math.pow(clamp(SPA/MAXSP,0,1.2),2)*.07:0,t,.1);
  // veículo mais próximo (tráfego), com Doppler
  let best=null,bd=80;
  if(run){
    for(const o of opps){const ds=o.s-P.s,dl=o.lat-P.lat,d=Math.hypot(ds,dl);if(d<bd){bd=d;best={k:o.sp.car?o.sp.t:o.sp.bt,v:o.v,ds,dl,dir:1};}}
    for(const o of onc){if(o.hid)continue;const ol=oncLat(o),ds=o.s-P.s,dl=ol-P.lat,d=Math.hypot(ds,dl);if(d<bd){bd=d;best={k:o.sp.car?o.sp.t:(o.sp.bt||'moto'),v:o.v,ds,dl,dir:-1};}}
  }
  if(best){
    TV.setProfile(EP[best.k]?best.k:'uno');
    const closing=-(Math.sign(best.ds||1)*(best.dir*best.v-SPA)),vr=clamp(closing,-70,70),pitch=1/(1-vr/340*2.5);
    const rp=rpmFromSpeed(TV.pr,best.v),rf2=clamp((rp-TV.pr.idle)/(TV.pr.red-TV.pr.idle),0,1);
    TV.update(rp,.6,rf2,Math.pow(1-bd/80,1.6)*.55,pitch,clamp(best.dl/22,-1,1));
  }else TV.update(TV.pr.idle,0,0,0,1,0);
}
function crashSnd(){
  if(!ac)return;const t=ac.currentTime,s=ac.createBufferSource();s.buffer=nzBuf;
  const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.setValueAtTime(2800,t);f.frequency.exponentialRampToValueAtTime(180,t+.45);
  const g=ac.createGain();g.gain.setValueAtTime(.45,t);g.gain.exponentialRampToValueAtTime(.001,t+.5);s.connect(f);f.connect(g);g.connect(mst);s.start(t);s.stop(t+.55);
  const o=ac.createOscillator(),og=ac.createGain();o.frequency.setValueAtTime(120,t);o.frequency.exponentialRampToValueAtTime(38,t+.3);og.gain.setValueAtTime(.5,t);og.gain.exponentialRampToValueAtTime(.001,t+.35);o.connect(og);og.connect(mst);o.start(t);o.stop(t+.4);
}
function landSnd(ld){if(!ac)return;if(ld>7){crashSnd();return;}const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();
  o.frequency.setValueAtTime(110,t);o.frequency.exponentialRampToValueAtTime(40,t+.22);g.gain.setValueAtTime(.35+ld*.03,t);g.gain.exponentialRampToValueAtTime(.001,t+.28);o.connect(g);g.connect(mst);o.start(t);o.stop(t+.3);
  const s=ac.createBufferSource();s.buffer=nzBuf;const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.setValueAtTime(900,t);f.frequency.exponentialRampToValueAtTime(120,t+.2);const ng=ac.createGain();ng.gain.setValueAtTime(.25,t);ng.gain.exponentialRampToValueAtTime(.001,t+.22);s.connect(f);f.connect(ng);ng.connect(mst);s.start(t);s.stop(t+.25);}
function driftSnd(){
  if(!ac)return;const t=ac.currentTime;
  // freada brusca: rajada de ruído agudo que cai de tom
  const s=ac.createBufferSource();s.buffer=nzBuf;const f=ac.createBiquadFilter();f.type='bandpass';f.Q.value=4;f.frequency.setValueAtTime(3200,t);f.frequency.exponentialRampToValueAtTime(1300,t+.4);
  const g=ac.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.32,t+.03);g.gain.exponentialRampToValueAtTime(.001,t+.45);s.connect(f);f.connect(g);g.connect(mst);s.start(t);s.stop(t+.5);
  // alavanca do freio de mão: catraca (cliques que sobem de tom) + batida seca no fim
  for(let i=0;i<5;i++){const tt=t+i*.03,c=ac.createBufferSource();c.buffer=nzBuf;const cf=ac.createBiquadFilter();cf.type='bandpass';cf.frequency.value=2200+i*350;cf.Q.value=7;
    const cg=ac.createGain();cg.gain.setValueAtTime(.35,tt);cg.gain.exponentialRampToValueAtTime(.001,tt+.016);c.connect(cf);cf.connect(cg);cg.connect(mst);c.start(tt,i*.07);c.stop(tt+.02);}
  const te=t+.16,o=ac.createOscillator(),og=ac.createGain();o.type='triangle';o.frequency.setValueAtTime(190,te);o.frequency.exponentialRampToValueAtTime(70,te+.08);og.gain.setValueAtTime(.4,te);og.gain.exponentialRampToValueAtTime(.001,te+.1);o.connect(og);og.connect(mst);o.start(te);o.stop(te+.12);
  const k=ac.createBufferSource();k.buffer=nzBuf;const kf=ac.createBiquadFilter();kf.type='bandpass';kf.frequency.value=3200;kf.Q.value=5;const kg=ac.createGain();kg.gain.setValueAtTime(.3,te);kg.gain.exponentialRampToValueAtTime(.001,te+.03);k.connect(kf);kf.connect(kg);kg.connect(mst);k.start(te,.3);k.stop(te+.04);
}
function beep(f,d){if(!ac)return;const o=ac.createOscillator(),g=ac.createGain();o.type='square';o.frequency.value=f;g.gain.value=.05;o.connect(g);g.connect(mst);o.start();g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+d);o.stop(ac.currentTime+d);}
