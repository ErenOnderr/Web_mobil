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

  if (proje.baglanti) {
    const baglanti = document.createElement("a");
    baglanti.className = "project-card__link";
    baglanti.href = proje.baglanti.adres;
    baglanti.target = "_blank";
    baglanti.rel = "noopener";
    baglanti.textContent = proje.baglanti.etiket;
    govde.appendChild(baglanti);
  }

  kart.append(gorselKutusu, govde);
  return kart;
}

function kartlariCiz(kapsayici, projeler) {
  kapsayici.replaceChildren();
  projeler.forEach(function (proje) {
    kapsayici.appendChild(projeKartiOlustur(proje));
  });
}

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
