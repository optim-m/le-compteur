/* Scène « essaim » — acte IV : le Soleil (lumière blanche + Hα), l'essaim de capteurs, la synchronisation, l'extinction.
   Lit dans V.st : phi, r, mercure, terre, on. Aucune image à charger : surface et couronne sont cuites une fois sur le GPU.
   Unité de longueur : le rayon du Soleil. Repère caméra : x droite, y haut, z vers l'œil. */
(function () {
  'use strict';
  const PI = Math.PI, TAU = PI * 2, D = 7, FOC = Math.sqrt(D * D - 1);
  const NP = 9900, NT = 1300, NS = 520;              /* essaim + traînée + étoiles = 11 720 points */
  const cl = (x, a, b) => x < a ? a : x > b ? b : x;
  const sm = (a, b, x) => { x = cl((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  const val = (v, d, a, b) => { v = v === null || v === undefined || v === '' ? NaN : +v; return v === v ? cl(v, a, b) : d; };

  /* matrices 3×3 rangées en colonnes */
  const mul = (a, b) => { const o = new Float32Array(9); for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) o[c * 3 + r] = a[r] * b[c * 3] + a[3 + r] * b[c * 3 + 1] + a[6 + r] * b[c * 3 + 2]; return o; };
  const tr = m => new Float32Array([m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]]);
  const rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, s, 0, -s, c]; };
  const ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, -s, 0, 1, 0, s, 0, c]; };
  const rz = a => { const c = Math.cos(a), s = Math.sin(a); return [c, s, 0, -s, c, 0, 0, 0, 1]; };
  const ap = (m, x, y, z) => [m[0] * x + m[3] * y + m[6] * z, m[1] * x + m[4] * y + m[7] * z, m[2] * x + m[5] * y + m[8] * z];

  /* cadrage au repos : l'écliptique vue d'un peu au-dessus, penchée */
  const ROLL = -.21, ELEV = .27;
  /* trois plans d'orbite choisis pour se croiser devant le disque : [roulis, élévation] vus de l'œil → normale dans le monde */
  const PLANS = [[ROLL, ELEV + .03], [.84, -.20], [-1.22, .16]].map(([r, e]) => { const c = ap(mul(rz(r), rx(e)), 0, 1, 0), n = ap(tr(mul(rz(ROLL), rx(ELEV))), c[0], c[1], c[2]); return { n, i: Math.acos(cl(n[1], -1, 1)), o: Math.atan2(n[0], n[2]) }; });

  /* smoothstep est indéfini si a ≥ b : version sûre, utilisée partout (Metal compris) */
  const SS = 'float ss(float a,float b,float x){ float t=clamp((x-a)/(b-a),0.,1.); return t*t*(3.-2.*t); }\n';
  const prog = (vs, fs) => V.prog(SS + vs, SS + fs);

  /* ---------- bruit 3D pour les cuissons ---------- */
  const N3 = `
float h3(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
float n3(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); vec2 e=vec2(0,1);
  return mix(mix(mix(h3(i),h3(i+e.yxx),f.x),mix(h3(i+e.xyx),h3(i+e.yyx),f.x),f.y),mix(mix(h3(i+e.xxy),h3(i+e.yxy),f.x),mix(h3(i+e.xyy),h3(i+1.),f.x),f.y),f.z); }
float f3(vec3 p){ float s=0.,a=.5; for(int i=0;i<4;i++){ s+=a*n3(p); p=p*2.07+11.3; a*=.5; } return s/.9375; }
float vor(vec3 p){ vec3 i=floor(p),f=fract(p); float a=9.,b=9.; for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){ vec3 g=vec3(x,y,z); vec3 q=i+g; vec3 r=g+vec3(h3(q),h3(q+37.7),h3(q+71.3))-f; float d=dot(r,r); if(d<a){b=a;a=d;}else if(d<b)b=d; } return sqrt(b)-sqrt(a); }
`;
  /* surface : fibrilles alignées sur le champ des régions actives, réseau, plages, taches, filaments.
     R luminance (0,5 = moyenne) ; G plage (chaud) ; B tache ; A grain fin */
  const FS_SURF = N3 + `
in vec2 v; out vec4 o; uniform vec4 Q[14]; uniform vec4 Fa[9],Fb[9];
vec3 champ(vec3 p){ vec3 b=(vec3(n3(p*5.),n3(p*5.+19.),n3(p*5.+43.))-.5)*5.5; b+=(vec3(n3(p*21.),n3(p*21.+9.),n3(p*21.+23.))-.5)*9.;
  for(int i=0;i<14;i++){ vec3 d=p-Q[i].xyz; float r=dot(d,d)+.0006; b+=Q[i].w*d/(r*sqrt(r))*.034; }
  b-=p*dot(b,p); return b/(length(b)+1e-4); }
void main(){
  float lo=(v.x-.5)*6.2831853, la=(v.y-.5)*3.1415927; vec3 p=vec3(cos(la)*sin(lo),sin(la),cos(la)*cos(lo));
  /* convolution le long du champ */
  float s=n3(p*120.),w=1.; vec3 a=p,b=p;
  for(int i=1;i<10;i++){ float k=1.-float(i)/11.; a=normalize(a+champ(a)*.0044); b=normalize(b-champ(b)*.0044); s+=k*(n3(a*120.)+n3(b*120.)); w+=2.*k; }
  float fib=(s/w-.5)*4.6;
  float act=0.,spot=0.,pen=0.; vec3 pw=p+(vec3(n3(p*52.),n3(p*52.+7.),n3(p*52.+15.))-.5)*.020; vec3 pp=p+(vec3(n3(p*13.),n3(p*13.+7.),n3(p*13.+15.))-.5)*.10;
  for(int i=0;i<14;i++){ float q=abs(Q[i].w),d=length(pp-Q[i].xyz); act+=q*exp(-d*d/(.0100*q+.0022));
    if(Q[i].w>0.){ float e=length(pw-Q[i].xyz), rs=.036*sqrt(q); spot=max(spot,1.-ss(rs*.40,rs*.62,e)); pen=max(pen,1.-ss(rs*.90,rs*1.15,e)); }
    else for(int j=0;j<4;j++){ vec3 g=vec3(h3(vec3(float(i)+3.,float(j),1.)),h3(vec3(float(i),float(j)+5.,2.)),h3(vec3(float(i),float(j),9.)))-.5; float e=length(pw-normalize(Q[i].xyz+g*.13)), rs=.0135*(.55+h3(vec3(float(j),float(i),4.)))*sqrt(q)*1.3; spot=max(spot,.85*(1.-ss(rs*.5,rs*.95,e))); pen=max(pen,.6*(1.-ss(rs,rs*1.7,e))); } }
  float gros=f3(p*19.+4.); act=clamp(act*ss(.28,.66,gros)*1.25,0.,1.3);
  /* réseau chromosphérique et marbrures */
  float cell=vor(p*19.+vec3(n3(p*37.),n3(p*37.+3.),n3(p*37.+8.))*.9); float res=(1.-ss(.0,.30,cell))*ss(.30,.62,f3(p*31.));
  float mott=(n3(p*58.)*.55+n3(p*101.)*.45-.5)*2.; float large=f3(p*6.+9.)-.5;
  /* filaments : arcs sinueux et barbelés */
  float fil=0.; for(int i=0;i<9;i++){ vec3 A=Fa[i].xyz,Bb=Fb[i].xyz, n=normalize(cross(A,Bb)); vec3 m=normalize(A+Bb); float L=acos(clamp(dot(A,Bb),-1.,1.))*.5; vec3 tg=normalize(cross(n,m)); float x=atan(dot(p,tg),dot(p,m))/L; if(abs(x)>1.15||dot(p,m)<0.) continue;
    float y=asin(clamp(dot(p,n),-1.,1.))+Fa[i].w*(x*x-.4)+(n3(p*9.+float(i)*5.)-.5)*.085+(n3(p*33.)-.5)*.030+(n3(p*90.)-.5)*.010; float wd=Fb[i].w*(.35+1.1*n3(p*24.+float(i)))*(1.-ss(.55,1.1,abs(x)+.3*(n3(p*16.)-.5))); fil=max(fil,(1.-ss(wd*.55,wd*1.35+.0012,abs(y)-.006*max(fib,0.)))*ss(.0008,.004,wd)*ss(.22,.42,n3(p*27.+float(i)*3.))); }
  float gra=ss(.02,.42,vor(p*50.+(vec3(n3(p*70.),n3(p*70.+5.),n3(p*70.+9.))-.5)*.8))-.62;
  float L=.46+.112*fib+.085*(res-.22)+.070*mott+.08*large+.135*gra;
  L+=act*(.24+.18*fib+.12*mott);
  L=mix(L,.33+.16*fib,pen*.85); L=mix(L,.05,spot*.94);
  L=mix(L,.16+.06*fib,fil*.90*(1.-spot));
  o=vec4(clamp(L,0.,1.),clamp(act*(1.-pen),0.,1.),clamp(max(spot,pen*.4),0.,1.),n3(p*150.)*.6+n3(p*75.)*.4);
}`;
  /* couronne (R) sur r = 1…4, protubérances (G, B) et spicules (A) sur h = 0…0,24 ; abscisse = angle */
  const FS_COUR = N3 + `
in vec2 v; out vec4 o;
float cyc(float a,float f,float y,float s){ return n3(vec3(cos(a)*f,sin(a)*f,y)+s); }
/* protubérance : arches de fils inégaux (k=0) ou haie de filets verticaux (k=1) */
float prot(float a,float h,float a0,float w,float H,float s,float k){
  float x=mod(a-a0+3.1415927,6.2831853)-3.1415927; x/=w; if(abs(x)>1.9) return 0.; float y=h/H;
  float t=(cyc(a,40.,h*42.,s)-.5), t2=(cyc(a,130.,h*130.,s+5.)-.5); x+=t*.55+t2*.16; y+=t*.28+t2*.10;
  float r=length(vec2(x,y)),g=atan(y,x);
  float fa=pow(n3(vec3(r*15.+s,g*1.1,s*3.)),2.6)*2.6*ss(1.12,.86,r+.35*(n3(vec3(g*2.2,s,1.))-.4))*ss(.18,.62,r)*ss(.30,.62,n3(vec3(g*1.7+s,r*2.5,4.)));
  float top=.35+.75*n3(vec3(x*2.6+s,1.,s)); float fb=pow(n3(vec3(x*17.+s,y*1.5,s)),2.2)*2.2*ss(top,top*.45,y)*ss(1.15,.75,abs(x));
  return clamp(mix(fa,fb,k)*(.55+.9*cyc(a,150.,h*110.,s+8.)),0.,1.);
}
void main(){
  float a=v.x*6.2831853, r=1.+3.*v.y*v.y, la=asin(sin(a)); /* a=0 : équateur ouest ; π/2 : pôle nord */
  float eq=cos(a);
  /* étiquette de ligne de champ : les panaches polaires s'évasent, les jets équatoriaux se resserrent */
  float ev=.42*exp(-(r-1.)*1.5); float A=a+ev*sin(2.*a)*.5*-1.;
  float j=0.; float w0=.44/(.50+.50*r);
  float c[6]=float[6](.16,-.38,2.86,3.58,.78,2.30); float g[6]=float[6](1.,.74,.92,.66,.34,.30);
  for(int i=0;i<6;i++){ float x=mod(A-c[i]+3.1415927,6.2831853)-3.1415927; x+=.05*(r-1.)*sin(float(i)*2.3); j+=g[i]*exp(-x*x/(w0*w0)); }
  float hair=.55*cyc(A,38.,r*.7,1.)+.45*cyc(A,105.,r*.9,7.); float fin=cyc(A,230.,r*1.4,13.);
  float pol=exp(-pow(abs(eq)/.42,2.))*(.35+.65*ss(.45,.75,cyc(A,60.,r*.5,21.)));
  float C=(.14+.95*j+.16*pol)*(.82+.42*(hair-.5)+.10*(fin-.5));
  float h=.24*v.y; float sp=cyc(a,210.,h*60.,3.)*.55+cyc(a,470.,h*110.,9.)*.45; float hs=.0065+.011*sp*sp;
  float P1=prot(a,h,.60,.085,.125,1.3,0.)+prot(a,h,2.76,.120,.070,4.1,1.)*.9+prot(a,h,5.32,.045,.050,7.7,0.)*.8+prot(a,h,4.0,.05,.04,2.2,1.)*.7;
  float P2=prot(a,h,3.70,.105,.105,2.6,0.)+prot(a,h,1.16,.090,.060,5.2,1.)*.9+prot(a,h,5.90,.110,.075,9.4,1.)*.8+prot(a,h,2.5,.05,.06,6.4,0.)*.8;
  o=vec4(clamp(C*.62,0.,1.),clamp(P1,0.,1.),clamp(P2,0.,1.),(1.-ss(hs*.35,hs*1.25,h)));
}`;

  /* ---------- plein cadre : ciel, couronne, nappe du fond, Soleil, nappe de devant ---------- */
  const COM = `
#define PI 3.14159265
#define TAU 6.2831853
uniform float U,Ph,Sp,Dr,lum; uniform vec3 Ax;
/* éclat de balise : une part Sp ~ r des capteurs est verrouillée sur l'onde, les autres dérivent (Kuramoto) */
float balise(vec3 q,float a,float b){ float u=fract(a*17.31+b*5.7),w=fract(a*113.1+b*71.7),k=ss(Sp-.05,Sp+.05,u*.98+.01); float th=Ph-dot(q,Ax)+mix((1.-Sp)*1.3*(w-.5),TAU*w+(u-.5)*Dr,k); float x=fract(th/TAU); return ss(0.,.045,x)*exp(-x*8.5)*ss(1.,.9,x); }
`;
  const FS = COM + `
in vec2 v; out vec4 o;
uniform vec2 half_; uniform float px,p,phi,ouv,disp,feu,expo,fente,rot2,proms; uniform mat3 Mso,ML[3]; uniform vec3 Te,Mr; uniform vec2 Tp; uniform mat3 Inv; uniform sampler2D surf,cour;
const float RS[3]=float[3](1.40,1.50,1.60);
const float NL[3]=float[3](278.,322.,300.);
/* nappe i au point h (unitaire, repère caméra). renvoie (couverture, balise, aléa, ouverture fine) */
vec4 nappe(vec3 h,int i,float nz,float av){
  vec3 q=ML[i]*h; float la=asin(clamp(q.y,-1.,1.)), fi=float(i), N=NL[i];
  float y=la*N/PI+.42*sin(la*41.+fi)+.30*sin(la*97.), k=floor(y), lc=(k+.5)*PI/N, cl=max(cos(lc),.02);
  float hk=hash(vec2(k+300.,fi*31.+7.)); float n=max(5.,floor(N*1.25*cl*(.8+.5*hk)));
  float s=(64.+floor(hk*18.)-9.)/64.; float X=fract(atan(q.x,q.z)/TAU+U*s+hk)*n, c=floor(X);
  float a=hash(vec2(c+k*7.,k*3.+fi*101.+11.)), b=hash(vec2(k*5.+fi*37.,c+3.));
  float tr=hash(vec2(floor(c/(7.+13.*hk))+91.,k+fi*53.));
  /* largeur de ceinture et densité selon l'avancement */
  float g=clamp((p-.15*fi)/(1.-.15*fi),0.,1.); float ser=ss(.12,.85,g), fin=ss(.6,1.,g), a2=fract(a*57.3), w=.028+.36*g+1.45*pow(max(g-.42,0.)/.58,1.4); float env=1.-ss(w*.55,w*1.05,abs(la)); env=mix(env,1.,fin);
  float d=env*ss(0.,.10,g)*mix(.40,1.,ss(0.,.50,g)); d*=mix(.35+.95*sqrt(hk),1.,ser); d=mix(d*ss(.05,.75,tr)*1.5,d,ss(.1,.6,g))*mix(.90,1.02,fin)-.050*fin;
  if(d<=0.) return vec4(0.,0.,b,hk);
  float occ=ss(0.,.05,d-a)*(1.-ss(b*.75,b*.75+.25,disp));
  /* plaque et anticrénelage analytique */
  float f=px/(RS[i]*max(nz,.05)); vec2 fw=vec2(f*n/(TAU*cl),f*N/PI);
  float se=max(ser*.20,fin), b2=fract(b*7.7+a*31.1), oi=ss(b2*.55,b2*.55+.45,ouv); /* chaque capteur se met par la tranche à son heure */ vec2 hs=vec2(mix(.26+.22*a2,.50,se),mix(.30+.18*b,.48,se)*mix(1.,.08,oi)); vec2 u=abs(vec2(X-c-.5-(a2-.5)*.40*(1.-se),y-k-.5-(b-.5)*.46*(1.-se)));
  vec2 e=clamp((hs-u)/fw+.5,0.,1.); float pl=e.x*e.y; float moy=4.*hs.x*hs.y; pl=mix(pl,moy,ss(.45,1.3,max(fw.x,fw.y)));
  float cov=occ*pl;
  /* fente vers la Terre */
  if(av>.5){ vec3 ty=normalize(vec3(-Te.y,Te.x,0.)), tx=cross(Te,ty); float zx=atan(dot(h,tx),dot(h,Te)), zy=dot(h,ty); float k=clamp((zx+.10)/.72,0.,1.); float ep=.021*pow(max(4.*k*(1.-k),0.),.4)*(1.+.25*sin(zx*90.+hk*6.))+.0003; cov*=1.-(1.-ss(ep*.75,ep*1.05,abs(zy)))*fente; }
  vec2 m=vec2(X-c,y-k)-.5; float pt=exp(-dot(m/max(vec2(.16),fw*.6),m/max(vec2(.16),fw*.6)));
  return vec4(cov,occ*pt*balise(h*RS[i],a,b),b,hk);
}
void main(){
  vec2 s=(v*2.-1.)*half_; float r=length(s); vec3 rd=normalize(vec3(s,-${FOC.toFixed(5)})); float B=${D.toFixed(1)}*rd.z; /* < 0 */
  float ang=atan(s.y,s.x);
  /* couronne : lumière diffusée, elle s'éteint quand l'essaim se ferme */
  float ca=(ang+rot2)/TAU; float cr=max(r-1.,0.);
  float co=textureLod(cour,vec2(ca,sqrt(min(cr/3.,1.))),0.).r; float libre=1.-phi;
  float fa=.20*exp(-cr*10.)+.042*exp(-cr*3.)+.0040/(1.+r*r*.5);
  vec3 col=vec3(1.,.965,.92)*fa*(.16+1.5*co)*mix(.10,1.,libre);
  col+=vec3(.00035,.0004,.00055);
  /* nappes du fond : faces éclairées */
  bool ess=p>0.&&disp<1.;
  if(ess) for(int i=2;i>=0;i--){ float R=RS[i], q=B*B-(${(D * D).toFixed(1)}-R*R); if(q<=0.) continue; float t=-B+sqrt(q); vec3 h=(vec3(0,0,${D.toFixed(1)})+rd*t)/R; float nz=dot(h,rd);
    vec4 m=nappe(h,i,nz,0.); float bord=ss(0.,.10,nz);
    float pol=.55+.9*m.z*m.z; float spec=pow(.5+.5*sin(m.z*40.+U*TAU*(3.+floor(m.w*5.))+h.x*9.),24.)*.9;
    vec3 lit=vec3(1.,.90,.76)*(.030+.050*nz)*pol*(1.+3.*spec)*(1.-.45*ouv); lit+=vec3(.55,.76,1.)*m.y*feu*.34*(.2+1.6*m.z*m.z);
    col=mix(col,lit*expo,m.x*bord*.96); }
  /* traînée de Mercure : nappe de poussière dans le plan de l'écliptique */
  if(Mr.x>.003){ vec3 ro=Inv*vec3(0,0,${D.toFixed(1)}), d=Inv*rd; float t=-ro.y/d.y; vec3 h=ro+d*t; float R=length(h.xz); if(t>0.&&R<2.4&&R>1.2){ float u=mod(Mr.y-atan(h.x,h.z),TAU)/2.5; if(u<1.){ float e=1.-exp(-u*2.6), Rc=mix(Mr.z,1.62,e*.85), la=.030+.10*u; float z=(R-Rc)/la;
    float fil=noise(vec2(z*3.5+4.,u*7.-U*40.))*.6+noise(vec2(z*8.+9.,u*16.-U*70.))*.4; float g=exp(-z*z)*(.25+1.5*fil*fil)*ss(0.,.02,u)*pow(1.-u,1.6)/(1.+5.*u); float av=dot(h,ro)>1.?1.:0.;
    float vis=(av>.5||r>1.)?1.:0.; col=mix(col,vec3(.60,.50,.40)*.34*expo*(1.-.75*av*step(r,1.)),clamp(g*Mr.x*1.5,0.,.94)*vis*mix(1.,.75,av)); } } }
  /* Soleil */
  float dq=B*B-${(D * D - 1).toFixed(1)}; float bd=ss(-1.1,1.1,(1.-r)/px);
  /* chromosphère au limbe et protubérances */
  if(cr<.24){ float hv=cr/.24; vec4 z=textureLod(cour,vec2(ca,hv),0.); float pr=mix(z.g,z.b,proms); vec3 ha=vec3(1.,.13,.075);
    col=col*(1.-.70*pr)+(ha*(z.a*.13+pr*.22)+vec3(1.,.32,.21)*pr*pr*.15)*mix(1.,.6,phi); }
  if(bd>0.){ float t=-B-sqrt(max(dq,0.)); vec3 h=vec3(0,0,${D.toFixed(1)})+rd*t; h=normalize(h); float mu=clamp(-dot(h,rd),0.,1.); vec3 q=Mso*h;
    vec2 uv=vec2(atan(q.x,q.z)/TAU+.5,asin(clamp(q.y,-1.,1.))/PI+.5); float lod=log2(max(px*244.5/max(mu,.22),1.))*.75;
    /* lente dérive de la matière : deux phases en fondu */
    vec2 fl=(vec2(textureLod(surf,uv+vec2(.13,.07),4.).a,textureLod(surf,uv+vec2(.31,-.05),4.).a)-.5)*vec2(.010,.020);
    float f1=fract(lum),f2=fract(lum+.5); vec4 A=textureLod(surf,uv+fl*(f1-.5),lod),C=textureLod(surf,uv+fl*(f2-.5),lod); vec4 T=mix(A,C,abs(f1*2.-1.));
    float L=T.r; float gr=(T.a-.5);
    float x=(L-.46)*2.5+gr*.14;
    float I=1.+x*(x>0.?1.05:1.35); I=max(I,.05); /* contraste d'une image Hα posé sur un disque blanc */
    vec3 lim=pow(vec3(max(mu,.03)),vec3(.30,.56,.92)); lim=mix(vec3(1.),lim,.90); /* assombrissement centre-bord, plus fort dans le bleu */
    vec3 c=vec3(1.,.89,.72)*pow(vec3(I),vec3(.72,1.20,1.90))*lim*1.19;
    c+=vec3(1.,.82,.58)*T.g*(.14+.55*(1.-mu));
    col=mix(col,c,bd); }
  /* nappes de devant : dos sombres, contre-jour */
  if(ess) for(int i=0;i<3;i++){ float R=RS[i], q=B*B-(${(D * D).toFixed(1)}-R*R); if(q<=0.) continue; float t=-B-sqrt(q); vec3 h=(vec3(0,0,${D.toFixed(1)})+rd*t)/R; float nz=-dot(h,rd);
    vec4 m=nappe(h,i,nz,1.); float bord=ss(0.,.10,nz);
    float inter=(i<2?1.:.45)*phi*(1.-phi*.45)*(1.-ouv); vec3 dos=vec3(.050,.026,.013)*inter*(.35+.9*m.z)*(.5+.8*pow(1.-nz,2.));
    col=mix(col,dos*expo,m.x*bord*.985);
    col+=vec3(.55,.76,1.)*m.y*feu*bord*.50*(.10+1.9*m.z*m.z*m.z)*expo; }
  /* lame de lumière jusqu'à la Terre */
  if(fente>0.){ vec2 e=normalize(Te.xy), t=vec2(dot(s,e),dot(s,vec2(-e.y,e.x))); float L=length(Tp), k=clamp((t.x-1.25)/(L-1.25),0.,1.); float w=mix(.030,.014,k);
    float lam=exp(-t.y*t.y/(w*w))*ss(1.0,1.45,t.x)*ss(L+.03,L-.03,t.x)*mix(.085,.030,k); col+=vec3(1.,.94,.84)*lam*fente*phi*(1.-ouv); }
  o=vec4(max(col+(hash(gl_FragCoord.xy+7.)-.5)/1023.,0.),1.); /* tramage : utile au repli 10 bits */
}`;

  /* ---------- points : capteurs isolés ---------- */
  const VS_P = COM + `
layout(location=0) in vec4 a; layout(location=1) in vec4 b; /* a : rayon, phase, inclinaison, nœud ; b : seuil, aléa, vitesse, taille */
uniform vec2 half_; uniform mat3 Vw; uniform float p,phi,ouv,disp,feu,expo,dpr,voile; out vec4 c; out float dur;
void main(){
  float an=a.y+TAU*fract(U*b.z), ci=cos(a.z), si=sin(a.z), cn=cos(a.w), sn=sin(a.w); vec3 q=vec3(cos(an),0.,sin(an)); q=vec3(q.x,-q.z*si,q.z*ci); q=vec3(q.x*cn+q.z*sn,q.y,-q.x*sn+q.z*cn);
  float h=fract(b.y*7.31), h2=fract(b.y*53.7); float R=a.x*(1.+disp*disp*(.5+2.6*h)); vec3 P=Vw*(q*R); P+=disp*disp*(vec3(h,h2,fract(b.y*91.3))-.5)*1.1;
  float w=${D.toFixed(1)}-P.z; vec2 s=P.xy*${FOC.toFixed(5)}/w; float pr=${FOC.toFixed(5)}/w; float l=length(s);
  float der=step(P.z*${D.toFixed(1)},1.); /* au-delà du plan de tangence */
  float cache=der*(1.-ss(.992,1.004,l)); float dev=1.-der;
  float vu=ss(0.,.012,p-b.x)*(1.-cache)*(1.-ss(.55,1.,disp+.25*h2-.1));
  vec3 n=normalize(P), vue=normalize(vec3(0,0,${D.toFixed(1)})-P); float f=dot(-n,vue); /* > 0 : on voit la face éclairée */
  float irr=2.4/(R*R);
  float tour=.5+.5*sin(b.y*611.+TAU*fract(U*floor(3.+9.*h))*1.); float spec=pow(tour,34.);
  float lit=(.03+.26*max(f,0.)*max(f,0.))*irr*(.20+1.5*h2*h2*h2)+spec*irr*(.25+1.*ss(-.35,.6,f))*4.5*h*h; lit*=mix(1.,.55,ouv*(1.-disp));
  float bal=balise(n*a.x,h2,h)*feu;
  float sur=dev*(1.-ss(.985,1.0,l)); /* devant le disque : silhouette */
  float mas=der*step(l,1.55)*voile; /* capteur du fond masqué par la nappe de devant */
  vec3 k=vec3(1.,.90,.75)*lit*(1.-sur)*mix(1.,.35,dev)+vec3(.55,.76,1.)*bal*(1.-.55*sur)*(.18+1.5*h2*h2*h2);
  c=vec4(k*expo*vu*(1.-mas),vu*sur);
  float t=b.w*pr*dpr*(1.+.25*bal+.35*spec*(1.-sur)); dur=t; gl_PointSize=vu<.004?0.:t+1.; gl_Position=vu<.004?vec4(9.,9.,0.,1.):vec4(s/half_,0.,1.);
}`;
  const FS_P = `in vec4 c; in float dur; out vec4 o; void main(){ vec2 q=(gl_PointCoord-.5)*(dur+1.); float d=length(q); float k=clamp(dur*.5+.5-d,0.,1.); o=c*k; }`;

  /* étoiles et traînée de Mercure */
  const VS_E = `
layout(location=0) in vec4 a; uniform vec2 half_; uniform float dpr,k,phi,cal,Tw; out vec4 c; out float dur;
void main(){ vec2 s=a.xy*max(half_.x,half_.y)*1.02; float l=length(s); float m=a.z*(1.-phi*(1.-ss(1.5,1.62,l)))*ss(1.,1.35,l); m*=1.-cal*.22*(.5+.5*sin(Tw*(1.+floor(a.w*5.))+a.w*40.));
  vec3 t=mix(vec3(1.,.80,.62),vec3(.72,.84,1.),fract(a.w*13.7)); c=vec4(t*m*k,0.); dur=(1.0+1.1*sqrt(a.z))*dpr*.5+.3; gl_PointSize=dur+1.; gl_Position=vec4(s/half_,0.,1.); }`;
  const VS_T = `
layout(location=0) in vec4 a; uniform vec2 half_; uniform mat3 Vw; uniform float dpr,flux,al,ray,U,expo; out vec4 c; out float dur;
void main(){ float u=fract(a.x+U*(2.+floor(a.w*3.))); float e=1.-exp(-u*2.6); float an=al-u*2.5-.015; float R=mix(ray,1.62,e*.85)+ (a.y-.5)*(.11+.24*u); float y=(a.z-.5)*(.11+.13*u);
  vec3 P=Vw*vec3(sin(an)*R,y,cos(an)*R); float w=${D.toFixed(1)}-P.z; vec2 s=P.xy*${FOC.toFixed(5)}/w; float l=length(s); float der=step(P.z*${D.toFixed(1)},1.); float cache=der*(1.-ss(.99,1.004,l)); float sur=(1.-der)*(1.-ss(.985,1.,l));
  float n=fract(a.w*37.); float d=ss(0.,.02,u)*pow(1.-u,1.7)*flux*(1.-cache)*step(n*.75,flux+.1); float gros=step(.93,a.w);
  vec3 col=mix(vec3(.72,.60,.48),vec3(1.,.93,.82),n)*mix(.03+.14*n*n*n,.55,gros*n); c=vec4(col*d*expo*(1.-sur),d*sur*.55); dur=mix(1.05+.7*n,1.7,gros)*dpr*.5; gl_PointSize=d<.002?0.:dur+1.; gl_Position=d<.002?vec4(9.,9.,0.,1.):vec4(s/half_,0.,1.); }`;

  /* Mercure : un seul gros point, relief creusé par lancer de rayon ; Terre : un point bleu pâle */
  const VS_M = `uniform vec2 half_,pos; uniform float t; void main(){ gl_PointSize=t; gl_Position=vec4(pos/half_,0.,1.); }`;
  const FS_M = N3 + `
out vec4 o; uniform float m,t,rm; uniform vec3 Lu;
const vec3 CR[7]=vec3[7](vec3(.34,.94,.10),vec3(.80,.62,.16),vec3(.20,.62,.76),vec3(-.52,.80,.20),vec3(.94,.14,.30),vec3(.46,.12,.88),vec3(-.40,.10,.90));
float tail; /* sphère entamée par des excavations en gradins */
float champ(vec3 p){ float k=1.-m, d=length(p)-mix(.22,1.,pow(m,.5)), e=-9.;
  for(int i=0;i<7;i++){ float f=float(i); vec3 c=normalize(CR[i]); float q=ss(f*.085,f*.085+.62,k)*(.60+.32*fract(f*.618)); if(q>.02) e=max(e,q-length(p-c*1.08)); }
  tail=e; float h=max(.10-abs(d-e),0.)/.10; return max(d,e)+h*h*.03; }
void main(){ vec2 q=(gl_PointCoord*2.-1.)*vec2(1.,-1.)*(1.+3./t); o=vec4(0.); if(dot(q,q)>1.25) return; float px=2./t;
  float z=1.05,mn=9.; vec3 P=vec3(0.),Pm=P; float d=1.; for(int i=0;i<34;i++){ P=vec3(q,z); d=champ(P); if(d<mn){mn=d;Pm=P;} if(d<.006||z<-1.05) break; z-=max(d*.9,.008); }
  P=Pm;
  float al=1.-ss(.0,px*1.5,mn); if(al<=0.) return; bool creux=tail>-.02;
  vec2 e=vec2(.07,0.); vec3 n=normalize(vec3(champ(P+e.xyy)-champ(P-e.xyy),champ(P+e.yxy)-champ(P-e.yxy),champ(P+e.yyx)-champ(P-e.yyx)));
  float h0=f3(P*7.),b1=vor(P*4.+2.); n=normalize(n+(vec3(n3(P*9.),n3(P*9.+5.),n3(P*9.+9.))-.5)*.55);
  float alb=creux?.34+.22*step(.5,fract(length(P)*9.)):.58+.42*(h0-.5)+.20*(1.-ss(.02,.12,b1)); float lm=max(dot(n,Lu),0.);
  /* ombre portée des lèvres */ float om=1.; for(int i=1;i<7;i++){ if(champ(P+Lu*(.05+.11*float(i)))<0.) om*=.35; }
  vec3 c=(creux?vec3(.72,.66,.62):vec3(.86,.78,.70))*alb*(lm*om*1.05+.007); o=vec4(c,1.)*al*ss(0.,.06,m); }`;
  const FS_TE = `out vec4 o; uniform float m; void main(){ vec2 q=gl_PointCoord*2.-1.; float d=length(q); float k=exp(-d*d*42.)*1.5+exp(-d*d*9.)*.10; o=vec4(vec3(.50,.74,1.)*k*m*ss(1.,.7,d),0.); }`;

  /* ---------- halo : descente puis remontée ---------- */
  const FS_DN = `in vec2 v; out vec4 o; uniform sampler2D s; uniform vec2 d; void main(){ vec3 c=texture(s,v).rgb*.5; c+=(texture(s,v+d).rgb+texture(s,v-d).rgb+texture(s,v+vec2(d.x,-d.y)).rgb+texture(s,v-vec2(d.x,-d.y)).rgb)*.125; o=vec4(min(c,vec3(12.)),1.); }`;
  const FS_UP = `in vec2 v; out vec4 o; uniform sampler2D s; uniform vec2 d; uniform float k; void main(){ vec3 c=(texture(s,v+d).rgb+texture(s,v-d).rgb+texture(s,v+vec2(d.x,-d.y)).rgb+texture(s,v-vec2(d.x,-d.y)).rgb)/6.; c+=(texture(s,v+vec2(d.x*2.,0.)).rgb+texture(s,v-vec2(d.x*2.,0.)).rgb+texture(s,v+vec2(0.,d.y*2.)).rgb+texture(s,v-vec2(0.,d.y*2.)).rgb)/12.; o=vec4(c*k,1.); }`;
  const FS_FIN = V.GLSL + `in vec2 v; out vec4 o; uniform sampler2D s,h; uniform float fade,kh; 
void main(){ vec3 c=texture(s,v).rgb+texture(h,v).rgb*kh; c*=.92; vec3 f=clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.); f=pow(f,vec3(1./2.2)); f*=fade; o=vec4(dither(f,gl_FragCoord.xy),1.); }`;

  /* ---------- état ---------- */
  let P = {}, T = {}, B = {}, A = {}, F = null, s = null, U = 0, UT = 0, Ph = 0, Dr = 0, tl = 0, solR = 0, pr = 0, prw = 0, hf = false;
  /* avancement interne ⇔ fraction voilée du disque (mesuré) */
  const CAL = [[0, 0], [0.016, 0.1], [0.024, 0.15], [0.039, 0.2], [0.063, 0.25], [0.089, 0.3], [0.135, 0.35], [0.187, 0.4], [0.256, 0.45], [0.352, 0.5], [0.464, 0.55], [0.584, 0.6], [0.702, 0.65], [0.794, 0.7], [0.861, 0.75], [0.91, 0.8], [0.95, 0.85], [1, 1]];
  const aa = ph => { for (let i = 1; i < CAL.length; i++) if (ph <= CAL[i][0]) { const [x0, y0] = CAL[i - 1], [x1, y1] = CAL[i]; return y0 + (y1 - y0) * (ph - x0) / (x1 - x0); } return 1; };
  const rnd = n => { let a = n | 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const poles = () => { /* régions actives : [longitude, latitude, force] ; paire meneuse/suiveuse */
    const o = new Float32Array(56), z = [[14, 16, 1], [-34, -13, .62], [62, -19, .5], [112, 20, .9], [172, -15, .8], [232, 13, 1], [292, -20, .7]]; let k = 0;
    for (const [lo, la, f] of z) for (const g of [1, -1]) { const L = (lo + g * 4.1 * Math.sqrt(f)) * PI / 180, M = (la - g * 1.2 * Math.sign(la)) * PI / 180; o[k++] = Math.cos(M) * Math.sin(L); o[k++] = Math.sin(M); o[k++] = Math.cos(M) * Math.cos(L); o[k++] = g > 0 ? f : -f * .55; } return o;
  };
  /* filaments : [lon1, lat1, lon2, lat2, courbure, demi-largeur] en degrés, puis radians */
  const filaments = () => {
    const z = [[-62, 34, -22, 44, .05, .0085], [22, -30, 50, -44, -.05, .0100], [-12, 24, 4, 34, .03, .0060], [84, 38, 128, 30, .05, .009], [-96, -36, -58, -30, -.04, .009], [150, 28, 178, 44, .04, .009], [196, -34, 232, -28, -.05, .010], [262, 32, 290, 46, .04, .008], [-8, -34, 8, -30, .02, .0055]], a = new Float32Array(36), b = new Float32Array(36);
    const d = (o, i, lo, la, w) => { lo *= PI / 180; la *= PI / 180; o.set([Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo), w], i * 4); }; z.forEach((q, i) => { d(a, i, q[0], q[1], q[4]); d(b, i, q[2], q[3], q[5]); }); return [a, b];
  };
  const nuage = () => {
    const R = rnd(4177), a = new Float32Array(NP * 8), G = () => { let x = 0; for (let i = 0; i < 4; i++) x += R(); return (x - 2) * .87; };
    /* familles d'orbites ouvertes l'une après l'autre : [seuil, durée, inclinaison, nœud, dispersion, part, r0, r1] */
    const [e0, e1, e2] = PLANS, fam = [[0, .55, e0.i, e0.o, .040, .30, 1.42, 1.86], [.14, .55, e1.i, e1.o, .050, .19, 1.50, 1.74], [.28, .6, e2.i, e2.o, .050, .19, 1.58, 1.78], [.40, .5, .55, 2.7, .06, .09, 1.58, 1.76], [.45, .5, 1.15, -.9, .06, .09, 1.58, 1.74], [.30, .7, 9, 0, 0, .14, 1.56, 1.85]];
    let k = 0; for (let f = 0; f < fam.length; f++) { const q = fam[f], n = f === fam.length - 1 ? NP - k : Math.round(NP * q[5]);
      for (let i = 0; i < n; i++, k++) { const o = k * 8, iso = q[2] === 9; a[o] = q[6] + (q[7] - q[6]) * Math.pow(R(), 1.15); a[o + 1] = R() * TAU; a[o + 2] = iso ? Math.acos(1 - 2 * R()) : q[2] + G() * q[4] * 2; a[o + 3] = iso ? R() * TAU : q[3] + G() * q[4] * 2;
        a[o + 4] = .004 + q[0] + q[1] * Math.pow((i + R()) / n, .75); a[o + 5] = R(); const v = Math.pow(1.6 / a[o], 1.5); a[o + 6] = Math.round((v + (R() - .5) * .06) * 64) / 64; a[o + 7] = .50 + .42 * R() * R() + (R() < .04 ? .35 : 0); } }
    return a;
  };
  const etoiles = () => { const R = rnd(911), a = new Float32Array(NS * 4); for (let i = 0; i < NS; i++) { a[i * 4] = R() * 2 - 1; a[i * 4 + 1] = R() * 2 - 1; a[i * 4 + 2] = Math.pow(R(), 6) * .8 + .035; a[i * 4 + 3] = R(); } return a; };
  const poussiere = () => { const R = rnd(77), a = new Float32Array(NT * 4); for (let i = 0; i < NT; i++) { const g = (R() + R() + R()) / 3, h = (R() + R() + R()) / 3; a[i * 4] = R(); a[i * 4 + 1] = g; a[i * 4 + 2] = h; a[i * 4 + 3] = R(); } return a; };
  const vao = (gl, arr, spec, st) => { const v = gl.createVertexArray(); gl.bindVertexArray(v); const b = V.buf(arr); spec.forEach(([l, n, o]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, st, o); }); gl.bindVertexArray(null); return { v, b }; };

  const texv = (gl, w, h, fl, mip) => {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, ...(fl === 2 ? [gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT] : fl === 1 ? [gl.RGB10_A2, w, h, 0, gl.RGBA, gl.UNSIGNED_INT_2_10_10_10_REV] : [gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE]), null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, mip === undefined ? gl.CLAMP_TO_EDGE : gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t;
  };
  const cible = (gl, t) => { const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return f; };
  /* cuisson en bandes : jamais un seul long travail GPU */
  const cuire = (gl, fs, w, h, set) => {
    const pg = prog(V.VS, fs), t = texv(gl, w, h, 0, true), f = cible(gl, t); gl.viewport(0, 0, w, h); gl.useProgram(pg.p); set && set(pg.u); gl.enable(gl.SCISSOR_TEST); const n = 8;
    for (let i = 0; i < n; i++) { gl.scissor(0, i * h / n, w, h / n); V.quad(); gl.flush(); }
    gl.disable(gl.SCISSOR_TEST); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(f); gl.deleteProgram(pg.p); gl.bindTexture(gl.TEXTURE_2D, t); gl.generateMipmap(gl.TEXTURE_2D); return t;
  };
  const libF = gl => { if (F) { for (const l of F.l) { gl.deleteFramebuffer(l.f); gl.deleteTexture(l.t); } F = null; } };
  /* image de travail (demi-flottants, sinon 10 bits) et quatre réductions pour le halo */
  const tampons = (gl, w, h) => {
    if (F && F.w === w && F.h === h) return; libF(gl); F = { w, h, l: [] }; let a = w, b = h;
    for (let i = 0; i < 6; i++) { let t = texv(gl, a, b, hf ? 2 : 1), f = cible(gl, t); if (i === 0 && hf && gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) { hf = false; gl.deleteFramebuffer(f); gl.deleteTexture(t); t = texv(gl, a, b, 1); f = cible(gl, t); } F.l.push({ t, f, w: a, h: b }); a = Math.max(2, a >> 1); b = Math.max(2, b >> 1); }
  };

  /* toutes les horloges sont repliées sur leur période : précision constante après des heures */
  const horloges = (dt, calme) => { const c = calme ? .3 : 1; U = (U + dt * c / 125) % 64; UT = (UT + dt * c / 70) % 64; Ph = (Ph + dt * TAU * (calme ? .10 : .36)) % TAU; tl = (tl + dt * c / 26) % 1; solR = (solR + dt * c / 420) % 1; prw = (prw + dt * c / 140) % 1; };

  const S = V.scenes.essaim = {
    tex: [],
    init(gl) {
      hf = !S._10bits && !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'));
      F = null; s = null; gl.disable(gl.BLEND); gl.bindVertexArray(null);
      const q = poles(), fi = filaments(); T.surf = cuire(gl, FS_SURF, 1536, 768, u => { gl.uniform4fv(u.Q, q); gl.uniform4fv(u.Fa, fi[0]); gl.uniform4fv(u.Fb, fi[1]); }); T.cour = cuire(gl, FS_COUR, 2048, 256);
      const X = V.GLSL;
      P.f = prog(V.VS, X + FS); P.p = prog(X + VS_P, FS_P); P.e = prog(VS_E, FS_P); P.t = prog(VS_T, FS_P); P.m = prog(VS_M, FS_M); P.te = prog(VS_M, FS_TE); P.dn = prog(V.VS, FS_DN); P.up = prog(V.VS, FS_UP); P.fin = prog(V.VS, FS_FIN);
      A.p = vao(gl, nuage(), [[0, 4, 0], [1, 4, 16]], 32); A.e = vao(gl, etoiles(), [[0, 4, 0]], 16); A.t = vao(gl, poussiere(), [[0, 4, 0]], 16); A.m = { v: gl.createVertexArray(), b: null };
    },
    free(gl) {
      libF(gl); for (const k in P) gl.deleteProgram(P[k].p); for (const k in T) gl.deleteTexture(T[k]); for (const k in A) { gl.deleteVertexArray(A[k].v); if (A[k].b) gl.deleteBuffer(A[k].b); } P = {}; T = {}; A = {}; s = null;
    },
    draw(gl, st, t, dt) {
      st = st || {}; const calme = !!V.calme;
      const c = { phi: val(st.phi, 0, 0, 1), r: val(st.r, .8, 0, 1), m: val(st.mercure, 1, 0, 1), te: val(st.terre, 0, 0, 1), on: val(st.on, 1, 0, 1) };
      if (!s) s = c; else { const e = (k, tau) => { s[k] += (c[k] - s[k]) * (1 - Math.exp(-dt / tau)); }; e('phi', .9); e('r', .6); e('m', .9); e('te', 1.1);
        const d = c.on - s.on; s.on += cl(d * (1 - Math.exp(-dt / .25)), -dt / 7, dt / 5); if (Math.abs(c.on - s.on) < .0005) s.on = c.on; }
      horloges(dt, calme); Dr = 16 * Math.sin(t * (calme ? .03 : .11));
      const w = V.w, h = V.h, dpr = V.dpr || 1; tampons(gl, w, h);
      /* cadrage */
      const Rp = Math.min(.30 * h, .262 * w), hx = w / 2 / Rp, hy = h / 2 / Rp, px = 1 / Rp;
      const osc = calme ? 0 : 1, Vw = mul(rz(ROLL), mul(rx(ELEV + .035 * osc * Math.sin(t * .071)), ry(.06 * osc * Math.sin(t * .053)))), inv = tr(Vw);
      const phi = s.phi, p = aa(phi), feu = sm(.62, 1, s.on), ouv = 1 - sm(.14, .62, s.on), disp = 1 - sm(0, .46, s.on), reste = 1 - ouv;
      const ph2 = phi * (1 - ouv), expo = 1 + .9 * ph2 * ph2, Sp = s.r * 1.1 - .05, Ax = ap(Vw, 1.9, 2.6, 1.1);
      const ML = new Float32Array(27); PLANS.forEach((q, k) => ML.set(mul(mul(rx(-q.i), ry(-q.o)), inv), k * 9));
      const Mso = mul(ry(-solR * TAU), mul(rx(.126), mul(rz(-.10), inv)));
      const com = u => { gl.uniform2f(u.half_, hx, hy); gl.uniform1f(u.U, U); gl.uniform1f(u.Ph, Ph); gl.uniform1f(u.Sp, Sp); gl.uniform1f(u.Dr, Dr); gl.uniform3f(u.Ax, Ax[0], Ax[1], Ax[2]); gl.uniform1f(u.p, p); gl.uniform1f(u.phi, ph2); gl.uniform1f(u.ouv, ouv); gl.uniform1f(u.disp, disp); gl.uniform1f(u.feu, feu); gl.uniform1f(u.expo, expo); gl.uniform1f(u.dpr, dpr); };
      /* Terre : en bas à droite, un peu en avant */
      const ex = Math.min(.86 * hx, 2.15), ey = -Math.min(.74 * hy, 1.55), el = Math.hypot(ex, ey), ez = .75 * el, en = Math.hypot(ex, ey, ez), fente = s.te * reste;

      /* Mercure, à gauche sur l'écliptique */
      const mx = -Math.min(.84 * hx, 1.90), ra = 1.95, rm = .092; let al = -1.57, mc, mk; const merc = a => { mc = ap(Vw, Math.sin(a) * ra, 0, Math.cos(a) * ra); mk = FOC / (D - mc[2]); return mc[0] * mk; };
      let a0 = -1.62, a1 = -.2; for (let i = 0; i < 16; i++) { al = (a0 + a1) / 2; if (merc(al) < mx) a0 = al; else a1 = al; } merc(al);
      const flux = s.m < .998 && s.m > .002 ? Math.pow(Math.sin(PI * Math.pow(s.m, .8)), .7) * reste : 0;

      gl.bindFramebuffer(gl.FRAMEBUFFER, F.l[0].f); gl.viewport(0, 0, w, h); gl.disable(gl.BLEND); gl.clear(gl.COLOR_BUFFER_BIT);
      let g = P.f, u = g.u; gl.useProgram(g.p); com(u); gl.uniform1f(u.px, px); gl.uniform1f(u.fente, fente); gl.uniform1f(u.rot2, .21); gl.uniform1f(u.lum, tl); gl.uniform1f(u.proms, sm(.35, .65, .5 + .5 * Math.sin(prw * TAU))); gl.uniformMatrix3fv(u.Mso, false, Mso); gl.uniformMatrix3fv(u.ML, false, ML); gl.uniform3f(u.Te, ex / en, ey / en, ez / en); gl.uniform2f(u.Tp, ex, ey); gl.uniformMatrix3fv(u.Inv, false, inv); gl.uniform3f(u.Mr, flux, al, ra); V.bind(0, T.surf, u.surf); V.bind(1, T.cour, u.cour); V.quad();

      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      /* étoiles : à peine là quand le Soleil éblouit, davantage quand il se ferme */
      g = P.e; u = g.u; gl.useProgram(g.p); gl.uniform2f(u.half_, hx, hy); gl.uniform1f(u.dpr, dpr); gl.uniform1f(u.k, .35 + .55 * ph2); gl.uniform1f(u.phi, sm(.2, .8, ph2)); gl.uniform1f(u.cal, calme ? 0 : 1); gl.uniform1f(u.Tw, t * .9 % TAU); gl.bindVertexArray(A.e.v); gl.drawArrays(gl.POINTS, 0, NS);
      /* Mercure et sa traînée */
      if (flux > .003) { g = P.t; u = g.u; gl.useProgram(g.p); gl.uniform2f(u.half_, hx, hy); gl.uniformMatrix3fv(u.Vw, false, Vw); gl.uniform1f(u.dpr, dpr); gl.uniform1f(u.flux, flux); gl.uniform1f(u.al, al); gl.uniform1f(u.ray, ra); gl.uniform1f(u.U, UT); gl.uniform1f(u.expo, expo); gl.bindVertexArray(A.t.v); gl.drawArrays(gl.POINTS, 0, NT); }
      /* capteurs */
      if (p > 0 && disp < 1) { g = P.p; u = g.u; gl.useProgram(g.p); com(u); gl.uniformMatrix3fv(u.Vw, false, Vw); gl.uniform1f(u.voile, ph2 * .97); gl.bindVertexArray(A.p.v); gl.drawArrays(gl.POINTS, 0, NP); }
      gl.bindVertexArray(A.m.v);
      const mv = s.m; if (mv > .004) { const l = Math.hypot(mc[0], mc[1], mc[2]), tp = 2 * rm * mk * Rp + 3; g = P.m; u = g.u; gl.useProgram(g.p); gl.uniform2f(u.half_, hx, hy); gl.uniform2f(u.pos, mc[0] * mk, mc[1] * mk); gl.uniform1f(u.t, tp); gl.uniform1f(u.m, mv); gl.uniform3f(u.Lu, -mc[0] / l, -mc[1] / l, -mc[2] / l); gl.drawArrays(gl.POINTS, 0, 1); }
      const tb = Math.max(s.te, 1 - sm(.05, .6, phi)) * sm(.1, .5, s.on); if (tb > .004) { g = P.te; u = g.u; gl.useProgram(g.p); gl.uniform2f(u.half_, hx, hy); gl.uniform2f(u.pos, ex, ey); gl.uniform1f(u.t, 17 * dpr); gl.uniform1f(u.m, tb); gl.drawArrays(gl.POINTS, 0, 1); }
      gl.bindVertexArray(null); gl.disable(gl.BLEND);

      /* halo */
      gl.useProgram(P.dn.p); for (let i = 1; i < 6; i++) { const a = F.l[i - 1], b = F.l[i]; gl.bindFramebuffer(gl.FRAMEBUFFER, b.f); gl.viewport(0, 0, b.w, b.h); gl.clear(gl.COLOR_BUFFER_BIT); V.bind(0, a.t, P.dn.u.s); gl.uniform2f(P.dn.u.d, 1 / a.w, 1 / a.h); V.quad(); }
      gl.useProgram(P.up.p); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); for (let i = 5; i > 1; i--) { const a = F.l[i], b = F.l[i - 1]; gl.bindFramebuffer(gl.FRAMEBUFFER, b.f); gl.viewport(0, 0, b.w, b.h); V.bind(0, a.t, P.up.u.s); gl.uniform2f(P.up.u.d, .5 / a.w, .5 / a.h); gl.uniform1f(P.up.u.k, .85); V.quad(); } gl.disable(gl.BLEND);
      /* sortie */
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, h); g = P.fin; u = g.u; gl.useProgram(g.p); V.bind(0, F.l[0].t, u.s); V.bind(1, F.l[1].t, u.h); gl.uniform1f(u.fade, V.fade); gl.uniform1f(u.kh, .062); V.quad(); gl.activeTexture(gl.TEXTURE0);
    },
    /* essais seulement */
    _raz() { s = null; }, _T: () => T, _saut(d) { horloges(d, false); },
    _cal: CAL
  };
})();
