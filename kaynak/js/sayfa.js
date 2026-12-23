// 3B sahnesi olmayan sayfalar: vitrin hareketi, ürün filtresi, iletişim formu, dalga çizgileri.
import {$,$$,az,sik,kaydirma} from './ortak.js';
kaydirma();
const v=$('.vitrin');
if(v&&!az){const g=()=>v.style.setProperty('--k',sik(0,1.2,scrollY/innerHeight).toFixed(4));addEventListener('scroll',g,{passive:true});g();
  addEventListener('pointermove',e=>{if(e.pointerType=='mouse'){v.style.setProperty('--mx',(e.clientX/innerWidth-.5).toFixed(3));v.style.setProperty('--my',(e.clientY/innerHeight-.5).toFixed(3))}},{passive:true})}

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
  const ciz=t=>{if(!az)requestAnimationFrame(ciz);if(!gor)return;g+=(h-g)*.03;x.clearRect(0,0,W,H);const n=innerWidth<760?16:26;for(let i=0;i<n;i++){const u=i/(n-1)-.5,a=1-Math.abs(u)*2;x.beginPath();for(let X=-4;X<=W+4;X+=5){const q=X/W,y=H*(.5+u*.7)+Math.sin(q*(2+g*12)*6.283-t*.0012+u*5)*H*.1*(a*.8+.2)*Math.exp(-Math.pow((q-.5)*2.3,2));X<0?x.moveTo(X,y):x.lineTo(X,y)}x.strokeStyle=`rgba(${70+60*a|0},${115+50*a|0},255,${.12+.6*a})`;x.lineWidth=1.4;x.stroke()}};requestAnimationFrame(ciz)}
