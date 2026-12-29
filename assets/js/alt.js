// Kariyer düğmesi: sayfa kaydırılınca simgeye küçülür
const d=document.querySelector('.kariyer'),k=()=>d.classList.toggle('kucuk',scrollY>240);
addEventListener('scroll',k,{passive:true});k();
// Ana sayfa kapanışı: yazı, alt bilginin gerçek boyu kadar yukarıda durur (bağlantı eklenince binmesin)
const b=document.querySelector('.dip');
if(b)new ResizeObserver(()=>document.documentElement.style.setProperty('--dip',b.offsetHeight+'px')).observe(b);
