// İletişim formu: JavaScript ile doğrulama, alan yanında hata mesajı, taslağı localStorage'da saklama
// ve başarılı gönderimde geri bildirim.

const form = document.getElementById("contactForm");
const basariKutusu = document.getElementById("formSuccess");
const basariMetni = document.getElementById("successMetin");
const mailBaglantisi = document.getElementById("mailLink");
const yeniMesajButonu = document.getElementById("yeniMesaj");
const mesajAlani = document.getElementById("mesaj");
const mesajSayaci = document.getElementById("mesajSayac");
const TASLAK_ANAHTARI = "iletisimTaslagi";
const ALICI_EPOSTA = "erenn364@gmail.com";

// Taslağa yazılan alanlar (onay kutusu bilerek dışarıda: her seferinde yeniden onaylanmalı)
const taslakAlanlari = ["ad", "eposta", "konu", "mesaj"];

// JavaScript çalışınca tarayıcının kendi baloncuklarını kapatıp kendi mesajlarımızı gösteriyoruz.
// JavaScript kapalıysa HTML'deki required/minlength/type="email" kuralları yine çalışır.
form.noValidate = true;

/* ---------- Doğrulama kuralları ---------- */
const EPOSTA_DESENI = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function alanHatasiniBul(alan) {
  const deger = alan.type === "checkbox" ? alan.checked : alan.value.trim();

  switch (alan.id) {
    case "ad":
      if (deger === "") return "Adını yaz.";
      if (deger.length < 2) return "Ad en az 2 karakter olmalı.";
      return "";
    case "eposta":
      if (deger === "") return "E-posta adresini yaz.";
      if (!EPOSTA_DESENI.test(deger)) return "Geçerli bir e-posta adresi yaz, örneğin ad@ornek.com.";
      return "";
    case "konu":
      if (deger === "") return "Listeden bir konu seç.";
      return "";
    case "mesaj":
      if (deger === "") return "Mesajını yaz.";
      if (deger.length < 20) return "Mesaj en az 20 karakter olmalı (şu an " + deger.length + ").";
      return "";
    case "onay":
      if (!deger) return "Devam etmek için kutucuğu işaretle.";
      return "";
    default:
      return "";
  }
}

function alaniDogrula(alan) {
  const hataMesaji = alanHatasiniBul(alan);
  const hataOgesi = document.getElementById(alan.id + "Hata");
  hataOgesi.textContent = hataMesaji;
  alan.classList.toggle("is-invalid", hataMesaji !== "");
  alan.setAttribute("aria-invalid", String(hataMesaji !== ""));
  return hataMesaji === "";
}

function formuDogrula() {
  const alanlar = Array.from(form.querySelectorAll("input, select, textarea"));
  let ilkHataliAlan = null;
  alanlar.forEach(function (alan) {
    const gecerli = alaniDogrula(alan);
    if (!gecerli && !ilkHataliAlan) {
      ilkHataliAlan = alan;
    }
  });
  if (ilkHataliAlan) {
    ilkHataliAlan.focus();
  }
  return ilkHataliAlan === null;
}

/* ---------- Taslak (localStorage) ---------- */
function taslagiKaydet() {
  const taslak = {};
  taslakAlanlari.forEach(function (id) {
    taslak[id] = document.getElementById(id).value;
  });
  try {
    localStorage.setItem(TASLAK_ANAHTARI, JSON.stringify(taslak));
  } catch (hata) {
    // Kayıt yapılamazsa form yine çalışır, yalnızca taslak saklanmaz.
  }
}

function taslagiYukle() {
  try {
    const kayit = localStorage.getItem(TASLAK_ANAHTARI);
    if (!kayit) return;
    const taslak = JSON.parse(kayit);
    taslakAlanlari.forEach(function (id) {
      if (typeof taslak[id] === "string") {
        document.getElementById(id).value = taslak[id];
      }
    });
  } catch (hata) {
    // Bozuk taslak varsa yok sayılır.
  }
}

function taslagiSil() {
  try {
    localStorage.removeItem(TASLAK_ANAHTARI);
  } catch (hata) {
    // Sessizce geç.
  }
}

/* ---------- Karakter sayacı ---------- */
function sayaciGuncelle() {
  mesajSayaci.textContent = mesajAlani.value.length + " / " + mesajAlani.maxLength;
}

/* ---------- Olaylar ---------- */
// Her tuş vuruşunda taslak kaydedilir; daha önce hata gösterilmiş alan anında yeniden kontrol edilir.
form.addEventListener("input", function (olay) {
  const alan = olay.target;
  if (taslakAlanlari.includes(alan.id)) {
    taslagiKaydet();
  }
  if (alan === mesajAlani) {
    sayaciGuncelle();
  }
  if (alan.classList.contains("is-invalid")) {
    alaniDogrula(alan);
  }
});

// Alandan çıkınca (blur) o alan kontrol edilir. focusout kabarcıklandığı için form üzerinde dinlenir.
form.addEventListener("focusout", function (olay) {
  const alan = olay.target;
  if (alan.matches("input, select, textarea") && alan.type !== "checkbox" && alan.value !== "") {
    alaniDogrula(alan);
  }
});

form.addEventListener("submit", function (olay) {
  olay.preventDefault();

  if (!formuDogrula()) {
    return;
  }

  const ad = document.getElementById("ad").value.trim();
  const eposta = document.getElementById("eposta").value.trim();
  const konuSecimi = document.getElementById("konu");
  const konuMetni = konuSecimi.options[konuSecimi.selectedIndex].text;
  const mesaj = mesajAlani.value.trim();

  // Kullanıcı girdisi ekrana yalnızca textContent ile yazılır.
  basariMetni.textContent =
    "Teşekkürler " + ad + ". Mesajın hazırlandı. Göndermek için aşağıdaki butonla e-posta uygulamanda aç; " +
    "yanıtı " + eposta + " adresine yazacağım.";

  // Statik sitede sunucu olmadığı için mesaj, alanları dolu bir mailto bağlantısıyla gönderilir.
  const govde = mesaj + "\n\n" + ad + " (" + eposta + ")";
  mailBaglantisi.href =
    "mailto:" + ALICI_EPOSTA +
    "?subject=" + encodeURIComponent("Portfolyo: " + konuMetni) +
    "&body=" + encodeURIComponent(govde);

  form.reset();
  sayaciGuncelle();
  taslagiSil();
  form.hidden = true;
  basariKutusu.hidden = false;
  basariKutusu.focus();
});

yeniMesajButonu.addEventListener("click", function () {
  basariKutusu.hidden = true;
  form.hidden = false;
  document.getElementById("ad").focus();
});

/* ---------- Başlangıç ---------- */
taslagiYukle();
sayaciGuncelle();
