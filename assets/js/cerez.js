// Çerez izni (KVKK): ziyaretçi izin vermeden ölçüm ve reklam kodu yüklenmez.
// Seçim bu tarayıcıda saklanır; 180 gün sonra ya da SURUM artınca yeniden sorulur
// (yeni bir çerez türü veya amaç eklendiğinde SURUM'u artırın, politikalar.html tablosunu güncelleyin).
const AD='playskin-cerez-tercihi',SURUM=1,GUN=180,GTM='GTM-NXP2H2MJ',PIXEL='975403595047071';
// GTM içindeki tek amaca ait etiketler; o amaca izin yoksa engellenir. Bu kapsayıcıda "googtag" Google Analytics'tir.
const REKLAM_ET=['gclidw','awct','sp','flc','fls'],ANALIZ_ET=['gaawe','html','sandboxedScripts'];
const REKLAM_CZ=/^(_gcl|_gac|_fb[pc]$|lastExternalReferrer)/,ANALIZ_CZ=/^(_ga|_gid|_gat|_cl(ck|sk)$)/;
// Yalnız gerçek alan adında ölçüm yapılır; önizleme adresi veri göndermez
const canli=/(^|\.)playskin\.com\.tr$/.test(location.hostname);
let yuklendi=false;

function oku(){
  try{const v=JSON.parse(localStorage.getItem(AD)||'null');if(!v||v.surum!==SURUM||Date.now()-v.zaman>GUN*864e5)return null;return{analiz:v.analiz===true,reklam:v.reklam===true}}catch{return null}
}
function temizle(c){
  const at=n=>!(c&&c.analiz)&&ANALIZ_CZ.test(n)||!(c&&c.reklam)&&REKLAM_CZ.test(n);
  const p=location.hostname.split('.'),alan=['',...p.map((_,i)=>'; domain=.'+p.slice(i).join('.'))];
  for(const s of document.cookie.split('; ')){const n=s.split('=')[0];if(at(n))for(const d of alan)document.cookie=n+'=; path=/; max-age=0'+d}
  try{for(const n of Object.keys(localStorage))if(at(n))localStorage.removeItem(n)}catch{}
}
function betik(src){const s=document.createElement('script');s.async=true;s.src=src;document.head.append(s)}
function gtm(c){
  const L=window.dataLayer=window.dataLayer||[],r=c.reklam?'granted':'denied',a=c.analiz?'granted':'denied';
  function gtag(){L.push(arguments)}
  gtag('consent','default',{ad_storage:r,ad_user_data:r,ad_personalization:r,analytics_storage:a});
  gtag('set','ads_data_redaction',!c.reklam);
  // Microsoft Clarity'yi GTM yükler; aynı cevabı kendi kuyruğundan alır
  const k=window.clarity=window.clarity||function(){(k.q=k.q||[]).push(arguments)};
  k('consentv2',{ad_Storage:r,analytics_Storage:a});
  L.push({'gtm.blocklist':[...(c.reklam?[]:REKLAM_ET),...(c.analiz?[]:ANALIZ_ET)]});
  L.push({'gtm.start':Date.now(),event:'gtm.js'});
  betik('https://www.googletagmanager.com/gtm.js?id='+GTM);
}
function pixel(){
  if(!window.fbq){
    const n=window.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};
    window._fbq=window._fbq||n;n.push=n;n.loaded=true;n.version='2.0';n.queue=[];
    betik('https://connect.facebook.net/en_US/fbevents.js');
  }
  fbq('init',PIXEL);fbq('track','PageView');
}
// Pixel her düğme tıklamasını kendiliğinden yollar; ayar penceresi açıkken durur ki "Reddet" tıklaması gitmesin
const pixelIzni=d=>{if(yuklendi&&window.fbq)fbq('consent',d)};
function uygula(c){
  temizle(c);
  if(!c||yuklendi||!canli||!c.analiz&&!c.reklam)return;
  yuklendi=true;if(c.analiz)gtm(c);if(c.reklam)pixel();
}
function kaydet(c){
  const once=oku();
  try{localStorage.setItem(AD,JSON.stringify({surum:SURUM,zaman:Date.now(),...c}))}catch{}
  // çalışan kod geri alınamaz; değişen seçim sayfayı yeniden başlatır
  if(yuklendi&&once&&(once.analiz!==c.analiz||once.reklam!==c.reklam)){temizle(c);location.reload();return}
  pixelIzni('grant');uygula(c);
}

