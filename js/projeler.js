// Proje verisini data/projects.json dosyasından fetch ile çeker ve kartları createElement ile oluşturur.
// Ana sayfada yalnızca öne çıkanları, Projeler sayfasında tümünü filtre ve aramayla gösterir.

const PROJE_VERI_ADRESI = "data/projects.json";

const KATEGORI_ADLARI = {
  web: "Web",
  mobil: "Mobil",
  donanim: "Donanım",
  akademik: "Akademik",
};

/* ---------- Kart oluşturma ---------- */
// Tüm metinler textContent ile yazılır; innerHTML kullanılmaz.
function projeKartiOlustur(proje) {
  const kart = document.createElement("article");
  kart.className = "project-card";

  const gorselKutusu = document.createElement("div");
  gorselKutusu.className = "project-card__media";
  const gorsel = document.createElement("img");
  gorsel.src = proje.gorsel;
  gorsel.alt = proje.gorselAlt;
  gorsel.width = 640;
  gorsel.height = 400;
  gorsel.loading = "lazy";
  gorselKutusu.appendChild(gorsel);

  const govde = document.createElement("div");
  govde.className = "project-card__body";

  const ust = document.createElement("p");
  ust.className = "project-card__meta";
  ust.textContent = KATEGORI_ADLARI[proje.kategori] + ", " + proje.tarih;

  const baslik = document.createElement("h3");
  baslik.textContent = proje.baslik;

  const ozet = document.createElement("p");
  ozet.textContent = proje.ozet;

  const etiketler = document.createElement("ul");
  etiketler.className = "tag-list";
  etiketler.setAttribute("aria-label", "Kullanılan teknolojiler");
  proje.teknolojiler.forEach(function (teknoloji) {
    const etiket = document.createElement("li");
    etiket.textContent = teknoloji;
    etiketler.appendChild(etiket);
  });

  govde.append(ust, baslik, ozet, etiketler);

  // Kartın altındaki işlemler: ayrıntı penceresi ve (varsa) dış bağlantı
  const islemler = document.createElement("div");
  islemler.className = "project-card__actions";

  const detayButonu = document.createElement("button");
  detayButonu.type = "button";
  detayButonu.className = "btn btn--small";
  detayButonu.dataset.projeId = proje.id;
  detayButonu.textContent = "Ayrıntılar";
  detayButonu.setAttribute("aria-label", proje.baslik + " ayrıntılarını aç");
  islemler.appendChild(detayButonu);

  if (proje.baglanti) {
    islemler.appendChild(baglantiOlustur(proje.baglanti, "project-card__link"));
  }

  govde.appendChild(islemler);

  kart.append(gorselKutusu, govde);
  return kart;
}

function baglantiOlustur(baglantiVerisi, sinif) {
  const baglanti = document.createElement("a");
  baglanti.className = sinif;
  baglanti.href = baglantiVerisi.adres;
  baglanti.target = "_blank";
  baglanti.rel = "noopener";
  baglanti.textContent = baglantiVerisi.etiket;
  return baglanti;
}

// Ekrandaki projeler id'ye göre burada tutulur; ayrıntı penceresi veriyi buradan bulur.
const gosterilenProjeler = new Map();

function kartlariCiz(kapsayici, projeler) {
  kapsayici.replaceChildren();
  projeler.forEach(function (proje) {
    gosterilenProjeler.set(proje.id, proje);
    kapsayici.appendChild(projeKartiOlustur(proje));
  });
}

/* ---------- Ayrıntı penceresi (<dialog>) ---------- */
// Pencere bir kez, createElement ile oluşturulur; her açılışta içi seçilen projeyle doldurulur.
let detayPenceresi = null;

function detayPenceresiniOlustur() {
  const pencere = document.createElement("dialog");
  pencere.className = "project-dialog";
  pencere.setAttribute("aria-labelledby", "dialogBaslik");

  const kapatButonu = document.createElement("button");
  kapatButonu.type = "button";
  kapatButonu.className = "project-dialog__close btn btn--small";
  kapatButonu.textContent = "Kapat";
  kapatButonu.addEventListener("click", function () {
    pencere.close();
  });

  const icerik = document.createElement("div");
  icerik.className = "project-dialog__body";

  pencere.append(kapatButonu, icerik);

  // Pencerenin dışındaki karartılmış alana tıklanınca kapanır.
  pencere.addEventListener("click", function (olay) {
    if (olay.target === pencere) {
      pencere.close();
    }
  });

  document.body.appendChild(pencere);
  return pencere;
}

