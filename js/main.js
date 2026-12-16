/* Dr. Reza Akef portfolio. Page behaviour: loader, hero, pinned LVL scene with the 3D cast, book shelf, inline video.
   The Component class is the same code the design prototype runs; DCLogic is a stand-in for its host. */
class DCLogic {}

class Component extends DCLogic {
/* Dr. Reza Akef home page: hero photo, pinned LVL scene with the WebGL cast, book shelf, video in place. */
renderVals() { return {}; }
componentDidMount() { try { this.boot(); } catch (e) { console.error('akef', e); } }
componentWillUnmount() { this.dead = true; cancelAnimationFrame(this.raf); (this.undo || []).forEach(function (f) { f(); }); }
el(id) { return document.getElementById(id); }
on(t, ev, fn) { t.addEventListener(ev, fn, { passive: true }); this.undo.push(function () { t.removeEventListener(ev, fn); }); }

boot() {
  var self = this, root = this.el('akef');
  if (!root) return;
  this.root = root; this.undo = [];
  this.reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  this.fine = window.matchMedia('(pointer: fine)').matches;
  this.live = false;
  this.ptr = { x: 0, y: 0, seen: false };
  this.v = { p: 0, hx: 0, q: 0.29, ry: 0.42, rx: 0, lx: -1, ly: -1, lr: 0 };
  this.stage = -2; this.lastTop = null; this.face = null;
  this.marks = [[0, 3.55, 1.55], [0, 2.2, 2.21], [0, 0.82, 2.31], [0, -0.72, 1.68]].map(function (a) { return [a[0] / 4.3, a[1] / 4.3, a[2] / 4.3]; });
  this.par = Array.prototype.slice.call(root.querySelectorAll('[data-par]'));
  this.drift = Array.prototype.slice.call(root.querySelectorAll('[data-drift]'));
  this.lift = Array.prototype.slice.call(root.querySelectorAll('[data-lift]'));
  this.wipes = Array.prototype.slice.call(root.querySelectorAll('.wipe'));
  this.rv = Array.prototype.slice.call(root.querySelectorAll('.rv,.stag'));
  this.letters = Array.prototype.slice.call(this.el('lvlWord').children);
  this.steps = Array.prototype.slice.call(this.el('lvlSteps').children);
  this.on(window, 'pointermove', function (e) { self.ptr.x = e.clientX; self.ptr.y = e.clientY; self.ptr.seen = true; });
  this.on(window, 'resize', function () { self.size(); });
  /* the shelf names the book under the cursor */
  var cap = this.el('shelfCap'), shelf = this.el('shelf');
  Array.prototype.slice.call(shelf.children).forEach(function (li) { self.on(li, 'pointerenter', function () { cap.textContent = li.firstElementChild.alt; }); });
  this.on(shelf, 'pointerleave', function () { cap.textContent = cap.getAttribute('data-rest'); });
  /* videos play in place: one at a time, with the browser's own controls once started */
  this.vids = Array.prototype.slice.call(root.querySelectorAll('.vid video'));
  this.on(root, 'click', function (e) {
    var th = e.target.closest ? e.target.closest('.thumb') : null, box = th ? th.closest('.vid') : null;
    if (!box || box.classList.contains('playing')) return;
    var v = th.querySelector('video'); if (!v) return;
    self.vids.forEach(function (o) { if (o !== v) o.pause(); });
    box.classList.add('playing'); v.controls = true;
    var pr = v.play(); if (pr && pr.catch) pr.catch(function () {});
  });
  this.vids.forEach(function (v) { self.on(v, 'ended', function () { v.controls = false; v.closest('.vid').classList.remove('playing'); v.load(); }); });
  this.size();
  this.scenes = [this.makeScene(this.el('glHero'))];
  this.loadModel();
  /* the loader waits for his photograph, not for the cast further down the page */
  var hi = this.el('heroFigure').firstElementChild, shown = function () { self.goal = 100; };
  if (hi.complete) shown(); else { hi.addEventListener('load', shown); hi.addEventListener('error', shown); }
  this.t0 = performance.now();
  this.tick = this.tick.bind(this);
  this.raf = requestAnimationFrame(this.tick);
}

/* The page runs "live" (loader, pinned scroll, scrubbed motion) only when it scrolls inside a window.
   On the canvas the frame is as tall as the page, so it stays a still, fully composed board. */
size() {
  var self = this, root = this.root, was = this.live;
  root.classList.remove('is-live');
  this.live = window.innerHeight < root.offsetHeight * 0.6;
  if (this.live) {
    root.classList.add('is-live');
    root.style.setProperty('--vh', Math.max(560, window.innerHeight) + 'px');
    if (!this.loaded) { this.loaded = true; this.runLoader(); }
  } else {
    root.style.removeProperty('--vh');
    if (!was) return;
    this.el('fill').style.removeProperty('--p'); this.el('reelTrack').style.transform = '';
    ['nameBig', 'nameGhost'].forEach(function (id) { self.el(id).style.transform = ''; });
    this.el('heroFigure').firstElementChild.style.transform = '';
    ['heroCopy', 'heroEvent', 'nameSmall'].forEach(function (id) { self.el(id).style.opacity = ''; });
    this.par.forEach(function (e) { e.firstElementChild.style.transform = ''; });
    this.drift.forEach(function (e) { e.style.transform = ''; });
    this.lift.forEach(function (e) { e.style.transform = ''; });
    this.wipes.forEach(function (w) { for (var i = 0; i < w.children.length; i++) w.children[i].style.transform = ''; });
  }
}

runLoader() {
  var self = this, num = this.el('loadNum'), bar = this.el('loadBar'), shown = 0;
  if (this.goal !== 100) this.goal = 84;
  setTimeout(function () { self.goal = 100; }, 7000);
  if (this.reduce) { this.root.classList.add('is-in'); return; }
  var step = function () {
    if (self.dead) return;
    shown = Math.min(self.goal, shown + Math.max(0.35, (self.goal - shown) * 0.06));
    num.textContent = ('00' + Math.floor(shown)).slice(-3);
    bar.style.transform = 'scaleX(' + (shown / 100) + ')';
    if (shown >= 100) { setTimeout(function () { self.root.classList.add('is-in'); }, 220); return; }
    requestAnimationFrame(step);
  };
  step();
}

loadModel() {
  var self = this;
  var arr = function (s, T) { var bin = atob(s), n = bin.length, u = new Uint8Array(n); for (var i = 0; i < n; i++) u[i] = bin.charCodeAt(i); return new T(u.buffer); };
  fetch('assets/model/head-levels.json').then(function (r) { return r.json(); }).then(function (j) {
    var m = { pos: arr(j.pos, Int16Array), nrm: arr(j.nrm, Int8Array), uv: arr(j.uv, Uint16Array), band: arr(j.band, Uint8Array), idx: arr(j.idx, Uint16Array) };
    self.scenes.forEach(function (s) { if (s) self.upload(s, m); });
  }).catch(function (e) { console.error('akef model', e); self.root.classList.add('no-gl'); });
  var img = new Image();
  img.onload = function () { self.scenes.forEach(function (s) { if (s) { try { self.texture(s, img); } catch (e) { console.warn(e); } } }); };
  img.src = 'assets/model/head-normal.jpg';
}

makeScene(c) {
  if (!c) return null;
  var gl = c.getContext('webgl2', { antialias: true, alpha: true });
  if (!gl) { this.root.classList.add('no-gl'); return null; }
  var vs = '#version 300 es\n' +
    'layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNrm; layout(location=2) in vec2 aUv; layout(location=3) in float aBand;\n' +
    'uniform mat4 uMVP, uModel; uniform float uExplode;\n' +
    'out vec3 vP; out vec3 vN; out vec3 vW; out vec2 vUv;\n' +
    'void main(){ vec3 p=aPos; vec3 n=aNrm; float c=aBand-4.; p.y+=c*.085*uExplode;\n' +
    ' float a=c*.11*uExplode; float cs=cos(a), sn=sin(a); mat2 r=mat2(cs,-sn,sn,cs); p.xz=r*p.xz; n.xz=r*n.xz;\n' +
    ' vP=aPos; vN=mat3(uModel)*n; vW=(uModel*vec4(aPos,1.)).xyz; vUv=aUv; gl_Position=uMVP*vec4(p,1.); }';
  var fs = '#version 300 es\nprecision highp float;\n' +
    'in vec3 vP; in vec3 vN; in vec3 vW; in vec2 vUv;\n' +
    'uniform sampler2D uTex; uniform vec2 uLens; uniform float uLensR, uUnder, uExplode, uPx, uCut, uVol;\n' +
    'out vec4 o;\n' +
    'void main(){\n' +
    ' if(vP.y<uCut) discard;\n' +
    ' vec3 n=normalize(vN);\n' +
    ' vec3 dp1=dFdx(vW), dp2=dFdy(vW); vec2 d1=dFdx(vUv), d2=dFdy(vUv);\n' +
    ' vec3 a=cross(dp2,n), b=cross(n,dp1); vec3 T=a*d1.x+b*d2.x, B=a*d1.y+b*d2.y;\n' +
    ' float im=inversesqrt(max(dot(T,T),dot(B,B))+1e-12);\n' +
    ' vec3 m=texture(uTex,vUv).xyz*2.-1.; vec3 nb=normalize(mat3(T*im,B*im,n)*m);\n' +
    ' if(!gl_FrontFacing){ n=-n; nb=n; }\n' +
    ' vec3 L=normalize(vec3(-.55,.62,.56)); float k=max(dot(nb,L),0.); float wrap=dot(nb,L)*.5+.5;\n' +
    ' float sky=nb.y*.5+.5;\n' +
    ' vec3 col=vec3(.935,.92,.89)*(mix(vec3(.30,.31,.35),vec3(.60,.61,.64),sky)+vec3(1.,.97,.92)*k*.66+vec3(.62,.70,.82)*max(dot(nb,normalize(vec3(.85,.1,.3))),0.)*.13);\n' +
    ' col+=pow(1.-max(nb.z,0.),3.)*.09;\n' +
    ' if(!gl_FrontFacing) col=vec3(.898,.208,.169)*(.5+.5*wrap);\n' +
    ' float lv=vP.y*27.; float aw=fwidth(lv); float line=(1.-smoothstep(aw*.55,aw*1.5,abs(fract(lv)-.5)))*(1.-smoothstep(.28,.6,aw));\n' +
    ' float mv=vP.x*27.; float bw=fwidth(mv); float ml=(1.-smoothstep(bw*.45,bw*1.3,abs(fract(mv)-.5)))*(1.-smoothstep(.28,.6,bw));\n' +
    ' vec3 und=vec3(.04,.042,.048)+vec3(.085)*wrap*wrap; und=mix(und,vec3(.40,.42,.46),ml*.38); und=mix(und,vec3(.898,.208,.169),line);\n' +
    ' vec3 pc=vec3(abs(vP.x),vP.y,vP.z)-vec3(.27,.26,.40); und=mix(und,vec3(.898,.208,.169),clamp(uVol*exp(-dot(pc,pc)/.02)*1.15,0.,.94));\n' +
    ' float d=distance(gl_FragCoord.xy,uLens); float lm=1.-smoothstep(uLensR-uPx,uLensR+uPx,d);\n' +
    ' float th=uUnder*2.3-1.15; float sw=smoothstep(-.004,.004,th-vP.y);\n' +
    ' float mixv=max(lm,sw); col=mix(col,und,mixv);\n' +
    ' col=mix(col,vec3(1.),(1.-smoothstep(0.,.012,abs(th-vP.y)))*step(.001,uUnder)*step(uUnder,.999));\n' +
    ' o=vec4(col,1.); }';
  var sh = function (t, src) { var s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error('akef shader', gl.getShaderInfoLog(s)); return s; };
  var p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p); gl.useProgram(p);
  var u = {}; ['uMVP', 'uModel', 'uExplode', 'uUnder', 'uLens', 'uLensR', 'uPx', 'uCut', 'uVol', 'uTex'].forEach(function (n) { u[n] = gl.getUniformLocation(p, n); });
  var tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([128, 128, 255, 255]));
  gl.uniform1i(u.uTex, 0); gl.enable(gl.DEPTH_TEST); gl.clearColor(0, 0, 0, 0);
  return { c: c, gl: gl, u: u, tex: tex, n: 0 };
}

