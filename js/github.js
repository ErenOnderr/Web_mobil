// GitHub API'sinden (anahtarsız, herkese açık) depoları async/await ile çeker.
// Arama, dil filtresi, sıralama ve localStorage'da saklanan favoriler içerir.

const GITHUB_KULLANICI = "ErenOnderr";
const GITHUB_ADRESI = "https://api.github.com/users/" + GITHUB_KULLANICI + "/repos?per_page=100&sort=updated";
const FAVORI_ANAHTARI = "favoriDepolar";

const depoListesi = document.getElementById("repoList");
const depoDurumu = document.getElementById("repoStatus");
const tekrarButonu = document.getElementById("repoRetry");
const depoArama = document.getElementById("repoSearch");
const dilSecimi = document.getElementById("repoLanguage");
const siralamaSecimi = document.getElementById("repoSort");
const favoriKutusu = document.getElementById("onlyFavorites");

let tumDepolar = [];
let favoriler = favorileriOku();

/* ---------- Favoriler (localStorage) ---------- */
function favorileriOku() {
  try {
    const kayit = localStorage.getItem(FAVORI_ANAHTARI);
    return kayit ? JSON.parse(kayit) : [];
  } catch (hata) {
    return [];
  }
}

function favorileriKaydet() {
  try {
    localStorage.setItem(FAVORI_ANAHTARI, JSON.stringify(favoriler));
  } catch (hata) {
    // Kayıt yapılamazsa favoriler yalnızca bu oturumda tutulur.
  }
}

function favoriMi(depoId) {
  return favoriler.includes(depoId);
}

function favoriDegistir(depoId) {
  if (favoriMi(depoId)) {
    favoriler = favoriler.filter(function (id) {
      return id !== depoId;
    });
  } else {
    favoriler.push(depoId);
  }
  favorileriKaydet();
}

/* ---------- Görünüm ---------- */
function depoDurumYaz(metin, tur) {
  depoDurumu.textContent = metin;
  depoDurumu.classList.toggle("is-loading", tur === "yukleniyor");
  depoDurumu.classList.toggle("is-error", tur === "hata");
  tekrarButonu.hidden = tur !== "hata";
}

