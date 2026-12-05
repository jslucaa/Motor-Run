/* Motor Run — cena 3D (renderer, câmera) e estilos gráficos: pixel art, renascentista, realista, tela de linho
   (módulo de script clássico: compartilha o escopo global com os demais; ordem de carga em js/carregador.js) */
// ---------- cena 3D ----------
const rd=new THREE.WebGLRenderer({canvas:$('gl'),antialias:true});
rd.setPixelRatio(Math.min(devicePixelRatio,2));
const scene=new THREE.Scene(),bg=new THREE.Color(ZC[0].bg),bgT=new THREE.Color(ZC[0].bg),gT=new THREE.Color(ZC[0].gr);
scene.background=bg;scene.fog=new THREE.Fog(bg,110,760);
const cam=new THREE.PerspectiveCamera(66,1,.1,950);
// ---------- estilo PIXEL ART para o mundo 3D (cenário + oponentes) ----------
// O mundo é renderizado na resolução nativa; PX.H (?res=) só define a espessura do contorno e o tamanho do pontilhado (pixel lógico).
// profundidade (como o contorno dos sprites), paleta reduzida com dither ordenado (Bayer 4x4) e céu em degradê pontilhado, e depois é
// ampliado com "sharp bilinear" (pixels nítidos em qualquer escala). O veículo do jogador (sprite pixel art em camada 1) é desenhado
// depois, em resolução total, para não perder detalhe.
const PX={H:Math.max(180,+(new URLSearchParams(location.search).get('res'))||540),dirty:4,w:2,h:2};
PX.m=0;try{PX.m=+localStorage.getItem('mr_gfx')||0;}catch(e){}
try{const _q=new URLSearchParams(location.search);if(_q.has('safe'))PX.m=0;else if(_q.has('gfx'))PX.m=+_q.get('gfx')||0;else if(PX.m!==0&&localStorage.getItem('mr_boot')){PX.m=0;localStorage.setItem('mr_gfx','0');window.__mrbox&&window.__mrbox('A última inicialização não terminou: voltei para o gráfico ORIGINAL.');}localStorage.setItem('mr_boot','1');}catch(e){}
if(!(PX.m>=0&&PX.m<=7))PX.m=0;PX.on=PX.m>0;PX.names=['ORIGINAL','PIXEL ART','CELL SHADE','QUADRINHOS','NOIR','RENASCENTISTA','REALISTA','PBR 3D'];
const PBR=PX.m===7;   // modo PBR 3D: materiais Standard + IBL + sombras reais (troca de/para este modo recarrega a página)
if(PBR){rd.shadowMap.enabled=true;rd.shadowMap.type=THREE.PCFSoftShadowMap;}
PX.dt=rd.capabilities.isWebGL2||rd.extensions.has('WEBGL_depth_texture');
PX.vs='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
PX.half=`float pxDot(vec2 p,float ang,float a,float S,vec2 off){float ca=cos(ang),sa=sin(ang);vec2 q=mat2(ca,-sa,sa,ca)*(p-off)/S;vec2 f=fract(q)-.5;float r=.7071*sqrt(clamp(a,0.,1.));float aa=.8/S;return 1.-smoothstep(r-aa,r+aa,length(f));}
vec3 pxHalf(vec3 c,vec2 fc,float S){
  vec3 cmy=1.-clamp(c,0.,1.);float k=min(cmy.x,min(cmy.y,cmy.z))*.9;vec3 pl=(cmy-k)/max(1.-k,.001);float m=S/6.;
  vec3 o=vec3(.96,.93,.84);
  o*=mix(vec3(1.),vec3(.0,.62,.90),pxDot(fc,.2618,pl.x,S,vec2(1.3,-.9)*m));
  o*=mix(vec3(1.),vec3(.92,.12,.52),pxDot(fc,1.309,pl.y,S,vec2(-1.1,1.)*m));
  o*=mix(vec3(1.),vec3(1.,.90,.08),pxDot(fc,0.,pl.z,S,vec2(0.)));
  o*=mix(vec3(1.),vec3(.10,.09,.12),pxDot(fc,.7854,k,S,vec2(.6,.5)*m));
  return o;}
`;
PX.fsStyle=`
${PX.half}uniform sampler2D tC,tD;uniform vec2 uRes,uNF;uniform float uOut,uLv,uDi,uT,uCel,uBd,uCom,uS,uNoir,uTm,uPaint,uReal,uFoc,uPbr;varying vec2 vUv;
uniform mat4 uIV,uVP;uniform vec3 uCam,uSun;uniform vec2 uPr;uniform vec3 uLP[6];uniform vec2 uLD[6];uniform float uNl,uLn;
vec3 wpos(vec2 uv){float d=texture2D(tD,uv).x;vec4 q=uIV*vec4(uv*2.-1.,d*2.-1.,1.);return q.xyz/q.w;}
float head(vec3 p){float s=0.;for(int i=0;i<6;i++){if(float(i)>=uLn)break;vec3 v=p-uLP[i];float a=dot(v.xz,uLD[i]);if(a>0.&&a<48.){vec2 lt=v.xz-uLD[i]*a;float L=length(vec2(length(lt),(v.y-.2)*.5));float cw=1.2+a*.13;s+=(1.-smoothstep(.35,1.,L/cw))*(1.-smoothstep(12.,48.,a))*smoothstep(0.,2.,a);}}return min(s,1.4);}
float nzl(vec2 uv){return clamp((1.-texture2D(tC,uv).a)*3.,0.,1.);}
float b2(vec2 a){return floor(fract(a.x*.5+a.y*a.y*.75)*4.+.5);}
float bay(vec2 p){p=floor(p);return(4.*b2(mod(p,2.))+b2(floor(p*.5)))/16.;}
float lw(vec2 uv){float d=texture2D(tD,uv).x;return 1./uNF.x-d*(1./uNF.x-1./uNF.y);}
vec3 film(vec3 c){
  float tt=floor(uTm*24.);
  vec2 gp=floor(gl_FragCoord.xy/max(1.,uT*.5));
  float gr=fract(sin(dot(gp+vec2(tt*17.3,tt*31.7),vec2(12.9898,78.233)))*43758.5453)-.5;
  float Y=dot(c,vec3(.3,.59,.11));
  c+=gr*.13*(1.-.45*Y);
  c*=1.-.04*fract(sin(tt*7.13)*43758.5453);
  float sr=floor(uTm*7.);float sx=fract(sin(sr*91.7)*437.58);float on=step(.6,fract(sin(sr*13.7)*913.1));
  c+=on*(1.-smoothstep(0.,.0014,abs(vUv.x-sx)))*.18*step(.3,fract(sin(vUv.y*5.+sr)*43.7));
  c=mix(c,vec3(Y)*vec3(1.07,1.,.9),.12);
  vec2 q=vUv-.5;c*=1.-.5*smoothstep(.18,.75,length(q*vec2(1.15,1.)));
  return clamp(c,0.,1.);}

// ---- RENASCENTISTA: pintura a óleo (Kuwahara + pinceladas com relevo + chiaroscuro + sfumato + perspectiva aérea) ----
float ph(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float pn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ph(i),ph(i+vec2(1.,0.)),f.x),mix(ph(i+vec2(0.,1.)),ph(i+vec2(1.,1.)),f.x),f.y);}
float pfb(vec2 p){return pn(p)*.55+pn(p*2.13+7.3)*.3+pn(p*4.37+1.7)*.15;}
vec3 pT(vec2 uv){return texture2D(tC,uv).rgb;}
vec3 kuw(vec2 uv,vec2 s){
  vec3 m0=vec3(0.),m1=vec3(0.),m2=vec3(0.),m3=vec3(0.),q0=vec3(0.),q1=vec3(0.),q2=vec3(0.),q3=vec3(0.);
  for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){
    vec3 c=pT(uv+vec2(float(i),float(j))*s);vec3 cc=c*c;
    if(i<=0&&j<=0){m0+=c;q0+=cc;}
    if(i>=0&&j<=0){m1+=c;q1+=cc;}
    if(i>=0&&j>=0){m2+=c;q2+=cc;}
    if(i<=0&&j>=0){m3+=c;q3+=cc;}
  }
  m0/=9.;m1/=9.;m2/=9.;m3/=9.;
  float v0=dot(abs(q0/9.-m0*m0),vec3(1.)),v1=dot(abs(q1/9.-m1*m1),vec3(1.)),v2=dot(abs(q2/9.-m2*m2),vec3(1.)),v3=dot(abs(q3/9.-m3*m3),vec3(1.));
  vec3 r=m0;float v=v0;
  if(v1<v){v=v1;r=m1;}if(v2<v){v=v2;r=m2;}if(v3<v){v=v3;r=m3;}
  return r;}
void strokeLayer(vec2 p,float cs,vec2 off,float rot,out float h0,out float h1){
  float pu=max(1.,uRes.y/720.);vec2 s=pu/uRes;
  float cr=cos(rot),sr=sin(rot);vec2 pr=vec2(cr*p.x-sr*p.y,sr*p.x+cr*p.y);vec2 id=floor((pr+off)/cs);vec2 cr_=(id+.5)*cs-off;vec2 cen=vec2(cr*cr_.x+sr*cr_.y,-sr*cr_.x+cr*cr_.y);vec2 cuv=cen*s;vec2 e=s*6.;
  vec2 g=vec2(dot(pT(cuv+vec2(e.x,0.))-pT(cuv-vec2(e.x,0.)),vec3(.33)),dot(pT(cuv+vec2(0.,e.y))-pT(cuv-vec2(0.,e.y)),vec3(.33)));
  float r=ph(id);
  float ang=mix(pfb(cen*.0045)*6.2832+(r-.5)*.7,atan(g.y,g.x)+1.5708,smoothstep(.05,.25,length(g))*.9);
  vec2 t=vec2(cos(ang),sin(ang)),n=vec2(-t.y,t.x),lc=p-cen,l1=lc+vec2(1.4,1.4);
  h0=pfb(vec2(dot(lc,t)*.02+r*40.,dot(lc,n)*.22+ph(id+3.)*40.));
  h1=pfb(vec2(dot(l1,t)*.02+r*40.,dot(l1,n)*.22+ph(id+3.)*40.));}
vec3 paintFinish(float hl){
  float pu=max(1.,uRes.y/720.);vec2 s=pu/uRes;
  vec3 c=kuw(vUv,s);
  float dsky=uOut>.5?texture2D(tD,vUv).x:0.;bool sky=dsky>=.999999;
  // luz dos faróis (mesma regra dos outros estilos)
  c=c*(1.+hl*1.1)+vec3(1.,.9,.62)*hl*.16;
  float Y=dot(c,vec3(.3,.59,.11));
  // pinceladas em manchas (duas camadas de células deslocadas): direção segue o contorno das formas, com relevo de tinta
  vec2 fp=gl_FragCoord.xy/pu;
  float ha,hb,hc,hd;strokeLayer(fp,46.,vec2(0.),0.,ha,hb);float h0b,h1b;strokeLayer(fp,31.,vec2(17.,23.),.62,h0b,h1b);
  float h0=(ha+h0b)*.5,h1=(hb+h1b)*.5;
  // relevo de tinta (impasto) + variação tonal/cromática por pincelada
  c*=1.+(h0-h1)*.55;
  c*=.94+.12*h0;c*=vec3(1.+(h0-.5)*.05,1.,1.-(h0-.5)*.06);
  // sfumato: sombras mais macias, sem contornos duros
  vec2 b=s*3.5;vec3 bl=(pT(vUv+vec2(b.x,0.))+pT(vUv-vec2(b.x,0.))+pT(vUv+vec2(0.,b.y))+pT(vUv-vec2(0.,b.y)))*.25;
  c=mix(c,mix(c,bl,.55),(1.-smoothstep(.02,.32,Y))*.6);
  // linhas de profundidade bem sutis, cor de terra queimada (bordas "perdidas e achadas")
  float z=1./uNF.y;
  if(uOut>.5&&!sky){
    vec2 px=s;
    float wc=lw(vUv),wl=lw(vUv-vec2(px.x,0.)),wr=lw(vUv+vec2(px.x,0.)),wd=lw(vUv-vec2(0.,px.y)),wu=lw(vUv+vec2(0.,px.y));
    float ed=max(2.*wc-wl-wr,2.*wc-wd-wu)/wc;z=1./wc;
    c=mix(c,c*vec3(.34,.26,.18),smoothstep(.09,.2,ed)*(1.-smoothstep(120.,520.,z))*.3);
  }
  // paleta de terra: dessatura, curva de chiaroscuro e velatura quente nas sombras
  float Yk=dot(c,vec3(.3,.59,.11));
  c=mix(vec3(Yk),c,.68);
  c=pow(max(c,vec3(0.)),vec3(1.16))*1.1;
  float Y2=dot(c,vec3(.3,.59,.11));
  c*=mix(vec3(.93,.80,.60),vec3(1.1,1.02,.86),smoothstep(.06,.62,Y2));
  c=max(c,vec3(.06,.04,.022));
  if(sky){
    // céu pintado: nuvens em manchas largas e brilho dourado no horizonte
    c*=.86+.3*pfb(fp*.006+vec2(3.1,1.7));
    c=mix(c,c*vec3(1.08,.99,.82),.2);
  }else if(uOut>.5){
    // perspectiva aérea de Leonardo: o fundo vira azul-esverdeado e enevoado
    float hz=smoothstep(110.,820.,z);
    c=mix(c,vec3(.44,.54,.55)*(Y2*1.3+.09),hz*.55);
  }
  return clamp(c,0.,1.);}

// ---- REALISTA: pós-processamento fotográfico (AA, AO, sombras do sol em espaço de tela, normais por profundidade, DOF, bloom, ACES, névoa atmosférica) ----
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
float lm(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
vec3 fxaa(vec2 uv,vec2 r){
  vec3 nw=pT(uv+vec2(-1.,-1.)*r),ne=pT(uv+vec2(1.,-1.)*r),sw=pT(uv+vec2(-1.,1.)*r),se=pT(uv+vec2(1.,1.)*r),m=pT(uv);
  float lnw=lm(nw),lne=lm(ne),lsw=lm(sw),lse=lm(se),lmm=lm(m);
  float mn=min(lmm,min(min(lnw,lne),min(lsw,lse))),mx=max(lmm,max(max(lnw,lne),max(lsw,lse)));
  if(mx-mn<max(.03,mx*.12))return m;
  vec2 dir=vec2(-((lnw+lne)-(lsw+lse)),((lnw+lsw)-(lne+lse)));
  float dr=max((lnw+lne+lsw+lse)*.03125,.0078125);
  float rc=1./(min(abs(dir.x),abs(dir.y))+dr);
  dir=clamp(dir*rc,vec2(-8.),vec2(8.))*r;
  vec3 a=.5*(pT(uv+dir*(1./3.-.5))+pT(uv+dir*(2./3.-.5)));
  vec3 b=a*.5+.25*(pT(uv+dir*-.5)+pT(uv+dir*.5));
  float lb=lm(b);return (lb<mn||lb>mx)?a:b;}
float zAt(vec2 uv){return 1./lw(uv);}
float ssao(vec2 uv,float z,float rn){
  float rW=1.25;vec2 ru=clamp(.5*rW/z*uPr,vec2(.0015),vec2(.09));
  float occ=0.,bias=.05+z*.004;
  for(int i=0;i<10;i++){float fi=float(i);float a=fi*2.39996+rn*6.2832;float r=sqrt((fi+.5)/10.);
    float zs=zAt(uv+vec2(cos(a),sin(a))*r*ru);float d=z-zs;
    if(d>bias)occ+=clamp(1.-d/(rW*2.4),0.,1.)*(1.-r*.35);}
  return clamp(1.-occ*.16,.25,1.);}
float sunSh(vec3 wp,float z,float rn){
  float L=min(7.,1.+z*.035),sh=0.;
  for(int i=1;i<=10;i++){float t=(float(i)-.5+rn*.9)/10.;vec3 p=wp+uSun*(t*L);
    vec4 q=uVP*vec4(p,1.);if(q.w<=.05)break;vec2 su=q.xy/q.w*.5+.5;
    if(su.x<0.||su.x>1.||su.y<0.||su.y>1.)break;
    float d=q.w-zAt(su);
    if(d>.07+q.w*.006&&d<1.2+t*L*.45)sh=max(sh,1.-t*.3);}
  return sh;}
vec3 realFinish(float hl){
  float pu=max(1.,uRes.y/720.);vec2 px=1./uRes;float nl=uNl;
  float dp=uOut>.5?texture2D(tD,vUv).x:1.;bool sky=dp>=.999999;
  float rn=ign(gl_FragCoord.xy);
  vec3 c=fxaa(vUv,px);
  float z=900.;vec3 wp=vec3(0.),vd=vec3(0.,0.,-1.);
  if(uOut>.5){wp=wpos(vUv);vd=normalize(wp-uCam);if(!sky)z=zAt(vUv);}
  // profundidade de campo suave (foco no jogador)
  float coc=min(2.6,abs(1.-uFoc/z)*3.2)*pu;if(sky)coc*=.4;
  if(coc>.45){vec3 acc=c;for(int i=0;i<8;i++){float fi=float(i);float a=fi*2.39996+rn*6.2832;float r=sqrt((fi+.5)/8.)*coc;acc+=pT(vUv+vec2(cos(a),sin(a))*r*px);}
    c=mix(c,acc/9.,clamp((coc-.45)/1.2,0.,1.));}
  // aberração cromática de lente (só nas bordas) + nitidez local
  vec2 q=vUv-.5;vec2 ca=q*dot(q,q)*.0016;
  c=vec3(pT(vUv+ca).r,c.g,pT(vUv-ca).b);
  vec2 e=1.4*pu*px;vec3 bl4=(pT(vUv+vec2(e.x,0.))+pT(vUv-vec2(e.x,0.))+pT(vUv+vec2(0.,e.y))+pT(vUv-vec2(0.,e.y)))*.25;
  c=max(c+(c-bl4)*.5,vec3(0.));
  vec3 lin=pow(c,vec3(2.2));
  lin*=1.+(sky?.5:3.2)*smoothstep(sky?.93:.8,1.,lm(c));
  lin=lin*(1.+hl*1.5)+vec3(1.,.86,.55)*hl*.1;
  if(uOut>.5&&!sky){
    float ao=ssao(vUv,z,rn);
    if(uPbr<.5){
      // normal por derivadas de profundidade (iluminação "falsa" só nos modos sem PBR)
      vec2 o=px*1.5;vec3 pr=wpos(vUv+vec2(o.x,0.)),pl=wpos(vUv-vec2(o.x,0.)),pu_=wpos(vUv+vec2(0.,o.y)),pd=wpos(vUv-vec2(0.,o.y));
      vec3 dx=(length(pr-wp)<length(wp-pl))?pr-wp:wp-pl,dy=(length(pu_-wp)<length(wp-pd))?pu_-wp:wp-pd;
      vec3 n=normalize(cross(dx,dy)+vec3(1e-6));if(dot(n,uCam-wp)<0.)n=-n;
      float shd=(1.-nl)*sunSh(wp,z,rn);
      float amb=mix(.5,.72,n.y*.5+.5);
      float Ls=amb+.75*max(dot(n,uSun),0.)*(1.-shd);
      float rel=mix(1.,Ls/1.33,.9*(1.-.6*nl));
      lin*=rel;
      lin*=mix(vec3(1.),vec3(.9,.96,1.08),shd*.6);
      float dd=1.-smoothstep(14.,90.,z);
      float dn=pn(vec2(wp.x+wp.y*.6,wp.z+wp.y*.4)*1.7)*.45+pn(vec2(wp.x+wp.y*.6,wp.z+wp.y*.4)*7.)*.3+pn(vec2(wp.x+wp.y*.6,wp.z+wp.y*.4)*29.)*.25;
      lin*=1.+(dn-.5)*.5*dd;
    }
    lin*=mix(1.,ao,uPbr>.5?.75:.9);
    // névoa atmosférica com espalhamento do sol
    float hz=1.-exp(-z*.0011);float sa=pow(max(dot(vd,uSun),0.),6.);
    vec3 hzc=vec3(.2,.36,.66)*(1.-.92*nl)+vec3(1.,.6,.3)*sa*.55*(1.-nl);
    lin=mix(lin,hzc*(.35+lm(lin)),hz*.4);
  }else if(sky){
    float sa=max(dot(vd,uSun),0.);
    lin+=vec3(1.,.82,.56)*(pow(sa,900.)*40.+pow(sa,60.)*.9+pow(sa,5.)*.11)*(1.-nl);
    lin*=mix(vec3(1.),vec3(.62,.8,1.15),clamp(vd.y*1.4,0.,1.)*.75);
  }
  // bloom (luzes, sol, reflexos)
  vec3 bl=vec3(0.);
  for(int i=0;i<12;i++){float fi=float(i);float a=fi*2.39996+rn*6.2832;float r=sqrt((fi+.5)/12.);vec2 dv=vec2(cos(a),sin(a))*r*pu*px;
    vec3 t1=pT(vUv+dv*9.),t2=pT(vUv+dv*28.);
    bl+=t1*smoothstep(.9,1.,lm(t1))+t2*smoothstep(.9,1.,lm(t2))*.8;}
  lin+=pow(bl/12.,vec3(2.2))*(.3+.55*nl+hl*.5);
  // visão noturna: o escuro dessatura e azula, pupila abre
  float Yl=lm(lin);
  lin=mix(lin,vec3(Yl)*vec3(.7,.86,1.15),nl*.5*(1.-smoothstep(0.,.18,Yl)));
  lin*=1.+nl*.45;
  vec3 col=pow(aces(lin*1.05),vec3(1./2.2));
  float Yg=lm(col);
  col=mix(vec3(Yg),col,1.04);
  col*=mix(vec3(.97,.99,1.04),vec3(1.04,1.,.95),smoothstep(.2,.8,Yg));
  col=mix(col,col*col*(3.-2.*col),.12);
  col*=1.-dot(q,q)*.45;
  col+=(ign(gl_FragCoord.xy+floor(uTm*30.)*19.)-.5)*.016*(1.+nl*1.5);
  return clamp(col,0.,1.);}
void main(){
  vec2 px=uT/uRes;vec3 c=texture2D(tC,vUv).rgb;
  if(uPaint<.5&&uReal<.5&&uOut>.5&&texture2D(tD,vUv).x>=.999999){if(uNoir>.5){float y=dot(c,vec3(.3,.59,.11));y=clamp((y-.42)*1.6+.42,0.,1.)*.8;float g=fract(sin(dot(floor(gl_FragCoord.xy/max(1.,uT*.5)),vec2(12.9898,78.233)))*43758.5453);c=film(vec3(clamp(y+(g-.5)*.06,0.,1.)));}gl_FragColor=vec4(c,1.);return;}
  float hl=0.;if(uNl>.02&&uLn>.5&&uOut>.5){hl=head(wpos(vUv))*uNl;if(uPaint<.5&&uReal<.5)c=c*(1.+hl*1.1)+vec3(1.,.9,.62)*hl*.16;}
  if(uPaint>.5){gl_FragColor=vec4(paintFinish(hl),1.);return;}
  if(uReal>.5){gl_FragColor=vec4(realFinish(hl),1.);return;}
  if(uCel>.5){
    float Y=dot(c,vec3(.3,.59,.11)),Yq=clamp(floor(Y*uBd+.5)/uBd,.12,1.);
    c*=min(Yq/max(Y,.03),3.);c=mix(vec3(Yq),c,1.15);
    c*=mix(vec3(.9,.93,1.08),vec3(1.),smoothstep(.15,.6,Yq));
  }
  if(uNoir>.5){
    float lit=max(nzl(vUv),clamp(hl*1.4,0.,1.));
    float Y=dot(c,vec3(.3,.59,.11));float y=clamp((Y-.42)*1.6+.42,0.,1.);
    float g=fract(sin(dot(floor(gl_FragCoord.xy/max(1.,uT*.5)),vec2(12.9898,78.233)))*43758.5453);y=clamp(y+(g-.5)*.06,0.,1.);
    vec2 vq=vUv-.5;y*=1.-.9*dot(vq,vq);
    vec3 cc=mix(vec3(Y),c,1.35)*1.15;c=mix(vec3(y),cc,lit);
  }
  if(uCom>.5){float Y=dot(c,vec3(.3,.59,.11));c=mix(vec3(Y),c,1.3);c=clamp((c-.5)*1.12+.5,0.,1.);c=mix(c,pxHalf(c,gl_FragCoord.xy,uS),.6);}
  if(uOut>.5){
    float wc=lw(vUv),wl=lw(vUv-vec2(px.x,0.)),wr=lw(vUv+vec2(px.x,0.)),wd=lw(vUv-vec2(0.,px.y)),wu=lw(vUv+vec2(0.,px.y));
    float e=max(2.*wc-wl-wr,2.*wc-wd-wu)/wc;
    float z=1./wc,k;vec3 oc;
    if(uNoir>.5){k=smoothstep(.05,.1,e)*(1.-smoothstep(300.,900.,z));oc=vec3(.01);}
    else if(uCom>.5){k=smoothstep(.06,.12,e)*.8*(1.-smoothstep(300.,900.,z));oc=vec3(.12,.11,.15);}
    else if(uCel>.5){k=smoothstep(.045,.09,e)*(1.-smoothstep(220.,800.,z));oc=c*vec3(.10,.09,.14);}
    else{k=smoothstep(.07,.14,e)*(1.-smoothstep(160.,620.,z));oc=c*mix(vec3(.34,.32,.40),vec3(.72,.72,.80),smoothstep(30.,380.,z));}
    c=mix(c,oc,k);
  }
  if(uNoir>.5)c=film(c);
  if(uCel>.5||uCom>.5||uNoir>.5){gl_FragColor=vec4(clamp(c,0.,1.),1.);return;}
  float L=uLv-1.;float t=bay(floor(vUv*uRes/uT))+.03125-.5;c=floor(c*L+.5+t*uDi)/L;
  gl_FragColor=vec4(clamp(c,0.,1.),1.);
}`;
PX.fsPres=`
uniform sampler2D tS;uniform vec2 uRes,uOutSz;varying vec2 vUv;
void main(){
  vec2 texel=vUv*uRes,sc=max(uOutSz/uRes,vec2(1.)),rr=.5-.5/sc,cd=fract(texel)-.5;
  vec2 f=(cd-clamp(cd,-rr,rr))*sc+.5;
  gl_FragColor=vec4(texture2D(tS,(floor(texel)+f)/uRes).rgb,1.);
}`;
PX.mStyle=new THREE.ShaderMaterial({uniforms:{tC:{value:null},tD:{value:null},uRes:{value:new THREE.Vector2(2,2)},uNF:{value:new THREE.Vector2(.1,950)},uOut:{value:PX.dt?1:0},uLv:{value:10},uDi:{value:.3},uT:{value:1},uCel:{value:0},uBd:{value:5},uCom:{value:0},uNoir:{value:0},uPaint:{value:0},uReal:{value:0},uPbr:{value:0},uFoc:{value:16},uVP:{value:new THREE.Matrix4()},uCam:{value:new THREE.Vector3()},uSun:{value:new THREE.Vector3(-30,60,20).normalize()},uPr:{value:new THREE.Vector2(1,1)},uTm:{value:0},uIV:{value:new THREE.Matrix4()},uLP:{value:[0,1,2,3,4,5].map(()=>new THREE.Vector3())},uLD:{value:[0,1,2,3,4,5].map(()=>new THREE.Vector2(0,-1))},uNl:{value:0},uLn:{value:0},uS:{value:6}},vertexShader:PX.vs,fragmentShader:PX.fsStyle,depthTest:false,depthWrite:false});
PX.mPres=new THREE.ShaderMaterial({uniforms:{tS:{value:null},uRes:{value:new THREE.Vector2(2,2)},uOutSz:{value:new THREE.Vector2(2,2)}},vertexShader:PX.vs,fragmentShader:PX.fsPres,depthTest:false,depthWrite:false});
PX.cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);PX.sc=new THREE.Scene();
PX.q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),PX.mStyle);PX.q.frustumCulled=false;PX.sc.add(PX.q);
PX.v2=new THREE.Vector2();
PX.u={uT:{value:1},uQ:{value:1},uS:{value:6}};
PX.fn='uniform float uT,uQ,uS;'+PX.half.replace(/\\n/g,'\n')+'float pxb2(vec2 a){return floor(fract(a.x*.5+a.y*a.y*.75)*4.+.5);}float pxbay(vec2 p){p=floor(p);return(4.*pxb2(mod(p,2.))+pxb2(floor(p*.5)))/16.;}\n';
PX.fq='#include <fog_fragment>\nif(uQ>2.5){float ny=dot(gl_FragColor.rgb,vec3(.3,.59,.11));gl_FragColor.rgb=vec3(clamp((ny-.42)*1.6+.42,0.,1.));}else if(uQ>1.5){gl_FragColor.rgb=mix(gl_FragColor.rgb,pxHalf(gl_FragColor.rgb,gl_FragCoord.xy,uS),.6);}else if(uQ>.5){float pt=pxbay(floor(gl_FragCoord.xy/uT))+.03125-.5;gl_FragColor.rgb=clamp(floor(gl_FragColor.rgb*9.+.5+pt*.3)/9.,0.,1.);}';
function pxPatch(m){const o=m.onBeforeCompile;m.onBeforeCompile=sh=>{if(o)o(sh);sh.uniforms.uT=PX.u.uT;sh.uniforms.uQ=PX.u.uQ;sh.uniforms.uS=PX.u.uS;sh.fragmentShader=PX.fn+sh.fragmentShader.replace('#include <fog_fragment>',PX.fq);};m.customProgramCacheKey=()=>'pxq'+(o?'1':'0');m.needsUpdate=true;}
function pxResize(){
  if(!PX.on)return;
  rd.getDrawingBufferSize(PX.v2);const w=Math.max(2,PX.v2.x|0),h=Math.max(2,PX.v2.y|0);PX.w=w;PX.h=h;PX.u.uT.value=Math.max(1,Math.round(h/PX.H));PX.mStyle.uniforms.uT.value=PX.m===2?Math.max(1,Math.round(h/(PX.H*1.33))):PX.u.uT.value;PX.mStyle.uniforms.uCel.value=PX.m===2?1:0;PX.mStyle.uniforms.uCom.value=PX.m===3?1:0;PX.mStyle.uniforms.uNoir.value=PX.m===4?1:0;PX.mStyle.uniforms.uPaint.value=PX.m===5?1:0;PX.mStyle.uniforms.uReal.value=PX.m>=6?1:0;PX.mStyle.uniforms.uPbr.value=PX.m===7?1:0;PX.mStyle.uniforms.uS.value=PX.u.uS.value=Math.max(3,Math.round(h/230));
  if(PX.rS){PX.rS.dispose();PX.rT.dispose();if(PX.rS.depthTexture)PX.rS.depthTexture.dispose();}
  PX.rS=new THREE.WebGLRenderTarget(w,h,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,format:THREE.RGBAFormat,depthBuffer:true,stencilBuffer:false});
  if(PX.dt){const dt=new THREE.DepthTexture(w,h,THREE.UnsignedIntType);dt.minFilter=dt.magFilter=THREE.NearestFilter;PX.rS.depthTexture=dt;}
  PX.rT=new THREE.WebGLRenderTarget(w,h,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat,depthBuffer:false,stencilBuffer:false});
  PX.rT.texture.generateMipmaps=false;
  const u=PX.mStyle.uniforms;u.tC.value=PX.rS.texture;u.tD.value=PX.rS.depthTexture;u.uRes.value.set(w,h);
  PX.mPres.uniforms.tS.value=PX.rT.texture;PX.mPres.uniforms.uRes.value.set(w,h);
  rd.getDrawingBufferSize(PX.v2);PX.mPres.uniforms.uOutSz.value.copy(PX.v2);PX.dirty=4;
}
// tamanho dos pontos (partículas/estrelas/luzes) é calculado pelo three com a altura da tela, não a do alvo: compensa
function pxPoints(){
  rd.getDrawingBufferSize(PX.v2);
  scene.traverse(o=>{if(!o.isPoints)return;const m=o.material;if(m.userData.sz0===undefined)m.userData.sz0=m.size;
    m.size=m.userData.sz0;});
}

