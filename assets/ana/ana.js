/* Playskin · ana sayfa v2 davranışları — GSAP ScrollTrigger + Lenis */
(() => {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const phone = () => matchMedia('(max-width: 760px)').matches;
  const hasGsap = !!(window.gsap && window.ScrollTrigger);
  const animate = hasGsap && !reduce;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const seg = (p, a, b) => clamp((p - a) / (b - a));
  const ease = t => 1 - Math.pow(1 - t, 3);

  if (!animate) root.classList.add('static');

  /* ---------- Menü ---------- */
  const btn = $('.menu-btn'), menu = $('#menu');
  let lenis = null;
  btn.addEventListener('click', () => {
    const open = btn.getAttribute('aria-expanded') !== 'true';
    btn.setAttribute('aria-expanded', open); btn.setAttribute('aria-label', open ? 'Menüyü kapat' : 'Menüyü aç');
    menu.hidden = !open; document.body.style.overflow = open ? 'hidden' : '';
    if (lenis) open ? lenis.stop() : lenis.start();
  });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) btn.click(); });

  /* ---------- Kontur çizgileri ---------- */
  const hash = (x, y, s) => { const n = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return n - Math.floor(n); };
  const sm = t => t * t * (3 - 2 * t);
  const vnoise = (x, y, s) => {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    const a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s);
    const u = sm(xf), v = sm(yf);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  const fbm = (x, y, s) => vnoise(x, y, s) * 0.62 + vnoise(x * 2.1, y * 2.1, s + 9) * 0.28 + vnoise(x * 4.3, y * 4.3, s + 3) * 0.1;
  function drawTopo(cv, seed) {
    const r = cv.getBoundingClientRect(); if (!r.width) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = r.width * dpr; cv.height = r.height * dpr;
    const ctx = cv.getContext('2d'); ctx.scale(dpr, dpr);
    const dark = cv.closest('.light') === null;
    ctx.strokeStyle = dark ? 'rgba(54,226,255,.085)' : 'rgba(44,107,255,.11)';
    ctx.lineWidth = 1;
    const step = 14, cols = Math.ceil(r.width / step) + 1, rows = Math.ceil(r.height / step) + 1;
    const sc = 1 / 260, F = new Float32Array(cols * rows);
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) F[j * cols + i] = fbm(i * step * sc, j * step * sc, seed);
    ctx.beginPath();
    for (let lv = 0.18; lv < 0.86; lv += 0.045) {
      for (let j = 0; j < rows - 1; j++) for (let i = 0; i < cols - 1; i++) {
        const a = F[j * cols + i], b = F[j * cols + i + 1], c = F[(j + 1) * cols + i + 1], d = F[(j + 1) * cols + i];
        const k = (a > lv) | ((b > lv) << 1) | ((c > lv) << 2) | ((d > lv) << 3);
        if (k === 0 || k === 15) continue;
        const x = i * step, y = j * step, t = (p, q) => (lv - p) / (q - p);
        const T = [x + step * t(a, b), y], R = [x + step, y + step * t(b, c)], B = [x + step * t(d, c), y + step], L = [x, y + step * t(a, d)];
        const s2 = (P, Q) => { ctx.moveTo(P[0], P[1]); ctx.lineTo(Q[0], Q[1]); };
        switch (k) {
          case 1: case 14: s2(L, T); break; case 2: case 13: s2(T, R); break;
          case 3: case 12: s2(L, R); break; case 4: case 11: s2(R, B); break;
          case 6: case 9: s2(T, B); break; case 7: case 8: s2(L, B); break;
          case 5: s2(L, T); s2(R, B); break; case 10: s2(T, R); s2(L, B); break;
        }
      }
    }
    ctx.stroke();
  }
  const topos = $$('.topo');
  const drawAllTopo = () => topos.forEach((c, i) => drawTopo(c, i * 3.7 + 1));

  /* ---------- Açılış: portre → neon maske açılımı (canvas) ---------- */
  const cv = $('#reveal'), ctx = cv.getContext('2d');
  const imgA = new Image(), imgB = new Image();
  imgA.src = 'assets/katalog/lab-model.webp'; imgB.src = 'assets/lab/led/neon-1.webp';
  const loadImg = im => new Promise(r => { if (im.complete && im.naturalWidth) r(); else { im.onload = r; im.onerror = r; } });
  const GW = 150;
  let W = 0, H = 0, GH = 0, N = null, mk, mctx, gl, gctx, off, octx, lastT = -1, wantT = 0;
  function cover(c, im, fx, fy) {
    if (!im.naturalWidth) return;
    const s = Math.max(W / im.naturalWidth, H / im.naturalHeight), w = im.naturalWidth * s, h = im.naturalHeight * s;
    c.drawImage(im, clamp(W / 2 - fx * w, W - w, 0), clamp(H / 2 - fy * h, H - h, 0), w, h);
  }
  function sizeReveal() {
    const r = cv.getBoundingClientRect(); if (!r.width) return;
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    W = cv.width = Math.round(r.width * dpr); H = cv.height = Math.round(r.height * dpr);
    GH = Math.max(10, Math.round(GW * H / W));
    N = new Float32Array(GW * GH);
    let lo = 9, hi = -9;
    for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
      const x = i / GW, y = j / GH;
      const dx = (x - 0.5) * (W / H), dy = y - 0.38;
      const v = fbm(x * 5.2, y * 5.2 * H / W, 7) * 0.62 + Math.sqrt(dx * dx + dy * dy) * 0.55;
      N[j * GW + i] = v; lo = Math.min(lo, v); hi = Math.max(hi, v);
    }
    for (let k = 0; k < N.length; k++) N[k] = (N[k] - lo) / (hi - lo);
    mk = document.createElement('canvas'); mk.width = GW; mk.height = GH; mctx = mk.getContext('2d');
    gl = document.createElement('canvas'); gl.width = GW; gl.height = GH; gctx = gl.getContext('2d');
    off = document.createElement('canvas'); off.width = W; off.height = H; octx = off.getContext('2d');
    lastT = -1; drawReveal(wantT);
  }
  function drawReveal(t) {
    wantT = t;
    if (!N || Math.abs(t - lastT) < 0.002) return;
    lastT = t;
    const th = -0.04 + t * 1.12;
    const md = mctx.createImageData(GW, GH), gd = gctx.createImageData(GW, GH);
    for (let k = 0; k < N.length; k++) {
      const n = N[k], a = clamp((th - n) / 0.05), e = (t > 0.01 && t < 0.99) ? clamp(1 - Math.abs(th - n) / 0.03) : 0, o = k * 4;
      md.data[o] = md.data[o + 1] = md.data[o + 2] = 255; md.data[o + 3] = a * 255;
      gd.data[o] = 54; gd.data[o + 1] = 226; gd.data[o + 2] = 255; gd.data[o + 3] = e * 255;
    }
    mctx.putImageData(md, 0, 0); gctx.putImageData(gd, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.filter = 'saturate(.8) contrast(1.04)';
    cover(ctx, imgA, 0.46, 0.3);
    ctx.filter = 'none';
    octx.globalCompositeOperation = 'source-over'; octx.clearRect(0, 0, W, H);
    cover(octx, imgB, 0.5, 0.42);
    octx.globalCompositeOperation = 'destination-in'; octx.imageSmoothingQuality = 'high';
    octx.drawImage(mk, 0, 0, W, H);
    ctx.drawImage(off, 0, 0);
    ctx.globalCompositeOperation = 'lighter';
    ctx.filter = 'blur(6px)'; ctx.drawImage(gl, 0, 0, W, H);
    ctx.filter = 'none'; ctx.globalAlpha = .9; ctx.drawImage(gl, 0, 0, W, H); ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    const g = ctx.createLinearGradient(0, H * 0.7, 0, H); g.addColorStop(0, 'rgba(5,8,19,0)'); g.addColorStop(1, 'rgba(5,8,19,.55)');
    ctx.fillStyle = g; ctx.fillRect(0, H * 0.7, W, H * 0.3);
  }

  /* ---------- Yardımcılar ---------- */
  function splitWords(el) {
    const walk = n => [...n.childNodes].forEach(c => {
      if (c.nodeType === 3) {
        const f = document.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach(p => {
          if (!p) return;
          if (/^\s+$/.test(p)) { f.append(' '); return; }
          const o = document.createElement('span'), i = document.createElement('span');
          o.className = 'wd'; i.className = 'wi'; i.textContent = p; o.append(i); f.append(o);
        });
        c.replaceWith(f);
      } else if (c.nodeType === 1 && c.tagName !== 'BR') walk(c);
    });
    walk(el);
    return $$('.wi', el);
  }
  const words = $('.words');
  const ws = words ? splitWords(words).map(w => (w.parentElement.classList.add('w'), w.parentElement)) : [];

  /* ---------- Statik durum (animasyon yok) ---------- */
  const pre = $('.pre');
  if (!animate) {
    pre.remove(); document.body.classList.remove('loading');
    drawAllTopo(); addEventListener('resize', () => { drawAllTopo(); sizeReveal(); });
    Promise.all([loadImg(imgA), loadImg(imgB)]).then(() => { sizeReveal(); drawReveal(1); });
    ws.forEach(w => w.classList.add('on'));
    $$('.fan img').forEach((im, i, a) => { im.style.transform = `rotate(${(i - (a.length - 1) / 2) * 11}deg)`; });
    const sc = $('.scrib text'); if (sc) { sc.style.strokeDashoffset = 0; sc.style.fill = 'rgba(44,107,255,.9)'; }
    return;
  }

  /* ---------- Lenis + ScrollTrigger ---------- */
  gsap.registerPlugin(ScrollTrigger);
  if (window.Lenis) {
    lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
  }

  /* Üst bar: aşağı kaydırınca gizlen */
  const hd = $('.hd'), cta = $('.hd-cta');
  let lastY = 0;
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: s => {
    const y = s.scroll(), down = y > lastY + 2, up = y < lastY - 2;
    if (down && y > 300) { hd.classList.add('up'); cta.classList.add('up'); }
    if (up || y < 300) { hd.classList.remove('up'); cta.classList.remove('up'); }
    lastY = y;
  } });

  /* Bölüm renkleri */
  const bgl = $('#bgl');
  $$('[data-bg]').forEach(s => ScrollTrigger.create({
    trigger: s, start: 'top 55%', end: 'bottom 55%',
    onToggle: self => { if (self.isActive) gsap.to(bgl, { backgroundColor: s.dataset.bg, duration: 0.7, ease: 'power2.out', overwrite: true }); }
  }));

  /* 1 · Açılış sahnesi */
  const card = $('.hx-card'), sig = $('.hx-sig'), tickWrap = $('.hx-tick'), prog = $('.hx-prog i');
  const fades = $$('.hx-label, .hx-cap');
  function hero(p) {
    drawReveal(ease(seg(p, 0.02, 0.52)));
    const s = ease(seg(p, 0.5, 0.8));
    const k = 1 - (phone() ? 0.22 : 0.46) * s;
    card.style.transform = `scale(${k})`;
    card.style.clipPath = `inset(0% round ${(22 * s) / k}px)`;
    tickWrap.style.opacity = seg(p, 0.5, 0.68);
    sig.style.clipPath = `inset(-20% ${100 - 100 * ease(seg(p, 0.74, 0.96))}% -20% 0)`;
    fades.forEach(f => f.style.opacity = 0.75 * (1 - seg(p, 0.4, 0.5)));
    prog.style.transform = `scaleY(${p})`;
  }
  ScrollTrigger.create({ trigger: '.hx', start: 'top top', end: 'bottom bottom', onUpdate: s => hero(s.progress) });

  /* Kayan yazılar (hız kaydırmaya bağlı) */
  const ticks = $$('.tick').map(el => ({ el, dir: +el.dataset.dir, x: 0 }));
  gsap.ticker.add((t, dt) => {
    const v = lenis ? lenis.velocity : 0, boost = 1 + Math.min(Math.abs(v) * 0.08, 5), f = Math.min(dt, 50) / 16.7;
    ticks.forEach(k => {
      const w = k.el.firstElementChild.offsetWidth; if (!w) return;
      k.x += k.dir * 0.6 * boost * f; if (k.x <= -w) k.x += w; if (k.x > 0) k.x -= w;
      k.el.style.transform = `translate3d(${k.x}px,0,0) skewX(${clamp(-v * 0.4, -8, 8)}deg)`;
    });
  });

  /* 2 · Manifesto */
  ScrollTrigger.create({ trigger: '.mf', start: 'top top', end: 'bottom bottom', onUpdate: s => {
    const k = Math.round(seg(s.progress, 0.05, 0.85) * ws.length);
    ws.forEach((w, i) => w.classList.toggle('on', i < k));
  } });

  /* Başlıklar: kelime kelime maskeden yükselme */
  $$('[data-split]').forEach(el => {
    const parts = splitWords(el);
    gsap.from(parts, { yPercent: 115, rotate: 4, duration: 1.1, ease: 'expo.out', stagger: 0.06, scrollTrigger: { trigger: el, start: 'top 85%' } });
  });

  /* Görseller: perde açılımı + paralaks */
  $$('.ph').forEach(ph => {
    const im = $('.im', ph), img = $('img', ph);
    gsap.timeline({ scrollTrigger: { trigger: ph, start: 'top 88%' } })
      .to(im, { clipPath: 'inset(0% 0 0 0)', duration: 1.2, ease: 'expo.out' })
      .to(img, { scale: 1, duration: 1.6, ease: 'expo.out' }, 0);
  });
  ScrollTrigger.matchMedia({
    '(min-width: 761px)': () => {
      $$('[data-speed]').forEach(el => gsap.to(el, {
        y: () => +el.dataset.speed * -900, ease: 'none',
        scrollTrigger: { trigger: el.closest('section'), start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true }
      }));
      gsap.fromTo('.duo-mid', { rotate: -16, yPercent: 60, scale: 0.8 }, { rotate: 8, yPercent: -40, scale: 1, ease: 'none', scrollTrigger: { trigger: '.duo', start: 'top bottom', end: 'bottom top', scrub: true } });
    }
  });

  /* 4 · Kabin / Ev */
  gsap.from('.duo-s.l .duo-t, .duo-s.l .duo-d, .duo-s.l .arr', { xPercent: -40, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: 0.08, scrollTrigger: { trigger: '.duo', start: 'top 65%' } });
  gsap.from('.duo-s.r .duo-t, .duo-s.r .duo-d, .duo-s.r .arr', { xPercent: 40, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: 0.08, scrollTrigger: { trigger: '.duo', start: 'top 65%' } });

  /* 5 · Film: küçük pencereden tam ekrana */
  const flv = $('.fl-v'), flt = $('.fl-t'), flh = $('.fl-hint');
  ScrollTrigger.create({ trigger: '.fl', start: 'top top', end: 'bottom bottom', onUpdate: s => {
    const e = ease(seg(s.progress, 0, 0.6)), tb = phone() ? 30 : 28, sd = phone() ? 14 : 34;
    flv.style.clipPath = `inset(${tb * (1 - e)}% ${sd * (1 - e)}% ${tb * (1 - e)}% ${sd * (1 - e)}% round ${22 * (1 - e)}px)`;
    flt.style.opacity = seg(s.progress, 0.55, 0.75);
    flt.style.transform = `translateY(${30 * (1 - seg(s.progress, 0.55, 0.8))}px)`;
    flh.style.opacity = 0.7 * (1 - seg(s.progress, 0, 0.25));
  } });

  /* 6 · Koleksiyon kartları */
  gsap.from('.pgrid li', { y: 90, rotateX: -40, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: 0.07, scrollTrigger: { trigger: '.pgrid', start: 'top 82%' } });
  gsap.from('.hof-foot', { y: 40, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.hof-foot', start: 'top 90%' } });

  /* 7 · LED: ışık hüzmesi */
  gsap.to('.beam', { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '.dev', start: 'top 75%', end: 'center 40%', scrub: true } });
  gsap.from('.dev-t > :not(h2)', { y: 30, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.08, scrollTrigger: { trigger: '.dev-t', start: 'top 75%' } });

  /* 8 · İş ortaklığı: el yazısı çizimi + liste */
  gsap.timeline({ scrollTrigger: { trigger: '.b2b', start: 'top 80%', end: 'top 5%', scrub: true } })
    .to('.scrib text', { strokeDashoffset: 0, ease: 'none', duration: 1 })
    .to('.scrib text', { fill: 'rgba(44,107,255,.9)', ease: 'none', duration: 0.3 });
  gsap.from('.b2b-list li', { y: 50, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.1, scrollTrigger: { trigger: '.b2b-list', start: 'top 85%' } });

  /* 9 · Sosyal yelpaze */
  const fanImgs = $$('.fan img');
  ScrollTrigger.create({ trigger: '.fan', start: 'top 95%', end: 'bottom 70%', scrub: true, onUpdate: s => {
    const p = ease(s.progress), n = fanImgs.length, step = phone() ? 9 : 11;
    fanImgs.forEach((im, i) => {
      const c = i - (n - 1) / 2;
      im.style.transform = `translateY(${(1 - p) * 60}%) rotate(${c * step * p}deg)`;
      im.style.zIndex = n - Math.abs(c);
    });
  } });

  /* 10 · Alt bilgi */
  gsap.from('.ft-sig', { clipPath: 'inset(-20% 100% -20% 0)', duration: 1.6, ease: 'power2.inOut', scrollTrigger: { trigger: '.ft-panel', start: 'top 40%' } });
  gsap.from('.ft-prod', { y: 120, rotate: -8, opacity: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.ft-panel', start: 'top 50%' } });

  /* ---------- Yükleme ekranı ---------- */
  const num = $('.pre-n'), bar = $('.pre-bar i'), cnt = { v: 0 };
  const ready = Promise.race([Promise.all([loadImg(imgA), loadImg(imgB), document.fonts ? document.fonts.ready : 0]), new Promise(r => setTimeout(r, 4000))]);
  const count = gsap.to(cnt, { v: 100, duration: 1.4, ease: 'power2.inOut', onUpdate: () => { num.textContent = Math.round(cnt.v); bar.style.transform = `scaleX(${cnt.v / 100})`; } });
  Promise.all([ready, count.then()]).then(() => {
    drawAllTopo(); sizeReveal(); hero(0); ScrollTrigger.refresh();
    addEventListener('resize', () => { drawAllTopo(); sizeReveal(); });
    let rf; const later = () => { clearTimeout(rf); rf = setTimeout(() => { ScrollTrigger.refresh(); drawAllTopo(); }, 150); };
    $$('img').forEach(im => { if (!im.complete) im.addEventListener('load', later, { once: true }); });
    gsap.timeline()
      .to(pre, { yPercent: -100, duration: 0.95, ease: 'expo.inOut' })
      .from('#reveal', { scale: 1.12, duration: 1.6, ease: 'expo.out', clearProps: 'transform' }, 0.25)
      .from('.hd, .hd-cta', { y: -30, opacity: 0, duration: 0.9, ease: 'expo.out', clearProps: 'transform,opacity' }, 0.5)
      .add(() => { pre.remove(); document.body.classList.remove('loading'); if (lenis) lenis.start(); }, 0.9);
  });
})();
