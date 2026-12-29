#!/usr/bin/env python3
"""Sitenin bütün sayfalarını üretir. Çalıştır: python3 kaynak/uret.py
İçerik kaynak/veri/*.json ve kaynak/sayfalar/*.html içinden gelir. Üretilen .html dosyalarını elle değiştirme."""
import json,re,html,pathlib,hashlib
K=pathlib.Path(__file__).parent;R=K.parent;e=lambda s:html.escape(s,quote=True)
veri=lambda f:json.loads((K/'veri'/(f+'.json')).read_text())
U=veri('urunler');Y=veri('yazilar');Pl=veri('politikalar');C=veri('cilt-tipleri')
AY='Ocak Şubat Mart Nisan Mayıs Haziran Temmuz Ağustos Eylül Ekim Kasım Aralık'.split()
tarih=lambda t:f"{int(t[8:])} {AY[int(t[5:7])-1]} {t[:4]}"
KAT=[('mezoterapi','Mezoterapi'),('serumlar','Serumlar'),('nemlendiriciler','Nemlendiriciler'),('temizleyiciler','Temizleyiciler'),('peelingler','Peelingler'),('gunes','Güneş Ürünleri'),('vucut','Vücut Bakımı'),('goz','Göz Bakımı'),('maskeler','Maskeler')];KID={b:a for a,b in KAT}
# playskin.com.tr'de İngilizce kalmış açıklamaların çevirisi
TR={
'Formulated with 20 kinds of amino acids, this mask promotes a natural glow, supports protein synthesis, and enhances skin brightness.':'20 çeşit amino acid ile formüle edilen bu maske, doğal ışıltıyı destekler, protein sentezine katkı sağlar ve cildin daha aydınlık görünmesine yardımcı olur.',
'Prepare the mask by mixing in a 1:0.8 ratio—1 part mask powder to 0.8 parts water. Apply evenly to the skin and leave on for 15–20 minutes. Remove gently afterward.':'Maskeyi 1:0,8 oranında, 1 ölçü maske tozuna 0,8 ölçü su ekleyerek hazırlayın. Cilde eşit şekilde uygulayın ve 15–20 dakika bekletin. Ardından nazikçe çıkarın.',
'The mask, containing rose, helps moisturize and soothe dry and sensitive skin. Flowers are known for their gentle yet effective properties that nourish the skin naturally and enhance its appearance. Thanks to its antioxidant effect, it protects the skin against external factors and reduces the signs of aging.':'Rose içeren bu maske, kuru ve hassas cildi nemlendirmeye ve yatıştırmaya yardımcı olur. Çiçekler, cildi doğal yoldan besleyen ve görünümünü güzelleştiren nazik ama etkili özellikleriyle bilinir. Antioksidan etkisi sayesinde cildi dış etkenlere karşı korur ve yaşlanma belirtilerinin görünümünü azaltır.',
'Use the provided measuring spoons to mix 50 grams of gel with 5 grams of powder. Apply a very thin, even layer to the skin and leave on for 15–20 minutes. Remove in a single piece.':'Verilen ölçü kaşıklarıyla 50 gram jeli 5 gram tozla karıştırın. Cilde çok ince ve eşit bir tabaka halinde uygulayın, 15–20 dakika bekletin. Tek parça halinde çıkarın.',
'Soothing and anti-inflammatory, this mask is ideal for sensitive and irritated skin. Formulated with Calendula petals, it calms the skin while enhancing its natural resilience and moisture levels.':'Yatıştırıcı etkisiyle hassas ve tahriş olmuş ciltler için idealdir. Calendula yapraklarıyla formüle edilen maske, cildi sakinleştirirken doğal direncini ve nem seviyesini destekler.',
# kaynakta Oxy Cleanser adımında Micellar Water'ın cümlesi var; metin ürünün kendi sayfasındaki bilgilerden
'Ardından Mesoclean Micellar Water ile kalıntıları temizleyin. Alkolsüz ve yatıştırıcı aktiflerle zenginleştirilmiş bu misel formül, sürtünme ya da gerginlik hissi yaratmadan cildi ferahlatır – en hassas ciltler için bile idealdir.':'Ardından Mesoclean Oxy Cleanser ile cildi arındırın. Aktif oksijen içeren bu temizleyici yorgun ve mat görünen cildi canlandırır. Riboxyl cilde enerji verir, coconut oil ise cildi derinlemesine nemlendirip yumuşatır.',
'Revitalize the skin with Vital Shot. This concentrated treatment supports energy, balance, and overall skin vitality.':'Vital Shot ile cildi canlandırın. Bu yoğun bakım; cildin enerjisini, dengesini ve genel canlılığını destekler.'}
for u in U:
    for k in('ozet','bilgi','kullanim','icerik','son'):u[k]=[re.sub(r'(?<=[a-z])TM\b','™',TR.get(s,s)) for s in u[k]]
    k=u['kullanim']
    if 'Temel İçerikler ve Faydaları:' in k:
        i=k.index('Temel İçerikler ve Faydaları:');u['kullanim']=k[:i];u['icerik']=[s for s in k[i+1:] if ':' in s[:80]];u['son']+=[s for s in k[i+1:] if ':' not in s[:80]]
    u['ozet']=[re.sub(r'^'+re.escape(u['ad'])+r'\s+(?=[A-ZÇĞİÖŞÜ])','',s) for s in u['ozet'] if s!='Ürün Genel Bakış']
    u['kisa']=re.split(r'(?<=[.!])\s+(?=[A-ZÇĞİÖŞÜ])',u['ozet'][0])[0]