// ---------- RENASCENTISTA: tela de linho, craquelê, manchas de verniz envelhecido e vinheta (camada multiplicada sobre tudo, abaixo do HUD) ----------
function oilInit(){
  if(oilInit.done)return;oilInit.done=1;
  const S=510,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d');
  let sd=987654321;const R=()=>(sd=(Math.imul(sd,1664525)+1013904223)>>>0)/4294967296;
  x.fillStyle='#fff';x.fillRect(0,0,S,S);
  for(let n=0;n<28;n++){const px=R()*S,py=R()*S,r=40+R()*120,a=.05+R()*.09;
    for(const ox of[-S,0,S])for(const oy of[-S,0,S]){const g=x.createRadialGradient(px+ox,py+oy,0,px+ox,py+oy,r);g.addColorStop(0,'rgba(125,82,20,'+a+')');g.addColorStop(1,'rgba(125,82,20,0)');x.fillStyle=g;x.fillRect(px+ox-r,py+oy-r,2*r,2*r);}}
  const id=x.getImageData(0,0,S,S),d=id.data;
  for(let j=0;j<S;j++)for(let i=0;i<S;i++){
    const hz=(((i/3|0)+(j/3|0))&1)===0,u=hz?(i%3+.5)/3:(j%3+.5)/3,v=.925+.075*Math.sin(u*Math.PI)-.035*R(),k=(j*S+i)*4;
    d[k]*=v;d[k+1]*=v;d[k+2]*=v;}
  x.putImageData(id,0,0);
  x.lineCap='round';x.lineJoin='round';
  const stroke=(pts,w,col)=>{x.strokeStyle=col;x.lineWidth=w;for(const ox of[-S,0,S])for(const oy of[-S,0,S]){x.beginPath();x.moveTo(pts[0][0]+ox,pts[0][1]+oy);for(let i=1;i<pts.length;i++)x.lineTo(pts[i][0]+ox,pts[i][1]+oy);x.stroke();}};
  const crack=(X,Y,A,len,w,dep)=>{const pts=[[X,Y]],br=[];for(let l=0;l<len;l+=5){A+=(R()-.5)*.5;X+=Math.cos(A)*5;Y+=Math.sin(A)*5;pts.push([X,Y]);if(dep<3&&R()<.08)br.push([X,Y,A+(R()<.5?1:-1)*(.9+R()*.7)]);}
    stroke(pts,w,'rgba(40,24,8,'+(.24-dep*.05)+')');for(const b of br)crack(b[0],b[1],b[2],len*.4,w*.75,dep+1);};
  for(let n=0;n<48;n++)crack(R()*S,R()*S,R()*6.283,25+R()*55,.7,0);
  const el=document.getElementById('oil');
  el.style.backgroundImage='radial-gradient(ellipse at 50% 50%,rgba(255,255,255,0) 40%,rgba(58,34,10,.62) 100%),url('+c.toDataURL('image/png')+')';
  el.style.backgroundSize='100% 100%,'+S+'px '+S+'px';el.style.backgroundRepeat='no-repeat,repeat';
}
function gfxSync(){
  document.querySelectorAll('.gb[data-g]').forEach(b=>b.classList.toggle('on',+b.dataset.g===PX.m));
  const g=document.getElementById('gfxb');if(g)g.textContent='🎨 GRÁFICO: '+PX.names[PX.m]+' [G]';
}
function setGfx(v){
  const m=v===true?1:v===false?0:(+v|0);if(m>=0&&m<=7&&(m===7)!==PBR&&!setGfx.boot){if(typeof state!=='undefined'&&state!=='menu'&&!confirm('Trocar de/para o modo PBR 3D recarrega o jogo e perde a corrida atual. Continuar?'))return;try{localStorage.setItem('mr_gfx',String(m));localStorage.removeItem('mr_boot');}catch(e){}mrCarrySave();location.reload();return;}
  PX.m=m>=0&&m<=7?m:0;PX.on=PX.m>0;document.documentElement.classList.toggle('gfx5',PX.m===5);if(PX.m===5)oilInit();PX.u.uQ.value=PX.m===1?1:PX.m===3?2:PX.m===4?3:0;document.documentElement.classList.toggle('pxon',PX.m===1);document.documentElement.classList.toggle('gfx0',PX.m===0);
  try{localStorage.setItem('mr_gfx',String(PX.m));}catch(e){}
  if(PX.on)pxResize();gfxSync();try{ntA=-1;}catch(e){}
}
function toggleGfx(){setGfx((PX.m+1)%8);if(typeof pop==='function'&&typeof state!=='undefined'&&state!=='menu')pop('GRÁFICO '+PX.names[PX.m]);}
function pxLights(){const U=PX.mStyle.uniforms,nl=clamp((nt-.12)/.38,0,1);cam.updateMatrixWorld();U.uIV.value.copy(cam.matrixWorld).multiply(cam.projectionMatrixInverse);U.uNl.value=nl;
  if(nl<.03){U.uLn.value=0;return;}
  const a=[];const add=o=>{const L=o&&o.LS;if(L&&L.b.visible)a.push(L);};add(P);for(const o of opps)add(o);for(const o of onc)add(o);for(const o of TRFL)add(o);
  const cx=cam.position.x,cz=cam.position.z;for(const L of a)L.dd=(L.px-cx)*(L.px-cx)+(L.pz-cz)*(L.pz-cz);a.sort((p,q)=>p.dd-q.dd);
  const n=Math.min(6,a.length);for(let i=0;i<n;i++){const L=a[i];U.uLP.value[i].set(L.px,L.py+.75,L.pz);U.uLD.value[i].set(L.dx,L.dz);}U.uLn.value=n;}
