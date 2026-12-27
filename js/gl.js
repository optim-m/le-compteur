/* Vue — un seul contexte WebGL2, des scènes interchangeables. L'interface écrit dans V.st, la scène dessine. */
(function () {
  'use strict';
  const V = globalThis.V = { gl: null, w: 1, h: 1, dpr: 1, t: 0, st: {}, scenes: {}, cur: null, name: '', calme: false, ok: false, fade: 1, maxDpr: 2, fps: 0, lost: false };
  const IMG = {}; let TEX = {}, cv = null, quad = null, noir = null, pend = null, fadeDir = 0, last = 0, stale = 0;

  /* ---------- fichiers image : gardés compressés (HTMLImageElement), décodés à l'envoi ---------- */
  V.image = src => IMG[src] || (IMG[src] = new Promise((ok, ko) => {
    const im = new Image(); im.decoding = 'async'; im.onload = () => ok(im); im.onerror = () => { delete IMG[src]; ko(new Error('image ' + src)); }; im.src = src;
  }));
  /* texture prête ou null ; opts : {r8:true} niveau de gris, {near:true}, {repeat:true}, {mip:true} */
  V.tex = (src, o) => {
    o = o || {}; const k = src + (o.r8 ? '|r' : '') + (o.near ? '|n' : '') + (o.mip ? '|m' : '') + (o.repeat ? '|p' : ''); const e = TEX[k]; if (e) return e.tex || null;
    const slot = TEX[k] = { tex: null };
    V.image(src).then(im => { if (TEX[k] !== slot || V.lost) return; slot.tex = V.upload(im, o); }).catch(() => { setTimeout(() => { if (TEX[k] === slot) delete TEX[k]; }, 1500); });
    return null;
  };
  V.upload = (im, o) => {
    const gl = V.gl, t = gl.createTexture(); o = o || {}; gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    if (o.data) gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, o.w, o.h, 0, gl.RED, gl.UNSIGNED_BYTE, o.data);
    else if (o.r8) gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, im);
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB8, gl.RGB, gl.UNSIGNED_BYTE, im);
    const f = o.near ? gl.NEAREST : gl.LINEAR; const wr = o.repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE;
    if (o.mip) gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, o.mip ? gl.LINEAR_MIPMAP_LINEAR : f); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, f);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wr); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, o.repeat ? gl.CLAMP_TO_EDGE : wr);
    return t;
  };
  V.freeTex = src => { for (const k in TEX) if (k.split('|')[0] === src) { if (TEX[k].tex && !V.lost) V.gl.deleteTexture(TEX[k].tex); delete TEX[k]; } };

  /* ---------- programmes ---------- */
  V.prog = (vs, fs) => {
    const gl = V.gl, p = gl.createProgram();
    for (const [ty, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const s = gl.createShader(ty); gl.shaderSource(s, '#version 300 es\nprecision highp float;\nprecision highp int;\n' + src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error('shader ' + gl.getShaderInfoLog(s) + '\n' + src.split('\n').map((l, i) => (i + 4) + ' ' + l).join('\n'));
      gl.attachShader(p, s); gl.deleteShader(s);
    }
    gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error('link ' + gl.getProgramInfoLog(p));
    const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0;
    for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i), nm = a.name.replace(/\[0\]$/, ''); u[nm] = gl.getUniformLocation(p, a.name); }
    return { p, u };
  };
  /* plein cadre : sommet « a » (−1..1) ; uv = a*.5+.5, y vers le haut */
  V.VS = 'in vec2 a; out vec2 v; void main(){ v=a*.5+.5; gl_Position=vec4(a,0.,1.); }';
  V.quad = () => { const gl = V.gl; gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  V.bind = (unit, tex, loc) => { const gl = V.gl; gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex); if (loc) gl.uniform1i(loc, unit); };
  V.buf = (arr, usage) => { const gl = V.gl, b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, arr, usage || gl.STATIC_DRAW); return b; };

  /* ---------- scènes : V.scenes.nom = { tex:[…], init(gl), draw(gl, st, t, dt), pick?(x,y,st), pos?(i,st), free?(gl) } ---------- */
  const build = s => { if (!s.built) { s.init && s.init(V.gl); s.built = true; } };
  V.set = (name, opt) => {
    if (V.name === name) { pend = null; return; } if (pend && pend.name === name) return;
    pend = { name, instant: opt && opt.instant }; const s = V.scenes[name]; if (s && s.tex) for (const t of s.tex) V.tex(...(Array.isArray(t) ? t : [t]));
  };
  V.ready = name => { const s = V.scenes[name]; if (!s) return true; return !(s.tex || []).some(t => !V.tex(...(Array.isArray(t) ? t : [t]))); };
  V.resize = () => {
    if (!cv) return; const r = cv.getBoundingClientRect(); const d = Math.min(V.maxDpr, globalThis.devicePixelRatio || 1), w = Math.max(2, Math.round(r.width * d)), h = Math.max(2, Math.round(r.height * d));
    V.cw = r.width; V.ch = r.height; V.dpr = d; if (w !== cv.width || h !== cv.height) { cv.width = w; cv.height = h; } V.w = w; V.h = h; stale = 1;
  };
  const setup = () => {
    const gl = V.gl; noir = null; quad = V.buf(new Float32Array([-1, -1, 3, -1, -1, 3])); gl.disable(gl.DEPTH_TEST); gl.clearColor(0, 0, 0, 1);
    TEX = {}; for (const k in V.scenes) V.scenes[k].built = false; V.lost = false; V.ok = true;
  };
  V.init = canvas => {
    cv = canvas; const gl = cv.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power', preserveDrawingBuffer: false });
    if (!gl) { V.ok = false; return false; } V.gl = gl;
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); V.lost = true; V.ok = false; });
    cv.addEventListener('webglcontextrestored', () => { setup(); V.resize(); });
    setup(); V.resize(); return true;
  };
  V.frame = now => {
    if (!V.ok) return; const gl = V.gl; if (gl.isContextLost()) return;
    const dt = Math.min(.1, (now - last) / 1000 || .016); last = now; V.t += dt; V.fps += (1 / Math.max(dt, .001) - V.fps) * .05;
    if (pend) { if (V.cur && !pend.instant) { V.fade = Math.max(0, V.fade - dt * 3.2); } else V.fade = 0;
      if (V.fade <= 0 && V.ready(pend.name)) { const old = V.cur; if (old && old.free) old.free(gl); if (old) old.built = old.free ? false : old.built; V.name = pend.name; V.cur = V.scenes[pend.name] || null; if (V.cur) try { build(V.cur); } catch (e) { V.err = e; console.error(e); V.cur = null; } if (pend.instant) V.fade = 1; pend = null; } }
    else V.fade = Math.min(1, V.fade + dt * 1.8);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, V.w, V.h); gl.disable(gl.BLEND); gl.clear(gl.COLOR_BUFFER_BIT);
    if (V.cur) { try { build(V.cur); V.cur.draw(gl, V.st, V.t, dt); } catch (e) { if (!V.err) { V.err = e; console.error(e); } } }
    /* fondu au noir commun à toutes les scènes */
    if (V.fade < .999) { if (!noir) noir = V.prog(V.VS, 'uniform float f; out vec4 o; void main(){ o=vec4(0.,0.,0.,f); }'); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, V.w, V.h); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.useProgram(noir.p); gl.uniform1f(noir.u.f, 1 - V.fade); V.quad(); gl.disable(gl.BLEND); }
  };
  /* coordonnées : toucher (px CSS relatifs au canvas) → scène */
  V.pick = (x, y) => V.cur && V.cur.pick ? V.cur.pick(x, y, V.st) : null;
  V.pos = i => V.cur && V.cur.pos ? V.cur.pos(i, V.st) : null;
  /* bruit et tramage partagés */
  V.GLSL = `
float hash(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float s=0.,a=.5; for(int i=0;i<5;i++){ s+=a*noise(p); p=p*2.03+17.1; a*=.5; } return s; }
vec3 dither(vec3 c, vec2 fc){ return c+(hash(fc)-.5)/255.; }
`;
})();
