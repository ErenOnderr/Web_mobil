# Eren Önder – Kişisel Portfolyo Sitesi

**Canlı site:** https://erenonderr.github.io/Web_mobil/
**GitHub deposu:** https://github.com/ErenOnderr/Web_mobil

CEN303 Web Mobil Programlama final projesi · Eren Önder

---

## Sitenin amacı

Yazılım, mobil ve donanım alanındaki çalışmalarımı tek yerde toplayan kişisel portfolyo sitesi. Ziyaretçi projelerimi kategoriye göre süzebilir, GitHub depolarımı canlı olarak görebilir ve iletişim formuyla bana ulaşabilir. Site hiçbir çerçeve veya kütüphane kullanmadan yalnızca HTML, CSS ve JavaScript ile yazıldı. Dışarıdan yalnızca Google Fonts (Archivo yazı tipi) yükleniyor.

## Sayfalar

| Sayfa | Dosya | İçerik |
|---|---|---|
| Ana sayfa | `index.html` | Tanıtım, kısa bilgi föyü, `data/projects.json`'dan gelen öne çıkan 3 proje, şu an üzerinde çalıştıklarım |
| Projeler | `projeler.html` | Tüm projeler (kategori filtresi ve arama), GitHub API'sinden canlı depo listesi (arama, dil filtresi, sıralama, favoriler). Her kartta "Ayrıntılar" penceresi |
| Hakkımda | `hakkimda.html` | Eğitim ve deneyim zaman çizelgesi, teknik yetkinlikler |
| İletişim | `iletisim.html` | Doğrulamalı iletişim formu, diğer iletişim yolları |

## Klasör yapısı

```
├── index.html, projeler.html, hakkimda.html, iletisim.html
├── css/style.css          Tek harici stil dosyası
├── js/tema.js             Kayıtlı temayı sayfa çizilmeden uygular
├── js/main.js             Ortak: mobil menü, tema, yukarı çık butonu
├── js/projeler.js         projects.json'dan proje kartları, ayrıntı penceresi, filtre, arama
├── js/github.js           GitHub API, depo listesi, favoriler
├── js/iletisim.js         Form doğrulama ve taslak
├── data/projects.json     Proje verisi
└── img/                   Proje görselleri (SVG), ekran görüntüleri
```

## Gereksinimlerin karşılandığı yerler

### HTML

| Gereksinim | Nerede |
|---|---|
| En az 3 sayfa | 4 sayfa: `index.html`, `projeler.html`, `hakkimda.html`, `iletisim.html` |
| Tüm sayfalarda ortak gezinme menüsü | Her sayfada `<nav>`, ör. `index.html` 27. satır |
| Anlamsal etiketler | `index.html`: `header` 20, `nav` 27, `main` 39, `section` 40, `footer` 102. satır; `article` kartlar `js/projeler.js` 16. satır ve `hakkimda.html` 81. satır |
| meta viewport | Her sayfada 5. satır |
| Doğrulama nitelikli form | `iletisim.html` 48. satır: `required`, `minlength="2"` (51), `type="email"` (57), `maxlength`, `minlength="20"` |
| Görsellerde anlamlı alt metni | Her projenin `gorselAlt` alanı `data/projects.json`; atama `js/projeler.js` 23. satır |

### CSS

| Gereksinim | Nerede |
|---|---|
| Tek harici stil dosyası | `css/style.css` |
| CSS değişkenleri (`:root`) | `css/style.css` 8. satır; karanlık tema değişkenleri 44. satır |
| Flexbox | `css/style.css` 183. satır (`.section__head`), ayrıca menü, araç çubuğu, alt bilgi |
| CSS Grid | `css/style.css` 493. satır (`.project-grid`), ayrıca `.spec__row`, `.skill-grid`, `.hero`, `.contact-grid` |
| En az iki kırılma noktası | `css/style.css` 1086. satır (768px, tablet) ve 1133. satır (1100px, masaüstü); taban stiller telefon içindir |
| Mobilde açılıp kapanan menü | `css/style.css` 324. satır (`.site-nav.is-open`), JS: `js/main.js` 21. satır |
| Geçiş ve animasyon | Menü geçişi `css/style.css` 321. satır; yükleniyor animasyonu `@keyframes donme` 486. satır; favori yıldızı ve başarı mesajı animasyonları |
| `:hover` ve `:focus` | `.btn:hover` 393. satır, `:focus-visible` 133. satır, form alanlarında `:focus` |
| Ek: hareket azaltma tercihi | `css/style.css` 1155. satır (`prefers-reduced-motion`) |

### JavaScript: DOM ve olaylar