const metin=new URL('../../politikalar.html#cerez',import.meta.url).href;
const link=`<a class="ck-link" href="${metin}">Çerez Aydınlatma Metni</a>`;
const satir=(k,b,t,kim)=>`<label class="ck-row"><span><b>${b}</b><span>${t}</span><small>${kim}</small></span><input type="checkbox" role="switch" name="${k}"></label>`;
let kutu=null,donus=null;
function kapat(){if(!kutu)return;kutu.remove();kutu=null;document.documentElement.classList.remove('ck-open');donus?.focus?.();donus=null}
const vazgec=()=>{kapat();pixelIzni('grant')};
function ac(ayar){
  const c=oku();kutu?.remove();
  kutu=document.createElement('div');kutu.className='ck'+(ayar?'':' ck-bar');kutu.tabIndex=-1;
  kutu.setAttribute('role','dialog');kutu.setAttribute('aria-labelledby','ck-baslik');
  kutu.innerHTML=ayar
    ?`<p class="ck-title" id="ck-baslik">Çerez tercihleri</p>${c?'<button type="button" class="ck-x" aria-label="Değiştirmeden kapat">×</button>':''}<div class="ck-list"><div class="ck-row"><span><b>Zorunlu</b><span>Çerez tercihinizi hatırlar. Kapatılamaz.</span></span><em>Her zaman açık</em></div>${satir('analiz','Analiz','Hangi sayfaların gezildiğini ve sitenin nasıl kullanıldığını ölçer.','Google Analytics, Microsoft Clarity, Ahrefs')}${satir('reklam','Reklam','Reklamlarımızı ölçer ve ilgi alanınıza göre göstermemizi sağlar.','Google Ads, Meta (Facebook, Instagram)')}</div>${link}<div class="ck-actions"><button type="button" data-s="hepsi">Kabul et</button><button type="button" data-s="hic">Reddet</button><button type="button" data-s="secim">Seçimi kaydet</button></div>`
    :`<p class="ck-title" id="ck-baslik">Çerez kullanımı</p><p class="ck-text">İzin verirseniz siteyi analiz etmek ve reklamlarımızı ilgi alanınıza göre göstermek için birinci ve üçüncü taraf çerezler (Google, Meta, Microsoft, Ahrefs) kullanırız. Seçiminizi dilediğiniz zaman sayfanın altındaki “Çerez ayarları”ndan değiştirebilirsiniz.</p>${link}<div class="ck-actions"><button type="button" data-s="hepsi">Kabul et</button><button type="button" data-s="hic">Reddet</button><button type="button" data-s="ayar">Tercihler</button></div>`;
  const g=k=>kutu.querySelector(`[name=${k}]`);
  if(ayar&&c){g('analiz').checked=c.analiz;g('reklam').checked=c.reklam}
  kutu.addEventListener('click',e=>{
    if(e.target.closest('.ck-x'))return vazgec();
    const s=e.target.closest('[data-s]')?.dataset.s;if(!s)return;
    if(s==='ayar')return ac(true);
    const y=s==='hepsi'?{analiz:true,reklam:true}:s==='hic'?{analiz:false,reklam:false}:{analiz:g('analiz').checked,reklam:g('reklam').checked};
    kapat();kaydet(y);
  });
  kutu.addEventListener('keydown',e=>{if(e.key==='Escape'&&oku())vazgec()});
  document.querySelector('.atla').after(kutu);document.documentElement.classList.add('ck-open');
  if(ayar){pixelIzni('revoke');kutu.focus()}
}
document.addEventListener('click',e=>{const d=e.target.closest('[data-cerez]');if(d){e.preventDefault();donus=d;ac(true)}});
const ilk=oku();uygula(ilk);if(!ilk)ac(false);