SL={u['slug'] for u in U};YS={y['eski']:y['slug'] for y in Y}
V=lambda p:hashlib.md5((R/p).read_bytes()).hexdigest()[:8]
MENU=[('index.html','Ana sayfa'),('red-light.html','Red Light'),('urunler.html','Ürünler'),('cilt-tipleri.html','Cilt tipleri'),('laboratuvar.html','Laboratuvar'),('hakkimizda.html','Hakkımızda'),('blog.html','Blog'),('iletisim.html','İletişim')]
SOS=[('Instagram','https://www.instagram.com/playskin.turkiye/'),('YouTube','https://www.youtube.com/@playskin.turkiye'),('Facebook','https://www.facebook.com/playskinglobalofficial/')]
# Şirketin Kariyer.net sayfası (açık pozisyonlar)
KAR='https://www.kariyer.net/firma-profil/slimwell-group-a-s-171009-182553'
# Heocademy eğitim platformu: Playskin eğitimleri sayfası
HEO='https://slimwell.heocademy.com/kategori/13-slimwell-group--playskin-'
heo=lambda c:f'<a class="heo {c}" href="{HEO}" target="_blank" rel="noopener" aria-label="Heocademy, Playskin eğitimleri (yeni sekmede açılır)"><i aria-hidden="true"></i>Heocademy</a>'
# Sağ altta duran WhatsApp düğmesi: numara ve hazır mesaj
WP='https://wa.me/905300301283?text=Merhaba%20bilgi%20almak%20istiyorum'
WPI='M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z'
def sayfa(yol,baslik,aciklama,ic,js='sayfa',film='',og='assets/red/red-light-paylasim.jpg',taban=None):
    k='../'*yol.count('/') if taban is None else taban;nav=yol.split('/')[0].replace('urun','urunler.html') if yol.startswith('urun/') else 'blog.html' if yol.startswith('yazi/') else yol
    a=lambda h,t:f'<a href="{k}{h}"'+(' aria-current="page"' if h==nav else '')+f'>{t}</a>'
    duz='' if film else ' class="duz"'
    H=f'''<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(baslik)}</title>
<meta name="description" content="{e(aciklama)}">
<meta name="theme-color" content="#e3e0da">
<meta property="og:title" content="{e(baslik)}">
<meta property="og:description" content="{e(aciklama)}">
<meta property="og:image" content="https://serkankucukfirat.github.io/playskin-web/{og}">
<link rel="icon" href="{k}assets/favicon.png">
<link rel="preload" href="{k}assets/red/font/urbanist-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="{k}assets/red/ana.css?{V('assets/red/ana.css')}">
<link rel="stylesheet" href="{k}assets/red/sayfa.css?{V('assets/red/sayfa.css')}">
<link rel="stylesheet" href="{k}assets/red/cerez.css?{V('assets/red/cerez.css')}">
</head>
<body id="ust"{duz}{f' data-film="{film}"' if film else ''}>
<a class="atla" href="#icerik">İçeriğe geç</a>
<header class="ust">
  <a class="logo" href="{k}index.html" aria-label="Playskin ana sayfa"><img class="b" src="{k}assets/logo-light.png" alt="Playskin" width="1400" height="147"><img class="k" src="{k}assets/logo-dark.png" alt="" width="1400" height="147"></a>
  <nav aria-label="Hızlı menü">{''.join(a(*m) for m in MENU[1:6])}</nav>
  <div class="sag">{heo("ustte")}<a class="dg" href="{k}iletisim.html">Bilgi al</a><button class="dg s menu-ac" type="button" aria-expanded="false" aria-controls="menu"><span>Menü</span></button></div>
</header>
<div id="menu" hidden>
  <nav aria-label="Ana menü"><ul>{''.join('<li>'+a(*m)+'</li>' for m in MENU)}<li><a href="{KAR}" target="_blank" rel="noopener">Kariyer</a></li><li>{heo('menude')}</li></ul></nav>
  <div><a href="tel:+902163691369">+90 (216) 369-1369</a><a href="mailto:info@playskin.com.tr">info@playskin.com.tr</a>{''.join(f'<a href="{u}" target="_blank" rel="noopener">{t}</a>' for t,u in SOS)}</div>
</div>
{ic.strip()}
<footer class="dip"><div><span>© Playskin, Slimwell Group</span><span>İçerenköy, İstanbul</span><a href="mailto:info@playskin.com.tr">info@playskin.com.tr</a></div><div>{''.join(f'<a href="{u}" target="_blank" rel="noopener">{t}</a>' for t,u in SOS)}<a href="{HEO}" target="_blank" rel="noopener">Heocademy</a><a href="{KAR}" target="_blank" rel="noopener">Kariyer</a><a href="{k}politikalar.html">Politikalarımız</a><button type="button" class="ck-ac" data-cerez>Çerez ayarları</button><a href="#ust">Başa dön ↑</a></div></footer>
<a class="kariyer" href="{KAR}" target="_blank" rel="noopener" aria-label="Kariyer: açık pozisyonlar (Kariyer.net)"><span>Kariyer</span><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="7.5" width="18" height="12" rx="2.2"/><path d="M8.5 7.5V6a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v1.5M3 12.5c5.5 2.7 12.5 2.7 18 0M12 13.2v2"/></svg></a>
<a class="wa" href="{WP}" target="_blank" rel="noopener" aria-label="WhatsApp’tan yazın"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="{WPI}"/></svg></a>
<script type="module" src="{k}assets/js/alt.js?{V("assets/js/alt.js")}"></script>
<script type="module" src="{k}assets/js/cerez.js?{V("assets/js/cerez.js")}"></script>
<script type="module" src="{k}assets/js/{js}.js?{V("assets/js/"+js+".js")}"></script>
</body>
</html>
'''
    # Yapışkan açılış, üstünü örten panelle birlikte bitsin: kapanış ve alt bilgi şeffaftır, altlarından görünmemeli
    if '<section class="vitrin' in H:
        H=H.replace('<section class="vitrin','<div class="perde"><section class="vitrin',1);son='<section class="son2"' if '<section class="son2"' in H else '</main>'
        H=H.replace(son,'</div>\n'+son,1)
    p=R/yol;p.parent.mkdir(exist_ok=True);p.write_text(H)
