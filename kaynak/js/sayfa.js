// 3B sahnesi olmayan sayfalar: vitrin hareketi, ürün filtresi, iletişim formu, dalga çizgileri.
import {$,$$,az,sik,kaydirma} from './ortak.js';
kaydirma();
const v=$('.vitrin');
if(v){const p=v.nextElementSibling,ort=()=>v.classList.toggle('ortulu',p.getBoundingClientRect().top<-60);addEventListener('scroll',ort,{passive:true});addEventListener('resize',ort);ort()}
if(v&&!az){const g=()=>v.style.setProperty('--k',sik(0,1.2,scrollY/innerHeight).toFixed(4));addEventListener('scroll',g,{passive:true});g();
  addEventListener('pointermove',e=>{if(e.pointerType=='mouse'){v.style.setProperty('--mx',(e.clientX/innerWidth-.5).toFixed(3));v.style.setProperty('--my',(e.clientY/innerHeight-.5).toFixed(3))}},{passive:true})}

// Ürünler açılışı: kampanya duvarı. Sütunlar ters yönde akar; açılışta hızlı döner, kaydırmayı duyar, üzerine gelinen sütun durur.
{const d=$('.duvar');if(d&&!az){const dg=$('.duvar-dur'),S=$$('ul',d).map((u,i)=>({u,L:$$('li',u),yon:i%2?1:-1,x:0,h:1}));let H,bosluk,durdu=false,gorunur=false,son=0,bas=0,sy=scrollY;
  const olc=()=>{H=S[0].u.clientHeight;bosluk=parseFloat(getComputedStyle(S[0].u).getPropertyValue('--ara'))||18;S.forEach(s=>{let t=0;s.b=s.L.map(l=>{const h=l.offsetHeight,r=[t,h];t+=h+bosluk;return r});s.top=t;s.enb=Math.max(...s.b.map(r=>r[1]))+bosluk})};
  const yaz=()=>S.forEach(s=>s.L.forEach((l,i)=>{const y=((s.b[i][0]+s.x+s.enb)%s.top+s.top)%s.top-s.enb;l.style.transform=`translate3d(0,${y.toFixed(1)}px,0)`;l.style.opacity=y<H?1:0}));
  const ciz=t=>{if(!gorunur)return;requestAnimationFrame(ciz);const f=Math.min(50,Math.max(0,t-son))/1000;son=t;bas+=f;const ks=Math.min(700,Math.abs(scrollY-sy)*14);sy=scrollY;
    S.forEach((s,i)=>{const od=s.u.contains(document.activeElement)&&document.activeElement.matches(':focus-visible'),dur=durdu||od||s.u.matches(':hover');s.h+=((dur?0:1)-s.h)*Math.min(1,f*6);if(dur&&s.h<.01)s.h=0;
      s.x+=s.yon*s.h*((26+i*7)+1500*Math.exp(-bas*2.6)+ks)*f});yaz()};
  const oyna=()=>$$('video',d).forEach(v=>{const r=v.getBoundingClientRect();gorunur&&!durdu&&r.bottom>0&&r.top<innerHeight?v.play().catch(()=>{}):v.pause()});
  // vitrin yapışkan: üstünü katalog örtünce gözlemci bunu görmez, kaydırmaya bakılır
  const bak=()=>{const g=scrollY<innerHeight&&!document.hidden;if(g==gorunur)return;gorunur=g;d.classList.toggle('akis-durdu',!g||durdu);oyna();if(g){son=performance.now();sy=scrollY;requestAnimationFrame(ciz)}};
  d.classList.add('duvar-hazir');olc();yaz();new ResizeObserver(()=>{olc();yaz()}).observe(d);addEventListener('scroll',bak,{passive:true});document.addEventListener('visibilitychange',bak);bak();
  d.addEventListener('dragstart',e=>e.preventDefault());
  d.addEventListener('focusin',e=>{d.scrollTop=d.scrollLeft=0;if(!e.target.matches(':focus-visible'))return;const l=e.target.closest('li'),s=S.find(s=>s.L.includes(l)),r=s.b[s.L.indexOf(l)];let h=(H-r[1])/2-r[0]-s.x;h=((h+s.top/2)%s.top+s.top)%s.top-s.top/2;s.x+=h;s.h=0;yaz();requestAnimationFrame(()=>scrollTo({top:0,behavior:'instant'}))});
  dg.addEventListener('click',()=>{durdu=!durdu;dg.classList.toggle('vt-durdu',durdu);dg.setAttribute('aria-label',durdu?'Görselleri oynat':'Görselleri durdur');d.classList.toggle('akis-durdu',durdu);oyna()})}}

