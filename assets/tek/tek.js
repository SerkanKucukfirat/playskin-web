// Playskin · teknoloji teması: scroll, giriş ve etkileşim animasyonları
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasG = !!(window.gsap && window.ScrollTrigger);
  const anim = hasG && !reduce;
  const phone = () => innerWidth <= 820;
  let lenis = null;

  /* menü */
  const mb = $('.menu-btn'), menu = $('#menu');
  const setMenu = o => {
    menu.hidden = !o; mb.setAttribute('aria-expanded', String(o));
    document.body.classList.toggle('mopen', o);
    mb.querySelector('.mono').textContent = o ? 'Kapat' : 'Menü';
    if (lenis) o ? lenis.stop() : lenis.start();
    if (o && anim) gsap.from('#menu li', { yPercent: 60, opacity: 0, stagger: 0.05, duration: 0.7, ease: 'expo.out' });
  };
  mb.addEventListener('click', () => setMenu(menu.hidden));
  menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); mb.focus(); } });

  /* buton yazısı: dikey yuvarlanma */
  $$('.btn, .hd-nav a').forEach(el => {
    const tn = [...el.childNodes].find(n => n.nodeType === 3 && n.textContent.trim());
    if (!tn) return;
    const t = tn.textContent.trim();
    const r = document.createElement('span'); r.className = 'roll';
    r.innerHTML = '<span></span><span aria-hidden="true"></span>';
    r.children[0].textContent = t; r.children[1].textContent = t;
    tn.replaceWith(r);
  });

  /* kelime bölme */
  function split(el) {
    const out = [];
    const walk = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const parts = n.textContent.split(/(\s+)/);
          const frag = document.createDocumentFragment();
          parts.forEach(p => {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(' ')); return; }
            const w = document.createElement('span'); w.className = 'wd';
            const i = document.createElement('span'); i.className = 'wi'; i.textContent = p;
            w.appendChild(i); frag.appendChild(w); out.push(i);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
      });
    };
    walk(el);
    return out;
  }

  /* imleç */
  const cur = $('.cur');
  if (cur && matchMedia('(hover:hover)').matches) {
    let x = -100, y = -100, cx = -100, cy = -100;
    addEventListener('pointermove', e => { x = e.clientX; y = e.clientY; }, { passive: true });
    const tick = () => { cx += (x - cx) * 0.2; cy += (y - cy) * 0.2; cur.style.transform = `translate(${cx}px,${cy}px)`; requestAnimationFrame(tick); };
    tick();
    $$('[data-cur]').forEach(el => {
      el.addEventListener('pointerenter', () => { cur.querySelector('span').textContent = el.dataset.cur; cur.classList.add('on'); });
      el.addEventListener('pointerleave', () => cur.classList.remove('on'));
    });
  }

  /* hover videoları */
  $$('.dcard').forEach(c => {
    const v = c.querySelector('video'); if (!v) return;
    c.addEventListener('pointerenter', () => { v.preload = 'auto'; v.play().catch(() => {}); });
    c.addEventListener('pointerleave', () => v.pause());
  });
  // görünürken oynayan videolar
  const reelV = $('.reel video');
  if (reelV && 'IntersectionObserver' in window) {
    new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting && !reduce) reelV.play().catch(() => {}); else reelV.pause();
    }), { threshold: 0.15 }).observe(reelV);
  }

  if (!anim) { root.classList.add('static'); $$('.pane').forEach((p, i) => { if (i) p.hidden = true; }); return; }

  gsap.registerPlugin(ScrollTrigger);

  /* lenis */
  if (window.Lenis) {
    lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
    $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
      const id = a.getAttribute('href'); const tg = id === '#top' ? 0 : $(id);
      if (tg === null) return; e.preventDefault(); lenis.scrollTo(tg, { duration: 1.6 });
    }));
  }

  /* başlık: aşağı kayınca gizle, koyu bölümde tersle */
  const hd = $('.hd');
  let lastY = 0;
  const onScroll = y => { if (Math.abs(y - lastY) > 6) { hd.classList.toggle('up', y > lastY && y > 200 && menu.hidden); lastY = y; } };
  lenis ? lenis.on('scroll', e => onScroll(e.scroll)) : addEventListener('scroll', () => onScroll(scrollY), { passive: true });
  $$('.tech, .deep, .ft').forEach(s => ScrollTrigger.create({ trigger: s, start: 'top 40px', end: 'bottom 40px', toggleClass: { targets: hd, className: 'inv' } }));

  /* hero başlığı (preloader sonrası) */
  const heroLines = $$('.hero-h .ln>span');
  gsap.set(heroLines, { yPercent: 110 });
  gsap.set(['.hero-p', '.hero-tag', '.plus'], { opacity: 0 });
  // hero: kaydırınca başlık yukarı
  gsap.to('.hero-h', { yPercent: -40, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  /* bölüm başlıkları: kelime kelime */
  $$('.split').forEach(el => {
    const ws = split(el);
    gsap.from(ws, { yPercent: 115, duration: 1.1, ease: 'expo.out', stagger: 0.05, scrollTrigger: { trigger: el, start: 'top 82%' } });
  });
  $$('.intro-p, .work-h .mono, .tag').forEach(el => gsap.from(el, { y: 30, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%' } }));

  /* film kartı: clip-path büyür, yazılar ayrılır, şerit çizilir */
  const reel = $('.reel');
  const mmReel = () => phone() ? 'inset(18% 8% 18% 8% round 22px)' : 'inset(26% 31% 26% 31% round 22px)';
  gsap.fromTo(reel, { clipPath: mmReel }, { clipPath: 'inset(0% 0% 0% 0% round 22px)', ease: 'none', scrollTrigger: { trigger: '.reel-wrap', start: 'top 85%', end: 'center 50%', scrub: true, invalidateOnRefresh: true } });
  gsap.fromTo('.reel-t .a', { xPercent: 40 }, { xPercent: 0, ease: 'none', scrollTrigger: { trigger: '.reel-wrap', start: 'top 85%', end: 'center 50%', scrub: true } });
  gsap.fromTo('.reel-t .b', { xPercent: -40 }, { xPercent: 0, ease: 'none', scrollTrigger: { trigger: '.reel-wrap', start: 'top 85%', end: 'center 50%', scrub: true } });
  const rib = $('.ribbon path');
  if (rib) {
    const L = rib.getTotalLength();
    gsap.set(rib, { strokeDasharray: L, strokeDashoffset: L });
    gsap.to(rib, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: '.reel-wrap', start: 'top 95%', end: 'bottom 60%', scrub: true } });
  }

  /* ürün sahnesi */
  const panes = $$('.pane'), showC = $('.show-c'), bars = $$('.show-prog i');
  gsap.set(showC, { xPercent: -50, yPercent: -50 });
  panes.forEach((p, i) => {
    const img = $('.prod', p);
    gsap.set(img, { xPercent: -50, yPercent: -50 });
    if (i) { gsap.set(img, { y: 220, rotation: 12, opacity: 0, scale: 0.86 }); gsap.set([$('.pane-l', p), $('.pane-r', p)], { opacity: 0, y: 50 }); }
  });
  const stl = gsap.timeline({ defaults: { ease: 'power3.inOut' }, scrollTrigger: {
    trigger: '.show', start: 'top top', end: 'bottom bottom', scrub: 0.7,
    onUpdate: self => {
      const p = self.progress * panes.length;
      const a = Math.min(panes.length - 1, Math.floor(p + 0.0001));
      bars.forEach((b, i) => b.style.setProperty('--p', clamp(p - i)));
      panes.forEach((pn, i) => pn.classList.toggle('on', i === a));
      showC.style.setProperty('--pc', panes[a].dataset.c);
    }
  } });
  panes.forEach((p, i) => {
    const img = $('.prod', p), txt = [$('.pane-l', p), $('.pane-r', p)];
    stl.to(img, { y: -30, rotation: -2, duration: 0.55, ease: 'none' }, i);
    if (i < panes.length - 1) {
      const n = panes[i + 1], nImg = $('.prod', n), nTxt = [$('.pane-l', n), $('.pane-r', n)];
      stl.to(img, { y: -260, rotation: -14, opacity: 0, scale: 0.8, duration: 0.4 }, i + 0.55)
         .to(txt, { y: -50, opacity: 0, duration: 0.3, stagger: 0.04 }, i + 0.55)
         .to(nImg, { y: 0, rotation: 0, opacity: 1, scale: 1, duration: 0.45 }, i + 0.7)
         .to(nTxt, { y: 0, opacity: 1, duration: 0.35, stagger: 0.05 }, i + 0.78);
    }
  });
  stl.to({}, { duration: 0.15 }, panes.length - 0.15);
  // fare paralaksı
  const qx = gsap.quickTo(showC, 'x', { duration: 1.2, ease: 'power3' }), qy = gsap.quickTo(showC, 'y', { duration: 1.2, ease: 'power3' });
  addEventListener('pointermove', e => { qx((e.clientX / innerWidth - 0.5) * 40); qy((e.clientY / innerHeight - 0.5) * 30); }, { passive: true });

  /* teknoloji kartları ve sayaçlar */
  $$('.dmed, .cm').forEach(m => {
    gsap.fromTo(m, { clipPath: 'inset(100% 0% 0% 0% round 18px)' }, { clipPath: 'inset(0% 0% 0% 0% round 18px)', duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: m, start: 'top 88%' } });
    const im = m.querySelector('img');
    if (im) gsap.fromTo(im, { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: m, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  $$('.card, .dcard').forEach((c, i) => gsap.from($$('.mono, h3, .dp', c), { y: 24, opacity: 0, duration: 0.9, ease: 'expo.out', stagger: 0.06, delay: (i % 2) * 0.08, scrollTrigger: { trigger: c, start: 'top 80%' } }));
  $$('[data-count]').forEach(el => {
    const n = +el.dataset.count, o = { v: 0 };
    ScrollTrigger.create({ trigger: el, start: 'top 90%', once: true, onEnter: () => gsap.to(o, { v: n, duration: 1.8, ease: 'expo.out', onUpdate: () => { el.textContent = Math.round(o.v); } }) });
  });

  /* derinlik: kelimeler dağılır */
  const words = $$('.deep-w .r>span');
  const dtl = gsap.timeline({ scrollTrigger: { trigger: '.deep', start: 'top top', end: 'bottom bottom', scrub: 0.6 } });
  dtl.from(words, { opacity: 0, yPercent: 60, stagger: 0.03, duration: 0.18, ease: 'power2.out' }, 0);
  words.forEach((w, i) => {
    const ang = (i / words.length) * Math.PI * 2 + 0.6;
    dtl.to(w, { x: () => Math.cos(ang) * innerWidth * (0.42 + (i % 3) * 0.08), y: () => Math.sin(ang) * innerHeight * 0.42, scale: 2.6 + (i % 2), opacity: 0, ease: 'power2.in', duration: 0.6 }, 0.32);
  });
  dtl.fromTo('.halo', { scale: 0.5, opacity: 0.2 }, { scale: 1.7, opacity: 1, ease: 'none', duration: 1 }, 0);
  dtl.fromTo('.deep-c', { opacity: 0 }, { opacity: 1, duration: 0.2 }, 0.75);

  /* b2b halka + liste */
  gsap.fromTo('.tube', { rotation: -30, scaleY: 0.55, scaleX: 1 }, { rotation: 70, scaleY: 1, scaleX: 0.7, ease: 'none', scrollTrigger: { trigger: '.b2b', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.from('.b2b-l li', { y: 40, opacity: 0, stagger: 0.1, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.b2b-l', start: 'top 85%' } });
  gsap.from('.b2b-cta > *', { y: 30, opacity: 0, stagger: 0.08, duration: 0.9, ease: 'expo.out', scrollTrigger: { trigger: '.b2b-cta', start: 'top 92%' } });

  /* footer harfleri */
  gsap.from('.ft-word span', { yPercent: 100, ease: 'none', stagger: 0.04, scrollTrigger: { trigger: '.ft-word', start: 'top bottom', end: 'bottom bottom', scrub: true } });

  function clamp(v, a = 0, b = 1) { return Math.min(b, Math.max(a, v)); }

  /* preloader */
  const pre = $('.pre'), num = $('.pre-n');
  const cnt = { v: 0 };
  const loaded = Promise.race([
    Promise.all([
      new Promise(r => (window.__glDone ? r() : addEventListener('glready', r, { once: true }))),
      document.fonts ? document.fonts.ready : Promise.resolve(),
      new Promise(r => (document.readyState === 'complete' ? r() : addEventListener('load', r, { once: true })))
    ]),
    new Promise(r => setTimeout(r, 5000))
  ]);
  const count = gsap.to(cnt, { v: 92, duration: 1.6, ease: 'power2.out', onUpdate: () => { num.textContent = String(Math.round(cnt.v)).padStart(2, '0'); } });
  loaded.then(() => {
    count.kill();
    gsap.timeline()
      .to(cnt, { v: 100, duration: 0.35, ease: 'power1.out', onUpdate: () => { num.textContent = String(Math.round(cnt.v)).padStart(2, '0'); } })
      .add(() => { ScrollTrigger.refresh(); })
      .to(num, { yPercent: -100, opacity: 0, duration: 0.5, ease: 'expo.in' })
      .to('.pre-tiles i', { scale: 0, duration: 0.8, ease: 'expo.inOut', stagger: { grid: [3, 5], from: 'center', amount: 0.45 } }, '-=.2')
      .to(heroLines, { yPercent: 0, duration: 1.2, ease: 'expo.out', stagger: 0.08 }, '-=.6')
      .to(['.hero-p', '.hero-tag', '.plus'], { opacity: 1, duration: 1, stagger: 0.06 }, '-=1')
      .from('.hd', { y: -30, opacity: 0, duration: 0.9, ease: 'expo.out', clearProps: 'transform,opacity' }, '-=1.1')
      .add(() => { pre.remove(); lenis && lenis.start(); });
  });
  let rf;
  $$('img').forEach(im => { if (!im.complete) im.addEventListener('load', () => { clearTimeout(rf); rf = setTimeout(() => ScrollTrigger.refresh(), 200); }, { once: true }); });
})();
