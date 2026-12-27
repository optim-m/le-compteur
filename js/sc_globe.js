/* Scène « globe » (acte III) : la Terre vraie (Blue Marble, lumières, nuages), qui chauffe, s'éteint, se couvre et s'équipe.
   Repères : inertiel (y = axe des pôles) → vue par la matrice M ; longitude au méridien central = lon0, qui décroît (la Terre tourne vers l'est). */
(function () {
  'use strict';
  const J = 'img/terre_jour.jpg', N = 'img/terre_nuit.jpg', OPT = { mip: true, repeat: true }, D = 6, R0 = 1.30, R1 = 1.60, RAD = Math.PI / 180;
  /* douze pôles, dans l'ordre de raccordement ; le douzième lien referme la boucle */
  const POLES = [['Pyrénées', 42.8, 1.2], ['Sahara', 24, 6], ['Namib', -24, 18], ['Arabie', 21, 48], ['Thar', 27, 71], ['Gobi', 42, 104], ['Australie', -24, 132], ['Béring', 64, 187], ['Grandes Plaines', 39, 258], ['Sonora', 30, 248], ['Atacama', -23, 291], ['Nordeste', -9, 319]];
  const FS = V.GLSL + `
in vec2 v; out vec4 o;
uniform sampler2D uJ,uN; uniform vec2 uR; uniform float uP,uTime,uLon,uT,uVil,uSol,uOrb,uCli,uNua; uniform mat3 uM; uniform vec3 uS;
const float PI=3.14159265;
vec3 lin(vec3 c){ return c*c*(c*.305306+.682171)+c*.012523; }
float ring(float r){ /* densité radiale de l'anneau : bandes et lacunes */
  float e=smoothstep(${R0.toFixed(2)},${(R0 + .02).toFixed(2)},r)*smoothstep(${R1.toFixed(2)},${(R1 - .015).toFixed(2)},r); float x=(r-${R0.toFixed(2)})*46.;
  float b=.62+.38*noise(vec2(x*2.3,3.)); b*=1.-.85*smoothstep(.10,.02,abs(fract(x*.29+.13)-.5)); return e*b*(.8+.2*noise(vec2(x*9.,7.))); }
float ombreTerre(vec3 p){ float a=dot(p,uS); float d=length(p-uS*a); return a>0.?1.:mix(.085,1.,smoothstep(.94,1.05,d)); }
void main(){
  vec2 fc=gl_FragCoord.xy, p=(fc-uR*.5)/uP; vec3 ro=vec3(0.,0.,${D}.), rd=normalize(vec3(p,-${D}.)), S=uS;
  float tc=-dot(ro,rd), d=length(ro+rd*tc), px=.75/uP; vec3 sv=uM*S;
  float h1=smoothstep(28.,58.,uT), ir=smoothstep(43.,62.,uT), hot=smoothstep(16.5,40.,uT);
  vec3 c=vec3(0.); float cov=1.-smoothstep(1.-px,1.+px,d);
  if(cov>0.){
    vec3 hv=ro+rd*(tc-sqrt(max(0.,1.-d*d))); hv=normalize(hv); vec3 n=hv*uM; /* vue → inertiel */
    float mu=max(dot(hv,-rd),0.), nl=dot(n,S), lat=asin(clamp(n.y,-1.,1.)), lon=atan(n.x,n.z)+uLon, cl=max(cos(lat),.02);
    vec2 uv=vec2(lon/(2.*PI)+.5,.5-lat/PI); float lod=max(0.,log2(326./uP)+.5*log2(1./(max(mu,.05)*cl))-.35);
    vec3 a=lin(textureLod(uJ,uv,lod).rgb); vec4 k=textureLod(uN,uv,lod); float eau=smoothstep(.35,.62,k.b), L=dot(a,vec3(.3,.59,.11));
    vec3 q=vec3(cl*sin(lon),n.y,cl*cos(lon)); vec2 nq=vec2(lon*3.2,lat*3.8); float n1=mix(noise(nq*1.7),noise(vec2(q.x,q.z)*5.+9.),smoothstep(.9,1.2,abs(lat))), n2=noise(vec2(lon*17.,lat*19.)), n3=mix(noise(nq*7.),n2,.5);
    /* neige et glaces */
    float al=abs(lat)*57.2958, sud=step(lat,-1.02), gro=smoothstep(.12,.05,abs(lat*57.3-72.)/60.)*step(abs(lon-floor((lon+.7+PI)/(2.*PI))*2.*PI+.72),.42);
    float nb=smoothstep(.13,.40,min(a.r,min(a.g,a.b))), neige=nb*(1.-eau);
    float recul=(uT<16.?-30.:mix(38.,92.,1.-exp(-(uT-16.)/7.5)))-(sud+gro)*mix(16.,0.,smoothstep(24.,46.,uT));
    float tient=smoothstep(recul-3.,recul+5.,al+(n1-.5)*16.+(n2-.5)*7.); float banq=eau*smoothstep(0.,5.,(lat>0.?al-74.:al-63.)-(uT-15.)*5.5+(n1-.5)*13.+(n2-.5)*6.);
    vec3 roche=mix(vec3(.105,.085,.066),vec3(.17,.135,.10),n3)*(.75+.5*n2); a=mix(a,mix(mix(roche,vec3(.09,.10,.055),(1.-hot)*.6*step(al,72.)*(1.-sud)),vec3(.006,.020,.045),eau),nb*(1.-tient)); neige*=tient;
    a=mix(a,vec3(.70,.76,.82)*(.75+.35*n3),banq*.9); neige=max(neige,banq); L=dot(a,vec3(.3,.59,.11));
    /* la terre sèche : le vert part d'abord, puis tout tourne à la croûte */
    float vert=(1.-eau)*(1.-neige)*smoothstep(.0,.035,a.g-a.r*.80); float sec=clamp(hot*1.45-n1*.45,0.,1.);
    a=mix(a,(L*1.15+.028)*vec3(1.42,1.0,.60),sec*(1.-eau)*(1.-neige)*(.35+.65*vert));
    a=mix(a,(L*.82+.035)*vec3(1.25,.93,.66)*(.8+.4*n3),smoothstep(36.,60.,uT)*(1.-eau)*(1.-neige)*.85);
    a=mix(a,mix(vec3(.030,.052,.052),vec3(.075,.080,.058),n1)*(.8+.5*L),smoothstep(24.,56.,uT)*eau*(1.-banq)*.9);
    /* champs solaires : parcelles bleu-noir, des déserts vers les steppes */
    float des=(1.-eau)*(1.-neige)*smoothstep(.10,.34,L)*smoothstep(1.15,1.6,a.r/max(a.b,.01));
    float spec=0.;
    if(uSol>.002){
      vec2 g=vec2(lon*cos(floor(lat*28.+.5)/28.)*28.,lat*28.); vec2 gi=floor(g+.5), gf=abs(g-gi); float w=28./uP/max(mu,.25)*.8;
      float or=clamp(1.02-des*.62-(1.-eau)*.10*step(al,56.)+(noise(gi*.21)-.5)*.55+(hash(gi)-.5)*.20,0.,1.2);
      float on=smoothstep(or-.02,or+.02,uSol*1.02)*(1.-eau)*(1.-neige)*step(al,66.);
      float bord=(1.-smoothstep(.43-w,.43+w,max(gf.x,gf.y))); vec2 f4=abs(fract(g*4.)-.5); float tr=smoothstep(.36,.48,max(f4.x,f4.y))*clamp(1.-w*4.,0.,1.);
      a=mix(a,mix(vec3(.0075,.013,.030),vec3(.030,.044,.075),tr*.6+.25*hash(gi+3.)),on*mix(.88,1.,bord)*.97); spec=on*bord;
    }
    /* nuages, en couche décalée ; ombre portée côté opposé au soleil */
    vec2 cu=vec2(uv.x+uNua,uv.y); float ce=mix(1.,.45,h1); float nc=textureLod(uN,cu,lod).g; vec2 os=vec2(dot(S,vec3(cos(lon-uLon),0.,-sin(lon-uLon)))/cl,-(S.y-n.y*nl)/cl)*.0032;
    float so=textureLod(uN,cu+os,lod+1.).g; float cz=smoothstep(.04,.85,nc)*ce, om=smoothstep(.06,.9,so)*ce*.55;
    /* lumière du jour, rougie au terminateur */
    float jour=max(nl,0.); vec3 sol=vec3(1.07,1.03,.99)*exp(-vec3(.050,.115,.25)*(.62+h1*1.5)/(jour+.10))*jour*3.3;
    float oa=0.; { float t=-n.y/(abs(S.y)<.001?.001:S.y); if(t>0.){ float r=length(n+S*t); oa=ring(r)*uOrb; } } sol*=1.-.80*oa;
    vec3 hh=normalize(S-rd*uM); float nh=max(dot(n,hh),0.);
    vec3 surf=a*sol*(1.-om*(1.-cz)); surf+=sol*eau*(1.-banq)*(1.-cz)*(1.-h1*.7)*(vec3(.52,.47,.38)*(pow(nh,1100.)*.75+pow(nh,240.)*.13+pow(nh,48.)*.026)*(.45+.75*n3+.5*n2)+vec3(.30,.36,.42)*pow(nh,12.)*.022);
    surf+=sol*spec*(1.-cz)*vec3(.40,.55,.9)*(pow(nh,26.)*.30+.012);
    float vol=clamp(1.+(nc-so)*1.6,.55,1.35); vec3 nua=mix(vec3(.80,.82,.86),vec3(.74,.66,.54),h1)*sol*vol*.80; surf=mix(surf,nua,cz*.93);
    /* air : voile bleu, puis brume ocre */
    float jv=smoothstep(-.16,.42,nl), cr=smoothstep(-.10,.035,nl)*smoothstep(.19,.02,nl); float lim=min(pow(1.-mu,2.3),.62);
    vec3 bleu=vec3(.070,.19,.52)*(.042+.95*lim)*jv*(.35+.65*smoothstep(-.05,.5,nl)); bleu+=vec3(.60,.22,.07)*cr*cr*(.006+.26*lim*lim);
    float dst=smoothstep(.02,.75,textureLod(uN,vec2(uv.x-uNua*1.7+.37,uv.y*.94+.03),2.5).g*.7+n1*.35);
    vec3 br=mix(vec3(.50,.345,.185),vec3(.44,.265,.12),dst)*(.10+.34*dst+.62*pow(1.-mu,1.7))*smoothstep(-.12,.75,nl)*(.35+.95*jour);
    surf=surf*mix(1.,.62,h1)+mix(bleu,br,h1*.88);
    /* nuit */
    float nuit=smoothstep(.06,-.16,nl); vec3 ny=a*vec3(.0045,.0060,.0095)*(1.-.4*lim)+cz*vec3(.0016,.0020,.0028);
    float vq=.62*noise(vec2(lon*4.1+3.,lat*4.6))+.38*n2; float vil=smoothstep(vq-.05,vq+.07,uVil*1.08)*smoothstep(0.,.04,uVil);
    float kr=max(k.r-.035,0.), kg=max(textureLod(uN,uv,lod+2.6).r-.022,0.); vec3 lu=(vec3(1.,.76,.46)*kr*kr*2.6+vec3(1.,.62,.29)*(kr*.40+kg*.22))*vil;
    /* centres de calcul : semis blanc froid, régulier */
    if(uCli>.002){
      float rg=66., ry=floor(lat*rg+.5), nx=max(1.,floor(cos(ry/rg)*rg*2.*PI/2.+.5)); float gx=(lon/(2.*PI)+.5)*nx+.5*mod(ry,2.); float ix=floor(gx+.5); float lc=(ix-.5*mod(ry,2.))/nx*2.*PI-PI-uLon, ac=ry/rg; vec3 vc=uM*vec3(cos(ac)*sin(lc),sin(ac),cos(ac)*cos(lc)); /* pastille ronde à l'écran, quel que soit le biais */
      float ds=length(vc.xy-hv.xy)*uP, id=mod(ix,nx); float terr=1.-smoothstep(.3,.6,textureLod(uN,vec2((ix-.5*mod(ry,2.))/nx,.5-ry/rg/PI),2.).b);
      float oc=.62*noise(vec2(id/nx*30.,ry*.078+40.))+.10*hash(vec2(id,ry))+.42*(1.-terr)+.04; float av=uCli*1.10+.75*pow(uCli,5.)-oc, onc=smoothstep(-.02,.05,av);
      float sz=.52+uP*.0011; float pt=exp(-ds*ds/(sz*sz))*smoothstep(.02,.45,mu), au=pow(max(0.,1.-ds/(uP*.0095)),2.)*mu;
      lu+=(vec3(.86,.94,1.)*pt*1.7+vec3(.55,.74,1.)*au*.10)*onc*mix(.12,1.,smoothstep(0.,.60,av))*(.8+.4*hash(vec2(ry,id)))*step(al,78.);
      float ac2=uCli*1.10+.75*pow(uCli,5.)-(.62*noise(vec2((lon/(2.*PI)+.5)*30.,lat*rg*.078+40.))+.42*smoothstep(.3,.6,textureLod(uN,uv,3.).b)+.09); lu+=vec3(.50,.70,1.)*.022*uCli*smoothstep(-.02,.5,ac2);
    }
    ny+=lu*(1.-cz*.72)*(.45+.55*mu)*(1.-.35*h1);
    float bra=(1.-eau)*(.35+1.5*pow(n1,2.)*(.5+n3))*(1.-.4*smoothstep(.05,.3,L))+eau*(.42+.35*n1); ny+=ir*vec3(.062,.0056,.0012)*bra*(.30+.70*mu)*(1.-.8*smoothstep(.1,.8,nc))+ir*vec3(.034,.0036,.0008)*lim;
    ny+=vec3(.005,.011,.010)*pow(1.-mu,5.)*(1.-h1*.6);
    c=surf+ny*nuit;
  }
  /* atmosphère au-delà du disque */
  float h=max(d-1.,0.); { vec3 pn=normalize(ro+rd*tc)*uM; float s=dot(pn,S); float Hh=mix(.0070,.0135,h1); float lum=smoothstep(-.22,.30,s), cr=smoothstep(-.26,-.02,s)*smoothstep(.26,.02,s);
    vec3 at=mix(vec3(.16,.36,.95),vec3(.62,.40,.20),h1*.85)*lum*.62+vec3(.95,.36,.12)*cr*.26; at*=exp(-h/Hh)+.055*exp(-h/(Hh*4.5));
    at+=(vec3(.006,.013,.011)*(1.-h1*.6)+ir*vec3(.050,.006,.0015))*exp(-h/(Hh*1.3)); c+=at*(1.-cov); }
  /* anneau : plan équatorial */
  if(uOrb>.12){
    vec3 oi=ro*uM, di=rd*uM; float t=-oi.y/(abs(di.y)<1e-4?1e-4:di.y); vec3 q=oi+di*t; float r=length(q);
    if(t>0.&&r>${(R0 - .02).toFixed(2)}&&r<${(R1 + .02).toFixed(2)}&&!(cov>.5&&t>tc)){
      float mx=smoothstep(.12,1.,uOrb), al=ring(r)*mx*.86; float sh=ombreTerre(q); float ph=.5+.5*dot(normalize(q),S); float an=atan(q.x,q.z);
      float gr=noise(vec2(an*170.,r*420.)); vec3 rc=(mix(vec3(.016,.024,.042),vec3(.20,.24,.31),pow(ph,2.2)*(.35+.65*gr))+vec3(.9,.86,.78)*pow(max(0.,dot(normalize(q),normalize(S*vec3(1.,0.,1.)-di*vec3(1.,0.,1.)))),40.)*.35)*sh*1.25;
      c=c*(1.-al)+rc*al; }
  }
  c=1.-exp(-c*1.55); c=mix(c*12.92,1.055*pow(max(c,0.),vec3(.41667))-.055,step(.0031308,c));
  o=vec4(dither(c,fc+fract(uTime)*71.),1.);
}`;
  const PRJ = `uniform mat3 uM; uniform vec2 uR; uniform float uP,uVO;
vec3 prj(vec3 p){ vec3 v=uM*p; float k=${D}./(${D}.-v.z); return vec3(v.xy*k*uP*2./uR,v.z); }
/* visible si le rayon vers p ne traverse pas la Terre avant */
float vis(vec3 p){ vec3 v=uM*p, ro=vec3(0.,0.,${D}.), d=v-ro; float l=length(d); d/=l; float t=-dot(ro,d), b=length(ro+d*t); float k=(b<1.&&l>t-sqrt(max(0.,1.-b*b))+.004)?0.:1.;
  /* l'anneau passe devant : il voile */
  if(uVO>.1){ vec3 o=ro*uM, e=p-o; float u=-o.y/e.y; if(u>0.&&u<.995){ float r=length(o+e*u); k*=1.-.82*uVO*smoothstep(${(R0 - .01).toFixed(2)},${(R0 + .03).toFixed(2)},r)*smoothstep(${(R1 + .01).toFixed(2)},${(R1 - .03).toFixed(2)},r); } } return k; }`;
  /* points : a = (genre/rayon, angle, z, graine). genre 0 : essaim ; 1 : étoile ; 2 : pôle */
  const VP = PRJ + `
in vec4 a; uniform float uG,uTime,uK,uDpr,uLiens; uniform vec3 uS; out vec4 c;
void main(){ float al=1., z=1.5; vec3 col=vec3(1.); 
  if(uG<.5){ float w=.10/pow(a.x,1.5), an=a.y+uTime*w; vec3 p=vec3(a.x*sin(an),a.z*sin(an*1.+a.w*40.),a.x*cos(an)); float on=smoothstep(a.w,a.w+.03,uK*1.03);
    float s=dot(p,uS), d=length(p-uS*s), sh=s>0.?1.:mix(.06,1.,smoothstep(.94,1.05,d)); float g=pow(.5+.5*sin(uTime*(.25+.35*fract(a.w*91.))+a.w*371.),18.), ph=.5+.5*dot(normalize(p),uS);
    al=on*sh*vis(p)*(mix(.42,.16,uK)*ph*(.15+pow(fract(a.w*23.),3.))+mix(1.5,.75,uK)*g*step(.66,fract(a.w*53.))*fract(a.w*29.)); col=mix(vec3(.72,.82,1.),vec3(1.,.93,.80),fract(a.w*17.)); z=.62+.85*g; gl_Position=vec4(prj(p).xy,0.,1.); }
  else if(uG<1.5){ gl_Position=vec4(a.xy,0.,1.); vec2 q=a.xy*uR*.5/uP; al=a.z*smoothstep(1.03,1.09,length(q)); col=mix(vec3(1.,.80,.60),vec3(.72,.84,1.),a.w); z=1.2+a.z*1.1; }
  else { vec3 p=a.xyz; al=vis(p*1.004)*smoothstep(a.w-.5,a.w+.3,uLiens); float e=dot(normalize(p),uS); col=vec3(1.,.90,.70); al*=mix(1.,.75,smoothstep(-.1,.2,e))*(.9+.1*sin(uTime*1.7+a.w)); z=4.2; gl_Position=vec4(prj(p*1.004).xy,0.,1.); }
  z*=uDpr; gl_PointSize=z+1.; c=vec4(col*al,1.); if(al<.003) gl_Position=vec4(2.,2.,2.,1.); }`;
  const FP = `in vec4 c; out vec4 o; void main(){ vec2 d=(gl_PointCoord-.5)*2.; float r=dot(d,d); o=vec4(c.rgb*exp(-r*3.4)*(1.-smoothstep(.75,1.,r)),0.); }`;
  /* liens : rubans le long des grands cercles ; a = (u, côté, n°) */
  const VL = PRJ + `
in vec3 a; uniform vec3 uA[13]; uniform float uL,uDpr; uniform float uF[12]; out vec4 w;
vec3 arc(vec3 A,vec3 B,float u){ float g=acos(clamp(dot(A,B),-1.,1.)); vec3 p=(A*sin((1.-u)*g)+B*sin(u*g))/sin(g); return p*(1.004+.085*g*(4.*u*(1.-u))*.55); }
void main(){ int i=int(a.z+.5); vec3 A=uA[i], B=uA[i+1]; float k=clamp(uL-a.z,0.,1.), u=a.x*k; vec3 p=arc(A,B,u), q=arc(A,B,u+.004); vec2 s=prj(p).xy, e=(prj(q).xy-s)*uR; float l=length(e); e=l>1e-6?e/l:vec2(1.,0.);
  float hw=5.*uDpr; s+=vec2(-e.y,e.x)*a.y*hw*2./uR; w=vec4(a.y*hw,u,uF[i],vis(p)*step(.001,k)); gl_Position=vec4(w.w>0.?s:s,0.,1.); }`;
  const FL = `in vec4 w; out vec4 o; uniform float uDpr; void main(){ float d=abs(w.x)/uDpr; float co=exp(-d*d*2.6), ha=exp(-d*1.25)*(1.-smoothstep(3.5,5.,d));
  float f=fract(w.y*2.5-w.z), tr=smoothstep(.0,.55,f)*smoothstep(1.,.93,f); vec3 c=vec3(1.,.83,.55)*(co*(.34+.85*tr*tr)+ha*(.045+.13*tr*tr)); o=vec4(c*w.w,0.); }`;

  const NS = 9000, NE = 700, SEG = 72; let P, Q, B, bS, bE, bP, bL, nL = 0, s = null, lon0 = 12 * RAD, M = new Float32Array(9), rayon = 1;
  const mul = (m, v) => [m[0] * v[0] + m[3] * v[1] + m[6] * v[2], m[1] * v[0] + m[4] * v[1] + m[7] * v[2], m[2] * v[0] + m[5] * v[1] + m[8] * v[2]], nrm = v => { const l = Math.hypot(...v); return v.map(x => x / l); }, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], crx = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  /* vue : axe nord penché vers la droite et vers nous */
  { const y = nrm([.23, .90, .37]), z0 = [0, 0, 1], x = nrm(crx(y, z0)), z = crx(x, y); M.set([...x, ...y, ...z]); }
  const inert = (la, lo) => { la *= RAD; lo = lo * RAD - lon0; return [Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)]; };
  const num = (x, d) => typeof x === 'number' && isFinite(x) ? x : d, cl = (x, a, b) => x < a ? a : x > b ? b : x;
  const pts = (b, n, G, extra) => { const gl = V.gl, U = Q.u; gl.uniform1f(U.uG, G); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.POINTS, 0, n); };

  V.scenes.globe = {
    poles: POLES.map(p => ({ nom: p[0], lat: p[1], lon: p[2] > 180 ? p[2] - 360 : p[2] })),
    tex: [[J, OPT], [N, OPT]],
    init(gl) {
      P = V.prog(V.VS, FS); Q = V.prog(VP, FP); B = V.prog(VL, FL); let z = 99; const r = () => { z = (z * 16807) % 2147483647; return (z - 1) / 2147483646; };
      const e = new Float32Array(NS * 4); for (let i = 0; i < NS; i++) { const u = r(), k = Math.round(u * 11) / 11 * .72 + u * .28; e.set([R0 + .012 + (R1 - R0 - .03) * k, r() * 6.2832, (r() - .5) * .022 + (r() < .12 ? (r() - .5) * .16 : 0), Math.pow(r(), .55) * .97], i * 4); } bS = V.buf(e);
      const f = new Float32Array(NE * 4); for (let i = 0; i < NE; i++) f.set([r() * 2 - 1, r() * 2 - 1, .05 + .75 * Math.min(1, .012 / Math.pow(r() + .008, 1.15)), r()], i * 4); bE = V.buf(f);
      bP = V.buf(new Float32Array(48), gl.DYNAMIC_DRAW);
      const l = []; for (let k = 0; k < 12; k++) for (let i = 0; i < SEG; i++) { const a = i / SEG, b = (i + 1) / SEG; l.push(a, -1, k, a, 1, k, b, -1, k, b, -1, k, a, 1, k, b, 1, k); } nL = l.length / 3; bL = V.buf(new Float32Array(l)); s = null;
    },
    draw(gl, st, t, dt) {
      const a = V.tex(J, OPT), b = V.tex(N, OPT); if (!a || !b) return;
      const c = { T: cl(num(st.T, 15), 10, 75), v: cl(num(st.villes, 1), 0, 1), l: cl(num(st.liens, 0), 0, 12), s: cl(num(st.sol, 0), 0, 1), o: cl(num(st.orbite, 0), 0, 1), c: cl(num(st.client, 0), 0, 1), r: num(st.rot, 0) };
      if (!s) s = { ...c, n: 0, f: new Float32Array(12) };
      for (const [k, tau] of [['T', 1.6], ['v', 1.2], ['s', 1.2], ['o', 1.4], ['c', 1.4], ['r', .18]]) s[k] += (c[k] - s[k]) * (1 - Math.exp(-dt / tau));
      /* un lien se tire en une seconde et demie environ, même si la valeur saute */
      s.l += cl(c.l - s.l, -dt * 2.4, dt * Math.max(.7, (c.l - s.l) * .8));
      const vit = V.calme ? .25 : 1; lon0 -= dt * vit * .042; if (lon0 < -Math.PI * 2) lon0 += Math.PI * 2; s.n = (s.n - dt * vit * .00042) % 1; const L0 = lon0; lon0 += s.r;
      const w = V.w, h = V.h; let R = Math.min(w * .405, h * .425); const lar = w * .488 / (R1 + .02), oo = cl(s.o * 6, 0, 1); if (R > lar) R += (lar - R) * oo * oo * (3 - 2 * oo); rayon = R;
      /* soleil : à gauche, un peu au-dessus ; il passe derrière quand la nuit devient le sujet */
      const sv = nrm([-.86, .50, .26 - .28 * s.c]), S = [dot([M[0], M[1], M[2]], sv), dot([M[3], M[4], M[5]], sv), dot([M[6], M[7], M[8]], sv)], tt = t % 6000;
      gl.useProgram(P.p); const U = P.u; V.bind(0, a, U.uJ); V.bind(1, b, U.uN); gl.uniform2f(U.uR, w, h); gl.uniform1f(U.uP, R); gl.uniform1f(U.uTime, V.calme ? 0 : t % 64); gl.uniform1f(U.uLon, lon0); gl.uniform1f(U.uT, s.T); gl.uniform1f(U.uVil, s.v); gl.uniform1f(U.uSol, s.s); gl.uniform1f(U.uOrb, s.o); gl.uniform1f(U.uCli, s.c); gl.uniform1f(U.uNua, s.n); gl.uniformMatrix3fv(U.uM, false, M); gl.uniform3fv(U.uS, S);
      V.quad(); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
      if (s.l > .001) {
        const I = POLES.map(p => inert(p[1], p[2])), A = new Float32Array(39); for (let i = 0; i < 13; i++) A.set(I[i % 12], i * 3);
        /* le courant va du jour vers la nuit */
        for (let i = 0; i < 12; i++) s.f[i] = (s.f[i] + dt * vit * .42 * Math.tanh(3 * (dot(I[i], S) - dot(I[(i + 1) % 12], S)))) % 1;
        gl.useProgram(B.p); gl.uniformMatrix3fv(B.u.uM, false, M); gl.uniform2f(B.u.uR, w, h); gl.uniform1f(B.u.uP, R); gl.uniform3fv(B.u.uA, A); gl.uniform1f(B.u.uL, s.l); gl.uniform1f(B.u.uVO, s.o); gl.uniform1f(B.u.uDpr, V.dpr); gl.uniform1fv(B.u.uF, s.f);
        gl.bindBuffer(gl.ARRAY_BUFFER, bL); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLES, 0, nL);
        const p = new Float32Array(48); for (let i = 0; i < 12; i++) p.set([...I[i], i], i * 4); gl.bindBuffer(gl.ARRAY_BUFFER, bP); gl.bufferSubData(gl.ARRAY_BUFFER, 0, p);
      }
      gl.useProgram(Q.p); const W = Q.u; gl.uniformMatrix3fv(W.uM, false, M); gl.uniform2f(W.uR, w, h); gl.uniform1f(W.uP, R); gl.uniform1f(W.uTime, V.calme ? 40 : tt); gl.uniform1f(W.uK, s.o); gl.uniform1f(W.uDpr, V.dpr); gl.uniform1f(W.uLiens, s.l); gl.uniform3fv(W.uS, S);
      gl.uniform1f(W.uVO, 0); pts(bE, NE, 1); if (s.o > .001) pts(bS, NS, 0); if (s.l > .001) { gl.uniform1f(W.uVO, s.o); pts(bP, 12, 2); }
      gl.disable(gl.BLEND); lon0 = L0;
    },
    /* pôle i → px CSS ; vu = false s'il est derrière */
    pos(i) { const p = POLES[i]; if (!p || !s) return null; const g = lon0; lon0 += s.r; const v = mul(M, inert(p[1], p[2])); lon0 = g; const k = D / (D - v[2]); return { x: (V.w / 2 + v[0] * k * rayon) / V.dpr, y: (V.h / 2 - v[1] * k * rayon) / V.dpr, vu: v[2] > .17 }; },
    free(gl) { if (!V.lost) { for (const p of [P, Q, B]) if (p) gl.deleteProgram(p.p); for (const b of [bS, bE, bP, bL]) if (b) gl.deleteBuffer(b); } P = Q = B = bS = bE = bP = bL = s = null; V.freeTex(J); V.freeTex(N); }
  };
})();
