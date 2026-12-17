/* Motor Run — cenário 3D v2: geometria mesclada por trecho e API local de matrizes
   (módulo de script clássico: compartilha o escopo global com os demais; ordem de carga em js/carregador.js) */
// ---------- cenário 3D v2: geometria mesclada por trecho (muito mais detalhe, poucas chamadas de desenho) ----------
const SBK=240,SBC={};
const ssm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x);};
const gwt=a=>LV===5?1:a<=70?1:a>=220?0:1-ssm(70,220,a);          // o terreno ao lado da pista desce suavemente até o nível do chão
const gy=LV===3?T3:((s,lat)=>-1+(elevO(s)+1)*gwt(Math.abs(lat))+(LV===2?medH(s,lat):0)+hillH(s,lat)+(SB&&s<-10?envH(s,lat):0)+(SB?sbHillH(s,lat):0));
function mkAcc(u){return{p:[],n:[],c:[],i:[],v:0,u:u?[]:null};}
var ENVKEY=null;function chunk(s){const k=ENVKEY!==null?ENVKEY:Math.max(0,Math.floor(s/SBK));return SBC[k]||(SBC[k]={k,lam:mkAcc(),lit:mkAcc(),fol:mkAcc(1),tuf:mkAcc(1),pln:mkAcc(1),qvt:mkAcc(1),qv2:mkAcc(1),itt:mkAcc(1),itl:mkAcc(1),tud:mkAcc(1),stn:mkAcc(1),ps:{p:[],c:[]},pl:{p:[],c:[]},pa:{p:[],c:[]},pb:{p:[],c:[]},pc:{p:[],c:[]}});}
// ---- geometrias unitárias (arrays simples) ----
function gFace(G,n,vs){const b=G.p.length/3;for(const v of vs){G.p.push(v[0],v[1],v[2]);G.n.push(n[0],n[1],n[2]);}
  const a=vs[0],c=vs[1],d=vs[2],ux=c[0]-a[0],uy=c[1]-a[1],uz=c[2]-a[2],vx=d[0]-a[0],vy=d[1]-a[1],vz=d[2]-a[2];
  const cx=uy*vz-uz*vy,cy=uz*vx-ux*vz,cz=ux*vy-uy*vx,fl=cx*n[0]+cy*n[1]+cz*n[2]<0;
  for(let k=1;k<vs.length-1;k++){if(fl)G.i.push(b,b+k+1,b+k);else G.i.push(b,b+k,b+k+1);}}
function mkBox(nb){const G={p:[],n:[],i:[]},h=.5;
  gFace(G,[1,0,0],[[h,-h,h],[h,-h,-h],[h,h,-h],[h,h,h]]);gFace(G,[-1,0,0],[[-h,-h,-h],[-h,-h,h],[-h,h,h],[-h,h,-h]]);
  gFace(G,[0,1,0],[[-h,h,h],[h,h,h],[h,h,-h],[-h,h,-h]]);gFace(G,[0,0,1],[[-h,-h,h],[h,-h,h],[h,h,h],[-h,h,h]]);
  gFace(G,[0,0,-1],[[h,-h,-h],[-h,-h,-h],[-h,h,-h],[h,h,-h]]);if(!nb)gFace(G,[0,-1,0],[[-h,-h,-h],[h,-h,-h],[h,-h,h],[-h,-h,h]]);return G;}
function mkQuad(){const G={p:[],n:[],i:[]},h=.5;gFace(G,[0,0,1],[[-h,-h,0],[h,-h,0],[h,h,0],[-h,h,0]]);return G;}
function mkCyl(rt,rb,seg,caps){const G={p:[],n:[],i:[]},sl=(rb-rt)*.5;
  for(let k=0;k<=seg;k++){const a=k/seg*Math.PI*2,c=Math.cos(a),s=Math.sin(a),l=Math.hypot(1,sl),n=[c/l,sl/l,s/l];
    G.p.push(c*rb*.5,-.5,s*rb*.5,c*rt*.5,.5,s*rt*.5);G.n.push(n[0],n[1],n[2],n[0],n[1],n[2]);}
  for(let k=0;k<seg;k++){const a=k*2;G.i.push(a,a+1,a+2,a+1,a+3,a+2);}
  if(caps&&rt>0){const b=G.p.length/3;G.p.push(0,.5,0);G.n.push(0,1,0);for(let k=0;k<=seg;k++){const a=k/seg*Math.PI*2;G.p.push(Math.cos(a)*rt*.5,.5,Math.sin(a)*rt*.5);G.n.push(0,1,0);}for(let k=0;k<seg;k++)G.i.push(b,b+k+2,b+k+1);}
  return G;}