| Gereksinim | Nerede |
|---|---|
| Harici .js, satır içi olay yok | Tüm JS `js/` klasöründe; HTML'de `onclick` vb. yok |
| addEventListener ile en az 3 farklı olay | `click` (`js/main.js` 21), `keydown` (`js/main.js` 37), `scroll` (`js/main.js` 65), `input` (`js/projeler.js` 268), `change` (`js/github.js` 225), `submit` (`js/iletisim.js` 139), `focusout` (`js/iletisim.js`) |
| Ek: proje ayrıntı penceresi (`<dialog>`) | `js/projeler.js` 129. satır, `css/style.css` 558. satır |
| Diziden createElement ile dinamik öğeler | Proje kartları `js/projeler.js` 16. satır; depo satırları `js/github.js` 77. satır |
| Arama veya filtreleme | Kategori + arama `js/projeler.js` 234. satır; depo arama, dil filtresi, sıralama, favoriler `js/github.js` |
| classList ile görünüm değiştirme | Karanlık mod `js/main.js` 52. satır; mobil menü, yukarı çık butonu, favori butonu, hatalı alan vurgusu |

### JavaScript: veri

| Gereksinim | Nerede |
|---|---|
| fetch ve async/await | Yerel veri: `js/projeler.js` 197. satır (`data/projects.json`); herkese açık API: `js/github.js` 190. satır (GitHub REST API, anahtarsız) |
| Yükleniyor ve hata durumları ekranda | `js/projeler.js` 210. satır ve hata dalı; `js/github.js` 199. satırdan itibaren istek sınırı, bulunamadı, bağlantı hataları; hata durumunda "Tekrar dene" butonu |
| localStorage | Tema tercihi `js/main.js` 54. satır; favori depolar `js/github.js` 29. satır; form taslağı `js/iletisim.js` 76. satır |

### JavaScript: form

| Gereksinim | Nerede |
|---|---|
| Gönderimde JS ile doğrulama (`preventDefault`) | `js/iletisim.js` 139–140. satır |
| Hata mesajı ilgili alanın yanında | `js/iletisim.js` 51. satır (`alaniDogrula`); her alanın altında `<p class="field__error">` |
| Başarılı gönderimde geri bildirim | `js/iletisim.js` 153. satır; form gizlenir, onay kutusu ve e-posta uygulamasında açma butonu gösterilir |

### Güvenli kodlama

- Kullanıcı girdisi ve API'den gelen tüm metinler `textContent` ile yazılır, projede `innerHTML` kullanılmaz (ör. `js/iletisim.js` 153, `js/github.js` 87. satır).
- Anahtar gerektirmeyen GitHub API'si kullanıldı, depoda hiçbir anahtar yok.
- Dış bağlantılarda `rel="noopener"` var.

## Kullanılan API

**GitHub REST API**, `https://api.github.com/users/ErenOnderr/repos`. Anahtarsızdır, IP başına saatte 60 istek sınırı vardır. Sınır aşılırsa sayfada açıklayıcı bir hata mesajı ve "Tekrar dene" butonu çıkar.

## Yerelde çalıştırma

`data/projects.json` dosyası `fetch` ile okunduğu için `index.html` dosyayı doğrudan açınca bazı tarayıcılarda çalışmayabilir. VS Code'da **Live Server** eklentisiyle açın.

## Ekran görüntüleri

| Sayfa | Masaüstü | Telefon |
|---|---|---|
| Ana sayfa | ![Ana sayfa masaüstü](img/ekran/index-masaustu.png) | ![Ana sayfa telefon](img/ekran/index-telefon.png) |
| Projeler | ![Projeler masaüstü](img/ekran/projeler-masaustu.png) | ![Projeler telefon](img/ekran/projeler-telefon.png) |
| Hakkımda | ![Hakkımda masaüstü](img/ekran/hakkimda-masaustu.png) | ![Hakkımda telefon](img/ekran/hakkimda-telefon.png) |
| İletişim | ![İletişim masaüstü](img/ekran/iletisim-masaustu.png) | ![İletişim telefon](img/ekran/iletisim-telefon.png) |

## Yapay zekâ kullanımı beyanı

Bu projede **Claude (Anthropic)** yapay zekâ asistanından yararlandım:

- **Nerede:** Sayfa yapısının planlanması; HTML, CSS ve JavaScript kodunun yazılması; SVG proje görselleri; sitedeki metinlerin ve bu README'nin yazılması; sitenin tarayıcıda telefon ve masaüstü boyutlarında test edilmesi ve ekran görüntülerinin alınması.
- **Nasıl:** Ödev yönergesini ve özgeçmişimi Claude'a verdim, konu seçeneklerini birlikte değerlendirip portfolyoya karar verdim. Claude kodu ve metinleri bu bilgilere göre yazdı; ben içerikte düzeltmeler istedim ve dosyaları depoya ekleyip yayına aldım.
- Sitede anlatılan projeler, eğitim ve deneyim bana aittir.