def kapanis(k,soz,alt,href):return f'<section class="son2" aria-label="{e(soz.capitalize())}"><a class="bilgi" href="{k}{href}">{soz}</a><p>{alt}</p></section>\n</main>'
from urllib.parse import quote
kart=lambda u,k='',h='h3':f'<a href="{k}urun/{u["slug"]}.html"><span class="kab2"><img src="{k}assets/urun/{u["slug"]}-k.webp" alt="" width="560" height="560" loading="lazy"></span><{h}>{e(u["ad"])}</{h}><p>{e(u["kat"])}</p></a>'

# kaydırmalı ürün şeridi: ilk başta verilenler, sonra her kategoriden sırayla birer ürün
def cesit(L,n,ilk=(),haric=()):
    haric=set(haric)|{u['slug'] for u in ilk};gr=[[u for u in L if u['kat']==ad and u['slug'] not in haric] for _,ad in KAT]
    sira=[g[i] for i in range(max(map(len,gr))) for g in gr if i<len(g)]
    return (list(ilk)+sira)[:n]
def slider(L,k,href,yazi):return f'<section class="urun-serit" aria-labelledby="diger"><div class="bas"><h2 class="h" id="diger">Diğer ürünler</h2><div class="sag"><a class="dg s" href="{k}{href}"><span>{yazi}</span></a><div class="oklar" hidden><button type="button" aria-label="Önceki ürünler"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><button type="button" aria-label="Sonraki ürünler"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button></div></div></div><ul class="serit" tabindex="0" aria-label="Diğer ürünler">{"".join("<li>"+kart(u,k)+"</li>" for u in L)}</ul></section>'

# elle yazılan sayfalar
for f in sorted((K/'sayfalar').glob('*.html')):
    s=f.read_text();m=dict(re.findall(r'^(?:<!-- )?(\w+): (.*?)(?: -->)?$',s[:s.index('-->')+3],flags=re.M))
    ic=s[s.index('-->')+3:]
    if f.name=='iletisim.html':ic=ic.replace('</main>',kapanis('','ARAYIN','+90 (216) 369-1369','tel:+902163691369'))
    sayfa(f.name,m['baslik'],m['aciklama'],ic,m['js'],m.get('film',''))

# ürünler
# açılıştaki duvar: sütun sütun kampanya görselleri ve videolar (dosya, en, boy, ürün sayfası, ad)
G='assets/lab/gallery/';VD='assets/lab/video/';CC=('urun/cc-cream.html','CC Cream');DC=('urun/derma-calm-recovery-cream.html','Derma Calm')
DUVAR=[
 [(G+'nad-serum-ed.webp',1080,1350,'urun/nad-peptide-boosting-concentrate-serum.html','NAD+ Peptide'),(G+'cc-hands.webp',720,1279,*CC),(G+'vitalshot-city.webp',720,1279,'urun/vital-shot-100-300.html','Vital Shot 300'),(G+'derma-water.webp',720,1279,*DC)],
 [(VD+'dermacalm',540,960,*DC),(G+'vitamin-c-ed.webp',1080,1350,'urun/vitamin-c-hexapeptide-serum.html','Vitamin C Hexapeptide'),(G+'cc-street.webp',720,1279,*CC),('assets/katalog/aha-bha.webp',900,1256,'urun/aha-bha-red-peel-booster.html','AHA BHA Red Peel')],
 [(G+'pink-mist-ed.webp',1080,1350,'urun/mesoclean-pink-cleansing-mist.html','Pink Cleansing Mist'),(VD+'cc-model',540,960,*CC),(G+'derma-splash.webp',720,1279,*DC),(VD+'led-story',720,1280,'iletisim.html?konu=LED%20Face%20Mask','LED Face Mask')]]