function pxFail(e){   // erro na renderização: mostra, tenta desenhar direto e, se persistir, volta ao gráfico ORIGINAL
  pxFail.c=(pxFail.c||0)+1;if(pxFail.c===1){console.error('pxRender falhou:',e&&e.stack||e);}
  try{rd.setRenderTarget(null);cam.layers.enableAll();rd.render(scene,cam);cam.layers.set(0);}catch(e2){}
  if(pxFail.c>=5&&PX.m!==0){try{localStorage.setItem('mr_gfx','0');}catch(e3){}if(PBR){mrCarrySave();location.reload();}else{try{setGfx(0);}catch(e4){}pxFail.c=0;}}}
function pxRender(){
  if(PBR)pbrFrame();
  try{MR.mat.uniforms.uG.value=PX.m===4?1:0;}catch(e){}
  if(PX.mrOn!==PX.on){PX.mrOn=PX.on;if(PX.on)MR.cam.layers.set(0);else MR.cam.layers.enableAll();}
  if(!PX.on){cam.layers.enableAll();rd.setRenderTarget(null);rd.render(scene,cam);cam.layers.set(0);return;}
  if(PX.dirty>0){pxPoints();PX.dirty--;}
  cam.layers.set(0);
  rd.setRenderTarget(PX.rS);rd.render(scene,cam);
  if(PX.m>=5){const bg5=scene.background,ac5=rd.autoClear;scene.background=null;rd.autoClear=false;cam.layers.set(1);rd.render(scene,cam);cam.layers.set(0);scene.background=bg5;rd.autoClear=ac5;}
  if(PX.m>=6){const U=PX.mStyle.uniforms;cam.updateMatrixWorld();U.uVP.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);cam.getWorldPosition(U.uCam.value);U.uPr.value.set(cam.projectionMatrix.elements[0],cam.projectionMatrix.elements[5]);}
  PX.mStyle.uniforms.uNF.value.set(cam.near,cam.far);PX.mStyle.uniforms.uTm.value=performance.now()/1000;pxLights();
  PX.q.material=PX.mStyle;rd.setRenderTarget(PX.rT);rd.render(PX.sc,PX.cam);
  PX.q.material=PX.mPres;rd.setRenderTarget(null);rd.render(PX.sc,PX.cam);
  if(PX.m>=5)return;
  // camada 1 = veículo do jogador (sprite pixel art) em resolução total, por cima do mundo
  const bgS=scene.background,ac=rd.autoClear;scene.background=null;rd.autoClear=false;rd.clearDepth();
  cam.layers.set(1);rd.render(scene,cam);cam.layers.set(0);scene.background=bgS;rd.autoClear=ac;
}
setGfx(PX.m);
