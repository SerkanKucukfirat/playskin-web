// Her sayfada çalışan kısım: menü, yumuşak kaydırma, videolar, üst çubuğun rengi.
import Lenis from 'lenis';
export const kok=document.documentElement,$=(q,e=document)=>e.querySelector(q),$$=(q,e=document)=>[...e.querySelectorAll(q)];
export const az=matchMedia('(prefers-reduced-motion:reduce)').matches;
export const sik=(a,b,v)=>Math.min(b,Math.max(a,v)),ad=(a,b,v)=>{const t=sik(0,1,(v-a)/(b-a));return t*t*(3-2*t)};
export let lenis;
export const kaydirma=(kendi=true)=>{if(!az&&!lenis)lenis=new Lenis({lerp:.11,autoRaf:kendi});return lenis};

const mb=$('.menu-ac'),mn=$('#menu');
const menu=a=>{mn.hidden=!a;mb.setAttribute('aria-expanded',a);kok.classList.toggle('menu-acik',a);lenis&&(a?lenis.stop():lenis.start());a?$('a',mn).focus():mb.focus()};
mb.addEventListener('click',()=>menu(mn.hidden));
addEventListener('keydown',e=>{if(mn.hidden)return;if(e.key=='Escape')menu(false);
  if(e.key=='Tab'){const L=[mb,...$$('a',mn)],i=L.indexOf(document.activeElement);if(e.shiftKey?i<=0:i==L.length-1){e.preventDefault();L[e.shiftKey?L.length-1:0].focus()}}});

const vg=new IntersectionObserver(E=>E.forEach(e=>e.isIntersecting&&!az?e.target.play().catch(()=>{}):e.target.pause()),{threshold:.2});
$$('video').forEach(v=>{if(az)v.controls=true;vg.observe(v)});

const ust=$('.ust'),acik=$$('.panel');
const renk=()=>ust.classList.toggle('koyu',acik.some(p=>{const r=p.getBoundingClientRect();return r.top<40&&r.bottom>40}));
addEventListener('scroll',renk,{passive:true});addEventListener('resize',renk);renk();

// Sayfa içi bağlantılar: hedefi tıklama anındaki gerçek konumdan hesapla.
document.addEventListener('click',e=>{const a=e.target.closest?.('a[href^="#"]'),h=a&&document.getElementById(a.getAttribute('href').slice(1));if(!h||!lenis||e.ctrlKey||e.metaKey||e.shiftKey)return;
  e.preventDefault();history.pushState(null,'',a.hash);const y=a.classList.contains('atla')||h.id!='ust'?h.getBoundingClientRect().top+scrollY-(parseFloat(getComputedStyle(h).scrollMarginTop)||0):0;
  lenis.scrollTo(y,{force:true,immediate:a.classList.contains('atla')});h.tabIndex<0&&!h.hasAttribute('tabindex')&&h.setAttribute('tabindex','-1');h.focus({preventScroll:true})});
