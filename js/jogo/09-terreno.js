/* Motor Run — ruído com semente e montanhas de relevo
   (módulo de script clássico: compartilha o escopo global com os demais; ordem de carga em js/carregador.js) */
// ---- ruído (gradiente 2D) com semente, para montanhas realistas ----
function mkNoise(seed){let a=seed>>>0;const rr=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
  const P=new Uint8Array(512),ar=[];for(let i=0;i<256;i++)ar.push(i);for(let i=255;i>0;i--){const j=Math.floor(rr()*(i+1));[ar[i],ar[j]]=[ar[j],ar[i]];}for(let i=0;i<512;i++)P[i]=ar[i&255];
  const gr=[[1,1],[-1,1],[1,-1],[-1,-1],[1,0],[-1,0],[0,1],[0,-1]],fd=t=>t*t*t*(t*(t*6-15)+10);
  return(x,y)=>{const X=Math.floor(x),Y=Math.floor(y),xf=x-X,yf=y-Y,xi=X&255,yi=Y&255,
    d=(h,dx,dy)=>{const g=gr[P[h]&7];return g[0]*dx+g[1]*dy;},
    aa=P[P[xi]+yi],ab=P[P[xi]+yi+1],ba=P[P[xi+1]+yi],bb=P[P[xi+1]+yi+1],u=fd(xf),v=fd(yf),
    l1=d(aa,xf,yf)+(d(ba,xf-1,yf)-d(aa,xf,yf))*u,l2=d(ab,xf,yf-1)+(d(bb,xf-1,yf-1)-d(ab,xf,yf-1))*u;return(l1+(l2-l1)*v)*1.4;};}
