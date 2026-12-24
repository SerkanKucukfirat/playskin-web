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

const vg=new IntersectionObserver(E=>E.forEach(e=>e.isIntersecting&&!az&&!e.target.closest('.akis-durdu')?e.target.play().catch(()=>{}):e.target.pause()),{threshold:.2});
$$('video').forEach(v=>{if(az&&!v.closest('a'))v.controls=true;vg.observe(v)});

const ust=$('.ust'),acik=$$('.panel');
const renk=()=>ust.classList.toggle('koyu',acik.some(p=>{const r=p.getBoundingClientRect();return r.top<40&&r.bottom>40}));
addEventListener('scroll',renk,{passive:true});addEventListener('resize',renk);renk();

// Sayfa içi bağlantılar: hedefi tıklama anındaki gerçek konumdan hesapla.
document.addEventListener('click',e=>{const a=e.target.closest?.('a[href^="#"]'),h=a&&document.getElementById(a.getAttribute('href').slice(1));if(!h||!lenis||e.ctrlKey||e.metaKey||e.shiftKey)return;
  e.preventDefault();history.pushState(null,'',a.hash);const y=a.classList.contains('atla')||h.id!='ust'?h.getBoundingClientRect().top+scrollY-(parseFloat(getComputedStyle(h).scrollMarginTop)||0):0;
  lenis.scrollTo(y,{force:true,immediate:a.classList.contains('atla')});h.tabIndex<0&&!h.hasAttribute('tabindex')&&h.setAttribute('tabindex','-1');h.focus({preventScroll:true})});

// Ürün şeridi: ok düğmeleri ve fareyle sürükleme. Dokunmatikte tarayıcının kendi kaydırması çalışır.
$$('.urun-serit').forEach(b=>{const s=$('.serit',b),o=$('.oklar',b),[g,i]=$$('button',o);let x0=null,s0=0,sur=false;
  const du=()=>{const son=s.scrollWidth-s.clientWidth;o.hidden=son<4;g.disabled=s.scrollLeft<4;i.disabled=s.scrollLeft>son-4};
  const git=y=>{const li=s.children,ad=li[1].offsetLeft-li[0].offsetLeft;s.scrollBy({left:y*ad*Math.max(1,Math.floor(s.clientWidth/ad)-1),behavior:az?'auto':'smooth'})};
  g.addEventListener('click',()=>git(-1));i.addEventListener('click',()=>git(1));s.addEventListener('scroll',du,{passive:true});addEventListener('resize',du);du();
  s.addEventListener('dragstart',e=>e.preventDefault());
  s.addEventListener('pointerdown',e=>{sur=false;if(e.pointerType=='mouse'&&!e.button){x0=e.clientX;s0=s.scrollLeft}});
  addEventListener('pointermove',e=>{if(x0===null)return;const d=e.clientX-x0;if(!sur&&Math.abs(d)>6){sur=true;s.classList.add('suruklenir')}if(sur)s.scrollLeft=s0-d});
  const bit=()=>{if(x0===null)return;x0=null;s.classList.remove('suruklenir');if(sur){const ad=s.children[1].offsetLeft-s.children[0].offsetLeft;s.scrollTo({left:(s.scrollLeft>s0?Math.ceil:Math.floor)(s.scrollLeft/ad-(s.scrollLeft>s0?.15:-.15))*ad,behavior:az?'auto':'smooth'})}};addEventListener('pointerup',bit);addEventListener('pointercancel',bit);
  s.addEventListener('click',e=>{if(sur){e.preventDefault();sur=false}},true)});

