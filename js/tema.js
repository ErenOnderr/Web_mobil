// Sayfa çizilmeden önce kayıtlı temayı uygular; böylece koyu temada açılışta beyaz yanıp sönme olmaz.
// Bu dosya <head> içinde defer olmadan yüklenir. Tema değiştirme butonu main.js içindedir.
(function temayiUygula() {
  let koyuMu = false;
  try {
    const kayitliTema = localStorage.getItem("tema");
    if (kayitliTema) {
      koyuMu = kayitliTema === "koyu";
    } else {
      koyuMu = window.matchMedia("(prefers-color-scheme: dark)").matches;
    }
  } catch (hata) {
    // localStorage kapalıysa (ör. gizli mod kısıtlaması) açık temada kalınır.
  }
  if (koyuMu) {
    document.documentElement.classList.add("tema-koyu");
  }
})();