function detayPenceresiniAc(proje) {
  if (!detayPenceresi) {
    detayPenceresi = detayPenceresiniOlustur();
  }
  const icerik = detayPenceresi.querySelector(".project-dialog__body");
  icerik.replaceChildren();

  const ust = document.createElement("p");
  ust.className = "project-card__meta";
  ust.textContent = KATEGORI_ADLARI[proje.kategori] + ", " + proje.tarih;

  const baslik = document.createElement("h2");
  baslik.id = "dialogBaslik";
  baslik.textContent = proje.baslik;

  const ozet = document.createElement("p");
  ozet.textContent = proje.ozet;

  const altBaslik = document.createElement("h3");
  altBaslik.textContent = "Neler yaptım";

  const liste = document.createElement("ul");
  liste.className = "project-dialog__list";
  proje.detaylar.forEach(function (madde) {
    const oge = document.createElement("li");
    oge.textContent = madde;
    liste.appendChild(oge);
  });

  const etiketler = document.createElement("ul");
  etiketler.className = "tag-list";
  etiketler.setAttribute("aria-label", "Kullanılan teknolojiler");
  proje.teknolojiler.forEach(function (teknoloji) {
    const etiket = document.createElement("li");
    etiket.textContent = teknoloji;
    etiketler.appendChild(etiket);
  });

  icerik.append(ust, baslik, ozet, altBaslik, liste, etiketler);

  if (proje.baglanti) {
    icerik.appendChild(baglantiOlustur(proje.baglanti, "btn btn--primary"));
  }

  // showModal: arka plan tıklanamaz olur, Escape tuşu pencereyi kapatır,
  // kapanınca odak açan butona geri döner.
  detayPenceresi.showModal();
}

// Kartlar dinamik oluştuğu için tek bir click dinleyicisi (olay delegasyonu) yeterli.
document.addEventListener("click", function (olay) {
  const buton = olay.target.closest("button[data-proje-id]");
  if (!buton) {
    return;
  }
  const proje = gosterilenProjeler.get(buton.dataset.projeId);
  if (proje) {
    detayPenceresiniAc(proje);
  }
});

function durumYaz(durumOgesi, metin, tur) {
  durumOgesi.textContent = metin;
  durumOgesi.classList.toggle("is-loading", tur === "yukleniyor");
  durumOgesi.classList.toggle("is-error", tur === "hata");
}

/* ---------- Veri çekme (async/await) ---------- */
async function projeleriGetir() {
  const yanit = await fetch(PROJE_VERI_ADRESI);
  if (!yanit.ok) {
    throw new Error("Proje verisi alınamadı (HTTP " + yanit.status + ").");
  }
  return yanit.json();
}

/* ---------- Ana sayfa: öne çıkanlar ---------- */
async function oneCikanlariGoster() {
  const liste = document.getElementById("featuredList");
  const durum = document.getElementById("featuredStatus");

  durumYaz(durum, "Projeler yükleniyor…", "yukleniyor");
  try {
    const projeler = await projeleriGetir();
    const oneCikanlar = projeler.filter(function (proje) {
      return proje.oneCikan;
    });
    kartlariCiz(liste, oneCikanlar);
    durumYaz(durum, "", null);
  } catch (hata) {
    durumYaz(durum, "Projeler yüklenemedi. Sayfayı yenilemeyi dene.", "hata");
    console.error(hata);
  }
}

/* ---------- Projeler sayfası: filtre ve arama ---------- */
async function projeSayfasiniBaslat() {
  const liste = document.getElementById("projectList");
  const durum = document.getElementById("projectStatus");
  const filtreGrubu = document.getElementById("categoryFilter");
  const aramaKutusu = document.getElementById("projectSearch");

  let tumProjeler = [];
  let seciliKategori = "tumu";

  function listeyiGuncelle() {
    const aranan = aramaKutusu.value.trim().toLocaleLowerCase("tr");

    const sonuc = tumProjeler.filter(function (proje) {
      const kategoriUyuyor = seciliKategori === "tumu" || proje.kategori === seciliKategori;
      const aranacakMetin = [proje.baslik, proje.ozet, proje.teknolojiler.join(" ")]
        .join(" ")
        .toLocaleLowerCase("tr");
      return kategoriUyuyor && aranacakMetin.includes(aranan);
    });

    kartlariCiz(liste, sonuc);

    if (sonuc.length === 0) {
      durumYaz(durum, "Bu filtreyle eşleşen proje yok. Aramayı temizle ya da başka bir kategori seç.", null);
    } else {
      durumYaz(durum, sonuc.length + " proje gösteriliyor.", null);
    }
  }

  // Kategori butonları: tek bir click dinleyicisiyle (olay delegasyonu)
  filtreGrubu.addEventListener("click", function (olay) {
    const buton = olay.target.closest("button[data-kategori]");
    if (!buton) {
      return;
    }
    seciliKategori = buton.dataset.kategori;
    filtreGrubu.querySelectorAll("button").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b === buton));
    });
    listeyiGuncelle();
  });

  // Yazdıkça arama
  aramaKutusu.addEventListener("input", listeyiGuncelle);

  durumYaz(durum, "Projeler yükleniyor…", "yukleniyor");
  try {
    tumProjeler = await projeleriGetir();
    listeyiGuncelle();
  } catch (hata) {
    durumYaz(durum, "Projeler yüklenemedi. Sayfayı yenilemeyi dene.", "hata");
    console.error(hata);
  }
}

if (document.getElementById("featuredList")) {
  oneCikanlariGoster();
}

if (document.getElementById("projectList")) {
  projeSayfasiniBaslat();
}
