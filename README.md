# Playskin web sitesi

Playskin için hazırlanan animasyonlu web sitesi. Yayınlanan dosyalar düz HTML, CSS ve JavaScript'tir. Sayfalar `kaynak/` klasöründen üretilir; **kökteki `.html` dosyalarını elle değiştirmeyin**, bir sonraki üretimde silinir.

## Sayfalar

| Adres | Sayfa | Kaynağı |
|---|---|---|
| `index.html` | Ana sayfa | `kaynak/sayfalar/` |
| `red-night.html` | Red Night, 3B tur | `kaynak/sayfalar/` |
| `urunler.html`, `urun/*.html` | Katalog ve 69 ürün sayfası | `kaynak/veri/urunler.json` |
| `cilt-tipleri.html` | Beş cilt tipi için bakım rutini | `kaynak/veri/cilt-tipleri.json` |
| `laboratuvar.html`, `hakkimizda.html` | 3B parçacık sahneli sayfalar | `kaynak/sayfalar/` |
| `blog.html`, `yazi/*.html` | Blog ve 19 yazı | `kaynak/veri/yazilar.json` |
| `iletisim.html` | İletişim | `kaynak/sayfalar/` |
| `politikalar.html` | Çerez, gizlilik, aydınlatma metni | `kaynak/veri/politikalar.json` |
| `urun.html` | Eski adres, NAD+ serum sayfasına yönlendirir | `kaynak/uret.py` |
| `lab.html`, `klasik.html`, `neon.html`, `yeni.html` | Önceki tasarımlar, menüde yer almaz | elle |

Üst menü, alt bilgi ve sayfa iskeleti `kaynak/uret.py` içindedir. Stil `assets/red/ana.css` ve `assets/red/sayfa.css`, davranış `kaynak/js/` içindedir.

## Değişiklik yapmak

```bash
npm i --no-save three@0.188.0 lenis@1.3.32 esbuild
npx esbuild kaynak/js/cihaz-sayfasi.js kaynak/js/bilim.js kaynak/js/sayfa.js --bundle --splitting --minify --format=esm --target=es2021 --legal-comments=inline --chunk-names=ortak-[hash] --outdir=assets/js
python3 kaynak/uret.py
```

Yalnızca metin değiştiyse son satır yeterlidir. JavaScript değiştiyse önce `assets/js` klasörünü silin.

## Yerelde açmak

```bash
python3 -m http.server 8000
```

Ardından tarayıcıda `http://localhost:8000` adresini açın.

## Yayın

Site GitHub Pages ile yayınlanır: **Settings → Pages → Source: Deploy from a branch → `main` / `(root)`**. Adres: `https://serkankucukfirat.github.io/playskin-web/`

## Bilinen eksikler

- İletişim formu bir sunucuya bağlı değildir; mesajı ziyaretçinin kendi e-posta uygulamasında hazırlar.
- Ürün, yazı ve politika metinleri playskin.com.tr'den alınmıştır. İngilizce kalmış açıklamalar (Pearl, Rose Petal ve Calendula maskeleri, karma cilt rutinindeki Vital Shot adımı) Türkçeye çevrilmiştir; çeviriler `kaynak/uret.py` başındadır ve onay bekler.
- Laboratuvar sayfasındaki etik ve sürdürülebilirlik metinleri onay bekler.

## 3B sahneler

- Cihazın ışığı kırmızıdır (650 nm). Mavi yalnızca ortam ışığı ve EMS çizgilerinde kullanılır.
- Model fotoğraflara göre yapılmıştır, üretici CAD dosyası değildir.
- WebGL yoksa veya hareket azaltma açıksa sayfa durağan sürümle açılır.

- Lipozom, DNA ve cilt kesiti temsilidir, ölçekli değildir.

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