const kt=$('#katalog');
if(kt){const B=$$('.suz button',kt),K=$$('.izgara li[data-k]',kt),ar=$('#ara'),say=$('#say'),bos=$('#bos'),sade=s=>s.toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i');
  const T=K.map(e=>sade(e.textContent));let sec='';
  const uy=()=>{const q=sade(ar.value.trim());let n=0;K.forEach((e,i)=>{const o=(!sec||e.dataset.k==sec)&&(!q||T[i].includes(q));e.hidden=!o;n+=o});$$('.izgara li.ara-kart',kt).forEach(e=>e.hidden=!!(sec||q));B.forEach(b=>b.setAttribute('aria-pressed',b.dataset.k==sec));say.textContent=n+' ürün';bos.hidden=n>0};
  const hash=()=>{const h=location.hash.slice(1);if(B.some(b=>b.dataset.k==h&&h)){sec=h;uy();kt.scrollIntoView()}};
  B.forEach(b=>b.addEventListener('click',()=>{sec=b.dataset.k;history.replaceState(null,'',sec?'#'+sec:location.pathname);uy()}));
  ar.addEventListener('input',uy);addEventListener('hashchange',hash);$('#sifirla').addEventListener('click',()=>{sec='';ar.value='';uy();ar.focus()});uy();hash()}

const fm=$('#form');
if(fm){const k=new URLSearchParams(location.search).get('konu');if(k)fm.konu.value=k.slice(0,120);
  const metin=()=>['İsim: '+fm.ad.value,'Telefon: '+fm.tel.value,'E-posta: '+fm.eposta.value,'Adres: '+fm.adres.value,'',fm.mesaj.value].filter((s,i)=>i>3||!/: $/.test(s)).join('\n');
  fm.addEventListener('submit',e=>{e.preventDefault();$('#durum').hidden=false;$('#durum').focus();location.href='mailto:info@playskin.com.tr?subject='+encodeURIComponent(fm.konu.value||'Playskin bilgi talebi')+'&body='+encodeURIComponent(metin())});
  $('#kopyala').addEventListener('click',async e=>{try{await navigator.clipboard.writeText(metin());e.target.textContent='Kopyalandı'}catch{e.target.textContent='Kopyalanamadı, metni elle seç'}})}

const c=$('#dalga');
if(c){const x=c.getContext('2d');let W,H,g=.35,h=.35,gor=true;const o=()=>{const q=Math.min(1.5,devicePixelRatio);W=c.clientWidth;H=c.clientHeight;c.width=W*q;c.height=H*q;x.setTransform(q,0,0,q,0,0)};o();addEventListener('resize',o);
  addEventListener('pointermove',e=>h=.15+.85*e.clientX/innerWidth,{passive:true});new IntersectionObserver(E=>{gor=E[0].isIntersecting}).observe(c);
  const ciz=t=>{if(!az)requestAnimationFrame(ciz);if(!gor)return;g+=(h-g)*.03;x.clearRect(0,0,W,H);const n=innerWidth<760?16:26;for(let i=0;i<n;i++){const u=i/(n-1)-.5,a=1-Math.abs(u)*2;x.beginPath();for(let X=-4;X<=W+4;X+=5){const q=X/W,y=H*(.5+u*.7)+Math.sin(q*(2+g*12)*6.283-t*.0012+u*5)*H*.1*(a*.8+.2)*Math.exp(-Math.pow((q-.5)*2.3,2));X<0?x.moveTo(X,y):x.lineTo(X,y)}x.strokeStyle=`rgba(${60-30*a|0},${95-25*a|0},214,${.12+.5*a})`;x.lineWidth=1.4;x.stroke()}};requestAnimationFrame(ciz)}
