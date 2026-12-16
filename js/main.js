/* Dr. Reza Akef portfolio. Page behaviour: loader, hero, LVL as stacking sheets with the films in them, inline video.
   The Component class is the same code the design prototype runs; DCLogic is a stand-in for its host. */
class DCLogic {}

class Component extends DCLogic {
/* Dr. Reza Akef home page: hero photo, LVL as four stacking sheets with the films in them, video in place. */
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
  this.v = { p: 0, hx: 0 };
  this.lastTop = null;
  this.par = Array.prototype.slice.call(root.querySelectorAll('[data-par]'));
  this.drift = Array.prototype.slice.call(root.querySelectorAll('[data-drift]'));
  this.lift = Array.prototype.slice.call(root.querySelectorAll('[data-lift]'));
  this.wipes = Array.prototype.slice.call(root.querySelectorAll('.wipe'));
  this.rv = Array.prototype.slice.call(root.querySelectorAll('.rv'));
  this.sheets = Array.prototype.slice.call(root.querySelectorAll('[data-sheet]'));
  this.on(window, 'pointermove', function (e) { self.ptr.x = e.clientX; self.ptr.y = e.clientY; self.ptr.seen = true; });
  this.on(window, 'resize', function () { self.size(); });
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
  /* the loader waits for his photograph */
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
    this.sheets.forEach(function (e) { e.style.removeProperty('--e'); e.style.removeProperty('--c'); });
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

tick(now) {
  if (this.dead) return;
  this.raf = requestAnimationFrame(this.tick);
  var self = this, v = this.v, t = this.reduce ? 0 : (now - this.t0) / 1000, vh = window.innerHeight, ease = this.reduce ? 1 : 0.09;
  var clamp = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; };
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
  /* LVL: four sheets that stack. --e runs 0 to 1 as a sheet slides up over the one before it; --c is how far the next one has covered it */
  var es = this.sheets.map(function (e) { var r = e.getBoundingClientRect(); return r.top > vh * 2 ? 0 : clamp(1 - r.top / vh); });
  this.sheets.forEach(function (e, i) {
    var c = i < es.length - 1 ? es[i + 1] : 0;
    e.style.setProperty('--e', es[i].toFixed(3)); e.style.setProperty('--c', c.toFixed(3));
    if (c > 0.85) { var pv = e.querySelector('video'); if (pv && !pv.paused) pv.pause(); }
  });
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