const mixc=(a,b,t)=>{const A=_col(a),Bc=_col(b);return[A[0]+(Bc[0]-A[0])*t,A[1]+(Bc[1]-A[1])*t,A[2]+(Bc[2]-A[2])*t];};
const mixa=(A,Bc,t)=>[A[0]+(Bc[0]-A[0])*t,A[1]+(Bc[1]-A[1])*t,A[2]+(Bc[2]-A[2])*t];
// ---- montanhas: malha de relevo com ruído "ridged", erosão, estratos e vegetação por inclinação/altitude ----
// kind: 'mesa' (chapada de paredões de arenito), 'peak' (serra rochosa de cumes), 'hill' (morro arredondado com mata)
function genMountain(kind,seed,N,W,D,H){
  const nz=mkNoise(seed),n1=N+1,hf=new Float32Array(n1*n1),px=new Float32Array(n1*n1*3);
  const fbm=(x,y,o)=>{let s=0,a=.5,f=1;for(let k=0;k<o;k++){s+=a*nz(x*f+k*7.3,y*f-k*3.1);a*=.5;f*=2.03;}return s;};
  const rdg=(x,y,o)=>{let s=0,a=.55,f=1,w=1;for(let k=0;k<o;k++){let v=1-Math.abs(nz(x*f+k*5.7,y*f+k*2.3));v*=v;v*=w;w=Math.min(1,v*1.6);s+=v*a;a*=.5;f*=2.1;}return s;};
  for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){
    const u=(i/N-.5)*2,v=(j/N-.5)*2,wx=u+.2*nz(u*1.6+3.1,v*1.6),wz=v+.2*nz(u*1.6+9.7,v*1.6+4.2),ang=Math.atan2(wz,wx),
      gul=.06*nz(Math.cos(ang)*3.4+seed*.01,Math.sin(ang)*3.4)+.03*nz(Math.cos(ang)*9,Math.sin(ang)*9+5);
    let h=0;
    if(kind==='mesa'){
      const r=Math.hypot(wx,wz*1.05)+gul*1.7,t=Math.max(0,1-r);
      const skirt=ssm(0,.30,t)*.34,cl=ssm(.22,.40,t),q=cl*5,ledge=(Math.floor(q)+ssm(.35,.8,q-Math.floor(q)))/5*.46,top=ssm(.40,.75,t)*.2;
      h=skirt+ledge+top+.05*fbm(u*3,v*3,4)*ssm(0,.4,t)+.014*fbm(u*14,v*14,3)*ssm(.1,.35,t);
    }else if(kind==='peak'){
      const r=Math.hypot(wx*.85,wz*1.2)+gul*.6,t=Math.max(0,1-r),env=Math.pow(t,1.3);
      h=env*(.28+1.05*rdg(u*1.7+seed,v*1.7,6)+.18*fbm(u*8,v*8,3))+Math.pow(t,3)*.35;
      h*=ssm(0,.1,t);
    }else{
      const r=Math.hypot(wx,wz)+gul*.4,t=Math.max(0,1-r),env=Math.pow(Math.sin(Math.min(1,t*1.15)*Math.PI/2),1.5);
      h=env*(.72+.38*fbm(u*2.4,v*2.4,4))+.02*fbm(u*12,v*12,3)*env;h*=ssm(0,.08,t);
    }
    hf[j*n1+i]=Math.max(0,h);
  }
  let mx=0;for(let k=0;k<hf.length;k++)mx=Math.max(mx,hf[k]);for(let k=0;k<hf.length;k++)hf[k]/=mx||1;
  const dxm=W/N,dzm=D/N,cols=new Float32Array(n1*n1*3);
  for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){
    const k=j*n1+i,u=(i/N-.5)*2,v=(j/N-.5)*2,h=hf[k];
    px[k*3]=(i/N-.5)*W;px[k*3+1]=h*H-1.3;px[k*3+2]=(j/N-.5)*D;
    const hl=hf[j*n1+Math.max(0,i-1)],hr=hf[j*n1+Math.min(N,i+1)],hd=hf[Math.max(0,j-1)*n1+i],hu=hf[Math.min(N,j+1)*n1+i];
    const sl=Math.hypot((hr-hl)*H/(2*dxm),(hu-hd)*H/(2*dzm)),det=nz(u*22,v*22),det2=nz(u*7+4,v*7);
    let c;
    if(kind==='mesa'){
      const strat=.5+.5*Math.sin(h*H*.55+det2*2.2),band=Math.sin(h*H*.21+det*.8)>.55?1:0,
        rock=mixa(mixa(mixc(0xcf9560,0xe0b078,strat),mixc(0xa95f3c,0xc8804f,det*.5+.5),.3),mixc(0xe6d0a4,0xd9bd8c,strat),band*.55),
        talus=mixc(0xb8935f,0x9b8650,det*.5+.5),
        veg=mixa(mixc(0x78903f,0x8a9a4a,det*.5+.5),mixc(0x5a7a38,0x6a8a40,det2*.5+.5),.4),top=mixc(0x93994f,0xa6a363,det*.5+.5);
      const rk=ssm(.55,1.2,sl);
      c=mixa(veg,talus,ssm(.22,.4,h)*.7);c=mixa(c,rock,rk);
      if(h>.8&&sl<.4)c=mixa(rock,top,ssm(.4,.15,sl));
      if(h>.3&&sl<.65)c=mixa(c,veg,(1-ssm(.15,.65,sl))*.55);
    }else if(kind==='peak'){
      const rock=mixa(mixc(0x9a8c7a,0xb3a48e,det*.5+.5),mixc(0x7a7268,0xa09484,det2*.5+.5),.4),
        veg=mixa(mixc(0x78903f,0x9a9f52,det*.5+.5),mixc(0x62803f,0x8a9a4a,det2*.5+.5),.45),high=mixc(0xcfc4b0,0xe4dccb,det*.5+.5);
      const rk=ssm(.5,1.15,sl);c=mixa(veg,rock,Math.max(rk,ssm(.35,.8,h)*.6));
      if(h>.72)c=mixa(c,high,ssm(.72,.95,h)*.7*(.5+rk));
      c=mixa(c,mixc(0xb8613c,0x9a5030,det2*.5+.5),ssm(.5,.9,det)*.18);
    }else{
      const can=nz(u*26,v*26)*.5+.5,g1=mixc(0x3f7a38,0x5f9a45,can),g2=mixc(0x2f6a30,0x4f8a3c,det*.5+.5),earth=mixc(0xa8603a,0xc27a4a,det2*.5+.5);
      c=mixa(g1,g2,ssm(.3,.9,h));c=mixa(c,earth,ssm(.55,.9,det2)*ssm(.4,1.1,sl)*.8);
      if(h<.12)c=mixa(c,mixc(0x8a8f4c,0xa8985a,det*.5+.5),(1-h/.12)*.5);
    }
    const sh=(kind==='mesa'?1.12:kind==='peak'?1.08:1)*(.92+.16*det);cols[k*3]=Math.min(1,c[0]*sh);cols[k*3+1]=Math.min(1,c[1]*sh);cols[k*3+2]=Math.min(1,c[2]*sh);
  }
  const idx=[];for(let j=0;j<N;j++)for(let i=0;i<N;i++){const a=j*n1+i,b=a+1,c=a+n1,d=c+1;if((i+j)&1)idx.push(a,c,b,b,c,d);else idx.push(a,c,d,a,d,b);}
  const flat=kind!=='hill';let P=[],Cc=[];
  if(flat){for(const q of idx){P.push(px[q*3],px[q*3+1],px[q*3+2]);Cc.push(cols[q*3],cols[q*3+1],cols[q*3+2]);}}
  return{pos:flat?new Float32Array(P):px,col:flat?new Float32Array(Cc):cols,idx:flat?null:idx,W,D,H};
}