def kare(d,w,h,l,ad):
    m=f'<img src="{d}" alt="" width="{w}" height="{h}" draggable="false">' if d.endswith('.webp') else f'<video src="{d}.mp4" poster="{d}-poster.jpg" width="{w}" height="{h}" muted loop playsinline preload="none" aria-hidden="true"></video>'
    return f'<li style="--o:{w}/{h}"><a href="{l}" draggable="false">{m}<span>{ad}</span></a></li>'
sirali=[u for _,ad in KAT for u in U if u['kat']==ad]
li=[f'<li data-k="{KID[u["kat"]]}">{kart(u)}</li>' for u in sirali]
li.insert(6,'<li class="ara-kart"><a href="red-light.html"><img src="assets/rednight/isik-yuz.webp" alt="" loading="lazy" style="object-position:50% 45%"><span>Red Light<small>Göz çevresi için kırmızı LED ve EMS</small></span></a></li>')
li.insert(24,'<li class="ara-kart"><a href="cilt-tipleri.html"><img src="assets/katalog/lab-model.webp" alt="" loading="lazy" style="object-position:50% 22%"><span>Cildin neye ihtiyaç duyuyor?<small>Beş cilt tipi için adım adım rutin</small></span></a></li>')
sayfa('urunler.html','Ürünler: 69 profesyonel bakım ürünü | Playskin','Liposome ve exosome teknolojileriyle geliştirilen profesyonel bakım ürünleri: mezoterapi, serum, nemlendirici, temizleyici, peeling, güneş, vücut, göz bakımı ve maskeler.',f'''<main>
<section class="vitrin duvarli"><div class="tanit"><h1 class="dev">ÜRÜNLER</h1><p>Liposome ve exosome teknolojileriyle geliştirilen profesyonel bakım ürünleri.</p><div class="sag"><a class="dg" href="#katalog">Kataloğa geç</a><button type="button" class="vt-dur duvar-dur" aria-label="Görselleri durdur"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="d" d="M8 5v14M16 5v14"/><path class="o" d="M8 5l11 7-11 7z"/></svg></button></div></div>
<div class="duvar" role="group" aria-label="Kampanya görselleri"><div class="egik">{''.join('<ul>'+''.join(kare(*x) for x in S)+'</ul>' for S in DUVAR)}</div></div></section>
<div class="panel" id="icerik"><section id="katalog" style="scroll-margin-top:60px"><div class="ustbilgi"><h2 class="h">Katalog</h2><p>Mezoterapi ürünleri kabin içindir. Diğer sekiz kategori hem kabinde hem ev devam bakımında yer alır. Ürünlerimiz güzellik merkezleri, klinikler ve profesyonel işletmelere yöneliktir.</p></div>
<div class="suz" role="group" aria-label="Kategori"><button type="button" data-k="" aria-pressed="true">Tümü</button>{''.join(f'<button type="button" data-k="{a}" aria-pressed="false">{b}</button>' for a,b in KAT)}</div>
<div class="arac"><input id="ara" type="search" placeholder="Ürün ara" aria-label="Ürün ara"><p id="say" role="status">{len(U)} ürün</p></div>
<ul class="izgara">{''.join(li)}</ul><div id="bos" hidden><p>Bu aramayla eşleşen ürün yok.</p><button class="dg" type="button" id="sifirla">Tüm ürünleri göster</button></div></section></div>
{kapanis('','BİLGİ AL','Ürünler ve iş ortaklığı için size dönelim.','iletisim.html')}''')
for i,u in enumerate(sirali):
    n=u['ad'];k='../'
    ayni=[x for x in sirali if x['kat']==u['kat'] and x is not u];j=[x['slug'] for x in sirali if x['kat']==u['kat']].index(u['slug']);ayni=(ayni[j:]+ayni[:j])[:6]
    P=lambda L:''.join(f'<p{" class=bas" if len(s)<45 and s[-1] not in ".!" else ""}>{e(s)}</p>' for s in L)
    b=[]
    if u['bilgi'] or len(u['ozet'])>1 or u['tip']:b.append(f'<section class="iki"><h2 class="h">Ürün hakkında</h2><div class="metin">{P(u["ozet"][1:]+u["bilgi"])}'+(f'<p><strong>Cilt tipi:</strong> {e(u["tip"])}</p>' if u['tip'] else '')+'</div></section>')
    if u['icerik']:
        L=[]
        for s in u['icerik']:
            a,_,d=s.partition(':');L.append(f'<li><h3>{e(a.strip())}</h3><p>{e(d.strip())}</p></li>' if d.strip() else f'<li><p>{e(s)}</p></li>')
        b.append(f'<section class="iki"><h2 class="h">Ana bileşenler</h2><ul class="icerik">{"".join(L)}</ul></section>')
    if u['kullanim']:
        ad=u['kullanim'] if len(u['kullanim'])>1 else re.split(r'(?<=[a-zçğıöşü]\.)\s+(?=[A-ZÇĞİÖŞÜ])',u['kullanim'][0])
        b.append(f'<section class="iki" id="kullanim" style="scroll-margin-top:90px"><h2 class="h">Uygulama şekli</h2><ol class="adim">{"".join(f"<li><span>{e(s)}</span></li>" for s in ad)}</ol></section>')
    if u['son']:b.append(f'<section class="iki"><span></span><div class="metin">{P(u["son"])}</div></section>')
    b.append(slider(cesit(sirali,14,ayni,[u['slug']]),k,'urunler.html#'+KID[u['kat']],'Kategorinin tamamı'))
    bilgi='iletisim.html?konu='+quote(n)
    sayfa(f'urun/{u["slug"]}.html',f'{n} | Playskin',u['kisa'],f'''<main>
<section class="vitrin uv"><div class="isik"><img src="../assets/urun/{u['slug']}.webp" alt="{e(n)}" width="1000" height="1000"></div>
<div class="yaz"><p class="iz"><a href="../urunler.html">Ürünler</a> / <a href="../urunler.html#{KID[u['kat']]}">{e(u['kat'])}</a></p><h1>{e(n)}</h1><p class="oz">{e(u['ozet'][0])}</p><p class="dgl"><a class="dg" href="../{e(bilgi)}">Bilgi al</a>{'<a class="dg s" href="#kullanim"><span>Uygulama şekli</span></a>' if u['kullanim'] else ''}</p></div></section>
<div class="panel" id="icerik">{''.join(b)}</div>
{kapanis(k,'BİLGİ AL',e(n)+' için size dönelim. Ürünlerimiz profesyonel işletmelere yöneliktir, bireysel satış yapılmamaktadır.',e(bilgi))}''',og=f'assets/urun/{u["slug"]}.webp')

