// Tüm sayfalarda ortak davranışlar: mobil menü, tema değiştirme, yukarı çık butonu, yıl.

const kokOge = document.documentElement;
const menuButonu = document.getElementById("menuToggle");
const menu = document.getElementById("siteNav");
const temaButonu = document.getElementById("themeToggle");
const yukariButonu = document.getElementById("toTop");
const TEMA_ANAHTARI = "tema";

/* ---------- Mobil menü ---------- */
function menuyuAc() {
  menu.classList.add("is-open");
  menuButonu.setAttribute("aria-expanded", "true");
}

function menuyuKapat() {
  menu.classList.remove("is-open");
  menuButonu.setAttribute("aria-expanded", "false");
}

menuButonu.addEventListener("click", function () {
  if (menu.classList.contains("is-open")) {
    menuyuKapat();
  } else {
    menuyuAc();
  }
});

// Menüden bir bağlantıya tıklanınca menü kapanır.
menu.addEventListener("click", function (olay) {
  if (olay.target.closest("a")) {
    menuyuKapat();
  }
});

// Escape tuşu menüyü kapatır ve odağı menü butonuna geri verir.
document.addEventListener("keydown", function (olay) {
  if (olay.key === "Escape" && menu.classList.contains("is-open")) {
    menuyuKapat();
    menuButonu.focus();
  }
});

/* ---------- Tema (karanlık mod) ---------- */
function temaButonunuGuncelle() {
  const koyuMu = kokOge.classList.contains("tema-koyu");
  temaButonu.textContent = koyuMu ? "Açık tema" : "Koyu tema";
  temaButonu.setAttribute("aria-pressed", String(koyuMu));
}

temaButonu.addEventListener("click", function () {
  const koyuMu = kokOge.classList.toggle("tema-koyu");
  try {
    localStorage.setItem(TEMA_ANAHTARI, koyuMu ? "koyu" : "acik");
  } catch (hata) {
    // Kayıt yapılamazsa tema yalnızca bu sayfada değişir.
  }
  temaButonunuGuncelle();
});

temaButonunuGuncelle();

/* ---------- Yukarı çık butonu ---------- */
window.addEventListener(
  "scroll",
  function () {
    yukariButonu.classList.toggle("is-visible", window.scrollY > 600);
  },
  { passive: true }
);

yukariButonu.addEventListener("click", function () {
  window.scrollTo({ top: 0 });
  document.getElementById("icerik").focus({ preventScroll: true });
});

/* ---------- Alt bilgideki yıl ---------- */
document.getElementById("yil").textContent = String(new Date().getFullYear());