// Ana sayfadaki ürün slider'ı: ok, isim, sürükleme ve kendiliğinden geçiş. Zamanı alttaki çizginin dolması tutar.
{const v=$('.kampanya');if(v){const K=$$('.vt-kare',v),D=$$('.vt-cubuk li button',v),sh=$('.vt-sahne',v),dg=$('.vt-dur',v),SURE=7000;let i=0,gec=0,durdu=az,uzer=false,odak=false,gorunur=false,son=0,A=[];
  const isaret=()=>{K.forEach((k,j)=>{k.classList.toggle('vt-acik',j==i);k.inert=j!=i});D.forEach((d,j)=>{j==i?d.setAttribute('aria-current','true'):d.removeAttribute('aria-current');d.style.setProperty('--d',j==i&&durdu?1:0)})};
  const git=(j,yon)=>{j=(j+K.length)%K.length;if(j==i)return;A.forEach(a=>a.finish());A=[];const e=K[i],y=K[j];i=j;gec=0;isaret();if(az)return;
    e.classList.add('vt-gecis');y.style.zIndex=2;const s={duration:850,easing:'cubic-bezier(.7,0,.2,1)'};
    A=[y.animate({clipPath:[yon>0?'inset(0 0 0 100%)':'inset(0 100% 0 0)','inset(0)']},s),$('img',y).animate({transform:[`translateX(${yon*9}%) scale(1.06)`,'none']},s),e.animate({transform:['none',`translateX(${-yon*7}%)`]},s)];
    A[0].onfinish=()=>{e.classList.remove('vt-gecis');y.style.zIndex=''}};
  const say=t=>{requestAnimationFrame(say);const f=Math.min(600,t-son);son=t;if(durdu||uzer||odak||!gorunur||document.hidden)return;gec+=f;if(gec>=SURE)git(i+1,1);D[i].style.setProperty('--d',(gec/SURE).toFixed(4))};
  const dugme=()=>{dg.classList.toggle('vt-durdu',durdu);dg.setAttribute('aria-label',durdu?'Otomatik geçişi başlat':'Otomatik geçişi durdur')};
  $('.vt-geri',v).addEventListener('click',()=>git(i-1,-1));$('.vt-ileri',v).addEventListener('click',()=>git(i+1,1));D.forEach((d,j)=>d.addEventListener('click',()=>git(j,j>i?1:-1)));
  dg.addEventListener('click',()=>{durdu=!durdu;gec=0;dugme();isaret()});if(az)dg.hidden=true;
  sh.addEventListener('pointerenter',e=>uzer=e.pointerType=='mouse');sh.addEventListener('pointerleave',()=>uzer=false);
  v.addEventListener('focusin',e=>odak=e.target.matches(':focus-visible')&&e.target!=dg);v.addEventListener('focusout',()=>odak=false);
  let x0=null,y0=0,sur=false;sh.addEventListener('pointerdown',e=>{sur=false;if(!e.button&&!e.target.closest('.vt-ok')){x0=e.clientX;y0=e.clientY}});
  addEventListener('pointerup',e=>{if(x0===null)return;const d=e.clientX-x0;x0=null;if(Math.abs(d)>45&&Math.abs(d)>Math.abs(e.clientY-y0)){sur=true;git(i+(d<0?1:-1),d<0?1:-1)}});addEventListener('pointercancel',()=>x0=null);
  sh.addEventListener('dragstart',e=>e.preventDefault());sh.addEventListener('click',e=>{if(sur){e.preventDefault();sur=false}},true);
  new IntersectionObserver(E=>gorunur=E.at(-1).isIntersecting,{threshold:.35}).observe(sh);v.classList.add('vt-hazir');dugme();isaret();if(!az)requestAnimationFrame(say)}}