function mkSph(ws,hs){const G={p:[],n:[],i:[],u:[]};
  for(let y=0;y<=hs;y++){const v=y/hs,th=v*Math.PI;for(let x=0;x<=ws;x++){const u=x/ws,ph=u*Math.PI*2,nx=Math.cos(ph)*Math.sin(th),ny=Math.cos(th),nz=Math.sin(ph)*Math.sin(th);G.p.push(nx*.5,ny*.5,nz*.5);G.n.push(nx,ny,nz);G.u.push(u,v);}}
  for(let y=0;y<hs;y++)for(let x=0;x<ws;x++){const a=y*(ws+1)+x,b=a+ws+1;G.i.push(a,a+1,b,a+1,b+1,b);}return G;}
function mkPrism(){const G={p:[],n:[],i:[]},h=.5,l=Math.hypot(1,.5);   // base de -.5..+.5 em x, y de 0 a 1, comprimento em z
  gFace(G,[-1/l,.5/l,0],[[-h,0,h],[0,1,h],[0,1,-h],[-h,0,-h]]);
  gFace(G,[1/l,.5/l,0],[[h,0,-h],[0,1,-h],[0,1,h],[h,0,h]]);
  gFace(G,[0,0,1],[[-h,0,h],[h,0,h],[0,1,h]]);gFace(G,[0,0,-1],[[h,0,-h],[-h,0,-h],[0,1,-h]]);return G;}
const U={box:mkBox(1),box6:mkBox(0),quad:mkQuad(),cyl:mkCyl(1,1,10,1),cylL:mkCyl(1,1,16,1),cone:mkCyl(0,1,10,1),sph:mkSph(8,6),sphL:mkSph(12,9),pri:mkPrism(),rock:mkSph(5,4),cyc:mkCyl(1,1,28,1),catg:mkCyl(.6,1,16,0)};
// ---- matrizes: só rotação em Y + translação (posição do trecho) e a rotação local (Y·X·Z) ----
let CMr=[1,0,0,0,1,0,0,0,1],CMt=[0,0,0],CA=null,EBX=null;
const _col=h=>[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255];
function rotYXZ(rx,ry,rz){const cx=Math.cos(rx),sx=Math.sin(rx),cy=Math.cos(ry),sy=Math.sin(ry),cz=Math.cos(rz),sz=Math.sin(rz);
  // R = Ry * Rx * Rz
  return[cy*cz+sy*sx*sz,-cy*sz+sy*sx*cz,sy*cx, cx*sz,cx*cz,-sx, -sy*cz+cy*sx*sz,sy*sz+cy*sx*cz,cy*cx];}
