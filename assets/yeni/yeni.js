/* Playskin · yeni ana sayfa davranışları */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const phone = matchMedia('(max-width: 760px)').matches;

  /* Menü */
  const btn = document.querySelector('.menu-btn'), menu = document.getElementById('menu');
  btn.addEventListener('click', () => {
    const open = btn.getAttribute('aria-expanded') !== 'true';
    btn.setAttribute('aria-expanded', open); btn.setAttribute('aria-label', open ? 'Menüyü kapat' : 'Menüyü aç');
    menu.hidden = !open; document.body.style.overflow = open ? 'hidden' : '';
  });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) btn.click(); });

  /* Kontur çizgileri: değer gürültüsü + marching squares, bölüm başına bir kez çizilir */
  const hash = (x, y, s) => { const n = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return n - Math.floor(n); };
  const sm = t => t * t * (3 - 2 * t);
  const vnoise = (x, y, s) => {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    const a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s);
    const u = sm(xf), v = sm(yf);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  const field = (x, y, s) => vnoise(x, y, s) * 0.62 + vnoise(x * 2.1, y * 2.1, s + 9) * 0.28 + vnoise(x * 4.3, y * 4.3, s + 3) * 0.1;
  function drawTopo(cv, seed) {
    const r = cv.getBoundingClientRect(); if (!r.width) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = r.width * dpr; cv.height = r.height * dpr;
    const ctx = cv.getContext('2d'); ctx.scale(dpr, dpr);
    const dark = cv.closest('.dark, .ft-panel') !== null;
    ctx.strokeStyle = dark ? 'rgba(243,241,236,.075)' : 'rgba(22,20,26,.085)';
    ctx.lineWidth = 1;
    const step = 14, cols = Math.ceil(r.width / step) + 1, rows = Math.ceil(r.height / step) + 1;
    const sc = 1 / 260, F = new Float32Array(cols * rows);
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) F[j * cols + i] = field(i * step * sc, j * step * sc, seed);
    ctx.beginPath();
    for (let lv = 0.18; lv < 0.86; lv += 0.045) {
      for (let j = 0; j < rows - 1; j++) for (let i = 0; i < cols - 1; i++) {
        const a = F[j * cols + i], b = F[j * cols + i + 1], c = F[(j + 1) * cols + i + 1], d = F[(j + 1) * cols + i];
        const k = (a > lv) | ((b > lv) << 1) | ((c > lv) << 2) | ((d > lv) << 3);
        if (k === 0 || k === 15) continue;
        const x = i * step, y = j * step;
        const t = (p, q) => (lv - p) / (q - p);
        const T = [x + step * t(a, b), y], R = [x + step, y + step * t(b, c)], B = [x + step * t(d, c), y + step], L = [x, y + step * t(a, d)];
        const seg = (P, Q) => { ctx.moveTo(P[0], P[1]); ctx.lineTo(Q[0], Q[1]); };
        switch (k) {
          case 1: case 14: seg(L, T); break; case 2: case 13: seg(T, R); break;
          case 3: case 12: seg(L, R); break; case 4: case 11: seg(R, B); break;
          case 6: case 9: seg(T, B); break; case 7: case 8: seg(L, B); break;
          case 5: seg(L, T); seg(R, B); break; case 10: seg(T, R); seg(L, B); break;
        }
      }
    }
    ctx.stroke();
  }
  const topos = [...document.querySelectorAll('.topo')];
  const drawAll = () => topos.forEach((c, i) => drawTopo(c, i * 3.7 + 1));
  drawAll(); let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(drawAll, 200); });
  document.fonts && document.fonts.ready.then(drawAll);

  /* Manifesto: kelime kelime aydınlanma */
  const words = document.querySelector('.words');
  if (words) {
    const walk = n => { [...n.childNodes].forEach(c => {
      if (c.nodeType === 3) { const f = document.createDocumentFragment(); c.textContent.split(/(\s+)/).forEach(p => { if (!p) return; if (/^\s+$/.test(p)) f.append(p); else { const s = document.createElement('span'); s.className = 'w'; s.textContent = p; f.append(s); } }); c.replaceWith(f); }
      else if (c.nodeType === 1) walk(c);
    }); };
    walk(words);
  }
  const ws = words ? [...words.querySelectorAll('.w')] : [];

  /* Görünüme girince belirme */
  document.querySelectorAll('.pgrid li, .camp-t, .sp, .gs-foot').forEach(el => el.classList.add('reveal'));
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px' });
  document.querySelectorAll('.reveal').forEach((el, i) => { el.style.transitionDelay = (i % 4) * 0.07 + 's'; io.observe(el); });

  /* Sosyal yelpaze */
  const fan = document.querySelector('.fan');
  if (fan) {
    const imgs = [...fan.children], n = imgs.length;
    const open = () => imgs.forEach((im, i) => { im.style.transform = `rotate(${(i - (n - 1) / 2) * (phone ? 9 : 11)}deg)`; im.style.zIndex = n - Math.abs(i - (n - 1) / 2); });
    if (reduce) open(); else new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { open(); o.disconnect(); } }, { threshold: 0.3 }).observe(fan);
  }

  if (reduce) { ws.forEach(w => w.classList.add('on')); return; }

  /* Kaydırmaya bağlı hareketler */
  const ticks = [...document.querySelectorAll('.tick')].map(el => ({ el, dir: +el.dataset.dir, x: 0 }));
  const band = document.querySelector('.band-row'), bandState = { x: 0 };
  const face = document.querySelector('.hero-face');
  const para = [...document.querySelectorAll('[data-speed]')];
  const bl = document.querySelector('.b-l'), br = document.querySelector('.b-r'), split = document.querySelector('.split');
  const stroke = document.querySelector('.stroke path'), bandSec = document.querySelector('.band');
  let lastY = scrollY, vel = 0, t0 = performance.now();

  function frame(now) {
    const dt = Math.min(now - t0, 50) / 16.7; t0 = now;
    const y = scrollY, vh = innerHeight;
    vel += ((y - lastY) - vel) * 0.18; lastY = y;
    const boost = 1 + Math.min(Math.abs(vel) * 0.12, 6);

    ticks.forEach(t => {
      const w = t.el.firstElementChild.offsetWidth;
      t.x += t.dir * 0.55 * boost * dt; if (t.x <= -w) t.x += w; if (t.x > 0) t.x -= w;
      t.el.style.transform = `translate3d(${t.x}px,0,0) skewX(${Math.max(-8, Math.min(8, -vel * 0.25))}deg)`;
    });
    if (band) { const w = band.firstElementChild.offsetWidth; bandState.x -= 0.8 * boost * dt; if (bandState.x <= -w) bandState.x += w; band.style.transform = `translate3d(${bandState.x}px,0,0)`; }

    if (face) { const p = Math.min(y / vh, 1); face.style.transform = `scale(${1 + p * 0.5}) translateY(${p * 8}vh)`; }

    if (!phone) para.forEach(el => {
      const r = el.parentElement.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      const c = (r.top + r.height / 2 - vh / 2);
      el.style.transform = `translate3d(0,${c * +el.dataset.speed}px,0)`;
    });

    if (split && bl) {
      const r = split.getBoundingClientRect(), p = Math.max(0, Math.min(1, (vh - r.top) / (vh * 0.85)));
      bl.style.transform = `translate3d(${(1 - p) * -40}vw,0,0) rotate(${(1 - p) * -18}deg)`;
      if (br) br.style.transform = `translate3d(${(1 - p) * 40}vw,0,0) rotate(${(1 - p) * 18}deg)`;
    }

    if (ws.length) {
      const r = words.getBoundingClientRect(), p = Math.max(0, Math.min(1, (vh * 0.78 - r.top) / (r.height + vh * 0.25)));
      const k = Math.round(p * ws.length);
      ws.forEach((w, i) => w.classList.toggle('on', i < k));
    }

    if (stroke) { const r = bandSec.getBoundingClientRect(), p = Math.max(0, Math.min(1, (vh - r.top) / (vh + r.height * 0.4))); stroke.style.strokeDashoffset = 1 - p; }

    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