upload(s, m) {
  var gl = s.gl, vao = gl.createVertexArray(); gl.bindVertexArray(vao);
  var buf = function (data, loc, size, type, raw) { var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, type, !raw, 0, 0); };
  buf(m.pos, 0, 3, gl.SHORT); buf(m.nrm, 1, 3, gl.BYTE); buf(m.uv, 2, 2, gl.UNSIGNED_SHORT); buf(m.band, 3, 1, gl.UNSIGNED_BYTE, true);
  var ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.idx, gl.STATIC_DRAW);
  s.vao = vao; s.n = m.idx.length;
}

texture(s, img) {
  var gl = s.gl; gl.bindTexture(gl.TEXTURE_2D, s.tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
}

ident() { var o = new Float32Array(16); o[0] = o[5] = o[10] = o[15] = 1; return o; }
mul(a, b) { var o = new Float32Array(16); for (var c = 0; c < 4; c++) for (var r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; }
persp(f, asp, n, fr) { var t = 1 / Math.tan(f / 2), o = new Float32Array(16); o[0] = t / asp; o[5] = t; o[10] = (fr + n) / (n - fr); o[11] = -1; o[14] = 2 * fr * n / (n - fr); return o; }
trans(x, y, z) { var o = this.ident(); o[12] = x; o[13] = y; o[14] = z; return o; }
rotY(a) { var o = this.ident(), c = Math.cos(a), s = Math.sin(a); o[0] = c; o[2] = -s; o[8] = s; o[10] = c; return o; }
rotX(a) { var o = this.ident(), c = Math.cos(a), s = Math.sin(a); o[5] = c; o[6] = s; o[9] = -s; o[10] = c; return o; }
project(m, p, w, h) { var x = m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], y = m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], q = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]; return [(x / q * 0.5 + 0.5) * w, (0.5 - y / q * 0.5) * h]; }