function mm3(a,b){const r=new Array(9);for(let i=0;i<3;i++)for(let j=0;j<3;j++)r[i*3+j]=a[i*3]*b[j]+a[i*3+1]*b[3+j]+a[i*3+2]*b[6+j];return r;}
function emit(kind,G,col,sx,sy,sz,x,y,z,rx,ry,rz,jit,ao){
  const a=CA[kind],R=(rx||ry||rz)?rotYXZ(rx||0,ry||0,rz||0):null,Q=R?mm3(CMr,R):CMr,
    tx=CMr[0]*x+CMr[1]*y+CMr[2]*z+CMt[0],ty=CMr[3]*x+CMr[4]*y+CMr[5]*z+CMt[1],tz=CMr[6]*x+CMr[7]*y+CMr[8]*z+CMt[2];
  const c=_col(col),j=jit===undefined?.07:jit,k0=1+(Math.random()*2-1)*j,v0=a.v,P=G.p,N=G.n,eb=(EBX&&kind!=='tuf'&&kind!=='tud'&&kind!=='pln'&&kind!=='lit')?EBX:null;
  for(let i=0;i<P.length;i+=3){
    const px=P[i]*sx,py=P[i+1]*sy,pz=P[i+2]*sz;
    if(eb){const lx=(R?R[0]*px+R[1]*py+R[2]*pz:px)+x,ly=(R?R[3]*px+R[4]*py+R[5]*pz:py)+y,lz=(R?R[6]*px+R[7]*py+R[8]*pz:pz)+z;
      if(ly<1.3){if(lx<eb.x0)eb.x0=lx;if(lx>eb.x1)eb.x1=lx;if(lz<eb.z0)eb.z0=lz;if(lz>eb.z1)eb.z1=lz;}if(ly>eb.y1)eb.y1=ly;}
    a.p.push(Q[0]*px+Q[1]*py+Q[2]*pz+tx,Q[3]*px+Q[4]*py+Q[5]*pz+ty,Q[6]*px+Q[7]*py+Q[8]*pz+tz);
    let nx=N[i]/sx,ny=N[i+1]/sy,nz=N[i+2]/sz;const nl=Math.hypot(nx,ny,nz)||1;nx/=nl;ny/=nl;nz/=nl;
    a.n.push(Q[0]*nx+Q[1]*ny+Q[2]*nz,Q[3]*nx+Q[4]*ny+Q[5]*nz,Q[6]*nx+Q[7]*ny+Q[8]*nz);
    const f=k0*(ao?.78+.22*Math.min(1,Math.max(0,P[i+1]+.5)):1);
    a.c.push(Math.min(1,c[0]*f),Math.min(1,c[1]*f),Math.min(1,c[2]*f));}
  if(a.u){const uv=G.u;if(kind==='tuf'||kind==='tud'||kind==='pln'||kind==='qvt'||kind==='qv2'||kind==='itt'||kind==='itl'||kind==='stn')for(let i=0;i<P.length/3;i++)a.u.push(uv[i*2],uv[i*2+1]);else for(let i=0;i<P.length/3;i++)a.u.push(uv[i*2],(uv[i*2+1]+FVAR)/FOLT.NV);}
  for(const q of G.i)a.i.push(q+v0);a.v+=P.length/3;}
// ---- API local (x = lateral p/ direita, -z = sentido da corrida) ----
const Bo=(c,w,h,d,x,y,z,ry,rx,rz)=>emit('lam',U.box,c,w,h,d,x,y,z,rx,ry,rz,.07,1);
const Bo6=(c,w,h,d,x,y,z,ry,rx,rz)=>emit('lam',U.box6,c,w,h,d,x,y,z,rx,ry,rz,.05,0);
const BoL=(c,w,h,d,x,y,z,ry)=>emit('lit',U.box,c,w,h,d,x,y,z,0,ry,0,0,0);
const CYL=(c,r,h,x,y,z,rx,rz)=>emit('lam',U.cyl,c,r*2,h,r*2,x,y,z,rx,0,rz,.05,0);
const CYT=(c,rb,rt,h,x,y,z)=>{emit('lam',mkCylC(rt/rb),c,rb*2,h,rb*2,x,y,z,0,0,0,.05,0);};
const _cc={};function mkCylC(r){const k=Math.round(r*20);return _cc[k]||(_cc[k]=mkCyl(k/20,1,10,1));}
const CON=(c,r,h,x,y,z)=>emit('lam',U.cone,c,r*2,h,r*2,x,y,z,0,0,0,.06,0);
const Sp=(c,rx,ry,rz,x,y,z,hi)=>emit('lam',hi?U.sphL:U.sph,c,rx*2,ry*2,rz*2,x,y,z,0,Math.random()*6,0,.1,0);
const Fo=(c,rx,ry,rz,x,y,z,variant)=>{FVAR=variant||0;emit('fol',U.sph,c,rx*2,ry*2,rz*2,x,y,z,0,Math.random()*6,0,.1,0);};
const PRI=(c,w,h,l,x,y,z,ry)=>emit('lam',U.pri,c,w,h,l,x,y,z,0,ry,0,.06,0);
const QD=(kind,c,w,h,ry,x,y,z)=>emit(kind,U.quad,c,w,h,1,x,y,z,0,ry,0,kind==='lit'?0:.04,0);
const RKB={},DNB={},RKN=40;let CURS=0,CURL=0;
function regBox(hx,hz){const th=Math.atan2(CMr[2],CMr[0]),k=Math.floor(CURS/RKN),B=SOLB[k]||(SOLB[k]=[]);
  for(const o of B)if(Math.abs(o.x-CMt[0])<1.6&&Math.abs(o.z-CMt[2])<1.6&&o.hx>=hx*.7&&o.hz>=hz*.7&&o.top===undefined)return;   // já registrado automaticamente
  B.push({x:CMt[0],z:CMt[2],c:Math.cos(th),s:Math.sin(th),hx,hz});}