# blog
def bag(h):
    h=html.unescape(h);m=re.match(r'https?://(?:www\.)?playskin\.com\.tr/?(.*?)/?$',h)
    if not m:return h
    p=m[1]
    if p=='':return '../index.html'
    if p.startswith('urun/') and p[5:] in SL:return '../urun/'+p[5:]+'.html'
    if p in YS:return YS[p]+'.html'
    return {'blog':'../blog.html','urunler-2':'../urunler.html','urun-kategorisi/serumlar':'../urunler.html#serumlar','kuru-hassas-cilt':'../cilt-tipleri.html#kuru-hassas','iletisim':'../iletisim.html'}.get(p) or 1/0
def govde(b,ad=''):
    o=[];lst=False;ilk=True
    for g,s in b:
        s=s.strip();d=re.sub('<[^>]+>','',s).strip()
        if ilk and ad and re.sub(r'\W','',d.lower())==re.sub(r'\W','',ad.lower()):continue
        ilk=False
        if g=='p' and re.match(r'[●•–-]\s*',d):g='li';s=re.sub(r'^((?:<[^>]+>)*)\s*[●•–-]\s*',r'\1',s)
        if g=='p' and re.fullmatch(r'<strong>[^<]*</strong>',s) and len(d)<95:g='h2'
        if g[0]=='h':s=re.sub('</?strong>','',s);g='h2' if g in('h1','h2') else 'h3'
        s=re.sub(r'href="([^"]*)"',lambda m:f'href="{e(bag(m[1]))}"',s)
        if (g=='li')!=lst:o.append('<ul>' if g=='li' else '</ul>');lst=g=='li'
        o.append(f'<{g}>{s.strip()}</{g}>')
    return '\n'.join(o+(['</ul>'] if lst else []))
