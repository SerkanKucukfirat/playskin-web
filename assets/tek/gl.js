// Playskin · WebGL sahneleri: hero lipozom alanı + derinlik tüneli
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const phone = () => innerWidth <= 820;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
let done = false;
const ready = () => { if (done) return; done = true; window.__glDone = true; dispatchEvent(new Event('glready')); };

function makeRenderer(canvas) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio, phone() ? 1.5 : 1.75));
  r.outputColorSpace = THREE.SRGBColorSpace;
  r.toneMapping = THREE.ACESFilmicToneMapping;
  r.toneMappingExposure = 1.05;
  return r;
}

try {
  /* ---------- 1 · HERO ---------- */
  const heroEl = document.querySelector('.hero');
  const c1 = document.getElementById('gl');
  const r1 = makeRenderer(c1);
  const s1 = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(r1);
  const env = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  s1.environment = env;
  const cam1 = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  cam1.position.set(0, 0, 16);
  const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(4, 6, 8); s1.add(key);
  const rim = new THREE.DirectionalLight(0x8fb0ff, 1.2); rim.position.set(-6, -2, -4); s1.add(rim);

  const mWhite = new THREE.MeshPhysicalMaterial({ color: 0xf3f5ff, roughness: 0.14, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.08 });
  const mBlue = new THREE.MeshPhysicalMaterial({ color: 0x2c5bff, roughness: 0.22, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.1 });
  const mIce = new THREE.MeshPhysicalMaterial({ color: 0xbfe9ff, roughness: 0.06, metalness: 0, clearcoat: 1, transparent: true, opacity: 0.55, envMapIntensity: 1.4 });
  const sphere = new THREE.SphereGeometry(1, 48, 32);
  const capsule = new THREE.CapsuleGeometry(0.42, 1.3, 12, 24);

  const group = new THREE.Group(); s1.add(group);
  const bodies = [];
  const N = phone() ? 20 : 34;
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < N; i++) {
    const isCap = i % 6 === 5;
    const mat = isCap ? mBlue : (i % 3 === 0 ? mBlue : (i % 3 === 1 ? mWhite : mIce));
    const m = new THREE.Mesh(isCap ? capsule : sphere, mat);
    const sc = isCap ? 0.55 + rnd() * 0.4 : 0.18 + Math.pow(rnd(), 1.6) * 0.95;
    m.scale.setScalar(sc);
    // ürünün etrafında kabuk, ortayı boş bırak
    let x, y, z;
    do { x = (rnd() * 2 - 1) * 7.5; y = (rnd() * 2 - 1) * 4.6; z = (rnd() * 2 - 1) * 4; }
    while (Math.abs(x) < 2.4 && Math.abs(y) < 3.8 && z > -2.5);
    m.position.set(x, y, z);
    m.rotation.set(rnd() * 6, rnd() * 6, rnd() * 6);
    group.add(m);
    bodies.push({ m, home: new THREE.Vector3(x, y, z), v: new THREE.Vector3(), ph: rnd() * 6.28, f: 0.4 + rnd() * 0.6, rs: (rnd() - 0.5) * 0.01 });
  }

  // ürün: alfa kanallı doku, düzlem
  const tex = new THREE.TextureLoader().load('assets/lab/nad-serum.webp', t => { t.colorSpace = THREE.SRGBColorSpace; ready(); });
  const PH = 6.6, PW = PH * 810 / 1800;
  const prod = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false }));
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(1.6, 48), new THREE.MeshBasicMaterial({ color: 0x1a2560, transparent: true, opacity: 0.16, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.set(0, -PH / 2 - 0.05, 0); shadow.scale.set(1, 0.35, 1);
  const pg = new THREE.Group(); pg.add(prod); pg.add(shadow); s1.add(pg);
  setTimeout(() => ready(), 4000);

  const mouse = new THREE.Vector2(9, 9), mSm = new THREE.Vector2(0, 0);
  const ray = new THREE.Raycaster();
  addEventListener('pointermove', e => { mouse.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); }, { passive: true });

  function size1() {
    const w = heroEl.clientWidth, h = heroEl.clientHeight;
    r1.setSize(w, h, false); cam1.aspect = w / h;
    cam1.position.z = w / h < 0.8 ? 24 : 16;
    pg.scale.setScalar(w / h < 0.8 ? 0.9 : 1);
    pg.position.y = w / h < 0.8 ? 1.2 : 0;
    if (w / h > 1.1) cam1.setViewOffset(w, h, -w * 0.14, 0, w, h); else cam1.clearViewOffset();
    cam1.updateProjectionMatrix();
  }

  /* ---------- 2 · DERİNLİK TÜNELİ ---------- */
  const deepEl = document.querySelector('.deep');
  const c2 = document.getElementById('gl2');
  let r2, s2, cam2, lipo, inner, rings = [], inst, deepOk = false;
  if (deepEl && c2) {
    r2 = makeRenderer(c2);
    s2 = new THREE.Scene(); s2.fog = new THREE.Fog(0x05060b, 6, 46);
    s2.environment = env;
    cam2 = new THREE.PerspectiveCamera(50, 1, 0.1, 120);
    s2.add(new THREE.AmbientLight(0x7aa0ff, 0.5));
    const pl = new THREE.PointLight(0x5fe3f7, 30, 30); pl.position.set(0, 2, 4); s2.add(pl);
    // lipozom: çift katmanlı küre
    lipo = new THREE.Group();
    lipo.add(new THREE.Mesh(new THREE.SphereGeometry(1.2, 64, 48), new THREE.MeshPhysicalMaterial({ color: 0xdfe8ff, roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.32, envMapIntensity: 2 })));
    lipo.add(new THREE.Mesh(new THREE.SphereGeometry(1.02, 48, 32), new THREE.MeshBasicMaterial({ color: 0x5fe3f7, wireframe: true, transparent: true, opacity: 0.18 })));
    inner = new THREE.Mesh(new THREE.SphereGeometry(0.55, 48, 32), new THREE.MeshPhysicalMaterial({ color: 0x2c5bff, emissive: 0x1a3cff, emissiveIntensity: 0.9, roughness: 0.2, clearcoat: 1 }));
    lipo.add(inner);
    s2.add(lipo);
    // partikül tüneli
    const M = phone() ? 420 : 900;
    inst = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.09, 1), new THREE.MeshBasicMaterial({ color: 0xffffff }), M);
    const d = new THREE.Object3D(), col = new THREE.Color();
    for (let i = 0; i < M; i++) {
      const a = rnd() * 6.283, rr = 3 + rnd() * 6;
      d.position.set(Math.cos(a) * rr, Math.sin(a) * rr, -rnd() * 110 + 8);
      d.scale.setScalar(0.4 + rnd() * 1.8); d.updateMatrix(); inst.setMatrixAt(i, d.matrix);
      inst.setColorAt(i, col.set(rnd() < 0.55 ? 0x5fe3f7 : (rnd() < 0.6 ? 0x2c5bff : 0xffffff)));
    }
    s2.add(inst);
    for (let i = 0; i < 16; i++) {
      const t = new THREE.Mesh(new THREE.TorusGeometry(5.2, 0.012, 6, 96), new THREE.MeshBasicMaterial({ color: 0x5fe3f7, transparent: true, opacity: 0.35 }));
      t.position.z = -i * 7; s2.add(t); rings.push(t);
    }
    deepOk = true;
  }
  function size2() {
    if (!deepOk) return;
    const w = innerWidth, h = innerHeight;
    r2.setSize(w, h, false); cam2.aspect = w / h; cam2.updateProjectionMatrix();
  }

  const resize = () => { size1(); size2(); };
  addEventListener('resize', resize); resize();
  document.documentElement.classList.add('gl');

  const clock = new THREE.Clock();
  const tmp = new THREE.Vector3();
  function frame() {
    const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
    mSm.lerp(mouse.x > 5 ? new THREE.Vector2(0, 0) : mouse, 0.06);

    // hero
    const hr = heroEl.getBoundingClientRect();
    if (hr.bottom > 0 && hr.top < innerHeight) {
      const s = clamp(-hr.top / hr.height);
      ray.setFromCamera(mouse, cam1);
      const o = ray.ray.origin, dir = ray.ray.direction;
      const spread = 1 + s * 0.9;
      for (const b of bodies) {
        const p = b.m.position;
        tmp.copy(b.home).multiplyScalar(spread);
        tmp.y += reduce ? 0 : Math.sin(t * b.f + b.ph) * 0.25;
        b.v.addScaledVector(tmp.sub(p), 0.018);
        if (mouse.x < 5) {
          const k = (p.z - o.z) / dir.z;
          const mx = o.x + dir.x * k, my = o.y + dir.y * k;
          const dx = p.x - mx, dy = p.y - my, dist = Math.hypot(dx, dy) || 1, R = 2.6;
          if (dist < R) { const f = (R - dist) * 0.05; b.v.x += dx / dist * f; b.v.y += dy / dist * f; }
        }
        b.v.multiplyScalar(0.9);
        p.add(b.v);
        b.m.rotation.x += b.rs + b.v.y * 0.05; b.m.rotation.y += b.rs + b.v.x * 0.05;
      }
      group.rotation.y = mSm.x * 0.12; group.rotation.x = -mSm.y * 0.06;
      pg.rotation.y = mSm.x * 0.22; pg.rotation.x = -mSm.y * 0.08;
      prod.position.y = reduce ? 0 : Math.sin(t * 0.8) * 0.12;
      pg.position.z = -s * 3; prod.material.opacity = 1 - clamp((s - 0.35) * 2);
      cam1.position.y = -s * 2.2; cam1.lookAt(0, -s * 1.2, 0);
      r1.render(s1, cam1);
    }

    // derinlik
    if (deepOk) {
      const dr = deepEl.getBoundingClientRect();
      if (dr.bottom > 0 && dr.top < innerHeight) {
        const p = clamp(-dr.top / (dr.height - innerHeight));
        cam2.position.set(mSm.x * 0.8, mSm.y * 0.5, 8 - p * 70);
        cam2.lookAt(0, 0, cam2.position.z - 10);
        lipo.position.set(0, 0, cam2.position.z - 6 - p * 26);
        lipo.rotation.y = t * 0.25; lipo.rotation.x = t * 0.1;
        inner.scale.setScalar(1 + Math.sin(t * 2) * 0.05);
        for (const r of rings) { r.rotation.z = t * 0.05; if (r.position.z > cam2.position.z + 4) r.position.z -= 112; }
        r2.render(s2, cam2);
      }
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
} catch (e) {
  console.warn('WebGL kapalı:', e && e.message);
  ready();
}
