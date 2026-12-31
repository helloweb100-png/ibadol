/* ==========================================================
   IBADOL · script.js
   Todo propio, sin librerías externas.
   ========================================================== */

// Número de WhatsApp del negocio (único lugar donde vive). Formato: 52 + 10 dígitos.
// Si se deja vacío, se ocultan el botón flotante, los CTA de WhatsApp y el envío de formularios.
const WHATSAPP_NUMBER = "529994488565";

(() => {
  'use strict';

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const root = document.documentElement;
  const body = document.body;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const hasWA = /^\d{10,15}$/.test(String(WHATSAPP_NUMBER));
  const waUrl = (msg) => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
  const formatPhone = (n) => {
    const d = String(n);
    return d.length === 12 && d.startsWith('52') ? `+52 ${d.slice(2, 5)} ${d.slice(5, 8)} ${d.slice(8)}` : `+${d}`;
  };

  let vw = window.innerWidth;
  let vh = window.innerHeight;
  let lastY = window.scrollY;

  /* Pausa de animaciones fuera de pantalla */
  const st = document.createElement('style');
  st.textContent = '.off-screen *, .off-screen *::before, .off-screen *::after { animation-play-state: paused !important; }';
  document.head.appendChild(st);

  /* ---------- Toast ---------- */
  const toastEl = $('#toast');
  let toastT;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastT);
    toastT = setTimeout(() => toastEl.classList.remove('show'), 3200);
  }

  /* ---------- WhatsApp: enlaces y visibilidad ---------- */
  function setupWhatsApp() {
    $$('[data-wa-link]').forEach((a) => {
      if (hasWA) {
        a.href = waUrl(a.dataset.waMsg || 'Hola Ibadol, quiero información.');
      } else {
        a.hidden = true;
      }
    });
    $$('[data-wa-only]').forEach((el) => { el.hidden = !hasWA; });
    if (hasWA) $$('[data-wa-phone]').forEach((a) => { if (a.textContent.trim().startsWith('+') || a.textContent.trim() === 'WhatsApp') a.textContent = a.textContent.trim() === 'WhatsApp' ? formatPhone(WHATSAPP_NUMBER) : formatPhone(WHATSAPP_NUMBER); });
    const fl = $('#waFloat');
    if (fl && hasWA) {
      setTimeout(() => {
        fl.classList.add('show');
        if (finePointer) {
          setTimeout(() => fl.classList.add('tip'), 900);
          setTimeout(() => fl.classList.remove('tip'), 5200);
        }
      }, 600);
    }
  }

  /* ---------- Cargador ---------- */
  function preloader() {
    const pre = $('#preloader');
    if (!pre) { root.classList.add('ready'); body.classList.remove('is-loading'); return; }
    const arc = $('#preArc'); const cnt = $('#preCount'); const msg = $('#preMsg');
    const msgs = ['Seleccionando lo más fresco…', 'Surtiendo los abarrotes…', 'Lavando las verduras…', 'Todo listo'];
    const DUR = reduce ? 400 : 1500;
    const circ = 339.3;
    const t0 = performance.now();
    let finished = false;
    let lastMsg = -1;
    function finish() {
      if (finished) return;
      finished = true;
      pre.classList.add('go');
      root.classList.add('ready');
      body.classList.remove('is-loading');
      setTimeout(() => { pre.remove(); }, 800);
    }
    function tick(now) {
      if (finished) return;
      const t = clamp((now - t0) / DUR);
      const e = 1 - Math.pow(1 - t, 3);
      cnt.textContent = String(Math.round(e * 100)).padStart(3, '0') + '%';
      arc.style.strokeDashoffset = String(circ * (1 - e));
      const mi = Math.min(3, Math.floor(t * 4));
      if (mi !== lastMsg) { lastMsg = mi; msg.textContent = msgs[mi]; }
      if (t < 1) requestAnimationFrame(tick); else setTimeout(finish, 120);
    }
    requestAnimationFrame(tick);
    setTimeout(finish, DUR + 400); // respaldo si rAF se pausa
  }

  /* ---------- Menú móvil ---------- */
  function setupMenu() {
    const burger = $('#burger'); const menu = $('#menu');
    if (!burger || !menu) return;
    const set = (open) => {
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
      menu.classList.toggle('open', open);
      menu.setAttribute('aria-hidden', String(!open));
      body.style.overflow = open ? 'hidden' : '';
    };
    burger.addEventListener('click', () => set(burger.getAttribute('aria-expanded') !== 'true'));
    $$('a', menu).forEach((a) => a.addEventListener('click', () => set(false)));
    window.addEventListener('keydown', (e) => { if (e.key === 'Escape') set(false); });
    window.addEventListener('resize', () => { if (window.innerWidth >= 1024) set(false); });
  }

  /* ---------- Revelados ---------- */
  const revealEls = $$('[data-reveal]');
  let pendingReveal = revealEls.slice();
  function setupReveal() {
    if (reduce || !('IntersectionObserver' in window)) { revealEls.forEach((el) => el.classList.add('in')); pendingReveal = []; return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
    revealEls.forEach((el) => io.observe(el));
  }
  function revealByGeometry() {
    if (!pendingReveal.length) return;
    pendingReveal = pendingReveal.filter((el) => {
      if (el.classList.contains('in')) return false;
      const r = el.getBoundingClientRect();
      if (r.top < vh * 0.92 && r.bottom > 0) { el.classList.add('in'); return false; }
      return true;
    });
  }

  /* ---------- Pausar secciones fuera de pantalla ---------- */
  function setupOffscreen() {
    if (!('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => en.target.classList.toggle('off-screen', !en.isIntersecting));
    }, { rootMargin: '120px 0px' });
    $$('.hero, .marq, .why, .proc, .gal, .cont').forEach((s) => io.observe(s));
  }

  /* ---------- Roller del hero ---------- */
  function setupRoller() {
    const roller = $('#roller');
    if (!roller) return;
    const words = $$('.rw', roller);
    if (reduce || words.length < 2) return;
    roller.classList.add('is-js');
    let idx = 0;
    const measure = () => { roller.style.width = words[idx].offsetWidth + 'px'; };
    measure();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    window.addEventListener('resize', measure);
    const redraw = () => { roller.classList.remove('draw'); void roller.offsetWidth; roller.classList.add('draw'); };
    root.classList.contains('ready') ? redraw() : setTimeout(redraw, 2000);
    setInterval(() => {
      if (document.hidden) return;
      const prev = words[idx];
      idx = (idx + 1) % words.length;
      const next = words[idx];
      prev.classList.remove('is-on'); prev.classList.add('is-out');
      next.classList.remove('is-out'); next.classList.add('is-on');
      setTimeout(() => prev.classList.remove('is-out'), 750);
      measure();
      redraw();
    }, 2400);
  }

  /* ---------- Hero: puntero, foco de luz y escenario ---------- */
  function setupHero() {
    const hero = $('#inicio'); const bg = $('.hero-grid-bg'); const stage = $('#stage'); const tilt = $('#stageTilt');
    if (!hero || !bg) return;
    let lastMove = 0; let visible = true; let tgx = 0; let tgy = 0; let cx = 0; let cy = 0;
    const io = ('IntersectionObserver' in window) ? new IntersectionObserver((e) => { visible = e[0].isIntersecting; }) : null;
    if (io) io.observe(hero);
    if (finePointer) {
      hero.addEventListener('pointermove', (e) => {
        lastMove = performance.now();
        const r = hero.getBoundingClientRect();
        bg.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        bg.style.setProperty('--my', (e.clientY - r.top) + 'px');
        const sr = stage.getBoundingClientRect();
        tgx = clamp((e.clientX - (sr.left + sr.width / 2)) / (sr.width * 0.9), -1, 1);
        tgy = clamp((e.clientY - (sr.top + sr.height / 2)) / (sr.height * 0.9), -1, 1);
      });
      hero.addEventListener('pointerleave', () => { tgx = 0; tgy = 0; });
    }
    function loop(now) {
      requestAnimationFrame(loop);
      if (!visible || document.hidden || reduce) return;
      if (now - lastMove > 2500) {
        const r = hero.getBoundingClientRect();
        bg.style.setProperty('--mx', (r.width * (0.55 + 0.25 * Math.sin(now / 2600))) + 'px');
        bg.style.setProperty('--my', (r.height * (0.4 + 0.2 * Math.cos(now / 3100))) + 'px');
      }
      cx += (tgx - cx) * 0.08; cy += (tgy - cy) * 0.08;
      if (finePointer) {
        tilt.style.setProperty('--ty', (cx * 8).toFixed(2) + 'deg');
        tilt.style.setProperty('--tx', (-cy * 8).toFixed(2) + 'deg');
        stage.style.setProperty('--pxx', cx.toFixed(3));
        stage.style.setProperty('--pyy', cy.toFixed(3));
      }
    }
    requestAnimationFrame(loop);
  }

  /* ---------- Partículas ---------- */
  const pointer = { x: -999, y: -999 };
  window.addEventListener('pointermove', (e) => { pointer.x = e.clientX; pointer.y = e.clientY; }, { passive: true });
  function particles(canvas, count, palette) {
    if (!canvas || !canvas.getContext || reduce) return;
    const ctx = canvas.getContext('2d');
    let w = 0; let h = 0; let dpr = 1; let visible = true;
    const items = [];
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = Math.max(1, w * dpr); canvas.height = Math.max(1, h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);
    const n = vw < 768 ? Math.round(count * 0.46) : count;
    for (let i = 0; i < n; i++) {
      items.push({ x: Math.random() * w, y: Math.random() * h, r: 2 + Math.random() * 4, vy: 0.12 + Math.random() * 0.35, ph: Math.random() * 6.28, f: 0.0004 + Math.random() * 0.0008, amp: 8 + Math.random() * 22, c: palette[i % palette.length], seed: Math.random() < 0.5, ox: 0, oy: 0 });
    }
    const io = ('IntersectionObserver' in window) ? new IntersectionObserver((e) => { visible = e[0].isIntersecting; }) : null;
    if (io) io.observe(canvas);
    function frame(now) {
      requestAnimationFrame(frame);
      if (!visible || document.hidden) return;
      ctx.clearRect(0, 0, w, h);
      const rect = canvas.getBoundingClientRect();
      const px = pointer.x - rect.left; const py = pointer.y - rect.top;
      for (const p of items) {
        p.y -= p.vy;
        if (p.y < -12) { p.y = h + 12; p.x = Math.random() * w; }
        let x = p.x + Math.sin(now * p.f + p.ph) * p.amp;
        let y = p.y;
        const dx = x + p.ox - px; const dy = y + p.oy - py; const d = Math.hypot(dx, dy);
        if (d < 110 && d > 0.1) { const f = (110 - d) / 110; p.ox += (dx / d) * f * 3; p.oy += (dy / d) * f * 3; }
        p.ox *= 0.94; p.oy *= 0.94;
        x += p.ox; y += p.oy;
        ctx.globalAlpha = 0.55;
        ctx.fillStyle = p.c;
        ctx.beginPath();
        if (p.seed) ctx.ellipse(x, y, p.r * 0.6, p.r * 1.1, p.ph + now * 0.0006, 0, 6.283); else ctx.arc(x, y, p.r * 0.8, 0, 6.283);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    requestAnimationFrame(frame);
  }

  /* ---------- Marquesina con velocidad de scroll ---------- */
  const marq = { anims: [], target: 1, rate: 1, running: false };
  function setupMarquee() {
    if (reduce) return;
    marq.anims = $$('.marq-track').map((t) => (t.getAnimations ? t.getAnimations()[0] : null)).filter(Boolean);
  }
  function marqTick() {
    marq.target += (1 - marq.target) * 0.04;
    marq.rate += (marq.target - marq.rate) * 0.1;
    marq.anims.forEach((a) => { a.playbackRate = marq.rate; });
    if (Math.abs(marq.rate - 1) > 0.01 || Math.abs(marq.target - 1) > 0.01) requestAnimationFrame(marqTick);
    else { marq.running = false; marq.anims.forEach((a) => { a.playbackRate = 1; }); }
  }
  function boostMarquee(v) {
    if (!marq.anims.length) return;
    marq.target = Math.max(marq.target, Math.min(2.2, 1 + v / 35));
    if (!marq.running) { marq.running = true; requestAnimationFrame(marqTick); }
  }

  /* ---------- Manifiesto ---------- */
  const mani = { words: [], hls: [] };
  function setupManifesto() {
    const el = $('#maniText');
    if (!el || reduce) return;
    const walk = (node) => {
      Array.from(node.childNodes).forEach((ch) => {
        if (ch.nodeType === 3) {
          const frag = document.createDocumentFragment();
          ch.textContent.split(/(\s+)/).forEach((pt) => {
            if (!pt) return;
            if (/^\s+$/.test(pt)) { frag.appendChild(document.createTextNode(' ')); return; }
            const s = document.createElement('span'); s.className = 'w'; s.textContent = pt; frag.appendChild(s); mani.words.push(s);
          });
          ch.replaceWith(frag);
        } else if (ch.nodeType === 1) walk(ch);
      });
    };
    walk(el);
    $$('.hl', el).forEach((h) => {
      const ws = $$('.w', h);
      mani.hls.push({ el: h, last: mani.words.indexOf(ws[ws.length - 1]) });
      h.style.setProperty('--k', 0);
    });
  }
  function hookMani(p, sec) {
    const n = mani.words.length;
    if (!n) return;
    const a = clamp((p - 0.08) / 0.74) * (n + 3);
    mani.words.forEach((w, i) => { w.style.opacity = (0.14 + 0.86 * clamp((a - i) / 3)).toFixed(3); });
    mani.hls.forEach((h) => { h.el.style.setProperty('--k', clamp((a - h.last) / 3).toFixed(3)); });
    $$('.mf', sec).forEach((m) => {
      m.style.setProperty('--par', m.dataset.par || 0);
      m.style.setProperty('--py', ((p - 0.5) * 600).toFixed(1) + 'px');
    });
  }

  /* ---------- Pasillos ---------- */
  const pas = { sec: null, track: null, panels: [], num: null, pin: false, active: -1 };
  function setupPasillos() {
    pas.sec = $('#pasillos'); if (!pas.sec) return;
    pas.track = $('#pasTrack'); pas.panels = $$('.pas-panel', pas.sec); pas.num = $('#pasNum');
    layoutPin();
    window.addEventListener('resize', () => { vw = window.innerWidth; vh = window.innerHeight; layoutPin(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(layoutPin);
    window.addEventListener('load', layoutPin);
  }
  function layoutPin() {
    if (!pas.sec) return;
    const should = window.innerWidth >= 1024 && window.innerHeight >= 620 && !reduce;
    if (should) {
      root.classList.add('pin-on');
      const dist = Math.max(0, pas.track.scrollWidth - window.innerWidth);
      pas.sec.style.setProperty('--dist', dist + 'px');
      pas.sec.style.height = (window.innerHeight + dist) + 'px';
    } else {
      root.classList.remove('pin-on');
      pas.sec.style.height = '';
      pas.sec.style.removeProperty('--dist');
    }
    pas.pin = should;
    onScroll();
  }
  function hookPas(p, sec, rect) {
    if (!pas.panels.length) return;
    if (rect.bottom < -300 || rect.top > vh + 300) return;
    let active = -1;
    if (pas.pin) {
      let best = 1e9;
      pas.panels.forEach((pn, i) => {
        const r = pn.getBoundingClientRect();
        const d = Math.abs(r.left + r.width / 2 - vw / 2);
        if (d < best) { best = d; active = i; }
      });
      if (p <= 0.01) active = 0;
    } else {
      const rects = pas.panels.map((pn) => pn.getBoundingClientRect());
      let best = 1e9;
      rects.forEach((r, i) => {
        const d = Math.abs(r.top + r.height / 2 - vh * 0.55);
        if (r.top < vh * 0.8 && r.bottom > vh * 0.25 && d < best) { best = d; active = i; }
      });
      if (!reduce) {
        pas.panels.forEach((pn, i) => {
          if (i >= pas.panels.length - 1) { pn.style.removeProperty('--sc'); pn.style.removeProperty('--br'); return; }
          const d = rects[i + 1].top - rects[i].top;
          const k = clamp(1 - (d - 14) / (vh * 0.5));
          pn.style.setProperty('--sc', (1 - 0.04 * k).toFixed(3));
          pn.style.setProperty('--br', (1 - 0.25 * k).toFixed(3));
        });
      }
    }
    if (active !== pas.active) {
      pas.active = active;
      pas.panels.forEach((pn, i) => pn.classList.toggle('is-active', i === active));
      if (pas.num && active >= 0) pas.num.textContent = '0' + (active + 1);
    }
  }

  /* ---------- Imagen que se expande ---------- */
  function hookFres(p, sec) {
    const e = clamp(p / 0.55);
    const eased = e < 0.5 ? 4 * e * e * e : 1 - Math.pow(-2 * e + 2, 3) / 2;
    sec.style.setProperty('--e', eased.toFixed(4));
  }

  /* ---------- Proceso: línea que se dibuja ---------- */
  const proc = { body: null, path: null, rect: null, orange: null, total: 0 };
  function setupProceso() {
    proc.body = $('#procBody'); proc.path = $('#procPath'); proc.rect = $('#procRect'); proc.orange = $('#procOrange');
    if (proc.path && proc.path.getTotalLength) proc.total = proc.path.getTotalLength();
  }
  function hookProc() {
    if (!proc.body || !proc.path || !proc.total) return;
    const r = proc.body.getBoundingClientRect();
    if (r.bottom < -200 || r.top > vh + 200) return;
    const pr = reduce ? 1 : clamp((vh * 0.62 - r.top) / r.height);
    proc.rect.setAttribute('height', (pr * 1000).toFixed(1));
    const pt = proc.path.getPointAtLength(pr * proc.total);
    proc.orange.style.left = pt.x + '%';
    proc.orange.style.top = (pt.y / 10) + '%';
  }

  /* ---------- Galería: duplicar cintas ---------- */
  function setupGallery() {
    $$('.g-loop').forEach((loop) => {
      const g = $('.g-group', loop);
      if (!g) return;
      for (let i = 0; i < 3; i++) {
        const c = g.cloneNode(true);
        c.setAttribute('aria-hidden', 'true');
        $$('img', c).forEach((im) => { im.alt = ''; });
        loop.appendChild(c);
      }
    });
  }

  /* ---------- Motor de scroll ---------- */
  const pEls = $$('[data-p]');
  const lastP = new WeakMap();
  const progressEl = document.documentElement;
  const navLinks = $$('.nav a[data-nav]');
  const navSections = navLinks.map((a) => $('#' + a.dataset.nav));
  const header = $('#header');
  const topArc = $('#topArc');
  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(update);
  }
  function update() {
    ticking = false;
    vh = window.innerHeight; vw = window.innerWidth;
    const y = window.scrollY;
    const max = Math.max(1, root.scrollHeight - vh);
    const sp = clamp(y / max);
    progressEl.style.setProperty('--sp', sp.toFixed(4));
    if (topArc) topArc.style.strokeDashoffset = String(131.9 * (1 - sp));

    // Encabezado: se oculta al bajar y vuelve al subir
    if (header) {
      const menuOpen = $('#menu') && $('#menu').classList.contains('open');
      if (!menuOpen) {
        if (y > lastY + 4 && y > 220) header.classList.add('is-hidden');
        else if (y < lastY - 4 || y < 120) header.classList.remove('is-hidden');
      }
    }
    boostMarquee(Math.abs(y - lastY));
    lastY = y;

    // Progreso por sección
    pEls.forEach((el) => {
      const rect = el.getBoundingClientRect();
      let p;
      if (el.dataset.p === 'sticky') p = clamp(-rect.top / Math.max(1, rect.height - vh));
      else p = clamp((vh - rect.top) / (rect.height + vh));
      const prev = lastP.get(el);
      if (prev !== p) { lastP.set(el, p); el.style.setProperty('--p', p.toFixed(4)); }
      if (el.id === 'manifiesto') hookMani(p, el);
      else if (el.id === 'pasillos') hookPas(p, el, rect);
      else if (el.id === 'frescura') hookFres(p, el);
    });
    hookProc();

    // Sección activa en el menú
    let activeNav = -1;
    navSections.forEach((s, i) => {
      if (!s) return;
      const r = s.getBoundingClientRect();
      if (r.top < vh * 0.4 && r.bottom > vh * 0.4) activeNav = i;
    });
    navLinks.forEach((a, i) => a.classList.toggle('is-active', i === activeNav));

    revealByGeometry();
  }
  // El engine necesita saber del #frescura (data-p="sticky")
  function setupScroll() {
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();
    window.addEventListener('load', () => { update(); setTimeout(update, 2000); });
    setTimeout(update, 600);
    const top = $('#toTop');
    if (top) top.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }));
  }

  /* ---------- Cursor, magnetismo y tilt ---------- */
  function setupCursor() {
    if (!finePointer) return;
    root.classList.add('has-cursor');
    const dot = document.createElement('div'); dot.className = 'cur-dot';
    const ring = document.createElement('div'); ring.className = 'cur-ring';
    body.appendChild(dot); body.appendChild(ring);
    let x = -100; let y = -100; let rx = -100; let ry = -100;
    window.addEventListener('pointermove', (e) => { x = e.clientX; y = e.clientY; dot.style.transform = `translate(${x}px,${y}px)`; }, { passive: true });
    (function loop() {
      rx += (x - rx) * 0.18; ry += (y - ry) * 0.18;
      ring.style.transform = `translate(${rx}px,${ry}px)`;
      requestAnimationFrame(loop);
    })();
    document.addEventListener('pointerover', (e) => {
      const t = e.target;
      if (!(t instanceof Element)) return;
      const view = t.closest('[data-cursor]');
      const link = t.closest('a, button, summary, .pc');
      ring.classList.toggle('is-view', !!view);
      ring.classList.toggle('is-link', !view && !!link);
      ring.textContent = view ? (view.dataset.cursor || 'ver') : '';
    });
    document.addEventListener('pointerleave', () => { dot.style.opacity = 0; ring.style.opacity = 0; });
    document.addEventListener('pointerenter', () => { dot.style.opacity = 1; ring.style.opacity = 1; });
  }
  function setupMagnetic() {
    if (!finePointer || reduce) return;
    $$('[data-magnetic]').forEach((b) => {
      b.addEventListener('pointermove', (e) => {
        const r = b.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) / r.width;
        const dy = (e.clientY - (r.top + r.height / 2)) / r.height;
        b.style.setProperty('--tx', clamp(dx * 16, -8, 8).toFixed(1) + 'px');
        b.style.setProperty('--ty', clamp(dy * 16, -8, 8).toFixed(1) + 'px');
      });
      b.addEventListener('pointerleave', () => { b.style.setProperty('--tx', '0px'); b.style.setProperty('--ty', '0px'); });
    });
  }
  function tilt(el, max) {
    if (!finePointer || reduce) return;
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width; const py = (e.clientY - r.top) / r.height;
      el.style.setProperty('--ry', ((px - 0.5) * max * 2).toFixed(2) + 'deg');
      el.style.setProperty('--rx', ((0.5 - py) * max * 2).toFixed(2) + 'deg');
      el.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
      el.style.setProperty('--my', (py * 100).toFixed(1) + '%');
    });
    el.addEventListener('pointerleave', () => { el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); });
  }

  /* ---------- Configurador de pedido ---------- */
  const PRODUCTS = [
    ['frutas', 'platano', '🍌', 'Plátano'], ['frutas', 'manzana', '🍎', 'Manzana'], ['frutas', 'naranja', '🍊', 'Naranja'], ['frutas', 'limon', '🍋', 'Limón'], ['frutas', 'aguacate', '🥑', 'Aguacate'],
    ['frutas', 'mango', '🥭', 'Mango'], ['frutas', 'sandia', '🍉', 'Sandía'], ['frutas', 'uva', '🍇', 'Uva'], ['frutas', 'fresa', '🍓', 'Fresa'], ['frutas', 'pina', '🍍', 'Piña'],
    ['verduras', 'jitomate', '🍅', 'Jitomate'], ['verduras', 'cebolla', '🧅', 'Cebolla'], ['verduras', 'chile', '🌶️', 'Chile'], ['verduras', 'cilantro', '🌿', 'Cilantro'], ['verduras', 'papa', '🥔', 'Papa'],
    ['verduras', 'zanahoria', '🥕', 'Zanahoria'], ['verduras', 'calabacita', '🥒', 'Calabacita'], ['verduras', 'lechuga', '🥬', 'Lechuga'], ['verduras', 'ajo', '🧄', 'Ajo'], ['verduras', 'elote', '🌽', 'Elote'],
    ['abarrotes', 'arroz', '🍚', 'Arroz'], ['abarrotes', 'frijol', '🫘', 'Frijol'], ['abarrotes', 'aceite', '🫒', 'Aceite'], ['abarrotes', 'azucar', '🍬', 'Azúcar'], ['abarrotes', 'huevo', '🥚', 'Huevo'],
    ['abarrotes', 'leche', '🥛', 'Leche'], ['abarrotes', 'pasta', '🍝', 'Pasta'], ['abarrotes', 'harina', '🌾', 'Harina'], ['abarrotes', 'cafe', '☕', 'Café'], ['abarrotes', 'galletas', '🍪', 'Galletas']
  ];
  const cart = new Map();
  let currentTab = 'todo';
  const el = {};

  function saveCart() {
    try { sessionStorage.setItem('ibadol-lista', JSON.stringify(Array.from(cart.entries()))); } catch (e) { /* sin almacenamiento */ }
  }
  function loadCart() {
    try {
      const raw = sessionStorage.getItem('ibadol-lista');
      if (!raw) return;
      JSON.parse(raw).forEach(([id, q]) => { if (PRODUCTS.some((p) => p[1] === id) && q > 0) cart.set(id, q); });
    } catch (e) { /* ignorar */ }
  }
  function renderGrid() {
    const list = PRODUCTS.filter((p) => currentTab === 'todo' || p[0] === currentTab);
    el.grid.innerHTML = list.map((p, i) => `
      <div class="pc" data-id="${p[1]}" data-cat="${p[0]}" style="--n:${i}">
        <span class="pc-em" aria-hidden="true">${p[2]}</span>
        <span class="pc-name">${p[3]}</span>
        <span class="pc-check" aria-hidden="true"></span>
        <div class="pc-act">
          <button class="pc-add" type="button" aria-label="Agregar ${p[3]} a tu lista">+</button>
          <div class="pc-step"><button type="button" data-d="-1" aria-label="Quitar uno de ${p[3]}">−</button><b>1</b><button type="button" data-d="1" aria-label="Agregar uno más de ${p[3]}">+</button></div>
        </div>
      </div>`).join('');
    syncCards();
  }
  function syncCards() {
    $$('.pc', el.grid).forEach((c) => {
      const q = cart.get(c.dataset.id) || 0;
      c.classList.toggle('is-in', q > 0);
      const b = $('.pc-step b', c); if (b) b.textContent = q || 1;
    });
  }
  function nameOf(id) { const p = PRODUCTS.find((x) => x[1] === id); return p ? p[3] : id; }
  function renderTicket() {
    let total = 0;
    el.list.innerHTML = '';
    cart.forEach((q, id) => {
      total += q;
      const li = document.createElement('li');
      li.innerHTML = `<span class="q">${q}×</span><span class="nm">${nameOf(id)}</span><button type="button" data-rm="${id}" aria-label="Quitar ${nameOf(id)} de tu lista">✕</button>`;
      el.list.appendChild(li);
    });
    el.empty.hidden = total > 0;
    el.count.textContent = total;
    el.countTxt.textContent = total === 1 ? 'producto' : 'productos';
    el.barCount.textContent = total;
    body.classList.toggle('has-bar', total > 0);
    if (!hasWA) {
      el.send.hidden = true;
      el.micro.textContent = 'El envío por WhatsApp estará disponible muy pronto. Tu lista queda guardada aquí.';
    } else {
      el.send.disabled = total === 0;
      el.sendTxt.textContent = total === 0 ? 'Agrega al menos un producto' : 'Enviar mi lista por WhatsApp';
    }
    syncCards();
  }
  function bump() {
    el.count.classList.remove('bump'); void el.count.offsetWidth; el.count.classList.add('bump');
  }
  function fly(fromEl, emoji) {
    if (reduce || !fromEl || !fromEl.getBoundingClientRect || !fromEl.animate) return;
    const a = fromEl.getBoundingClientRect();
    let target = el.count.getBoundingClientRect();
    if (window.innerWidth < 1024) {
      const b = el.barCount.getBoundingClientRect();
      target = b.top > vh ? { left: vw / 2, top: vh - 44, width: 0, height: 0 } : b;
    }
    const x0 = a.left + a.width / 2 - 14; const y0 = a.top + a.height / 2 - 14;
    const x1 = target.left + target.width / 2 - 14; const y1 = target.top + target.height / 2 - 14;
    const f = document.createElement('div'); f.className = 'fly'; f.textContent = emoji; f.setAttribute('aria-hidden', 'true');
    body.appendChild(f);
    const an = f.animate([
      { transform: `translate(${x0}px,${y0}px) scale(1)`, opacity: 1 },
      { transform: `translate(${(x0 + x1) / 2}px,${Math.min(y0, y1) - 90}px) scale(1.35)`, opacity: 1, offset: 0.5 },
      { transform: `translate(${x1}px,${y1}px) scale(.4)`, opacity: .5 }
    ], { duration: 650, easing: 'cubic-bezier(.45,.05,.55,.95)' });
    an.onfinish = () => { f.remove(); bump(); };
    an.oncancel = () => f.remove();
  }
  function change(id, d, src) {
    const q = (cart.get(id) || 0) + d;
    if (q <= 0) cart.delete(id); else cart.set(id, Math.min(q, 99));
    if (d > 0 && src) { const p = PRODUCTS.find((x) => x[1] === id); fly(src, p ? p[2] : '🛒'); }
    saveCart(); renderTicket();
  }
  function setTab(tab, silent) {
    currentTab = tab;
    $$('.tab', el.tabs).forEach((t) => {
      const on = t.dataset.tab === tab;
      t.classList.toggle('is-on', on); t.setAttribute('aria-selected', String(on));
    });
    moveIndicator();
    renderGrid();
  }
  function moveIndicator() {
    const on = $('.tab.is-on', el.tabs);
    if (!on) return;
    el.ind.style.setProperty('--ix', on.offsetLeft + 'px');
    el.ind.style.setProperty('--iw', on.offsetWidth + 'px');
  }
  function buildMessage() {
    const name = el.name.value.trim();
    const notes = el.notes.value.trim();
    let m = `Hola Ibadol${name ? ', soy ' + name : ''}. Quiero armar este pedido:\n`;
    cart.forEach((q, id) => { m += `• ${q} × ${nameOf(id)}\n`; });
    if (notes) m += `\nNotas: ${notes}\n`;
    m += '\n¿Me confirman disponibilidad? Gracias.';
    return m;
  }
  function openSheet(open) {
    el.ticket.classList.toggle('open', open);
    el.sheetBg.classList.toggle('show', open);
  }
  function setupConfigurator() {
    el.grid = $('#gridProd'); if (!el.grid) return;
    el.tabs = $('#tabs'); el.ind = $('#tabInd'); el.list = $('#tList'); el.empty = $('#tEmpty'); el.count = $('#tCount'); el.countTxt = $('#tCountTxt');
    el.barCount = $('#barCount'); el.send = $('#tSend'); el.sendTxt = $('#tSendTxt'); el.micro = $('#tMicro'); el.name = $('#tName'); el.notes = $('#tNotes');
    el.ticket = $('#ticket'); el.sheetBg = $('#sheetBg'); el.bar = $('#cartBar');
    loadCart();
    setTab('todo');
    renderTicket();
    window.addEventListener('resize', moveIndicator);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(moveIndicator);
    el.tabs.addEventListener('click', (e) => { const t = e.target.closest('.tab'); if (t) setTab(t.dataset.tab); });
    el.grid.addEventListener('click', (e) => {
      const card = e.target.closest('.pc'); if (!card) return;
      const id = card.dataset.id;
      if (e.target.closest('.pc-add')) change(id, 1, $('.pc-em', card));
      else { const s = e.target.closest('[data-d]'); if (s) change(id, Number(s.dataset.d), $('.pc-em', card)); }
    });
    el.list.addEventListener('click', (e) => { const b = e.target.closest('[data-rm]'); if (b) { cart.delete(b.dataset.rm); saveCart(); renderTicket(); } });
    el.send.addEventListener('click', () => {
      if (!hasWA || !cart.size) return;
      window.open(waUrl(buildMessage()), '_blank', 'noopener');
      toast('Abriendo WhatsApp…');
      openSheet(false);
    });
    el.bar.addEventListener('click', () => openSheet(true));
    $('#ticketClose').addEventListener('click', () => openSheet(false));
    el.sheetBg.addEventListener('click', () => openSheet(false));
    window.addEventListener('keydown', (e) => { if (e.key === 'Escape') openSheet(false); });
    $$('[data-cat-go]').forEach((a) => a.addEventListener('click', () => setTab(a.dataset.catGo)));
    // Tilt de tarjetas
    if (finePointer && !reduce) {
      el.grid.addEventListener('pointermove', (e) => {
        const c = e.target.closest('.pc'); if (!c) return;
        const r = c.getBoundingClientRect();
        c.style.setProperty('--ry', (((e.clientX - r.left) / r.width - 0.5) * 12).toFixed(2) + 'deg');
        c.style.setProperty('--rx', ((0.5 - (e.clientY - r.top) / r.height) * 12).toFixed(2) + 'deg');
      });
      el.grid.addEventListener('pointerout', (e) => { const c = e.target.closest('.pc'); if (c) { c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); } });
    }
  }

  /* ---------- FAQ (respaldo si el navegador no soporta details[name]) ---------- */
  function setupFaq() {
    const ds = $$('.faq-list details');
    ds.forEach((d) => d.addEventListener('toggle', () => { if (d.open) ds.forEach((o) => { if (o !== d) o.open = false; }); }));
  }

  /* ---------- Formulario de contacto ---------- */
  function setupForm() {
    const f = $('#cform'); if (!f) return;
    const name = $('#cName'); const msg = $('#cMsg'); const cat = $('#cCat'); const note = $('#cNote');
    if (!hasWA) {
      $('#cSend').hidden = true;
      note.textContent = 'El envío por WhatsApp estará disponible muy pronto. ¡Gracias por tu interés!';
    }
    const setErr = (input, id, text) => {
      const p = $('#' + id); p.textContent = text;
      input.parentElement.classList.toggle('bad', !!text);
      input.setAttribute('aria-invalid', text ? 'true' : 'false');
    };
    name.addEventListener('input', () => { if (name.value.trim()) setErr(name, 'eName', ''); });
    msg.addEventListener('input', () => { if (msg.value.trim().length >= 3) setErr(msg, 'eMsg', ''); });
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      if (f.elements.web && f.elements.web.value) return;
      let ok = true;
      if (!name.value.trim()) { setErr(name, 'eName', 'Escribe tu nombre para saber cómo llamarte.'); ok = false; }
      if (msg.value.trim().length < 3) { setErr(msg, 'eMsg', 'Cuéntanos qué necesitas.'); ok = false; }
      if (!ok) { (name.value.trim() ? msg : name).focus(); return; }
      if (!hasWA) return;
      const text = `Hola Ibadol, soy ${name.value.trim()}. Me interesa: ${cat.value}. ${msg.value.trim()}`;
      window.open(waUrl(text), '_blank', 'noopener');
      toast('Abriendo WhatsApp…');
      note.textContent = '¡Listo! Si no se abrió WhatsApp, vuelve a presionar el botón.';
    });
  }

  /* ---------- Arranque ---------- */
  function init() {
    setupWhatsApp();
    setupMenu();
    setupReveal();
    setupOffscreen();
    setupGallery();
    setupManifesto();
    setupMarquee();
    setupPasillos();
    setupProceso();
    setupConfigurator();
    setupFaq();
    setupForm();
    setupHero();
    setupCursor();
    setupMagnetic();
    $$('[data-tilt]').forEach((t) => tilt(t, 7));
    particles($('#heroCanvas'), 56, ['rgba(198,242,59,1)', 'rgba(255,138,31,1)', 'rgba(20,160,91,1)']);
    particles($('#contCanvas'), 30, ['rgba(198,242,59,1)', 'rgba(255,138,31,1)', 'rgba(246,243,234,1)']);
    setupScroll();
    preloader();
    // Respaldo: aunque el cargador falle, el contenido se revela
    setTimeout(() => { root.classList.add('ready'); body.classList.remove('is-loading'); setupRollerOnce(); }, 3200);
    setupRollerOnce();
  }
  let rollerStarted = false;
  function setupRollerOnce() { if (rollerStarted) return; rollerStarted = true; setupRoller(); }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