draw(s, o) {
  var gl = s.gl, c = s.c, dpr = Math.min(window.devicePixelRatio || 1, 2), cw = c.clientWidth, ch = c.clientHeight, w = Math.round(cw * dpr), h = Math.round(ch * dpr);
  if (!w || !h) return null;
  if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
  var P = this.persp(o.fov, w / h, 0.1, 30), V = this.trans(0, -o.ty, -o.dist), M = this.mul(this.rotX(o.rx), this.rotY(o.ry)), MVP = this.mul(P, this.mul(V, M));
  if (!s.n) return MVP;
  gl.viewport(0, 0, w, h); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.uniformMatrix4fv(s.u.uMVP, false, MVP); gl.uniformMatrix4fv(s.u.uModel, false, M);
  gl.uniform1f(s.u.uExplode, o.ex); gl.uniform1f(s.u.uUnder, o.un); gl.uniform1f(s.u.uCut, o.cut); gl.uniform1f(s.u.uVol, o.vol || 0);
  gl.uniform2f(s.u.uLens, o.lx * dpr, h - o.ly * dpr); gl.uniform1f(s.u.uLensR, o.lr * dpr); gl.uniform1f(s.u.uPx, dpr);
  gl.bindVertexArray(s.vao); gl.drawElements(gl.TRIANGLES, s.n, gl.UNSIGNED_SHORT, 0);
  return MVP;
}