function tarihiBicimlendir(isoTarih) {
  return new Date(isoTarih).toLocaleDateString("tr-TR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function favoriButonunuAyarla(buton, depo) {
  const secili = favoriMi(depo.id);
  buton.classList.toggle("is-fav", secili);
  buton.setAttribute("aria-pressed", String(secili));
  buton.textContent = secili ? "Favoride" : "Favorile";
  buton.setAttribute("aria-label", depo.name + (secili ? " favorilerden çıkar" : " favorilere ekle"));
}

// API'den gelen veri de dış kaynaklı kabul edilir: tüm metinler textContent ile yazılır.
function depoOgesiOlustur(depo) {
  const oge = document.createElement("li");
  oge.className = "repo-item";

  const baslik = document.createElement("h3");
  baslik.className = "repo-item__name";
  const baglanti = document.createElement("a");
  baglanti.href = depo.html_url;
  baglanti.target = "_blank";
  baglanti.rel = "noopener";
  baglanti.textContent = depo.name;
  baslik.appendChild(baglanti);

  const favoriButonu = document.createElement("button");
  favoriButonu.type = "button";
  favoriButonu.className = "fav-btn";
  favoriButonu.dataset.depoId = String(depo.id);
  favoriButonunuAyarla(favoriButonu, depo);

  const aciklama = document.createElement("p");
  aciklama.className = "repo-item__desc";
  aciklama.textContent = depo.description || "Açıklama eklenmemiş.";

  const bilgi = document.createElement("p");
  bilgi.className = "repo-item__meta";
  const bilgiParcalari = [
    depo.language || "Dil belirtilmemiş",
    depo.stargazers_count + " yıldız",
    "Güncelleme: " + tarihiBicimlendir(depo.updated_at),
  ];
  if (depo.fork) {
    bilgiParcalari.push("Fork");
  }
  bilgiParcalari.forEach(function (parca) {
    const span = document.createElement("span");
    span.textContent = parca;
    bilgi.appendChild(span);
  });

  oge.append(baslik, favoriButonu, aciklama, bilgi);
  return oge;
}

function dilSecenekleriniDoldur() {
  const diller = new Set();
  tumDepolar.forEach(function (depo) {
    if (depo.language) {
      diller.add(depo.language);
    }
  });

  Array.from(diller)
    .sort(function (a, b) {
      return a.localeCompare(b, "tr");
    })
    .forEach(function (dil) {
      const secenek = document.createElement("option");
      secenek.value = dil;
      secenek.textContent = dil;
      dilSecimi.appendChild(secenek);
    });
}

function depolariSirala(depolar) {
  const kopya = depolar.slice();
  const secim = siralamaSecimi.value;
  if (secim === "yildiz") {
    kopya.sort(function (a, b) {
      return b.stargazers_count - a.stargazers_count;
    });
  } else if (secim === "ad") {
    kopya.sort(function (a, b) {
      return a.name.localeCompare(b.name, "tr");
    });
  } else {
    kopya.sort(function (a, b) {
      return new Date(b.updated_at) - new Date(a.updated_at);
    });
  }
  return kopya;
}

function depoListesiniGuncelle() {
  const aranan = depoArama.value.trim().toLocaleLowerCase("tr");
  const seciliDil = dilSecimi.value;
  const sadeceFavoriler = favoriKutusu.checked;

  const filtrelenmis = tumDepolar.filter(function (depo) {
    const metin = (depo.name + " " + (depo.description || "")).toLocaleLowerCase("tr");
    const aramaUyuyor = metin.includes(aranan);
    const dilUyuyor = seciliDil === "" || depo.language === seciliDil;
    const favoriUyuyor = !sadeceFavoriler || favoriMi(depo.id);
    return aramaUyuyor && dilUyuyor && favoriUyuyor;
  });

  const sirali = depolariSirala(filtrelenmis);
  depoListesi.replaceChildren();
  sirali.forEach(function (depo) {
    depoListesi.appendChild(depoOgesiOlustur(depo));
  });

  if (tumDepolar.length === 0) {
    depoDurumYaz("Henüz herkese açık bir depo yok.", null);
  } else if (sirali.length === 0 && sadeceFavoriler && favoriler.length === 0) {
    depoDurumYaz("Henüz favori depo seçmedin. Bir deponun yanındaki Favorile butonuna bas.", null);
  } else if (sirali.length === 0) {
    depoDurumYaz("Bu filtreyle eşleşen depo yok. Aramayı ya da dil seçimini değiştir.", null);
  } else {
    depoDurumYaz(sirali.length + " / " + tumDepolar.length + " depo gösteriliyor.", null);
  }
}

/* ---------- Veri çekme ---------- */
async function depolariGetir() {
  depoDurumYaz("GitHub depoları yükleniyor…", "yukleniyor");
  depoListesi.replaceChildren();

  try {
    const yanit = await fetch(GITHUB_ADRESI, {
      headers: { Accept: "application/vnd.github+json" },
    });

    if (yanit.status === 403 || yanit.status === 429) {
      throw new Error("GitHub istek sınırına ulaşıldı (saatte 60 istek). Biraz sonra tekrar dene.");
    }
    if (yanit.status === 404) {
      throw new Error("GitHub kullanıcısı bulunamadı: " + GITHUB_KULLANICI + ".");
    }
    if (!yanit.ok) {
      throw new Error("GitHub yanıt vermedi (HTTP " + yanit.status + "). Biraz sonra tekrar dene.");
    }

    tumDepolar = await yanit.json();
    dilSecimi.length = 1; // "Tüm diller" dışındaki eski seçenekleri temizle
    dilSecenekleriniDoldur();
    depoListesiniGuncelle();
  } catch (hata) {
    const mesaj =
      hata instanceof TypeError
        ? "GitHub'a bağlanılamadı. İnternet bağlantını kontrol edip tekrar dene."
        : hata.message;
    depoDurumYaz(mesaj, "hata");
    console.error(hata);
  }
}

/* ---------- Olay dinleyicileri ---------- */
depoArama.addEventListener("input", depoListesiniGuncelle);
dilSecimi.addEventListener("change", depoListesiniGuncelle);
siralamaSecimi.addEventListener("change", depoListesiniGuncelle);
favoriKutusu.addEventListener("change", depoListesiniGuncelle);
tekrarButonu.addEventListener("click", depolariGetir);

// Favori butonları dinamik oluştuğu için liste üzerinde tek dinleyici (olay delegasyonu)
depoListesi.addEventListener("click", function (olay) {
  const buton = olay.target.closest(".fav-btn");
  if (!buton) {
    return;
  }
  const depoId = Number(buton.dataset.depoId);
  const depo = tumDepolar.find(function (d) {
    return d.id === depoId;
  });
  favoriDegistir(depoId);
  if (favoriKutusu.checked) {
    depoListesiniGuncelle();
  } else {
    favoriButonunuAyarla(buton, depo);
  }
});

depolariGetir();