// Ana sayfadaki akış: videolar ve kampanya görselleri kavisli bir şeritte döner. Bölüm ekrana girerken desteden açılır, sürüklenir, kaydırma hızını duyar.
{const b=$('.akis');if(b&&!az){const kap=$('.akis-yol',b),L=$$('li',kap),dg=$('.akis-dur',b);let W,R,top,yer,x=0,hiz=0,acik=0,durdu=false,uzer=false,hedef=null,son=0,gorunur=false,sy=scrollY,tut=null,x0=0,surdu=false,tz=0;
  const olc=()=>{W=kap.clientWidth;R=Math.max(W*.72,640);kap.style.perspective=Math.max(W*.95,900)+'px';const ar=W<760?14:24;top=0;yer=L.map(l=>{const w=l.offsetWidth,m=top+w/2;top+=w+ar;return m})};
  const sar=v=>(((v+top/2)%top)+top)%top-top/2;
  const ciz=t=>{if(!gorunur)return;requestAnimationFrame(ciz);const f=Math.min(50,Math.max(0,t-son))/1000;son=t;
    const a=sik(0,1,(innerHeight*1.02-kap.getBoundingClientRect().top)/(innerHeight*.62));acik+=(a-acik)*Math.min(1,f*7);const e=ad(0,1,acik),k=1-e;
    const ks=Math.abs(scrollY-sy),od=document.activeElement;sy=scrollY;
    if(tut===null){if(hedef!==null){const d=sar(hedef-x);x+=d*Math.min(1,f*6);if(Math.abs(d)<.5)hedef=null;hiz=0}
      else{hiz*=Math.pow(.06,f);x+=hiz*f;if(!durdu&&!uzer&&!(kap.contains(od)&&od.matches(':focus-visible')))x+=(38+Math.min(420,ks*9))*f*e}}
    L.forEach((l,i)=>{const q=sar(yer[i]-x)*e/R,g=Math.abs(q)<1.15;l.style.opacity=g?1:0;l.style.pointerEvents=g&&e>.6?'':'none';if(!g)return;
      l.style.transform=`translate3d(${(R*Math.sin(q)).toFixed(1)}px,${(k*70).toFixed(1)}px,${(R*(1-Math.cos(q))-k*(120+i*3)).toFixed(1)}px) rotateY(${(-q).toFixed(4)}rad) rotateZ(${(k*((i*37%17)-8)*1.3).toFixed(2)}deg)`})};
  new IntersectionObserver(E=>{const g=E.at(-1).isIntersecting;if(g&&!gorunur){gorunur=true;son=performance.now();sy=scrollY;$$('img',kap).forEach(i=>i.loading='eager');requestAnimationFrame(ciz)}else gorunur=g},{rootMargin:'25% 0px'}).observe(kap);
  b.classList.add('akis-hazir');olc();new ResizeObserver(olc).observe(kap);
  kap.addEventListener('pointerover',e=>uzer=e.pointerType=='mouse'&&!!e.target.closest('a'));kap.addEventListener('pointerleave',()=>uzer=false);
  kap.addEventListener('pointerdown',e=>{surdu=false;if(!e.button){tut=x0=e.clientX;hedef=null;hiz=0}});
  addEventListener('pointermove',e=>{if(tut===null)return;if(!surdu&&Math.abs(e.clientX-x0)>6){surdu=true;kap.classList.add('suruklenir')}
    if(surdu){const d=tut-e.clientX,n=performance.now();x+=d;hiz=hiz*.6+d/Math.max(.008,(n-tz)/1000)*.4;tz=n;tut=e.clientX}});
  const bit=()=>{if(tut===null)return;tut=null;hiz=performance.now()-tz>90?0:sik(-2200,2200,hiz);kap.classList.remove('suruklenir')};addEventListener('pointerup',bit);addEventListener('pointercancel',bit);
  kap.addEventListener('dragstart',e=>e.preventDefault());kap.addEventListener('click',e=>{if(surdu){e.preventDefault();surdu=false}},true);
  kap.addEventListener('focusin',e=>{kap.scrollLeft=0;if(e.target.matches(':focus-visible'))hedef=yer[L.indexOf(e.target.closest('li'))]});
  dg.addEventListener('click',()=>{durdu=!durdu;b.classList.toggle('akis-durdu',durdu);dg.setAttribute('aria-label',durdu?'Akışı başlat':'Akışı durdur');
    $$('video',kap).forEach(v=>{const r=v.getBoundingClientRect();if(durdu)v.pause();else if(r.right>0&&r.left<innerWidth)v.play().catch(()=>{})})})}}