tick(now) {
  if (this.dead) return;
  this.raf = requestAnimationFrame(this.tick);
  var self = this, v = this.v, t = this.reduce ? 0 : (now - this.t0) / 1000, vh = window.innerHeight, ease = this.reduce ? 1 : 0.09;
  var clamp = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; };
  var smooth = function (a, b, x) { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  var seen = function (r) { return r.bottom > -80 && r.top < vh + 80; };
  var rootTop = this.root.getBoundingClientRect().top, moved = this.lastTop !== null && Math.abs(rootTop - this.lastTop) > 0.5;
  this.lastTop = rootTop;

  /* hero: his photograph against the name; both drift apart a little as the cursor and the scroll move */
  var hero = this.el('hero'), hr = hero.getBoundingClientRect();
  if (this.live && !this.reduce && seen(hr)) {
    var p = clamp(-hr.top / Math.max(1, hr.height));
    var inHero = this.fine && this.ptr.seen && this.ptr.y > hr.top && this.ptr.y < hr.bottom;
    v.p += (p - v.p) * 0.14; v.hx += ((inHero ? (this.ptr.x - hr.left) / hr.width * 2 - 1 : 0) - v.hx) * 0.07;
    this.el('heroFigure').firstElementChild.style.transform = 'translate3d(' + (-v.hx * 12) + 'px,' + (v.p * 90) + 'px,0)';
    var nt = 'translate3d(' + (v.hx * 18) + 'px,' + (-v.p * 60) + 'px,0) scale(' + (1 + v.p * 0.14) + ')';
    this.el('nameBig').style.transform = nt; this.el('nameGhost').style.transform = nt;
    this.el('heroCopy').style.opacity = this.el('heroEvent').style.opacity = this.el('nameSmall').style.opacity = 1 - clamp(v.p * 2.4);
  }

  /* LVL: the scene is pinned while the scroll steps through the three layers.
     Ligaments: the levels under the surface rise. Volume: the midface fills. Lift: the surface comes back and rises in bands. */
  var scene = this.el('lvlScene'), sr = scene.getBoundingClientRect();
  if (seen(sr)) {
    var bust = this.el('bust'), br = bust.getBoundingClientRect(), W = br.width, H = br.height, q = 0.29, wide = window.innerWidth > 820;
    if (this.live && wide) { var lp = this.el('lvlPin').getBoundingClientRect(); q = clamp(-lp.top / Math.max(1, lp.height - vh)); }
    else if (this.live) q = clamp((vh * 0.8 - br.top) / (br.height + vh * 0.5));
    v.q += (q - v.q) * (this.reduce ? 1 : 0.1);
    var stage = !this.live ? -1 : v.q < 0.12 ? -1 : v.q < 0.42 ? 0 : v.q < 0.72 ? 1 : 2;
    if (stage !== this.stage) {
      this.stage = stage;
      this.letters.forEach(function (e, i) { e.classList.toggle('on', i === stage); });
      this.steps.forEach(function (e, i) { e.classList.toggle('on', i === stage); });
    }
    if (this.scenes[0]) {
      var inside = this.fine && this.ptr.seen && this.ptr.y > sr.top && this.ptr.y < sr.bottom;
      var nx = inside ? (this.ptr.x - sr.left) / sr.width * 2 - 1 : Math.sin(t * 0.42) * 0.4;
      var ny = inside ? (this.ptr.y - sr.top) / sr.height * 2 - 1 : Math.sin(t * 0.3) * 0.3;
      v.ry += (0.16 + Math.sin(v.q * Math.PI) * 0.78 + v.q * 0.26 + nx * 0.2 - v.ry) * ease;
      v.rx += (ny * 0.1 - v.rx) * ease;
      var un = smooth(0.12, 0.4, v.q) * (1 - smooth(0.74, 0.9, v.q));
      var vol = smooth(0.44, 0.56, v.q) * (1 - smooth(0.68, 0.76, v.q));
      var ex = smooth(0.76, 0.97, v.q) * 0.6;
      var fc = this.face || [W / 2, H * 0.42];
      var onBust = inside && this.ptr.x > br.left + W * 0.14 && this.ptr.x < br.right - W * 0.1 && this.ptr.y > br.top && this.ptr.y < br.bottom;
      var tx = onBust ? this.ptr.x - br.left : fc[0] + (this.reduce ? H * 0.07 : Math.sin(t * 0.6) * H * 0.085);
      var ty = onBust ? this.ptr.y - br.top : fc[1] + (this.reduce ? -H * 0.03 : Math.cos(t * 0.44) * H * 0.12);
      if (v.lx < 0) { v.lx = tx; v.ly = ty; }
      v.lx += (tx - v.lx) * (this.reduce ? 1 : 0.14); v.ly += (ty - v.ly) * (this.reduce ? 1 : 0.14);
      var lr = Math.min(H, W) * 0.15 * (1 - smooth(0.3, 0.42, v.q));
      v.lr += (lr - v.lr) * (this.reduce ? 1 : 0.14);
      var mvp = this.draw(this.scenes[0], { fov: 0.42, dist: 4.3, ty: 0.3, ry: v.ry, rx: v.rx, ex: ex, un: un, vol: vol, cut: -2, lx: v.lx, ly: v.ly, lr: v.lr });
      if (mvp) {
        var g = this.project(mvp, this.marks[1], W, H), sn = this.project(mvp, this.marks[2], W, H);
        this.face = [(g[0] + sn[0]) / 2, (g[1] + sn[1]) / 2];
      }
      var lens = this.el('lens');
      lens.style.width = lens.style.height = (v.lr * 2) + 'px';
      lens.style.transform = 'translate3d(' + (v.lx - v.lr) + 'px,' + (v.ly - v.lr) + 'px,0)';
      lens.style.opacity = v.lr > 4 ? 1 : 0;
    }
  }

  /* marquee */
  var mq = this.el('mq'), half = mq.scrollWidth / 2;
  if (half > 0) mq.style.transform = 'translate3d(' + (-((t * 46 - rootTop * 0.3) % half)) + 'px,0,0)';

  if (!this.live) return;
  /* scroll-scrubbed type, photo parallax and reveals */
  var fill = this.el('fill'), fr = fill.getBoundingClientRect();
  fill.style.setProperty('--p', (this.reduce ? 100 : clamp((vh * 0.82 - fr.top) / (fr.height + vh * 0.3)) * 100) + '%');
  if (this.reduce) return;
  this.par.forEach(function (e) { var r = e.getBoundingClientRect(); if (!seen(r)) return; var off = r.top + r.height / 2 - vh / 2; e.firstElementChild.style.transform = 'translate3d(0,' + (-off * parseFloat(e.getAttribute('data-par'))) + 'px,0) scale(1.14)'; });
  this.drift.forEach(function (e) { var r = e.getBoundingClientRect(); if (!seen(r)) return; var off = (r.top + r.height / 2 - vh / 2) / vh; e.style.transform = 'translate3d(' + (off * parseFloat(e.getAttribute('data-drift'))) + 'px,0,0)'; });
  this.lift.forEach(function (e) { var r = e.parentNode.getBoundingClientRect(); if (!seen(r)) return; e.style.transform = 'translate3d(0,' + ((r.top + r.height / 2 - vh / 2) * parseFloat(e.getAttribute('data-lift'))) + 'px,0)'; });
  /* section changes: nine level bars thicken from hairlines into the next section's colour, lowest first */
  this.wipes.forEach(function (w) {
    var r = w.getBoundingClientRect(); if (!seen(r)) return;
    var q = clamp((vh - r.top) / (vh * 0.55 + r.height)), n = w.children.length;
    for (var i = 0; i < n; i++) { var f = clamp(q * 1.7 - ((n - 1 - i) / (n - 1)) * 0.7); f = f * f * (3 - 2 * f); w.children[i].style.transform = 'scaleY(' + (0.035 + f * 1.02) + ')'; }
  });
  this.rv.forEach(function (e) { if (!e.classList.contains('in') && e.getBoundingClientRect().top < vh * 0.86) e.classList.add('in'); });
  var reel = this.el('reel'), track = this.el('reelTrack'), rr2 = reel.getBoundingClientRect();
  if (seen(rr2)) { var over = Math.max(0, track.scrollWidth - reel.clientWidth + 2 * parseFloat(getComputedStyle(reel).paddingLeft)); track.style.transform = 'translate3d(' + (-clamp((vh - rr2.top) / (vh + rr2.height)) * over) + 'px,0,0)'; }
}
}