duz=lambda s:html.unescape(re.sub('<[^>]+>','',s)).strip()
yk=lambda y,k='',h='h2':f'<a href="{k}yazi/{y["slug"]}.html"><figure><img src="{k}assets/yazi/{y["slug"]}.webp" alt="" width="1200" height="1131" loading="lazy"></figure><{h}>{e(y["ad"])}</{h}><time datetime="{y["tarih"]}">{tarih(y["tarih"])}</time></a>'
sayfa('blog.html','Blog: cilt bilimi ve bakım rutinleri | Playskin','Cilt bilimi, içerikler ve bakım rutinleri üzerine yazılar.',f'''<main>
<section class="vitrin uv bv"><h1 class="dev">BLOG</h1><a class="isik" href="yazi/{Y[2]['slug']}.html" aria-label="{e(Y[2]['ad'])}"><img src="assets/yazi/{Y[2]['slug']}.webp" alt="" width="1200" height="1131"></a>
<div class="alt"><p>Cilt bilimi, içerikler ve bakım rutinleri üzerine yazılar.</p><p>{len(Y)} yazı</p></div></section>
<div class="panel" id="icerik"><ul class="yazilar">{''.join('<li>'+yk(y)+'</li>' for y in Y)}</ul></div>
{kapanis('','ÜRÜNLER','Yazılarda geçen ürünlerin hepsi katalogda.','urunler.html')}''')
for i,y in enumerate(Y):
    g=govde(y['govde'],y['ad']);oz=next(duz(s) for t,s in y['govde'] if t=='p' and len(duz(s))>80);oz=oz if len(oz)<230 else oz[:230].rsplit(' ',1)[0]+'…'
    d=[Y[(i+1)%len(Y)],Y[(i+2)%len(Y)]]
    sayfa(f'yazi/{y["slug"]}.html',f'{y["ad"]} | Playskin',oz,f'''<main>
<section class="vitrin uv yv"><div class="isik"><img src="../assets/yazi/{y['slug']}.webp" alt="" width="1200" height="1131"></div><div class="yaz"><p class="iz"><a href="../blog.html">Blog</a> / <time datetime="{y['tarih']}">{tarih(y['tarih'])}</time></p><h1>{e(y['ad'])}</h1></div></section>
<div class="panel" id="icerik"><article class="makale">{g}</article><section><h2 class="h k">Sıradaki yazılar</h2><ul class="yazilar" style="margin-top:34px">{''.join('<li>'+yk(x,'../','h3').replace('<h3>','<h2>').replace('</h3>','</h2>')+'</li>' for x in d)}</ul></section></div>
{kapanis('../','ÜRÜNLER','Liposome ve exosome teknolojileriyle geliştirilen profesyonel bakım.','urunler.html')}''',og=f'assets/yazi/{y["slug"]}.webp')

# cilt tipleri
TIP=[('yagli-akneye-egimli-cilt','yagli','Yağlı ve akneye eğilimli cilt'),('kuru-hassas-cilt','kuru-hassas','Kuru ve hassas cilt'),('karma-cilt','karma','Karma cilt'),('hiperpigmente-cilt','hiperpigmente','Hiperpigmente cilt'),('anti-aging-yaslanma-karsiti','anti-aging','Yaşlanma karşıtı bakım')]
AD={'Micellar Water':'mesoclean-micellar-water','Pink Cleansing Mist':'mesoclean-pink-cleansing-mist','Oil to Milk Cleanser':'mesoclean-oil-to-milk-cleanser','BTX Cream':'btx-mesolift-moisturizing-cream','Sun Block':'playskin-sun-block','Vital Shot (100 veya 300)':'vital-shot-100-300','Crystal Mask Powder – Gold':'crystal-gold-powder','Intense C Glow Booster':'intense-c-glow-booster-serum','Eye Corrector (Kırışıklık & Koyu Halka Karşıtı)':'eye-corrector-anti-wrinkle-dark-circles'}|{u['ad']:u['slug'] for u in U}
cd=dict((a,b) for a,b in C);bol=[];lis=[]
for eski,kid,baslik in TIP:
    b=[TR.get(s,s) for _,s in cd[eski]][1:];giris=[];ad=[]
    for s in b:
        m=re.match(r'\d+\. (.+?) : (.+)$',s)
        if m:ad.append([m[1],AD[m[2]],m[2],[]])
        elif ad:ad[-1][3].append(s)
        else:giris.append(s)
    lis.append(f'<li><a href="#{kid}">{baslik}<small>{len(ad)} adım</small></a></li>')
    bol.append(f'<section class="rutin" id="{kid}"><div class="iki tip-ust"><h2 class="h">{baslik}</h2><p>{e(" ".join(giris)).replace("dokusununun","dokusunun")}</p></div><ol class="serit" tabindex="0" aria-label="{baslik} rutini">{"".join(f"""<li><a href="urun/{s}.html"><span class="kab2"><img src="assets/urun/{s}-k.webp" alt="" width="560" height="560" loading="lazy"></span><b>{n+1}. {e(t)}</b><h3>{e(a)}</h3></a>{"".join(f"<p>{e(x)}</p>" for x in p)}</li>""" for n,(t,s,a,p) in enumerate(ad))}</ol></section>')
sayfa('cilt-tipleri.html','Cilt tipine göre bakım rutinleri | Playskin','Yağlı, kuru, karma, hiperpigmente ve olgun ciltler için Playskin ürünleriyle adım adım bakım rutinleri.',f'''<main>
<section class="vitrin uv bv"><h1 class="dev c"><span>CİLDİNİ</span><span>TANI.</span></h1><div class="isik"><img src="assets/yazi/cilt-tipinizi-nasil-anlarsiniz-cilt-tipleri-ve-ozellikleri.webp" alt="" width="1200" height="1131"></div><div class="alt"><p>Beş cilt tipi için, Playskin ürünleriyle adım adım bakım.</p><a class="dg" href="#icerik">Cilt tipini seç</a></div></section>
<div class="panel" id="icerik"><section><h2 class="h k">Bugün cildin neye ihtiyaç duyuyor?</h2><ul class="tipler" style="margin-top:34px">{''.join(lis)}</ul></section>{''.join(bol)}</div>
{kapanis('','BİLGİ AL','Cildine uygun rutin için uzmanımıza danış.','iletisim.html')}''')

