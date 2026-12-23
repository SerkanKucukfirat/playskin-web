// Kaydırma sahneleri. Her .sahne data-p="başlangıç,bitiş" ile filmin hangi aralığını oynattığını söyler.
// data-a="girer,yerleşir,çıkmaya başlar,çıkar" taşıyan yazılar aynı zaman çizgisine göre görünür.
import {$$,sik,ad,kaydirma} from './ortak.js';
export const kucuk=()=>innerWidth<760;
export function ara(K,p){let i=0;while(i<K.length-2&&p>K[i+1][0])i++;const a=K[i],b=K[i+1],c=K[i-1]||a,d=K[i+2]||b,w=b[0]-a[0],t=sik(0,1,(p-a[0])/w),t2=t*t,t3=t2*t;
  return a.map((v,j)=>{const m0=i?(b[j]-c[j])/(b[0]-c[0])*w:0,m1=i<K.length-2?(d[j]-v)/(d[0]-a[0])*w:0;return v*(2*t3-3*t2+1)+m0*(t3-2*t2+t)+b[j]*(3*t2-2*t3)+m1*(t3-t2)})}
export function sahneler({boyut,ciz}){
  const S=$$('.sahne').map(e=>({e,p:e.dataset.p.split(',').map(Number),son:e.classList.contains('kapanis')})),kat=$$('[data-a]').map(e=>({e,a:e.dataset.a.split(',').map(Number)}));
  const panel=document.querySelector('.panel'),lenis=kaydirma(false);let W,H;
  const yer=()=>S.forEach(s=>{s.y=s.e.offsetTop;s.h=s.e.offsetHeight});
  const olc=()=>{W=innerWidth;H=innerHeight;boyut(W,H);yer()};
  const film=y=>{let r=S[0].p[0];for(const s of S){const t=s.son?(y-s.y+H)/s.h:(y-s.y)/s.h;if(t>=0)r=s.p[0]+(s.p[1]-s.p[0])*Math.min(1,t)}return r};
  olc();addEventListener('resize',()=>{if(innerWidth!=W||Math.abs(innerHeight-H)>140)olc()});new ResizeObserver(yer).observe(document.body);
  let mx=0,my=0,fx=0,fy=0,t0;addEventListener('pointermove',e=>{if(e.pointerType=='mouse'){mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5}},{passive:true});
  const don=t=>{requestAnimationFrame(don);t0??=t;lenis.raf(t);const r=panel.getBoundingClientRect();if(r.top<=0&&r.bottom>=H||document.hidden)return;
    const p=film(scrollY);fx+=(mx-fx)*.05;fy+=(my-fy)*.05;
    for(const {e,a} of kat){const o=ad(a[0],a[1],p)*(a[2]?1-ad(a[2],a[3],p):1);if(e._o!==o){e._o=o;e.style.opacity=o;e.style.visibility=o<.01?'hidden':'visible'}}
    ciz({p,t,g:t-t0,W,H,fx,fy,dar:W/H<.8})};
  document.documentElement.classList.add('canli');yer();requestAnimationFrame(don);window.RED_HAZIR=true;
}