/* start the page */
(function () {
  var page = new Component();
  page.props = {};
  page.componentDidMount();
  window.addEventListener('pagehide', function () { page.componentWillUnmount(); });

  /* the featured YouTube episode plays in place: the still is swapped for the player on click */
  var thumb = document.querySelector('.feature-thumb');
  if (thumb) thumb.addEventListener('click', function (e) {
    e.preventDefault();
    var f = document.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/-p4uVu1Wtlw?autoplay=1&rel=0';
    f.title = 'Facelifts, Threads & Saying No to Patients | Dr. Michael Brandt';
    f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
    f.allowFullscreen = true;
    f.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0';
    var box = document.createElement('div');
    box.className = 'feature-thumb';
    box.appendChild(f);
    thumb.replaceWith(box);
  });

  /* congress films play in place too: each card carries its YouTube id in data-yt */
  document.querySelectorAll('.yt[data-yt]').forEach(function (card) {
    card.addEventListener('click', function (e) {
      var still = card.querySelector('.thumb');
      if (!still || still.querySelector('iframe')) return;
      e.preventDefault();
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + card.getAttribute('data-yt') + '?autoplay=1&rel=0';
      f.title = card.querySelector('.vid-t').firstChild.textContent;
      f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
      f.allowFullscreen = true;
      f.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0';
      still.textContent = '';
      still.appendChild(f);
    });
  });
})();
