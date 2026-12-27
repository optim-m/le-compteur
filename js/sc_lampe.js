/* Scène « lampe » : l'ampoule de Mlle Rouch (prologue, acte V, fin). Deux photos + filament recalculé (température → couleur, éclat, halo). */
(function () {
  'use strict';
  const ON = 'img/lampe_on.jpg', OFF = 'img/lampe_off.jpg', IW = 1080, IH = 1440;
  /* relevés sur l'image, en 1/10 px : axe du filament (x,y…), demi-largeur du verre (tous les 4 px depuis y = 396) ; douille (px, depuis y = 160) */
  const FIL = [5138,5668,5118,5744,5096,5819,5076,5894,5053,5969,5032,6045,5012,6120,4987,6194,4962,6268,4934,6341,4907,6415,4882,6489,4861,6565,4853,6642,4850,6720,4851,6798,4855,6877,4865,6954,4880,7031,4903,7106,4934,7177,4973,7245,5019,7309,5069,7368,5124,7424,5184,7474,5250,7516,5324,7539,5402,7545,5478,7527,5544,7486,5613,7450,5662,7392,5689,7319,5714,7245,5732,7169,5739,7091,5735,7013,5716,6938,5683,6867,5639,6802,5590,6741,5532,6688,5465,6648,5390,6628,5312,6630,5238,6653,5172,6695,5121,6754,5085,6823,5060,6898,5051,6975,5054,7053,5076,7128,5110,7198,5153,7263,5202,7324,5257,7380,5318,7428,5389,7462,5465,7479,5542,7485,5612,7450,5680,7414,5744,7370,5794,7310,5838,7245,5875,7177,5907,7105,5930,7031,5942,6953,5947,6875,5946,6797,5943,6719,5936,6641,5924,6564,5906,6488,5883,6413,5856,6340,5827,6267,5802,6193,5778,6118,5757,6043,5735,5968,5714,5893,5691,5818,5670,5742,5645,5668];
  const VER = [604,607,610,618,605,611,619,631,640,650,661,672,683,697,707,724,738,751,763,775,789,802,815,829,844,859,875,891,908,925,942,958,973,988,1006,1023,1042,1056,1073,1088,1101,1114,1124,1135,1145,1155,1164,1171,1178,1190,1200,1212,1221,1230,1238,1244,1249,1254,1258,1262,1266,1270,1274,1278,1281,1283,1283,1284,1285,1286,1285,1283,1278,1275,1271,1268,1264,1257,1250,1243,1236,1228,1220,1214,1207,1196,1184,1172,1160,1148,1132,1115,1097,1079,1058,1039,1016,992,964,936,903,867,825,778,727,670,606,533,448,363,283,214,167,137,118,105,94,83,73,61,46,27,0];
  const DOU = [22,22,24,26,27,29,32,35,38,42,46,50,54,57,59,60,62,63,64,66,66,66,67,67,67,72,73,72,72,71,71,68,67,70,72,67,67,67,67,67,67,69,72,74,74,73,73,73,69,66,66,66,65,64,64,63,62];
  /* fenêtres des textures calculées (px image) */
  const CX = 455, CY = 535, CW = 170, CH = 250;            /* distance au fil */
  const HX = 300, HY = 440, HW = 480, HN = 160;            /* halo */
  let P = null, S = null, tFil, tHalo, tProf, tCrepi, tGivre, bEt, NE = 0, s = null;

  const FS = V.GLSL + `
in vec2 v; out vec4 o;
uniform sampler2D uOn,uOff,uFil,uHalo,uProf,uCrepi,uGivre;
uniform vec2 uC,uR; uniform float uS,uT,uNuit,uG,uTime,uAmb;
const vec2 F=vec2(540.,690.);
/* corps noir, rouge = 1, température « vue par l'appareil » */
vec3 bb(float t){ t*=.001; return vec3(1., max(.004+.03*t*t*step(t,1.), .21*t-.17+.0*t), .135*pow(max(0.,t-1.9),1.12)); }
float flux(float t){ return pow(max(t,0.),7.5); }
vec3 lin(vec3 c){ return c*c*(c*.305306+.682171)+c*.012523; }
vec3 enc(vec3 c){ c=max(c,0.); return mix(c*12.92, 1.055*pow(c,vec3(.41667))-.055, step(.0031308,c)); }
void main(){
  vec2 fc=gl_FragCoord.xy, q=uC+vec2(fc.x-uR.x*.5, uR.y*.5-fc.y)/uS, uv=q/vec2(1080.,1440.);
  vec3 on=lin(texture(uOn,uv).rgb), off=lin(texture(uOff,uv).rgb);
  float L=flux(uT); vec3 tn=bb(3000.*pow(uT,1.7))/bb(3000.), tw=mix(bb(3000.*pow(uT,1.15))/bb(3000.),tn,.2);
  vec3 pr=texture(uProf,vec2((q.y*.25+.5)/360.,.5)).rgb;
  float dx=abs(q.x-540.), aa=.75/uS;
  float glass=(1.-smoothstep(pr.r-aa,pr.r+aa,dx))*step(388.,q.y)*step(q.y,884.);
  float sock=(1.-smoothstep(pr.g-aa,pr.g+aa,dx))*step(q.y,395.); sock=max(sock, step(610.,q.x)*step(q.x,663.)*step(264.,q.y)*step(q.y,287.));
  /* crépi : relief fin éclairé en lumière rasante depuis la lampe */
  vec2 rl=q-F; float r=length(rl); vec2 rd=rl/max(r,1.);
  vec3 c1=texture(uCrepi,q/430.).rgb, c2=texture(uCrepi,(q.yx*vec2(1.,-1.)+77.)/171.).rgb;
  vec2 gr=(c1.xy-.5)*1.1+(c2.xy-.5)*.55; float wallm=(1.-sock)*smoothstep(81.,86.,q.y)*step(18.,dx+step(165.,q.y)*99.);
  float ras=r/sqrt(r*r+90000.), rel=dot(gr,-rd)*ras;
  vec3 wb=lin(textureLod(uOn,uv,5.).rgb);
  float refl=glass*smoothstep(1.25,1.9,on.g/max(wb.g,.02)); on*=1.+.8*refl;
  float det=1.+wallm*(1.-refl)*(rel*1.7+(c1.z-.5)*.26)*mix(1.,.75,glass);
  float hal=1./(1.+pow(r/400.,2.));
  vec3 lit=on*mix(vec3(1.),vec3(1.08,.97,.84),wallm*(1.-refl))*mix(tn,tw,wallm*(1.-refl))*L*max(det,.12)*mix(1.,.40+.98*hal,wallm);
  float vit=glass*smoothstep(.05,.16,off.b); vec3 amb=off*uAmb*max(1.+wallm*(1.-vit)*((gr.x*.9+gr.y*1.1)+(c1.z-.5)*.3),0.)*mix(vec3(1.),vec3(.9,.98,1.14)*(.45+.75/(1.+pow(r/520.,2.))),wallm*(1.-vit));
  vec3 base=amb+lit;
  /* noir absolu : ne restent que le verre, ses reflets et le bas de la douille */
  const vec3 Y=vec3(.3,.59,.11); float yo=dot(on,Y); vec3 gl=on*smoothstep(.10,.62,1.-dot(wb,Y)*1.10/max(yo,.001))*glass*.95*(1.-smoothstep(33.,39.,dx)*(1.-smoothstep(425.,475.,q.y)));
  float n=dx/max(pr.r,1.), rim=pow(min(n,1.),18.)*glass*(1.-smoothstep(860.,884.,q.y)*.4);
  gl+=vec3(1.,.44,.14)*rim*(.050+.08*exp(-pow((q.y-690.)/130.,2.)))*(.7+.6*c1.z);
  gl*=smoothstep(388.,404.,q.y);
  vec3 dk=(gl+on*sock*(1.-glass)*1.2*smoothstep(250.,392.,q.y))*tn*L;
  base=mix(base,dk,uNuit);
  /* filament : bouts plus froids, légères inégalités du carbone */
  vec2 fu=(q-vec2(${CX}.,${CY}.))/vec2(${CW}.,${CH}.); vec2 fi=(fu.x>0.&&fu.y>0.&&fu.x<1.&&fu.y<1.)?texture(uFil,fu).rg:vec2(99.,0.);
  float tl=uT*fi.g, Lf=flux(tl); float cov=1.-smoothstep(2.5-aa,2.5+aa,fi.r);
  vec3 ec=bb(3000.*pow(tl,1.7)); ec.b=max(ec.b,.008); float I=Lf*46.;
  vec3 em=pow(ec,vec3(1./(1.+3.6*I/(I+13.))))*min(I*.8,1.02+I*.036)*mix(.62,1.,sqrt(max(0.,1.-fi.r*fi.r/8.4))); /* la surexposition blanchit : braise, orange, or, crème */
  base=mix(base,em+base*.25,cov*smoothstep(.0,.0002,Lf));
  /* halo de l'œil et du verre, additif */
  vec2 hu=(q-vec2(${HX}.,${HY}.))/${HW}.; vec4 h=(hu.x>0.&&hu.y>0.&&hu.x<1.&&hu.y<1.)?texture(uHalo,hu):vec4(0.);
  vec3 hc=bb(3000.*pow(uT,1.7))*L;
  base+=hc*vec3(1.,1.15,1.3)*(h.r*3.2+h.g*.62)+hc*mix(1.,.45,uNuit)*(.10/(1.+pow(r/120.,2.))*mix(1.,exp(-r/260.),uNuit)+.022*exp(-r/300.)*(1.-uNuit));
  /* givre : poudre fine et fougères qui avancent depuis les bords, puis sur le verre */
  if(uG>.002){
    vec2 g=vec2(fc.x,uR.y-fc.y)/uR.x; float asp=uR.y/uR.x, ed=min(min(g.x,1.-g.x),min(g.y,asp-g.y));
    vec2 ld=normalize(vec2(q.x-540.,q.y-690.)+.001)*.0022;
    float m=smoothstep(asp*.5-.12,asp*.5+.12,g.y+(noise(g*9.)-.5)*.2);
    float ha=max(asp,1.6); vec2 a1=vec2(g.x,g.y/ha), a2=vec2(g.x,1.-(asp-g.y)/ha);
    vec4 f=mix(texture(uGivre,a1),texture(uGivre,a2),m); float fp=mix(texture(uGivre,a1-ld).r,texture(uGivre,a2-ld).r,m);
    vec2 fb=mix(textureLod(uGivre,a1,4.2).rg,textureLod(uGivre,a2,4.2).rg,m); float gn=c2.z, fin=noise(q*.42)*.6+noise(q*.13+40.)*.4, th=1.-uG, rv=smoothstep(th,th+.10,f.g);
    float pd=smoothstep(uG*.30+.03,uG*.30-.22,ed+(noise(g*5.)-.5)*.10+(fin-.5)*.05)*smoothstep(0.,.25,uG); pd*=pd;
    float mat=(1.-.92*glass)*(1.-.35*sock), bo=smoothstep(.02,.40,fb.r)*smoothstep(th*.6,th*.6+.16,fb.g), fr=clamp(f.r*rv*.95+bo*.30+pd*(.13+.22*fin),0.,1.)*mat;
    float em1=clamp((f.r-fp)*rv,-.25,1.);
    vec3 warm=vec3(1.,.83,.64)*mix(vec3(1.),tw,.5)*L, cold=vec3(.62,.78,1.)*uAmb;
    vec3 ice=cold*.030*(1.-uNuit*.55)+warm*(.10+.62/(1.+pow(r/360.,2.)));
    float sp=smoothstep(.985,1.,hash(floor(q*.7)))*smoothstep(.4,.8,f.r*rv+pd*.4);
    base=mix(base,base*.45+ice*(.34+1.25*f.r*rv+em1*.6+1.8*sp),fr*.94);
    /* le verre : le froid descend de la douille et remonte de la pointe, le filament garde sa fenêtre */
    float gy=(q.y-392.)/490., wx=clamp((q.x-540.)/max(pr.r,1.),-.999,.999); vec2 w1=vec2(.5+asin(wx)*.24,gy*.34), w2=vec2(.42+asin(wx)*.24,1.-(1.-gy)*.34);
    float mm=smoothstep(.45,.75,gy); vec4 f2=mix(texture(uGivre,w1),texture(uGivre,w2),mm); float fq=mix(texture(uGivre,w1+vec2(0.,-.002)).r,texture(uGivre,w2+vec2(0.,.002)).r,mm);
    float ht=exp(-pow(length((q-vec2(540.,690.))/vec2(1.,1.3))/74.,2.)), dc=min(gy*.9,(1.-gy)*1.5);
    float cv=smoothstep(0.,.30,uG*.95-dc-ht*.55+(f2.r-.35)*.30+(gn-.5)*.18)*glass;
    float gv=cv*clamp(.20+.75*f2.r+.25*smoothstep(.45,.8,gn)+.35*pow(abs(wx),6.),0.,1.);
    vec3 ig=cold*.045*(1.-uNuit*.55)+warm*(.16+1.1*h.g+.12*pow(abs(wx),4.));
    base=mix(base,base*.40+ig*(.6+.7*f2.r+(f2.r-fq)*1.6),clamp(gv,0.,.9)*(1.-cov));
  }
  /* épaule douce : intact sous .55 */
  vec3 x=max(base-.55,0.); base=min(base,.55)+.45*(1.-exp(-x/.45));
  o=vec4(dither(enc(base),fc+fract(uTime)*61.),1.);
}`;

  /* étoiles : a = (x, y, éclat, graine) ; s'éteignent par ordre de graine, les dernières sont rouges */
  const VE = `
in vec4 a; uniform sampler2D uProf; uniform vec2 uC,uR; uniform float uS,uD,uDpr,uTime; out vec4 c;
void main(){
  float an=uTime*.0011, asp=uR.y/uR.x; vec2 p=mat2(cos(an),-sin(an),sin(an),cos(an))*a.xy; vec2 px=(p*1.3*max(asp,1.)*.5)*uR.x;
  float vis=smoothstep(a.w-.02,a.w+.03,uD*1.05);
  vec2 q=uC+px/uS; vec3 pr=texelFetch(uProf,ivec2(clamp(int(q.y*.25),0,359),0),0).rgb; float dx=abs(q.x-540.);
  if(dx<pr.g||(q.y<165.&&dx<18.)) vis=0.; if(q.y>396.&&dx<pr.r) vis*=.72;
  float e=a.z*vis; float vieux=1.-uD; float k=fract(a.w*57.3);
  vec3 col=mix(mix(vec3(1.,.80,.58),vec3(.70,.82,1.),k),vec3(1.,.42,.20),clamp(vieux*1.15*(.55+.45*fract(a.w*13.7)),0.,1.));
  float z=(1.15+1.5*pow(a.z,.8))*uDpr; c=vec4(col*e,z); gl_PointSize=z+1.; gl_Position=vec4(px.x*2./uR.x,-px.y*2./uR.y,0.,1.);
  if(vis<=0.) gl_Position=vec4(2.,2.,2.,1.);
}`;
  const FE = `in vec4 c; out vec4 o; void main(){ vec2 d=(gl_PointCoord-.5)*2.; float k=exp(-dot(d,d)*3.6)*(1.-smoothstep(.8,1.,dot(d,d))); o=vec4(c.rgb*k,1.); }`;

  /* ---------- textures calculées une fois ---------- */
  const f16 = (w, h, data, rep) => {
    const gl = V.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    if (data instanceof Float32Array) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.FLOAT, data);
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
    if (rep) gl.generateMipmap(gl.TEXTURE_2D);
    const wr = rep ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wr); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wr);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, rep ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); return t;
  };
  let seed = 1; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const filament = () => {
    const n = FIL.length / 2, X = [], Y = [], K = []; for (let i = 0; i < n; i++) { X.push(FIL[2 * i] / 10 + .5); Y.push(FIL[2 * i + 1] / 10 + .5); }
    /* température relative le long du fil : les attaches refroidissent les bouts */
    for (let i = 0; i < n; i++) { const e = Math.min(i, n - 1 - i) * 7.82; K.push((1 - .36 * Math.exp(-e / 26)) * (1 + .012 * Math.sin(i * 1.7) + .010 * Math.sin(i * .61 + 1))); }
    /* distance au fil : courbe lissée (Catmull-Rom), chaque petit segment ne touche que son voisinage */
    const d = new Float32Array(CW * CH * 4); for (let k = 0; k < d.length; k += 4) { d[k] = 64; d[k + 1] = 1; d[k + 3] = 1; }
    const cr = (A, i, t) => { const p1 = A[i], p2 = A[i + 1], p0 = i ? A[i - 1] : 2 * p1 - p2, p3 = i + 2 < n ? A[i + 2] : 2 * p2 - p1; return .5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t * t * t); };
    for (let i = 0; i < n - 1; i++) for (let m = 0; m < 4; m++) {
      const ax = cr(X, i, m / 4), ay = cr(Y, i, m / 4), ex = cr(X, i, (m + 1) / 4) - ax, ey = cr(Y, i, (m + 1) / 4) - ay, l2 = ex * ex + ey * ey;
      for (let y = Math.floor(ay - CY - 9); y < ay - CY + 9; y++) for (let x = Math.floor(ax - CX - 9); x < ax - CX + 9; x++) { if (x < 0 || y < 0 || x >= CW || y >= CH) continue;
        const px = CX + x + .5 - ax, py = CY + y + .5 - ay; let u = (px * ex + py * ey) / l2; u = u < 0 ? 0 : u > 1 ? 1 : u; const r = Math.hypot(px - ex * u, py - ey * u), k = (y * CW + x) * 4;
        if (r < d[k]) { d[k] = r; const w = (m + u) / 4; d[k + 1] = K[i] + (K[i + 1] - K[i]) * w; } }
    }
    tFil = f16(CW, CH, d);
    const h = new Float32Array(HN * HN * 4), st = HW / HN; for (let i = 0; i < n; i++) K[i] = Math.pow(K[i], 7.5) / n;
    for (let y = 0, k = 0; y < HN; y++) for (let x = 0; x < HN; x++, k += 4) {
      const px = HX + (x + .5) * st, py = HY + (y + .5) * st; let a = 0, b = 0;
      for (let i = 0; i < n; i++) { const r = (px - X[i]) * (px - X[i]) + (py - Y[i]) * (py - Y[i]); a += K[i] * Math.exp(-r / 110); b += K[i] / (1 + r / 900) / (1 + r / 9000); }
      const ex = Math.min(x, HN - 1 - x, y, HN - 1 - y) / (HN * .3), w = ex > 1 ? 1 : ex * ex * (3 - 2 * ex); h[k] = a * w * 3; h[k + 1] = b * w; h[k + 3] = 1;
    }
    tHalo = f16(HN, HN, h);
    const pr = new Float32Array(360 * 4), at = (T, u) => { if (u < 0) return 0; const i = Math.floor(u); return i >= T.length - 1 ? 0 : T[i] + (T[i + 1] - T[i]) * (u - i); };
    for (let i = 0; i < 360; i++) { const y = i * 4 + 0; pr[i * 4] = y < 396 && y > 380 ? 60 : at(VER, (y - 396) / 4) / 10; pr[i * 4 + 1] = y > 380 ? (y < 393 ? 63 : 0) : at(DOU, (y - 160) / 4); pr[i * 4 + 3] = 1; }
    tProf = f16(360, 1, pr);
  };
  /* crépi à la chaux, tuile sans raccord : rg = pente, b = teinte/grain */
  const crepi = () => {
    const N = 256, H = new Float32Array(N * N); seed = 4242;
    /* bosses et creux semés au hasard (aucune trame de grille), étirés dans le sens de la taloche */
    const seme = (r, a, d, el) => { const n = Math.round(N * N / (r * r) * d); for (let i = 0; i < n; i++) {
      const cx = rnd() * N, cy = rnd() * N, th = rnd() * 6.283, c = Math.cos(th), z = Math.sin(th), e = 1 + el * rnd(), q = r * (.6 + .8 * rnd()), R = Math.ceil(q * e), A = a * (rnd() < .5 ? -1 : 1) * (.4 + rnd()), X0 = Math.floor(cx), Y0 = Math.floor(cy);
      for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) { const dx = X0 + x - cx, dy = Y0 + y - cy, u = (dx * c + dy * z) / (q * e), w = (dy * c - dx * z) / q, k = 1 - u * u - w * w; if (k > 0) H[((Y0 + y + N) % N) * N + (X0 + x + N) % N] += A * k * k; } } };
    seme(30, .34, 1.1, .8); seme(14, .20, 1.1, 1.2); seme(7, .11, 1, 1.4); seme(3.4, .075, .8, 1); seme(1.7, .06, .6, .6);
    /* gravillons et trous */
    for (let i = 0; i < 170; i++) { const cx = rnd() * N, cy = rnd() * N, r = 1.2 + rnd() * rnd() * 4, a = (rnd() < .6 ? -1 : 1) * (.10 + .22 * rnd()), R = Math.ceil(r * 1.6);
      for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) { const d = (x * x + y * y) / (r * r); if (d < 2.5) H[((Math.floor(cy) + y + N) % N) * N + (Math.floor(cx) + x + N) % N] += a * Math.exp(-d * 1.8); } }
    let mn = 1e9, mx = -1e9; for (const z of H) { mn = Math.min(mn, z); mx = Math.max(mx, z); }
    const o = new Uint8Array(N * N * 4), B = v => Math.max(0, Math.min(255, Math.round(v)));
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const k = (y * N + x) * 4, h = (i, j) => H[((y + j + N) % N) * N + (x + i + N) % N];
      o[k] = B(127.5 + 255 * (h(1, 0) - h(-1, 0)) * 1.5); o[k + 1] = B(127.5 + 255 * (h(0, 1) - h(0, -1)) * 1.5); o[k + 2] = B(255 * (h(0, 0) - mn) / (mx - mn)); o[k + 3] = 255; }
    tCrepi = f16(N, N, o, true);
  };
  /* givre : croissance dendritique simulée. Des pointes de glace avancent depuis les bords, bourgeonnent à ~60° et s'arrêtent dès qu'elles
     rencontrent une autre branche. r = matière, g = précocité. Calculée seulement quand le froid vient. */
  const givre = () => {
    const W = 800, H = 1280, M = new Float32Array(W * H), P = new Float32Array(W * H), O = new Uint16Array(W * H), S = 520; seed = 777; let id = 0, tips = [];
    const pose = (x, y, m, t) => { const i = Math.floor(x - .5), j = Math.floor(y - .5), u = x - .5 - i, w = y - .5 - j; for (let b = 0; b < 2; b++) for (let a = 0; a < 2; a++) { const p = i + a, q = j + b; if (p < 0 || q < 0 || p >= W || q >= H) continue; const k = q * W + p, z = m * (a ? u : 1 - u) * (b ? w : 1 - w); if (z > .02) { M[k] = Math.max(M[k], Math.min(1, M[k] * .75 + z)); if (t > P[k]) P[k] = t; } } };
    const pousse = (x, y, a, n, vie, v, k, pa, t0, f) => { if (id < 65000) tips.push({ x, y, a, n, vie, v, k, pa, t0, f: f || .55 + .6 * rnd(), id: ++id, d: 0, s: 2 + rnd() * 4, c: (rnd() - .5) * (n ? .010 : .022) }); };
    for (let i = 0; i < 150; i++) { const e = rnd() * (W + H) * 2, a = (rnd() - .5) * 1.5, L = 50 + 95 * rnd() + (i % 6 === 0 ? 190 * rnd() : 0), k = .80 + .28 * rnd(), t = i < 60 ? rnd() * 90 : rnd() * 300, v = .8 + .5 * rnd();
      if (e < W) pousse(e, 0, Math.PI / 2 + a, 0, L, v, k, 0, t); else if (e < 2 * W) pousse(e - W, H - .01, -Math.PI / 2 + a, 0, L, v, k, 0, t); else if (e < 2 * W + H) pousse(0, e - 2 * W, a, 0, L, v, k, 0, t); else pousse(W - .01, e - 2 * W - H, Math.PI + a, 0, L, v, k, 0, t); }
    /* quelques germes isolés, en étoile, plus tardifs */
    for (let i = 0; i < 26; i++) { const g = rnd() < .5, d = 24 + 90 * rnd(), q = rnd(), x = g ? q * W : rnd() < .5 ? d : W - d, y = g ? (rnd() < .5 ? d : H - d) : q * H, a = rnd() * 6.28, L = 16 + 34 * rnd(), t = 90 + 230 * rnd(); for (let j = 0; j < 6; j++) pousse(x, y, a + j * 1.0472, 0, L * (.6 + .6 * rnd()), .6, 1.047, 0, t); }
    for (let s = 0; s < S; s++) { const N = tips; tips = []; const t = 1 - s / S;
      for (const p of N) { if (s < p.t0) { tips.push(p); continue; }
        p.a += p.c; const cx = Math.cos(p.a), cy = Math.sin(p.a); p.x += cx * p.v; p.y += cy * p.v; p.d += p.v;
        const i = Math.floor(p.x + cx * 1.3), j = Math.floor(p.y + cy * 1.3); if (i < 0 || j < 0 || i >= W || j >= H || p.d > p.vie) continue;
        const o = O[j * W + i]; if (o && o !== p.id && !(p.d < 3.2 && (o === p.pa || p.n === 0))) continue;
        const u = p.d / p.vie; O[Math.floor(p.y) * W + Math.floor(p.x)] = p.id; pose(p.x, p.y, p.f * (p.n === 0 ? 1.7 : p.n === 1 ? .95 : .50) * (1 - .55 * u), t);
        if (p.n < 2 && p.d > p.s) { p.s = p.d + (p.n ? 2.2 + 2.2 * rnd() * rnd() : 2.8 + 3 * rnd() * rnd()); const l = p.n ? 3 + 9 * rnd() : (10 + 60 * rnd() * rnd()) * (1 - u * .7); for (const g of [-1, 1]) if (rnd() < .94) pousse(p.x, p.y, p.a + g * p.k, p.n + 1, l, p.n ? .5 : .72, p.k * (.97 + .06 * rnd()), p.id, 0, p.f * (.75 + .4 * rnd())); }
        tips.push(p); } }
    const d = new Uint8Array(W * H * 4); for (let i = 0; i < W * H; i++) { d[i * 4] = 255 * M[i]; d[i * 4 + 1] = 255 * P[i]; d[i * 4 + 3] = 255; }
    tGivre = f16(W, H, d, true);
  };
  const etoiles = () => {
    seed = 31337; NE = 2600; const d = new Float32Array(NE * 4);
    for (let i = 0; i < NE; i++) { let x = (rnd() * 2 - 1) * 1.15, y = (rnd() * 2 - 1) * 1.15; if (i % 5 < 2) { const u = (rnd() * 2 - 1) * 1.3, w = (rnd() + rnd() + rnd() - 1.5) * .34; x = u * .74 - w * .67; y = u * .67 + w * .74; }
      const m = Math.min(1, .010 / Math.pow(rnd() + .008, 1.15)); d[i * 4] = x; d[i * 4 + 1] = y; d[i * 4 + 2] = .035 + .85 * m; d[i * 4 + 3] = .02 + .96 * rnd(); }
    bEt = V.buf(d);
  };

  /* flux demandé → température : l'exposant 1,4 allonge la phase où le fil rougeoie seul */
  const G5 = 1.4 / 7.5;
  const num = (x, d) => typeof x === 'number' && isFinite(x) ? x : d, cl = (x, a, b) => x < a ? a : x > b ? b : x;
  const cadre = (w, h, z) => { const k = Math.max(w / IW, h / IH) * z, hw = w / 2 / k, hh = h / 2 / k, f = cl((z - 1) / 1.4, 0, 1); return { k, x: cl(540, hw, IW - hw), y: cl(555 + 95 * f * f * (3 - 2 * f), hh, IH - hh) }; };

  V.scenes.lampe = {
    tex: [[ON, { mip: true }], OFF],
    init(gl) { P = V.prog(V.VS, FS); S = V.prog(VE, FE); tGivre = null; filament(); crepi(); etoiles(); s = null; },
    draw(gl, st, t, dt) {
      const a = V.tex(ON, { mip: true }), b = V.tex(OFF); if (!a || !b) return;
      const L = cl(num(st.L, 0), 0, 1.3), gi = cl(num(st.givre, 0), 0, 1), de = cl(num(st.dehors, 0), 0, 1), nu = cl(num(st.nuit, de > 0 ? 1 : 0), 0, 1), z = cl(num(st.zoom, 1), 1, 6), ba = cl(num(st.batt, 0), 0, 1) * (V.calme ? .2 : 1);
      if (!s) s = { T: Math.pow(L, G5), g: gi, d: de, n: nu, z, b: ba, p: 0, o: .08 + .92 / (1 + Math.pow(L, 1.4) * 45) };
      const k = tau => 1 - Math.exp(-dt / tau); s.g += (gi - s.g) * k(1.2); s.d += (de - s.d) * k(1.2); s.n += (nu - s.n) * k(.7); s.z += (z - s.z) * k(.7); s.b += (ba - s.b) * k(.3); s.p += dt;
      /* irrégularité de la manivelle (~1 Hz, faible) puis inertie thermique : dT/dt ∝ T⁴cible − T⁴ ; longue queue rouge à l'extinction */
      const p = s.p, w = .55 * Math.sin(p * 6.1 + 1.3 * Math.sin(p * 1.7)) + .3 * Math.sin(p * 9.7 + 2) + .25 * Math.sin(p * 2.3);
      const Tt = Math.pow(Math.max(0, L * (1 + .16 * s.b * w)), G5), n = 5, h = dt / n;
      for (let i = 0; i < n; i++) { const u = s.T, e = Math.pow(Tt, 4) - Math.pow(u, 4); s.T = cl(u + (e * (e > 0 ? 2.1 : 1.5) - (Tt < u ? .035 : 0)) * h, 0, 1.06); if (e > 0 && s.T > Tt) s.T = Tt; }
      if (Tt === 0 && s.T < .2) s.T = 0;
      const c = cadre(V.w, V.h, s.z), Lr = Math.pow(s.T, 7.5);
      gl.useProgram(P.p); const U = P.u;
      V.bind(0, a, U.uOn); V.bind(1, b, U.uOff); V.bind(2, tFil, U.uFil); V.bind(3, tHalo, U.uHalo); V.bind(4, tProf, U.uProf); V.bind(5, tCrepi, U.uCrepi);
      if (s.g > .002 && !tGivre) { gl.activeTexture(gl.TEXTURE6); givre(); } V.bind(6, tGivre || tCrepi, U.uGivre);
      gl.uniform2f(U.uC, c.x, c.y); gl.uniform2f(U.uR, V.w, V.h); gl.uniform1f(U.uS, c.k); gl.uniform1f(U.uT, s.T); gl.uniform1f(U.uNuit, s.n); gl.uniform1f(U.uG, s.g); gl.uniform1f(U.uTime, V.calme ? 0 : t % 64);
      /* l'œil s'habitue : la clarté de la lune s'efface dès que la lampe éclaire, et ne revient que lentement après l'extinction */
      const ob = .08 + .92 / (1 + Lr * 45); s.o += (ob - s.o) * k(ob < s.o ? .12 : 1.4); gl.uniform1f(U.uAmb, .62 * s.o);
      V.quad();
      if (s.d > .001 && s.n > .01) {
        gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.useProgram(S.p); V.bind(4, tProf, S.u.uProf); gl.uniform2f(S.u.uC, c.x, c.y); gl.uniform2f(S.u.uR, V.w, V.h); gl.uniform1f(S.u.uS, c.k); gl.uniform1f(S.u.uD, s.d); gl.uniform1f(S.u.uDpr, V.dpr); gl.uniform1f(S.u.uTime, V.calme ? 0 : t);
        gl.bindBuffer(gl.ARRAY_BUFFER, bEt); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.POINTS, 0, NE); gl.disable(gl.BLEND);
      }
    },
    /* position du filament, px CSS (pour poser une légende ou un halo DOM) */
    pos(i, st) { const c = cadre(V.w, V.h, s ? s.z : 1); return { x: (V.w / 2 + (540 - c.x) * c.k) / V.dpr, y: (V.h / 2 + (690 - c.y) * c.k) / V.dpr }; },
    free(gl) {
      if (!V.lost) { for (const x of [tFil, tHalo, tProf, tCrepi, tGivre]) if (x) gl.deleteTexture(x); if (P) gl.deleteProgram(P.p); if (S) gl.deleteProgram(S.p); if (bEt) gl.deleteBuffer(bEt); }
      P = S = tFil = tHalo = tProf = tCrepi = tGivre = bEt = s = null; V.freeTex(ON); V.freeTex(OFF);
    }
  };
})();
