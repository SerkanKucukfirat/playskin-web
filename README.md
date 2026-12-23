# Playskin web sitesi

Playskin için hazırlanan yeni, animasyonlu web sitesi. Düz HTML, CSS ve tek bir JavaScript dosyasıyla çalışır; derleme adımı yoktur.

## Sayfalar

| Dosya | Sayfa |
|---|---|
| `index.html` | Ana sayfa: 3B Red Night cihazı etrafında kurulan kaydırmalı akış (`assets/red/`) |
| `red-night.html` | Red Night ürün sayfası |
| `lab.html` | "3D deneyim": önceki laboratuvar ana sayfası (`assets/lab/`) |
| `klasik.html` | Önceki ana sayfa (WebGL krom molekül sahnesi, ürün galerisi, lipozom bölümü) |
| `hakkimizda.html` | Hakkımızda |
| `urunler.html` | Ürünler (kategori filtresiyle 69 ürün, 24’er gösterim) |
| `urun.html` | Ürün detay şablonu (NAD+ Peptide Serum) |
| `laboratuvar.html` | Laboratuvarımız ve lipozom teknolojisi |
| `blog.html` | Blog listesi |
| `iletisim.html` | İletişim formu ve adres |

Görseller ve logo `assets/` klasöründedir. Ortak davranışlar (imleç, mıknatıslı butonlar, kaydırma efektleri, menü, formlar, ürün filtresi, WebGL) `assets/site.js` içindedir. Yazı tipi Urbanist (SIL OFL), `assets/red/font/` içinden yüklenir. Alt sayfaların renkleri `assets/neon.css` içindedir.

## Yerelde açmak

```bash
python3 -m http.server 8000
```

Ardından tarayıcıda `http://localhost:8000` adresini açın.

## Yayın

Site GitHub Pages ile yayınlanır: **Settings → Pages → Source: Deploy from a branch → `main` / `(root)`**. Adres: `https://serkankucukfirat.github.io/playskin-web/`

## Bilinen eksikler

- Formlar (bülten ve iletişim) henüz bir sunucuya bağlı değil; gönderimde yalnızca teşekkür mesajı gösterilir.
- Ürün detay sayfası tek şablondur; diğer ürünler bu sayfaya bağlanır.
- Blog yazılarının kendi sayfaları yok.
- Görseller katalog PDF'inden alındı. 11 görsel katalog PSD'lerinden yüksek çözünürlüklü sürümle değiştirildi (aha-bha, cica-shield, cover-clean, derma-calm, eye-complex, hiq-box, hydrogel-cream, lab-robot, nad-cream, nad-serum, early-booster sheet mask). Diğerlerinin katalogdaki karşılığı farklı sahne veya ambalaj olduğundan değiştirilmedi.
- Laboratuvar sayfasındaki "Bilim, Etik, Sürdürülebilirlik" metinleri onay bekliyor.

## Ana sayfa (`assets/red/`)

Kaynak `kaynak/red-night/`: `cihaz.js` 3B modeli fotoğraflardan alınan ölçülerle kurar, `ana.js` kaydırma akışını yönetir. Derlemek için:

```bash
npm i --no-save three@0.188.0 lenis esbuild
npx esbuild kaynak/red-night/ana.js --bundle --minify --format=iife --target=es2020 --legal-comments=inline --outfile=assets/red/ana.js
```

- Cihazın ışığı kırmızıdır (650 nm). Mavi yalnızca ortam ışığı ve EMS çizgilerinde kullanılır.
- Model fotoğraflara göre yapılmıştır, üretici CAD dosyası değildir.
- WebGL yoksa veya hareket azaltma açıksa sayfa durağan sürümle açılır.

## 3D deneyim sayfası (`lab.html`, `assets/lab/`)

Tek bir three.js (r160, jsDelivr) sahnesi sayfa boyunca yaşar; kaydırma gecikmesiz bir zaman çizelgesini sürer (`lab.js`).

| Bölüm | İçerik |
|---|---|
| Açılış | Parlak zeminde dev Pink Cleansing Mist, mist püskürmesi; kamera yaklaşır, şişe dönerek etiketi gösterir |
| Ürünlerin dünyası | Pink Mist → Vitamin C → NAD⁺ → CC Cream; ürünler ışık taramasıyla değişir, atmosfer ürün rengini alır |
| Kampanyalar | playskin.com.tr slider bannerları (web/mobil) + LED Face Mask video slaytı |
| Doku | Serum damlası, cilt yüzeyinde dalga, krem, mist |
| Formül | Lipozom 3D kesiti (temsili), etiketler sırayla |
| Playskin dünyası | Yatay akan editoryal galeri (Drive'daki çekimler, CC Cream videosu) |
| Playskin'de yeni | Derma Calm videosu + 'Playskin'de yeni' slider ürünleri |
| Rutin / Ürünle tanış | İhtiyaç seçimi, `products.json` |
| LED Face Mask | Video kaydırmayla oynar; renk adları videodaki ışıkla eşzamanlı |

- Şişeler playskin.com.tr ve Drive'daki ambalaj görsellerinden kesildi; etiket birebir korunur.
- Videolar `assets/lab/video/` içinde, kaydırmayla sarılabilmesi için sık anahtar kare ile kodlandı.
- Rutin eşleştirmeleri örnektir, onay bekler.