# politikalar
# Çerez bölümü: tam izinle görülen çerezler (playskin.com.tr, 29 Aralık 2026). GTM'e etiket eklenince güncelleyin.
CZ=[('Zorunlu','Hukuki sebep: KVKK m. 5/2 (f), veri sorumlusunun meşru menfaati. Çerez tercihinizi hatırlamak için gereklidir.',[
 ('playskin-cerez-tercihi','Çerez tercihinizi ve tarihini tarayıcınızda saklar.','Birinci taraf','180 gün')]),
('Analiz','Hukuki sebep: KVKK m. 5/1, açık rızanız. İzin vermezseniz çalışmaz.',[
 ('_ga','Google Analytics: ziyaretçileri birbirinden ayırarak sayar.','Birinci taraf (Google)','13 ay'),
 ('_ga_TEYQ0ZK9W1','Google Analytics: ziyaretin durumunu tutar.','Birinci taraf (Google)','13 ay'),
 ('_clck','Microsoft Clarity: ziyaretçiyi tanır; tıklama ve kaydırma hareketlerini inceler.','Birinci taraf (Microsoft)','1 yıl'),
 ('_clsk','Microsoft Clarity: aynı ziyaretteki sayfaları birleştirir.','Birinci taraf (Microsoft)','1 gün'),
 ('CLID','Microsoft Clarity: ziyaretçiyi Clarity kullanan sitelerde tanır.','Üçüncü taraf (clarity.ms)','1 yıl'),
 ('MUID, SRM_B','Microsoft: tarayıcıyı Microsoft sitelerinde tanır; Microsoft reklam amacıyla da kullanabilir.','Üçüncü taraf (clarity.ms, bing.com)','13 ay'),
 ('MR, SM, ANONCHK','Microsoft: MUID kimliğini yeniler ve eşler.','Üçüncü taraf (clarity.ms, bing.com)','10 dakika – 7 gün')]),
('Reklam','Hukuki sebep: KVKK m. 5/1, açık rızanız. İzin vermezseniz çalışmaz.',[
 ('_gcl_au, _gcl_ls','Google Ads: reklamlarımızın sonucunu ölçer.','Birinci taraf (Google)','90 gün'),
 ('_fbp','Meta Pixel: Facebook ve Instagram reklamlarımızı ölçer ve hedefler.','Birinci taraf (Meta)','90 gün'),
 ('fr','Meta: ilgi alanınıza göre reklam gösterir ve ölçer.','Üçüncü taraf (facebook.com)','90 gün'),
 ('lastExternalReferrer, lastExternalReferrerTime','Meta Pixel: siteye hangi adresten geldiğinizi tutar.','Birinci taraf (Meta)','Siz silene veya izni geri alana kadar'),
 ('test_cookie, IDE','Google reklam ağı: ilgi alanınıza göre reklam gösterir ve ölçer.','Üçüncü taraf (doubleclick.net)','15 dakika – 2 yıl')])]
