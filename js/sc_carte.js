/* Scène « carte » — acte I. Trois photos emboîtées dans un seul repère (la région) : Soulane, la vallée, la région.
   Passe 1 : lumière répandue (petit tampon flottant) ; passe 2 : photo × (lune + lumière) et eau ; passe 3 : fenêtres. */
(function () {
  'use strict';
  const V = globalThis.V, clamp = (x, a, b) => x < a ? a : x > b ? b : x, lerp = (a, b, k) => a + (b - a) * k;
  const sst = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  const num = (x, d) => typeof x === 'number' && isFinite(x) ? x : d;
  const vers = (a, b, dt, tau) => a + (b - a) * (1 - Math.exp(-dt / tau));
  const FS = ['img/soulane_nuit.jpg', 'img/vallee_nuit.jpg', 'img/region_nuit.jpg'], FJ = 'img/soulane_jour.jpg', MIP = { mip: true };
  const TOT = [412, 2600, 14000, 62000, 450000], CH = r => r < 2 ? r : 2;      /* portée → jeu de points et photo */
  /* Recalage mesuré par corrélation d'images : la vallée fait 0,24 de la région, le village 0,0275 de la vallée. */
  const KV = .24, KS = .0275, SEC = 13, DEMB = 525, DEMK = 64;

  /* ---------- état JS (survit à une perte de contexte) ---------- */
  let D = null, ST = null, LAY = null, dem = null, school = null, mill = null;
  let P = null, tx = {}, fb = null, neuf = true, cam = null, base = null, tr = null, reach = -1, asp = 0, tAsp = 0;
  let S = null, pan = new Map(), rings = [], cad = { sig: '', x: .4, y: .545, W: .5 };

  const donnees = () => {
    if (D) return true; const d = globalThis.DATA; if (!d || !d.soulane || !d.vallee || !d.region) return false; D = d;
    const hr = D.region.home, hv = D.vallee.home, wv = KV, xv = hr[0] - hv[0] * wv, yv = hr[1] - hv[1] * wv, ws = KS * wv;
    LAY = [{ x: hr[0] - ws / 2, y: hr[1] - ws / 2, w: ws }, { x: xv, y: yv, w: wv }, { x: 0, y: 0, w: 1 }];
    mill = D.soulane.mill;
    ST = [[D.soulane.lights, 4, 3], [D.vallee.lights, 3, 2], [D.region.lights, 3, 2]].map(([L, pas, it], k) => {
      const n = L.length / pas | 0, s = { n, x: new Float32Array(n), y: new Float32Array(n), stat: new Float32Array(n * 4), dyn: new Float32Array(n * 2), alt: null,
        on: new Uint8Array(n), pn: new Uint8Array(n), nd: new Uint8Array(n), amp: new Float32Array(n), age: new Float32Array(n).fill(9), ap: new Float32Array(n), vap: new Uint8Array(n), nb: 0, vu: false, bouge: true, sale: true, sig: '' };
      if (k === 0) s.alt = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        const x = s.x[i] = L[i * pas], y = s.y[i] = L[i * pas + 1]; if (k === 0) s.alt[i] = L[i * pas + 2];
        const g = Math.sin(i * 127.1 + x * 311.7 + y * 74.7) * 43758.5453, gr = g - Math.floor(g);
        s.stat[i * 4] = x; s.stat[i * 4 + 1] = y; s.stat[i * 4 + 2] = Math.sqrt(clamp(L[i * pas + it], .3, 3)); s.stat[i * 4 + 3] = k === 0 && i === 0 ? .1309 : gr;
      }
      return s;
    });
    school = { x: ST[0].x[0], y: ST[0].y[0], alt: ST[0].alt[0] };
    S = { serv: 1, choc: 0, neige: 0, brume: 0, eau: 0, jour: 0, lim: 0, limA: 0, zoom: 1, pan: 0, panx: 0, voile: 0 };
    return true;
  };

  /* ---------- relief : lissage, suréchantillonnage ×4 (spline) ; R = altitude, G = voisinage d'une maison ---------- */
  const relief = () => {
    if (dem) return dem; const d = D.soulane.dem, w = d.w, h = d.h, b = atob(d.b64), a = new Float32Array(w * h), F = 4, W = w * F, H = h * F;
    for (let i = 0; i < a.length; i++) a[i] = d.min + b.charCodeAt(i) / 255 * (d.max - d.min);
    const g = []; let sg = 0; for (let i = -3; i <= 3; i++) sg += g[i + 3] = Math.exp(-i * i / 2 / 1.1);
    const t = new Float32Array(w * h), l = new Float32Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let s = 0; for (let i = -3; i <= 3; i++) s += g[i + 3] * a[y * w + clamp(x + i, 0, w - 1)]; t[y * w + x] = s / sg; }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let s = 0; for (let i = -3; i <= 3; i++) s += g[i + 3] * t[clamp(y + i, 0, h - 1) * w + x]; l[y * w + x] = s / sg; }
    /* B-spline cubique séparable */
    const bs = f => [(1 - f) ** 3 / 6, (3 * f ** 3 - 6 * f * f + 4) / 6, (-3 * f ** 3 + 3 * f * f + 3 * f + 1) / 6, f ** 3 / 6];
    const co = []; for (let k = 0; k < F; k++) { const f = (k + .5) / F - .5; co.push([Math.floor(f), bs(f - Math.floor(f))]); }
    const m = new Float32Array(W * h), o = new Float32Array(W * H);
    for (let y = 0; y < h; y++) for (let x = 0; x < W; x++) { const [of, c] = co[x % F], i0 = (x / F | 0) + of - 1; let s = 0; for (let k = 0; k < 4; k++) s += c[k] * l[y * w + clamp(i0 + k, 0, w - 1)]; m[y * W + x] = s; }
    for (let y = 0; y < H; y++) { const [of, c] = co[y % F], j0 = (y / F | 0) + of - 1, r = [0, 1, 2, 3].map(k => clamp(j0 + k, 0, h - 1) * W); for (let x = 0; x < W; x++) o[y * W + x] = c[0] * m[r[0] + x] + c[1] * m[r[1] + x] + c[2] * m[r[2] + x] + c[3] * m[r[3] + x]; }
    /* l'écart entre relief lissé et altitude de chaque maison est réparti autour d'elle : la rive passe à l'heure dite */
    const s0 = ST[0], ec = new Float32Array(W * H), po = new Float32Array(W * H), bu = new Float32Array(W * H);
    for (let i = 0; i < s0.n; i++) {
      const px = s0.x[i] * W - .5, py = s0.y[i] * H - .5, X = Math.round(px), Y = Math.round(py); if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const e = s0.alt[i] - o[Y * W + X], R = 12;
      for (let y = Math.max(0, Y - R); y <= Math.min(H - 1, Y + R); y++) for (let x = Math.max(0, X - R); x <= Math.min(W - 1, X + R); x++) {
        const r2 = (x - px) ** 2 + (y - py) ** 2, k = Math.exp(-r2 / 26); ec[y * W + x] += e * k; po[y * W + x] += k; const q = Math.exp(-(r2 * r2) / 60); if (q > bu[y * W + x]) bu[y * W + x] = q;
      }
    }
    const z = new Float32Array(W * H * 2); for (let i = 0; i < o.length; i++) { z[i * 2] = (o[i] + ec[i] / Math.max(1, po[i]) - DEMB) / DEMK; z[i * 2 + 1] = bu[i]; }
    return dem = { w: W, h: H, a: z };
  };
  /* bruit pavable : R,G = pente, B = nuages, A = grain */
  const bruit = () => {
    const N = 256, h = new Float32Array(N * N), out = new Uint8Array(N * N * 4); let s = 1; const rnd = () => (s = Math.imul(s ^ s >>> 15, 2246822507) + 0x6D2B79F5 | 0, ((s ^ s >>> 13) >>> 0) / 4294967296);
    let A = .5; for (let o = 4; o <= 128; o *= 2, A *= .56) {
      const gx = new Float32Array(o * o), gy = new Float32Array(o * o); for (let i = 0; i < gx.length; i++) { const a = rnd() * 6.2832; gx[i] = Math.cos(a); gy[i] = Math.sin(a); } const k = o / N;
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const fx = (x + .5) * k, fy = (y + .5) * k, i = fx | 0, j = fy | 0, u = fx - i, v = fy - j, i1 = (i + 1) % o, j0 = j * o, j1 = (j + 1) % o * o, U = u * u * u * (u * (u * 6 - 15) + 10), W = v * v * v * (v * (v * 6 - 15) + 10), d = (q, a, b) => gx[q] * a + gy[q] * b;
        h[y * N + x] += A * lerp(lerp(d(j0 + i, u, v), d(j0 + i1, u - 1, v), U), lerp(d(j1 + i, u, v - 1), d(j1 + i1, u - 1, v - 1), U), W);
      }
    }
    let mi = 9, ma = -9, e2 = 0; for (let i = 0; i < h.length; i++) e2 += (h[i] - h[(i + 2) % h.length]) ** 2; const kp = 42 / Math.sqrt(e2 / h.length + 1e-9); /* pentes : 3 écarts-types sans écrêter */
    for (const v of h) { if (v < mi) mi = v; if (v > ma) ma = v; }
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const i = y * N + x, dx = h[y * N + (x + 1) % N] - h[y * N + (x + N - 1) % N], dy = h[(y + 1) % N * N + x] - h[(y + N - 1) % N * N + x];
      out[i * 4] = clamp(128 + dx * kp, 0, 255); out[i * 4 + 1] = clamp(128 + dy * kp, 0, 255); out[i * 4 + 2] = (h[i] - mi) / (ma - mi) * 255; out[i * 4 + 3] = rnd() * 255;
    }
    return { n: N, a: out };
  };

  /* ---------- shaders ---------- */
  const DEC = `precision highp sampler2D;
in vec2 v; out vec4 o; uniform sampler2D uT,uN,uL; uniform vec4 uA; uniform vec2 uR; uniform float uAl,uK,uTm,uV,uNe,uMg;
const vec3 LU=vec3(.30,.52,.18);
vec2 im(){ return uA.xy+vec2(v.x,1.-v.y)*uA.zw; }
float bord(vec2 u,float f,float n){ vec2 d=min(u,1.-u); return smoothstep(0.,1.,(min(d.x,d.y)-(n-.35)*f*.8)/f); }
/* lumière reçue au sol, comprimée quand les fenêtres se touchent */
vec3 lum(vec2 p){ vec3 L=texture(uL,p).rgb*uK; return L/(1.+1.15*L.r); }
vec3 vign(vec3 c){ vec2 d=(v-.5)*vec2(1.,1.); return c*(1.-.55*dot(d,d)); }
`;
  /* photo lointaine : vallée, région */
  const FSL = V.GLSL + DEC + `uniform sampler2D uP; uniform vec2 uH; uniform float uNu,uRg; uniform vec4 uS; uniform float uDe;
/* paysage prolongé : photo du village repliée en miroir (raccord exact à ses bords), divisée par sa moyenne */
float pays(vec2 w,vec2 dx,vec2 dy){ vec2 m=abs(mod(w+1.,2.)-1.); return dot(textureGrad(uP,m,dx,dy).rgb,LU)*9.; }
void main(){ vec2 u=im(); vec4 n=texture(uN,u*3.1+.37); vec3 p=texture(uT,u).rgb; float l=dot(p,LU);
  /* au-delà de la frontière la mosaïque est vide (bords en escalier) : on la noie dans une nuit continue */
  float yl=uRg>.5?(u.x<.3?mix(.80,.755,u.x/.3):.755+(u.x-.3)*.36):.745+max(0.,u.x-.35)*.42, ms=smoothstep(yl-.03,yl+.03,u.y);
  float b=mix(1.,dot(textureLod(uT,u,5.5).rgb,LU),ms), vide=1.-smoothstep(.030,.066,b+(n.b-.5)*.016), fl=smoothstep(.092,.058,b); p=mix(p,textureLod(uT,u,3.6).rgb,fl*.9); l=dot(p,LU);
  /* grossie : du détail procédural prend le relais du pixel */
  if(uMg>1.3){ float g=min(1.,(uMg-1.3)*.35); float d=(texture(uN,u*19.).b-.5)*.8+(texture(uN,u*71.+.3).b-.5)*.8; p*=1.+d*g*.7*(1.-uDe); }
  if(uDe>.003){ vec2 w=(u-uS.xy)/uS.z, x=dFdx(w), y=dFdy(w); float e1=smoothstep(26.,9.,uMg), e2=smoothstep(3.2,1.6,uMg);
    float d1=pays(w,x,y), d2=pays(mat2(.86,.51,-.51,.86)*(w-.5)*.23+.31,mat2(.86,.51,-.51,.86)*x*.23,mat2(.86,.51,-.51,.86)*y*.23); p*=mix(1.,mix(d1,.45+.55*d2,e1),uDe*(1.-e2)); }
  float ng=uNe*smoothstep(uRg>.5?.70:.52,uRg>.5?.83:.74,u.y+(n.b-.5)*.12)*(1.-vide); p=mix(p,vec3(.33,.41,.56)*(.25+l*3.6),ng*.75*smoothstep(.05,.17,l));
  float nu=texture(uN,u*.9+vec2(uTm*.0011,uTm*.0005)).b; p*=uRg>.5?1.32:1.45; p*=.86+.30*nu;
  p=mix(p,vec3(.021,.029,.050)*(.55+.55*n.b+.45*texture(uN,u*13.).b),vide*.94);
  vec3 L=lum(v); float al=clamp(l*4.6,.12,1.); p+=L*(al*al*.9+.07);
  if(uNu>.002){ vec2 q=(u-uH)*uMg*0.+(u-uH)*9.; float c=texture(uN,q+.21).b*.65+texture(uN,q*2.7+.4).b*.35; c=smoothstep(.38,.86,c); p=mix(p,vec3(.105,.135,.20)*(.75+.6*c)+L*.35,c*uNu); }
  o=vec4(dither(vign(p),gl_FragCoord.xy),uAl*(uV>.5?bord(u,.16,n.b):1.)); }`;
  /* photo du village : saisons, brume, eau, jour */
  const FSS = V.GLSL + DEC + `uniform sampler2D uD,uJ; uniform float uE,uBr,uJo,uLi,uLA; uniform vec2 uC,uMo; uniform vec3 uEc; uniform float uEcl,uDp;
vec4 nz(vec2 p,float k){ return textureLod(uN,p,max(0.,log2(k*256.*uA.z/uR.x))); }
void main(){ vec2 u=im(), q=u*vec2(1.,1.3333); vec4 n=texture(uN,u*vec2(3.,4.)+.13), g2=texture(uN,q*11.);
  vec2 dm=texture(uD,u).rg; float alt=dm.r*${DEMK}.+${DEMB}.;
  vec3 p=texture(uT,u).rgb; float l=dot(p,LU), l2=dot(textureLod(uT,u,1.5).rgb,LU);
  float al=clamp(l*4.8-.06,.05,1.15);
  /* clair de lune : contraste de tirage, nuages très lents */
  float nu=texture(uN,q*.42+vec2(uTm*.0016,uTm*.0007)).b; float lune=.80+.42*nu;
  vec3 c=p*(1.05+l*1.9)*lune;
  /* neige légère : sur les hauteurs, sauf sous les arbres */
  if(uNe>.003){ float s=uNe*mix(.34,1.,smoothstep(512.,572.,alt+(n.b-.5)*60.))*smoothstep(.050,.120,l2)*(.45+.75*smoothstep(.3,.7,g2.b)); c=mix(c,vec3(.40,.48,.63)*(.20+l*3.3)*lune,min(s,1.)*.80); }
  vec3 L=lum(v);
  vec3 J=vec3(0.); if(uJo>.002){ J=texture(uJ,u).rgb; }
  c*=vec3(1.-.45*L.r,1.-.40*L.r,1.-.75*L.r); c+=L*(al*al*1.25+.045);
  if(uBr>.003){ float f=texture(uN,q*1.3+vec2(uTm*.0021,-uTm*.0009)).b*.6+texture(uN,q*3.1-vec2(uTm*.0014,0.)).b*.4; f=smoothstep(.28,.70,f)*smoothstep(548.,500.,alt)*uBr; c=mix(c,vec3(.110,.142,.200)*lune+L*.50,f*.66); }
  /* ---- eau ---- */
  if(uE>1.){
    float pen=fwidth(alt), arb=smoothstep(.088,.038,l2)*(1.-dm.g), toit=dm.g*smoothstep(.10,.17,dot(textureLod(uT,u,.8).rgb,LU));
    float h=alt+arb*3.2+toit*2.4+((n.b-.5)*.9+(g2.b-.5)*1.3)*clamp(pen*7.,.5,3.5), dep=uE-h, pr=max(uE-alt,0.), aa=clamp(fwidth(h)*.75,.10,2.5);
    float w=smoothstep(-aa,aa,dep);
    /* terre mouillée au ras de la rive */
    c*=1.-.38*smoothstep(-1.5,-.1,dep)*(1.-w);
    if(w>.001){
      float t=uTm; vec2 qr=mat2(.80,.60,-.60,.80)*q; float ris=nz(qr*vec2(2.1,.62)+vec2(t*.0012,t*.0028),2.1).b, rug=mix(.30,1.,smoothstep(.34,.70,ris));
      vec2 r1=nz(q*8.3+vec2(t*.0060,t*.0022),8.3).rg-.5, r2=nz(q*21.+vec2(-t*.0090,t*.0105),21.).rg-.5, r3=nz(q*53.+vec2(t*.021,-t*.013),53.).rg-.5, ri=(r1*.45+r2*.6+r3*.7)*rug;
      /* le fond, vu à travers */
      vec2 du=ri*.0030*min(pr,6.)*.2; vec3 pf=textureLod(uT,u+du,max(0.,log2(1200.*uA.z/uR.x))).rgb; float lf=dot(pf,LU);
      vec3 T=exp(-max(dep,0.)*vec3(.62,.40,.34)); vec3 fond=(pf*(1.05+lf*1.9)*lune+L*.5*lf*4.)*T;
      /* la surface : ciel sombre, risées, coulée de lune */
      float cl=nz(q*.33-vec2(t*.0012,t*.0004),.33).b;
      vec3 ciel=mix(vec3(.008,.015,.028),vec3(.032,.050,.082),smoothstep(.25,.85,cl))*(.70+.6*ris);
      vec2 gg=mat2(.80,.60,-.60,.80)*(q-uC)*vec2(3.1,1.75), e2=gg*1.1-ri*.7;
      float nap=exp(-dot(gg,gg)*1.25), fac=clamp(.40+dot(ri,vec2(-.62,.78))*1.7,0.,1.), ecl=exp(-dot(e2,e2)*2.3)*fac*fac*2.1; /* seules les facettes tournées vers la lune brillent */
      float ml=1.-.28*smoothstep(520.,556.,uE); vec3 surf=ciel+ml*vec3(.052,.071,.108)*nap*(.25+1.3*ris)+ml*vec3(.30,.35,.44)*ecl*(.14+.60*nap)*(.25+1.05*ris);
      /* reflets des fenêtres encore allumées */
      vec3 Lr=lum(v+ri*vec2(.030,.055)); surf+=Lr*(.16+.5*smoothstep(.05,.35,length(ri)));
      vec3 eau=fond*.85+surf*(1.-.55*T.g);
      /* liseré */
      float li=smoothstep(0.,aa*.8,dep)*(1.-smoothstep(aa*.8,aa*2.+pen*1.2+.2,dep)); eau+=vec3(.20,.26,.36)*li*(.18+.75*smoothstep(.35,.75,n.b))*(1.-.9*dm.g)*(1.-.7*arb)*lune;
      /* l'école, sous l'eau */
      float ps=max(uE-uEc.z,0.), on=smoothstep(.2,3.,ps)*uEcl;
      if(on>.001){
        vec2 d=(u-uEc.xy+ri*.0075*min(1.,ps*.12))/abs(uA.zw)*uR/uDp; float r=length(d), a1=3.+ps*.06, a2=8.+ps*.50;
        vec3 te=mix(mix(vec3(1.,.70,.33),vec3(.84,.78,.44),smoothstep(0.,11.,ps)),vec3(.42,.66,.50),smoothstep(7.,46.,ps));
        float ond=.80+.45*(nz(q*7.+vec2(t*.010,t*.006),7.).b), I=1.18-.42*smoothstep(0.,55.,ps);
        float gl=exp(-r*r/(2.*a1*a1))*.46+exp(-r*r*.16)*.34*exp(-ps*.020)+exp(-r/a2*1.7)*.26*ond; eau+=te*gl*I*on; eau+=te*lf*2.1*exp(-r/(a2*1.1))*on*I*exp(-ps*.018);
      }
      c=mix(c,eau,w);
      if(uJo>.002){ float gr=.235+.045*ris+.05*cl+.12*exp(-dot(gg,gg)*.7)+.05*ecl; vec3 ej=vec3(1.,.965,.89)*mix(gr,dot(J,vec3(.33))*.8,T.g*.55); J=mix(J*(1.-.3*smoothstep(-1.5,-.1,dep)*(1.-w)),ej+li*.12,w); }
    }
  }
  if(uJo>.002) c=mix(c,J*(.96+.08*nu),smoothstep(0.,1.,uJo));
  /* rayon de raccordement */
  if(uLA>.003){ vec2 d=(u-uMo)/abs(uA.zw)*uR/uDp; float r=length(d), e=abs(r-uLi), k=fract(atan(d.y,d.x)*uLi/9.); float tr=smoothstep(.95,.35,e)*smoothstep(0.,.10,k)*smoothstep(.58,.48,k);
    c*=1.-.20*uLA*smoothstep(uLi-1.,uLi+14.,r); c=mix(c,vec3(.86,.20,.15),tr*.72*uLA); }
  o=vec4(dither(vign(c),gl_FragCoord.xy),uAl*(uV>.5?bord(u,.20,n.b):1.)); }`;
  /* sommets communs aux deux passes de points : quadrilatères instanciés */
  const VSP = `layout(location=0) in vec2 a; layout(location=1) in vec4 iP; layout(location=2) in vec2 iA;
uniform vec4 uA; uniform vec2 uR,uSrc; uniform float uPx,uTa,uServ,uChoc,uTm,uFl,uAl,uDst; out vec2 q; flat out vec4 c; flat out vec4 z;
void main(){ float s=iP.w,s2=fract(s*57.31),s3=fract(s*113.7);
  /* chute de tension en bout de ligne */
  float d=min(1.,length((iP.xy-uSrc)*vec2(1.,1.333))/uDst), sv=uServ<1.?uServ-(1.-uServ)*(.42*d-.10+.12*(s3-.5)):uServ;
  float ch=clamp((1.-uChoc)*1.5-s2*.5,0.,1.), f=pow(max(sv,0.),3.4)*ch;
  f*=1.+uFl*(.030*sin(uTm*(.55+s*.9)+s2*40.)+.022*sin(uTm*(1.9+s3*1.7)+s*70.)+(uServ<.97?.10*(1.-uServ)*sin(uTm*(7.+s2*4.)+s*90.):0.));
  float e=iA.x*f*uAl, fr=max(iA.y,0.)*uAl*(1.-uChoc*.6); q=a*uTa;
  if(e<.003&&fr<.003){ gl_Position=vec4(3.,3.,0.,1.); return; }
  float ch2=clamp(max(sv,0.)*mix(.62,1.,min(iA.x,1.)*mix(.6,1.,ch)),0.,1.3);
  c=vec4(e,fr,ch2,iP.z); z=vec4(s,s2,s3,max(-iA.y,0.)); /* iA.y < 0 : éclat bref à l'allumage */
  vec2 g=(iP.xy-uA.xy)/uA.zw; gl_Position=vec4(g.x*2.-1.+a.x*uTa*uPx*2./uR.x,1.-g.y*2.+a.y*uTa*uPx*2./uR.y,0.,1.); }`;
  const TEINTE = `vec3 fil(float h,float s){ vec3 k=mix(vec3(.95,.16,.02),vec3(1.,.52,.17),smoothstep(.42,.98,h)); k=mix(k,vec3(1.,.63,.29),(s-.35)*.55*smoothstep(.8,1.,h)); return mix(k,vec3(1.,.86,.66),smoothstep(1.01,1.12,h)); }
`;
  const FSC = `in vec2 q; flat in vec4 c; flat in vec4 z; out vec4 o; uniform float uLo,uHl; ` + TEINTE + `
void main(){ float an=z.x*6.2831, r2=dot(q,q); vec2 p=mat2(cos(an),-sin(an),sin(an),cos(an))*q; vec3 k=fil(c.z,z.y); vec3 col;
  float fen=1.-smoothstep(.55,1.,sqrt(r2)/uLo);
  if(uHl<.5){ /* village : une ou deux croisées, puis la diffusion de l'émulsion */
    float b=c.x*(.55+.75*z.z)*c.w; vec2 p1=(p-vec2(0.,.1))*vec2(1.05,1.55)/c.w, p2=(p-vec2(1.9+z.y,.5*z.x-.2))*vec2(1.25,1.7)/c.w;
    float w=exp(-dot(p1,p1)*1.05)+step(.45,z.y)*(.25+.5*z.z)*exp(-dot(p2,p2)*1.2);
    float ha=.26*exp(-r2*.20)+.42/(1.+r2*1.25);
    col=b*(mix(k,vec3(1.,.90,.70),.55*smoothstep(.75,1.,c.z))*w*1.25+k*ha*fen*.62); }
  else { float b=c.x*(.30+.95*z.z*z.z)*c.w; r2/=c.w*c.w; col=b*(mix(k,vec3(1.,.90,.72),.45*smoothstep(.75,1.,c.z))*exp(-r2*1.9)*1.1+k*.30/(1.+r2*1.7)*fen); }
  col+=k*z.w*c.x*.30*exp(-r2*(uHl<.5?.075:.30))*fen;
  /* demande en attente : un point froid, presque rien */
  col+=c.y*vec3(.52,.68,.86)*(exp(-r2*.8)*.72+.13*exp(-r2*.12)*fen);
  o=vec4(min(col,vec3(1.)),1.); }`;
  const FSH = `in vec2 q; flat in vec4 c; flat in vec4 z; out vec4 o; uniform float uLo,uHl,uIk; ` + TEINTE + `
void main(){ float an=z.x*6.2831; vec2 d=vec2(cos(an),sin(an)); vec2 p=vec2(dot(q,d),dot(q,vec2(-d.y,d.x)))/c.w; float r2=dot(q,q)/(c.w*c.w), R=uLo, f=1.-smoothstep(.5,1.,length(q)/R), e;
  if(uHl<.5){ vec2 s=(p-vec2(3.6,0.))*vec2(p.x>3.6?.17:.42,.30); e=.40*exp(-dot(s,s))+.085*exp(-r2*.018)+.05/(1.+r2*.07); } else e=.30*exp(-r2*.16)+.10/(1.+r2*.3);
  o=vec4(fil(c.z*.96,z.y)*vec3(1.,.92,.60)*(e*(1.+1.5*z.w)+z.w*.30*exp(-r2*(uHl<.5?.012:.12)))*f*c.x*c.w*(.55+.75*z.z)*uIk,1.); }`;
  const VSA = `layout(location=0) in vec2 a; uniform vec4 uP; out vec2 q; void main(){ q=a*uP.w; gl_Position=vec4(uP.xy+a*uP.w*vec2(uP.z),0.,1.); }`;
  const VSB = `layout(location=0) in vec2 a; uniform vec4 uP; uniform vec2 uQ; out vec2 q; void main(){ q=a*uP.z; gl_Position=vec4(uP.xy+a*uP.z*uQ,0.,1.); }`;
  const FSB = `in vec2 q; out vec4 o; uniform vec4 uP; uniform float uPs; void main(){ float r=length(q),R=uP.z-4.,e=abs(r-R*.72); float t=smoothstep(1.05,.30,e)*(.42+.40*uPs)+.10*uPs*exp(-e*e*.14); o=vec4(vec3(.90,.19,.13)*t*uP.w,1.); }`;

  /* ---------- ressources ---------- */
  const tamp = () => {
    const gl = V.gl, w = Math.max(16, Math.round(V.w / 3)), h = Math.max(16, Math.round(V.h / 3)); if (fb && fb.w === w && fb.h === h) return;
    if (fb) { gl.deleteFramebuffer(fb.f); gl.deleteTexture(fb.t); }
    const t = gl.createTexture(), f = gl.createFramebuffer(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t);
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, f); let k = 1;
    const essai = (i, fo, ty) => { gl.texImage2D(gl.TEXTURE_2D, 0, i, w, h, 0, fo, ty, null); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE; };
    const fl = gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float');
    if (!fl || !essai(gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT)) { k = 2.5; if (!essai(gl.RGB10_A2, gl.RGBA, gl.UNSIGNED_INT_2_10_10_10_REV)) essai(gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); fb = { w, h, t, f, k };
  };
  const init = gl => {
    if (!donnees()) { P = null; return; } fb = null;
    P = { l: V.prog(V.VS, FSL), s: V.prog(V.VS, FSS), c: V.prog(VSP, FSC), h: V.prog(VSP, FSH), b: V.prog(VSB, FSB), v: V.prog(V.VS, 'in vec2 v; out vec4 o; void main(){ o=vec4(0.,0.,0.,1.); }') };
    const m = relief(); tx.d = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tx.d); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG16F, m.w, m.h, 0, gl.RG, gl.FLOAT, m.a);
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    const b = tx.br || (tx.br = bruit()); tx.n = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx.n); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, b.n, b.n, 0, gl.RGBA, gl.UNSIGNED_BYTE, b.a); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
    tx.q = V.buf(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]));
    for (const s of ST) {
      s.vao = gl.createVertexArray(); gl.bindVertexArray(s.vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, tx.q); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      s.bs = V.buf(s.stat); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(1, 1);
      s.bd = V.buf(s.dyn, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 2, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(2, 1);
      gl.bindVertexArray(null); s.sale = true;
    }
    tx.vq = gl.createVertexArray(); gl.bindVertexArray(tx.vq); gl.bindBuffer(gl.ARRAY_BUFFER, tx.q); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null);
    neuf = true;
  };
  const free = gl => {
    if (!P) return; for (const k in P) gl.deleteProgram(P[k].p); P = null; gl.deleteTexture(tx.d); gl.deleteTexture(tx.n); gl.deleteBuffer(tx.q); gl.deleteVertexArray(tx.vq);
    for (const s of ST) { gl.deleteBuffer(s.bs); gl.deleteBuffer(s.bd); gl.deleteVertexArray(s.vao); }
    if (fb) { gl.deleteFramebuffer(fb.f); gl.deleteTexture(fb.t); fb = null; } for (const f of FS) V.freeTex(f); V.freeTex(FJ);
  };

  /* ---------- quels points sont allumés ---------- */
  /* région : le compte suit une courbe continue d'une portée à l'autre, les premiers foyers restent allumés */
  const compte = (st, r) => {
    const s = ST[CH(r)], tot = Math.max(1, num(st.tot, TOT[r])), lit = clamp(num(st.lit, 1), 0, tot); if (r === 0) return Math.min(s.n, Math.round(lit)); if (r === 1) return Math.round(lit / tot * s.n);
    const N = [0, .060, .155, .27, 1], T = [0, TOT[1], TOT[2], TOT[3], TOT[4]]; T[r] = tot; for (let j = r - 1; j > 0; j--) T[j] = Math.min(T[j], T[j + 1] * .5);
    let i = 1; while (i < r && lit > T[i]) i++; return Math.round(s.n * lerp(N[i - 1], N[i], (lit - T[i - 1]) / Math.max(1, T[i] - T[i - 1])));
  };
  const vise = (s, st, r, saut) => {
    const nb = compte(st, r), or = r === 0 && st.ordre && st.ordre.length ? st.ordre : null; let av = 0, ch = 0;
    s.vap.fill(0); /* réutilisé comme « allumé voulu » */
    if (or) { for (let i = 0; i < nb && i < or.length; i++) { const k = or[i]; if (k >= 0 && k < s.n && !s.vap[k]) { s.vap[k] = 1; av++; } } if (nb > 0 && !s.vap[0]) { s.vap[0] = 1; av++; const k = or[Math.min(nb, or.length) - 1]; if (av > nb && k > 0) { s.vap[k] = 0; av--; } } for (let i = 0; av < nb && i < s.n; i++) if (!s.vap[i]) { s.vap[i] = 1; av++; } }
    else { for (let i = 0; i < nb; i++) s.vap[i] = 1; av = nb; }
    for (let i = 0; i < s.n; i++) if (s.vap[i] && !s.on[i]) ch++;
    const et = ch > 1 ? Math.min(1.6, .10 * Math.pow(ch, .55)) : 0; /* un lot s'allume en grappillant, jamais d'un bloc */
    for (let i = 0; i < s.n; i++) if (s.vap[i] !== s.on[i]) { s.on[i] = s.vap[i]; if (s.on[i]) s.age[i] = -et * ((i * .61803 + s.stat[i * 4 + 3]) % 1); s.bouge = true; }
    if (saut) for (let i = 0; i < s.n; i++) { s.age[i] = 9; s.amp[i] = s.on[i] ? 1 : 0; s.bouge = true; }
    s.nb = av;
  };
  /* pannes : le centre est figé à la première image de chaque panne, puis on éteint ses plus proches voisins */
  const pannes = (s, st, r) => {
    const l = Array.isArray(st.pannes) ? st.pannes : []; let sig = r + ':' + (l.length ? s.nb : 0); for (const p of l) if (p) sig += '|' + num(p.x, 0).toFixed(5) + ',' + num(p.k, 0).toFixed(3); if (sig === s.sig) return; s.sig = sig;
    const av = s.pn.slice(); s.pn.fill(0); const nv = [], vivant = new Set(); let id = [];
    if (l.length) for (let i = 0; i < s.n; i++) if (s.on[i]) id.push(i);
    l.forEach((p, j) => {
      if (!p || !id.length || j > 7) return; const cle = r + '/' + num(p.x, 0).toFixed(5); vivant.add(cle); let c = pan.get(cle);
      if (!c) { let a = id[Math.min(id.length - 1, Math.floor(clamp(num(p.x, 0), 0, 1) * id.length))]; if (a === 0 && id.length > 1) a = id[1]; pan.set(cle, c = { a, al: 0 }); }
      const x = s.x[c.a], y = s.y[c.a], m = Math.max(1, Math.round(clamp(num(p.k, .05), 0, 1) * id.length));
      const pr = id.map(i => [(s.x[i] - x) ** 2 + ((s.y[i] - y) * 4 / 3) ** 2, i]).sort((A, B) => A[0] - B[0]); let n = 0, cx = 0, cy = 0;
      for (const [, i] of pr) { if (n >= m) break; if (r === 0 && i === 0 && id.length > 1) continue; s.pn[i] = 1; n++; if (n <= 60) { cx += s.x[i]; cy += s.y[i]; } }
      const q = Math.min(n, 60) || 1; if (c.x === undefined) { c.x = cx / q; c.y = cy / q; } c.i = j; nv.push(c);
    });
    for (const k of pan.keys()) if (!vivant.has(k)) pan.delete(k);
    for (let i = 0; i < s.n; i++) if (av[i] !== s.pn[i]) { s.bouge = true; if (!s.pn[i]) s.age[i] = -.7 * s.stat[i * 4 + 3]; }
    rings = nv;
  };
  /* montée du filament : 400 ms, 15 % de dépassement */
  const monte = a => { if (a <= 0) return 0; if (a >= .4) return 1; const x = a / .4 - 1; return 1 + 3.16 * x * x * x + 2.16 * x * x; };
  const anime = (s, dt, eau, ap, saut) => {
    if (s.alt) for (let i = 0; i < s.n; i++) { /* noyée : hystérésis de 40 cm */
      const nd = i && eau > 1 && eau >= s.alt[i] - (s.nd[i] ? .4 : 0) ? 1 : 0; if (nd !== s.nd[i]) { s.nd[i] = nd; s.bouge = true; if (!nd) s.age[i] = 0; }
    }
    const kA = 1 - Math.exp(-dt / .35); let ac = 0;
    if (ap || s.apv) { s.vap.fill(0); let q = 0; if (ap) for (const i of ap) if (i >= 0 && i < s.n && !s.on[i]) s.vap[i] = 1; for (let i = 0; i < s.n; i++) { const d = s.vap[i] - s.ap[i]; if (d) { s.ap[i] = Math.abs(d) < .01 || saut ? s.vap[i] : s.ap[i] + d * kA; ac = 1; } if (s.ap[i]) q = 1; } s.apv = q; }
    if (!s.bouge && !ac && !s.sale) return false; let en = false;
    const kM = Math.exp(-dt / .085), kP = Math.exp(-dt / .13);
    for (let i = 0; i < s.n; i++) {
      let a = s.amp[i], ec = 0; const vif = s.on[i] && !s.pn[i] && !s.nd[i];
      if (vif) { if (s.age[i] < 2.4) { const g = s.age[i] += dt; a = Math.max(monte(g), a > 1 || g > .18 ? 0 : a * kP); if (g > 0 && !V.calme) ec = Math.min(1, g / .22) * Math.exp(-g / .55) * 1.25; en = true; } else a = 1; }
      else if (a > 0) { a *= s.nd[i] ? kM : kP; if (a < .004) a = 0; else en = true; s.age[i] = Math.min(s.age[i], 0); }
      if (saut) { a = vif ? 1 : 0; s.age[i] = 9; }
      s.amp[i] = a; s.dyn[i * 2] = !i && eau > 1 ? a * (1 - sst(0, 3.5, eau - s.alt[0])) : a; /* l'école : sa lueur passe sous l'eau, dans le fond */ s.dyn[i * 2 + 1] = ec > .004 ? -ec : s.ap[i] * (1 - Math.min(1, a * 2));
    }
    s.bouge = en || (s.alt && eau > 1 && eau < s.alt[0] + 5); return true;
  };

  /* ---------- cadrage ---------- */
  const cadre = (st, r, A) => {
    const plein = Math.min(1, A / .75), Hv = W => .75 * W / A;
    if (r > 0) { const F = [null, [.52, .86, .815], [.475, .43, .85], [.49, .62, .853], [.5, 1, .872]][r], W = Math.min(F[1], plein), H = Hv(W), yb = Math.min(F[2] + (H > .8 ? (H - .8) * .8 : 0), r === 4 ? .46 + H : 1, 1); return { x: F[0], y: yb - H / 2, W }; }
    /* village : le champ s'ouvre lentement à mesure que les lumières gagnent */
    const s = ST[0], sig = s.nb + (s.sg0 || ''); if (cad.sig !== sig) {
      cad.sig = sig; const X = [mill[0], school.x], Y = [mill[1], school.y]; for (let i = 0; i < s.n; i++) if (s.on[i]) { X.push(s.x[i]); Y.push(s.y[i]); } X.sort((a, b) => a - b); Y.sort((a, b) => a - b);
      const p = (T, k) => T[Math.round((T.length - 1) * k)], m = X.length > 30 ? .05 : 0; cad.x0 = p(X, m); cad.x1 = p(X, 1 - m); cad.y0 = p(Y, m); cad.y1 = p(Y, 1 - m); cad.f = Math.sqrt(clamp(s.nb / s.n, 0, 1));
    }
    let W = Math.max(lerp(.50, .74, cad.f), (cad.x1 - cad.x0) * 1.22 + .05, ((cad.y1 - cad.y0) * 1.25 + .05) * A / .75), x = lerp((cad.x0 + cad.x1) / 2, .41, .5), y = lerp((cad.y0 + cad.y1) / 2, .54, .5);
    const e = sst(494, 545, S.eau); if (e > 0) { W = lerp(W, 1, e); y = lerp(y, .47, e); } W = Math.min(W, plein); return { x, y, W };
  };
  const borne = (c, A) => { const H = .75 * c.W / A; c.x = c.W >= 1 ? .5 : clamp(c.x, c.W / 2, 1 - c.W / 2); c.y = H >= 1 ? .5 : clamp(c.y, H / 2, 1 - H / 2); return c; };
  const camera = (st, r, dt, saut) => {
    const A = V.w / V.h; if (Math.abs(A - asp) > .004) { asp = A; tAsp = 1.2; } tAsp -= dt;
    const c = borne(cadre(st, r, A), A), chg = r !== reach;
    if (saut || !base) base = c; else if (chg) base = c; else { const tau = tAsp > 0 ? .22 : 3.2; base = { x: vers(base.x, c.x, dt, tau), y: vers(base.y, c.y, dt, tau), W: vers(base.W, c.W, dt, tau) }; }
    const kz = saut ? 1e-4 : .14; S.zoom = vers(S.zoom, clamp(num(st.zoom, 1), .5, 4), dt, kz); S.pan = vers(S.pan, clamp(num(st.pan, 0), -1, 1), dt, kz); S.panx = vers(S.panx, clamp(num(st.panx, 0), -1, 1), dt, kz);
    const z = { x: base.x, y: base.y, W: Math.min(base.W / S.zoom, 1, A / .75) }, H = .75 * z.W / A; borne(z, A); const gl2 = (o, p, h) => p < 0 ? lerp(o, h / 2, -p) : lerp(o, 1 - h / 2, p); z.y = gl2(z.y, S.pan, Math.min(H, 1)); z.x = gl2(z.x, S.panx, z.W); borne(z, A);
    const L = LAY[CH(r)], v = { x: L.x + z.x * L.w, y: L.y + z.y * L.w, w: z.W * L.w };
    if (saut || !cam) { cam = v; tr = null; } else {
      if (chg && V.calme) S.voile = 1;
      if (chg && Math.abs(CH(r) - CH(reach)) > 1) { const q = ST[1]; q.on.fill(1); q.amp.fill(1); q.age.fill(9); for (let i = 0; i < q.n; i++) q.dyn[i * 2] = 1; q.sale = true; } /* la vallée, traversée au passage */
      if (chg) tr = { k: 0, d: V.calme ? .01 : 2.5 + .4 * Math.max(0, Math.abs(r - reach) - 1), f: cam };
      if (tr) {
        tr.k = Math.min(1, tr.k + dt / tr.d); const k = tr.k, e = k * k * k * (k * (k * 6 - 15) + 10), f = tr.f, w = Math.exp(lerp(Math.log(f.w), Math.log(v.w), e)), dw = v.w - f.w, g = Math.abs(dw) > .02 * f.w ? (w - f.w) / dw : e;
        cam = { x: lerp(f.x, v.x, g), y: lerp(f.y, v.y, g), w }; if (tr.k >= 1) tr = null;
      } else cam = v;
    }
    reach = r;
  };
  const aff = k => { const L = LAY[k], h = .75 * cam.w / (V.w / V.h); return [(cam.x - cam.w / 2 - L.x) / L.w, (cam.y - h / 2 - L.y) / L.w, cam.w / L.w, h / L.w]; };
  const couvre = a => a[0] >= -.0005 && a[1] >= -.0005 && a[0] + a[2] <= 1.0005 && a[1] + a[3] <= 1.0005;

  /* ---------- dessin ---------- */
  const points = (gl, pr, k, A, al, st, t, halo) => {
    const s = ST[k], u = pr.u, dpr = V.dpr, z = k === 0 ? LAY[0].w / cam.w : 1, ec = k === 0 ? Math.min(1.12, Math.pow(Math.max(z, .02) * .62, .30)) * (z < .5 ? Math.pow(z * 2, .45) : 1) : reach >= 3 ? .86 : 1;
    gl.useProgram(pr.p); gl.uniform4fv(u.uA, A); gl.uniform2f(u.uR, halo ? fb.w : V.w, halo ? fb.h : V.h); const src = k === 0 ? mill : k === 1 ? D.vallee.home : D.region.home;
    gl.uniform2f(u.uSrc, src[0], src[1]); gl.uniform1f(u.uDst, k === 0 ? .38 : 1); gl.uniform1f(u.uPx, (halo ? dpr * fb.w / V.w : dpr) * ec);
    const ta = k === 0 ? (halo ? 24 : 7.5) : halo ? 8.5 : 4.2; gl.uniform1f(u.uTa, ta); gl.uniform1f(u.uLo, ta); gl.uniform1f(u.uHl, k === 0 ? 0 : 1);
    gl.uniform1f(u.uServ, S.serv); gl.uniform1f(u.uChoc, S.choc); gl.uniform1f(u.uTm, t % 3600); gl.uniform1f(u.uFl, V.calme ? 0 : 1); gl.uniform1f(u.uAl, al * (1 - .90 * S.jour)); if (halo) gl.uniform1f(u.uIk, 1 / fb.k);
    gl.bindVertexArray(s.vao); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, s.n); gl.bindVertexArray(null);
  };
  const draw = (gl, st, t, dt) => {
    if (!P) { if (!globalThis.DATA) return; init(gl); if (!P) return; } st = st || {};
    let r = clamp(Math.floor(num(st.reach, 0)), 0, 4), tenu = false; const saut = neuf || !cam; neuf = false;
    if (!saut && r !== reach) { let ok = true; for (let i = Math.min(CH(r), CH(reach)); i <= Math.max(CH(r), CH(reach)); i++) ok = !!V.tex(FS[i], MIP) && ok; if (!ok) { r = reach; tenu = true; } } /* on garde la vue tant que la photo suivante n'est pas là */
    const k = CH(r);
    /* grandeurs lissées */
    const li = (n, v, tau) => { S[n] = saut ? v : vers(S[n], v, dt, tau); if (Math.abs(S[n] - v) < 1e-4) S[n] = v; };
    li('serv', clamp(num(st.serv, 1), 0, 1.15), .22); li('choc', clamp(num(st.choc, 0), 0, 1), .06); li('jour', clamp(num(st.jour, 0), 0, 1), .30);
    const m = st.mois === undefined || !isFinite(st.mois) ? 6 : (st.mois % 12 + 12) % 12, mh = m > 6 ? m - 12 : m; /* −6..6, 0 = 1er janvier */
    li('neige', sst(-1.3, -.2, mh) * (1 - sst(2.2, 3.4, mh)), 1.6); li('brume', sst(8.6, 9.6, m) * (1 - sst(11, 12, m)), 1.6);
    const ev = num(st.eau, 0), sec = school.alt - SEC; if (saut || !S.eau) S.eau = saut && ev > 0 ? ev : S.eau || sec; S.eau = vers(S.eau, ev > 0 ? Math.max(ev, sec) : sec, dt, .38); const eau = S.eau > sec + .15 ? S.eau : 0;
    const lim = Math.max(0, num(st.limite, 0)); if (lim > 0) S.lim = saut || S.limA < .02 ? lim : vers(S.lim, lim, dt, .35); li('limA', lim > 0 && r === 0 ? 1 : 0, .3);
    /* points */
    const s = ST[k], ent = !s.vu || saut; if (!saut && CH(reach) !== k && reach >= 0) s.vu = false; const sn = ent || !s.vu; s.vu = true;
    if (!tenu) vise(s, st, r, sn); pannes(s, st, r); if (anime(s, dt, r === 0 ? eau : 0, r === 0 && st.appel && st.appel.length ? st.appel : null, sn)) s.sale = true;
    camera(st, r, dt, saut);
    for (const q of ST) if (q.sale) { gl.bindBuffer(gl.ARRAY_BUFFER, q.bd); gl.bufferSubData(gl.ARRAY_BUFFER, 0, q.dyn); q.sale = false; }
    /* poids des couches selon la hauteur de vue */
    const lnS = Math.log(cam.w / LAY[0].w), lnV = Math.log(cam.w / LAY[1].w), aS = 1 - sst(.8, 2.6, lnS), aV = 1 - sst(.02, .42, lnV), pS = 1 - sst(1.1, 2.8, lnS), pV = (1 - pS) * aV, pR = 1 - aV;
    const A = [aff(0), aff(1), aff(2)], cS = couvre(A[0]) && aS > .999, cV = couvre(A[1]) && aV > .999;
    const T = FS.map((f, i) => (i === 0 ? aS > 0 || tr && lnS < 4 : i === 1 ? aV > 0 && !cS : !cS && !cV) || i === k ? V.tex(f, MIP) : null);
    if (!saut && !tr && r < 2 && t > 4) V.tex(FS[k + 1], MIP); /* la suivante d'avance */
    const TJ = S.jour > 0 || num(st.jour, 0) > 0 ? V.tex(FJ, MIP) : null;
    tamp();
    /* 1. lumière répandue */
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb.f); gl.viewport(0, 0, fb.w, fb.h); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    const al = [pS, pV, pR]; for (let i = 0; i < 3; i++) if (al[i] > .004) points(gl, P.h, i, A[i], al[i], st, t, true);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, V.w, V.h);
    /* 2. photos, de la plus large à la plus proche */
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE);
    const fond = (pr, i, a, bords) => { gl.useProgram(pr.p); const u = pr.u; V.bind(0, T[i], u.uT); V.bind(1, tx.n, u.uN); V.bind(2, fb.t, u.uL); gl.uniform4fv(u.uA, A[i]); if (u.uR) gl.uniform2f(u.uR, V.w, V.h); gl.uniform1f(u.uAl, a); gl.uniform1f(u.uK, fb.k); gl.uniform1f(u.uTm, V.calme ? 40 : t % 7200); gl.uniform1f(u.uV, bords ? 1 : 0); gl.uniform1f(u.uNe, S.neige); if (u.uMg) gl.uniform1f(u.uMg, V.w / (A[i][2] * 1200)); return u; };
    const nuee = Math.exp(-Math.pow((lnS - 2.0) / .75, 2)) * .62;
    for (const i of [2, 1]) if (T[i] && (i === 2 ? !cS && !cV : !cS && aV > 0)) { const u = fond(P.l, i, i === 2 ? 1 : aV, i === 1 && !cV), pay = i === 1 && T[0] ? sst(1.6, 4, V.w / (A[1][2] * 1200)) : 0; V.bind(3, T[0] || T[i], u.uP); gl.uniform1f(u.uDe, pay); gl.uniform4f(u.uS, .5 - KS / 2, D.vallee.home[1] - KS / 2, KS, 0); const h = i === 2 ? D.region.home : D.vallee.home; gl.uniform2f(u.uH, h[0], h[1]); gl.uniform1f(u.uNu, i === 1 && tr ? nuee : 0); gl.uniform1f(u.uRg, i === 2 ? 1 : 0); V.quad(); }
    if (T[0] && aS > 0) {
      const u = fond(P.s, 0, aS, !cS); V.bind(3, tx.d, u.uD); V.bind(4, TJ || T[0], u.uJ); gl.uniform1f(u.uE, eau); gl.uniform1f(u.uBr, S.brume); gl.uniform1f(u.uJo, TJ ? S.jour : 0);
      gl.uniform2f(u.uC, .665, .285 * 4 / 3); gl.uniform1f(u.uDp, V.dpr); gl.uniform2f(u.uMo, mill[0], mill[1]); gl.uniform3f(u.uEc, school.x, school.y, school.alt); gl.uniform1f(u.uEcl, ST[0].on[0] || eau ? 1 - .72 * S.jour : 0); gl.uniform1f(u.uLA, S.limA); gl.uniform1f(u.uLi, S.lim * V.h / V.dpr / A[0][3]); V.quad();
    }
    /* 3. fenêtres : fondu « écran », jamais brûlé d'un coup */
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_COLOR); for (let i = 0; i < 3; i++) if (al[i] > .004) points(gl, P.c, i, A[i], al[i], st, t, false);
    /* 4. pannes */
    if (rings.length && S.jour < .9) {
      gl.useProgram(P.b.p); gl.bindVertexArray(tx.vq); const u = P.b.u; gl.uniform2f(u.uQ, 2 * V.dpr / V.w, 2 * V.dpr / V.h); gl.uniform1f(u.uPs, V.calme ? .6 : .5 + .5 * Math.sin(t * 4.1));
      for (const c of rings) { c.al = vers(c.al, 1, dt, .25); const a = A[k]; gl.uniform4f(u.uP, (c.x - a[0]) / a[2] * 2 - 1, 1 - (c.y - a[1]) / a[3] * 2, 20, c.al * (tr ? tr.k : 1) * (1 - S.jour)); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); } gl.bindVertexArray(null);
    }
    /* fondu d'entrée et de sortie de scène */
    S.voile = S.voile > .004 ? S.voile * Math.exp(-dt / .3) : 0; const vf = clamp(V.fade, 0, 1) * (1 - S.voile);
    if (vf < .999) { gl.blendColor(0, 0, 0, vf); gl.blendFunc(gl.ZERO, gl.CONSTANT_ALPHA); gl.useProgram(P.v.p); V.quad(); }
    gl.disable(gl.BLEND); gl.activeTexture(gl.TEXTURE0);
  };

  /* ---------- toucher ---------- */
  const px = (k, x, y) => { const a = aff(k); return { x: (x - a[0]) / a[2] * V.cw, y: (y - a[1]) / a[3] * V.ch }; };
  const pos = (i, st) => { if (!D || !cam) return null; const k = CH(clamp(Math.floor(num(st && st.reach, 0)), 0, 4)), s = ST[k]; return i >= 0 && i < s.n ? px(k, s.x[i], s.y[i]) : null; };
  const pick = (x, y, st) => {
    if (!D || !cam) return null; const k = CH(clamp(Math.floor(num(st && st.reach, 0)), 0, 4)), s = ST[k]; let b = 34 * 34, r = null;
    for (const c of rings) { const p = px(k, c.x, c.y), d = (p.x - x) ** 2 + (p.y - y) ** 2; if (d < b) { b = d; r = { type: 'panne', i: c.i }; } } if (r) return r;
    if (k) return null; b = 30 * 30; for (let i = 0; i < s.n; i++) { const p = px(0, s.x[i], s.y[i]), d = (p.x - x) ** 2 + (p.y - y) ** 2; if (d < b) { b = d; r = { type: 'maison', i, allume: !!(s.on[i] && !s.nd[i]) }; } } return r;
  };

  V.scenes.carte = {
    get tex() { const r = clamp(Math.floor(num(V.st && V.st.reach, 0)), 0, 4); return [[FS[CH(r)], MIP]]; },
    init, draw, pick, pos, free
  };
})();