tablo=lambda t,h,R:f'<h4>{t}</h4><p>{h}</p><div class="ck-tablo" tabindex="0" role="region" aria-label="{t} çerezleri"><table><thead><tr><th scope="col">Çerez</th><th scope="col">Amacı</th><th scope="col">Taraf</th><th scope="col">Süresi</th></tr></thead><tbody>'+''.join(f'<tr><th scope="row">{a}</th><td>{b}</td><td>{c}</td><td>{d}</td></tr>' for a,b,c,d in R)+'</tbody></table></div>'
CEREZ=f'''<h2 id="cerez">Çerez aydınlatma metni</h2>
<h3>1. Veri sorumlusu</h3><p>Bu metin, 6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK) m. 10 uyarınca veri sorumlusu sıfatıyla Slimwell Kozmetik Medikal ve Sportif Ürünler A.Ş. tarafından hazırlanmıştır. Bu sitede hangi çerezlerin, hangi amaçla ve ne kadar süreyle kullanıldığını anlatır.</p>
<h3>2. Çerez nedir?</h3><p>Çerez, sitenin tarayıcınıza kaydettiği küçük bir bilgi dosyasıdır. Birinci taraf çerezleri bu sitenin adresi, üçüncü taraf çerezleri başka bir adres yerleştirir. Tarayıcınızın yerel depolama alanında tutulan benzer kayıtlar da bu metnin kapsamındadır.</p>
<h3>3. Tercihiniz nasıl çalışır?</h3><p>Zorunlu olan dışındaki çerezler siz izin verene kadar çalışmaz. Analiz ve reklam için ayrı ayrı izin verebilirsiniz. İzin vermemeniz siteyi kullanmanızı etkilemez.</p>
<p>Tercihinizi istediğiniz an değiştirebilir veya izninizi geri alabilirsiniz: <button type="button" class="ck-ac ck-metin" data-cerez>Çerez ayarlarını aç</button>. İzni geri aldığınızda bu sitenin yerleştirdiği analiz ve reklam çerezleri silinir. Üçüncü taraf çerezlerini tarayıcınızın ayarlarından silebilirsiniz. Tercihiniz 180 gün sonra yeniden sorulur.</p>
<h3>4. Kullandığımız çerezler</h3>{''.join(tablo(*x) for x in CZ)}
<p>Ahrefs Web Analytics çerez yerleştirmez; analiz izni verirseniz sayfa ziyaretlerini sayar.</p>
<h3>5. İşlenen veriler ve aktarım</h3><p>Bu çerezlerle IP adresiniz, cihaz ve tarayıcı bilginiz, çerez kimliğiniz ve sitedeki hareketleriniz otomatik yolla işlenir. İzin verdiğiniz amaçla sınırlı olarak Google, Meta, Microsoft ve Ahrefs’e aktarılır. Bu şirketlerin sunucuları yurt dışında bulunabilir.</p>
<h3>6. Haklarınız</h3><p>KVKK m. 11 kapsamındaki taleplerinizi İçerenköy Mah. Karaman Çiftlik Yolu Cad. Karakum Sokak No:2 Ataşehir/İstanbul adresine yazılı olarak veya <a href="mailto:info@slimwell.com.tr">info@slimwell.com.tr</a> adresine e-postayla iletebilirsiniz.</p>'''
o=[];eski=False;ID={'ÇEREZ POLİTİKASI':'cerez','GİZLİLİK POLİTİKASI':'gizlilik'};bs=[]
for g,s in Pl[1:]:
    d=duz(s)
    if d.isupper() and len(d)>12:
        i=ID.get(d,'aydinlatma');eski=i=='cerez'
        if eski:bs.append((i,'Çerez aydınlatma metni'));o.append(('x',CEREZ));continue # kaynaktaki genel metnin yerine
        t={'cerez':'Çerez politikası','gizlilik':'Gizlilik politikası','aydinlatma':'Kişisel verilerin korunmasına ilişkin aydınlatma metni'}[i];bs.append((i,t));o.append(('x',f'<h2 id="{i}">{t}</h2>'))
    elif eski:continue
    elif re.match(r'\d+\. ',d) and len(d)<80:o.append(('x',f'<h3>{e(d)}</h3>'))
    elif re.match(r'[–-]\s*',d):o.append(('li',f'<li>{e(re.sub(r"^[–-] *","",d))}</li>'))
    else:o.append(('x',f'<p>{e(d)}</p>'))
g='';l=False
for t,s in o:
    if (t=='li')!=l:g+='<ul>' if t=='li' else '</ul>';l=t=='li'
    g+=s+'\n'
sayfa('politikalar.html','Politikalarımız | Playskin','Çerez aydınlatma metni, gizlilik politikası ve kişisel verilerin korunmasına ilişkin aydınlatma metni.',f'''<main>
<section class="vitrin uv yv" style="height:62vh;min-height:400px"><div class="yaz"><h1>Politikalarımız</h1><p class="dgl">{''.join(f'<a class="dg s" href="#{i}"><span>{t if len(t)<30 else "Aydınlatma metni"}</span></a>' for i,t in bs)}</p></div></section>
<div class="panel" id="icerik"><article class="makale belge">{g}</article></div></main>''')
sayfa('404.html','Sayfa bulunamadı | Playskin','Aradığınız sayfa bulunamadı.','''<main id="icerik"><section class="son2" style="min-height:88vh"><h1 class="dev" style="padding:.1em .04em">404</h1><p>Aradığınız sayfa taşınmış ya da kaldırılmış olabilir.</p><p class="dgl"><a class="dg" href="/playskin-web/index.html">Ana sayfaya dön</a><a class="dg s" href="/playskin-web/urunler.html"><span>Ürünlere bak</span></a></p></section></main>''',taban='/playskin-web/')
(R/'urun.html').write_text('<!doctype html><html lang="tr"><meta charset="utf-8"><title>NAD+ Peptide Serum | Playskin</title><meta http-equiv="refresh" content="0;url=urun/nad-peptide-boosting-concentrate-serum.html"><link rel="canonical" href="urun/nad-peptide-boosting-concentrate-serum.html"><a href="urun/nad-peptide-boosting-concentrate-serum.html">NAD+ Peptide Serum</a></html>\n')
print(len(U),'ürün,',len(Y),'yazı,',len(TIP),'cilt tipi')

# eski adres: red-night.html'e verilmiş bağlantılar yeni sayfaya gider
(R/'red-night.html').write_text('<!doctype html>\n<html lang="tr"><meta charset="utf-8"><title>Playskin Red Light</title><meta name="robots" content="noindex"><link rel="canonical" href="red-light.html"><meta http-equiv="refresh" content="0;url=red-light.html"><script>location.replace("red-light.html"+location.search+location.hash)</script><p><a href="red-light.html">Red Light sayfasına git</a></p></html>\n')
