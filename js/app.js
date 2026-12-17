(() => {
  const GEZEGENLER = window.GEZEGEN_VERISI;
  const EN_KISA_ARALIK = 0.08; // saniye; daha sık tıklar vızıltıya dönüşür

  const $ = (id) => document.getElementById(id);
  const fmt = (x, d = 2) => x.toLocaleString("tr-TR", { minimumFractionDigits: d, maximumFractionDigits: d });
  const frekans = (g) => 880 / Math.sqrt(g.a);
  // Piyano kayıtlarındaki perdeler yaklaşık 367 ÷ √a Hz'dir, yani 880 ÷ √a kuralının 2,4'te biridir.
  // Kaydı olmayan gezegen için çalgı modunda bu oranla yapay ses üretilir.
  const CALGI_PERDE_ORANI = 2.4;

  let sesTuru = "calgi"; // "calgi" (çalgı kayıtları) ya da "yapay" (tarayıcının ürettiği ses)
  const calgiTamponlari = {}; // kayıt adı -> çözülmüş ses (AudioBuffer)

  let olcek = 1;
  let ctx = null, ana = null;
  const calanlar = new Map(); // indeks -> { sonraki, pan, olcek, baslangic }

  // ---------- Ses motoru ----------
  function sesMotoru() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) { duyur("Bu tarayıcı ses üretmeyi desteklemiyor."); return null; }
      ctx = new AC();
      ana = ctx.createGain();
      ana.gain.value = 0.7;
      ana.connect(ctx.destination);
      calgilariYukle();
    }
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    return ctx;
  }

  // Çalgı notalarını (js/calgi-sesleri.js) ses motoruna yükler
  function calgilariYukle() {
    const kaynak = window.CALGI_SESLERI || {};
    for (const [ad, veriUrl] of Object.entries(kaynak)) {
      try {
        const ikili = atob(veriUrl.split(",")[1]);
        const dizi = new Uint8Array(ikili.length);
        for (let k = 0; k < ikili.length; k++) dizi[k] = ikili.charCodeAt(k);
        ctx.decodeAudioData(dizi.buffer, (tampon) => { calgiTamponlari[ad] = tampon; }, () => {});
      } catch (e) {}
    }
  }

  function cikisaBagla(dugum, pan) {
    if (ctx.createStereoPanner) {
      const p = ctx.createStereoPanner();
      p.pan.value = pan;
      dugum.connect(p).connect(ana);
    } else {
      dugum.connect(ana);
    }
  }

  // Bir gezegenin tek "tık"ı: çalgı modunda kaydedilmiş nota, aksi hâlde yapay ses
  function gezegenSesi(zaman, i, pan, aralik) {
    const g = GEZEGENLER[i];
    const tampon = sesTuru === "calgi" && g.kayit ? calgiTamponlari[g.kayit] : null;
    if (tampon) {
      const kaynak = ctx.createBufferSource();
      kaynak.buffer = tampon;
      const kazanc = ctx.createGain();
      const sure = Math.min(tampon.duration, aralik * 0.95);
      kazanc.gain.setValueAtTime(1, zaman);
      kazanc.gain.setValueAtTime(1, zaman + Math.max(sure - 0.04, 0.01));
      kazanc.gain.linearRampToValueAtTime(0, zaman + sure);
      kaynak.connect(kazanc);
      cikisaBagla(kazanc, pan);
      kaynak.start(zaman);
      kaynak.stop(zaman + sure + 0.01);
    } else {
      const f = sesTuru === "calgi" ? frekans(g) / CALGI_PERDE_ORANI : frekans(g);
      tik(zaman, f, pan);
    }
  }

  function tik(zaman, f, pan) {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.value = f;
    g.gain.setValueAtTime(0.0001, zaman);
    g.gain.exponentialRampToValueAtTime(0.5, zaman + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, zaman + 0.12);
    osc.connect(g);
    if (ctx.createStereoPanner) {
      const p = ctx.createStereoPanner();
      p.pan.value = pan;
      g.connect(p).connect(ana);
    } else {
      g.connect(ana);
    }
    osc.start(zaman);
    osc.stop(zaman + 0.13);
  }

  // Zamanlayıcı: biraz ileriyi planlayarak düzenli tık üretir
  setInterval(() => {
    if (!ctx) return;
    const ileri = ctx.currentTime + 0.15;
    for (const [i, d] of calanlar) {
      const g = GEZEGENLER[i];
      const ar = Math.max(g.T * d.olcek, EN_KISA_ARALIK);
      while (d.sonraki < ileri) {
        gezegenSesi(d.sonraki, i, d.pan, ar);
        d.sonraki += ar;
      }
    }
  }, 25);

  function baslat(i, pan = 0, ozelOlcek = null) {
    if (!sesMotoru()) return;
    const t0 = ctx.currentTime + 0.05;
    calanlar.set(i, { sonraki: t0, baslangic: t0, pan, olcek: ozelOlcek ?? olcek });
    dugmeleriGuncelle();
  }
  function durdur(i) { calanlar.delete(i); dugmeleriGuncelle(); }
  function hepsiniDurdur() { calanlar.clear(); dugmeleriGuncelle(); }

  // ---------- Güneş sesi (piyano kaydı) ----------
  // <audio> öğesi kullanıldığı için dosya, sayfa bilgisayardan doğrudan açıldığında da çalar.
  const gunesSesi = new Audio("sounds/gunes_kisa.mp3");
  gunesSesi.preload = "auto";
  function gunesiCal() {
    try {
      gunesSesi.currentTime = 0;
      const p = gunesSesi.play();
      if (p && p.catch) p.catch(() => {});
    } catch (e) {}
  }

  // ---------- Öğretici anlatımlar ----------
  const GUNES_METNI = "Güneş merkezde. Gezegenler onun etrafında dönüyor. Uzayda ses yayılmaz; çünkü ses, yayılmak için hava gibi maddesel bir ortama ihtiyaç duyar. Bu sitede duyduğun sesler, gezegenlere ait bilgilerin sese dönüştürülmüş hâlidir. Hızlı dönen gezegen sık, yavaş dönen gezegen seyrek ses çıkarır. Güneş'e yakın gezegenlerin sesi ince, uzak gezegenlerin sesi kalındır.";
  const HEPSI_METNI = "Bütün gezegenler çalıyor. Merkür en solda, Neptün en sağda. Gezegenler Güneş'ten uzaklaştıkça yavaşlar ve bir turu daha uzun sürer. Kepler'in üçüncü yasasına göre, bir gezegenin yörünge süresinin karesi, Güneş'e uzaklığının küpüyle orantılıdır.";
  function turSuresiMetni(T) {
    if (T < 1) return `${Math.round(T * 365.25)} gün`;
    if (T < 10) return `${fmt(T, 1)} Dünya yılı`;
    return `${Math.round(T)} Dünya yılı`;
  }
  function gezegenMetni(i, ar, olc) {
    const g = GEZEGENLER[i];
    const sira = `Güneş'ten ${i + 1}. gezegen.`;
    const tur = `Güneş'in etrafındaki bir turu yaklaşık ${turSuresiMetni(g.T)} sürüyor.`;
    const olcekMetni = `Burada 1 Dünya yılı ${olc % 1 === 0 ? olc : fmt(olc, 2)} saniyeye eşit; bu yüzden her ${fmt(ar, ar < 10 ? 2 : 0)} saniyede bir ses duyacaksın.`;
    return `${g.ad} çalıyor. ${sira} ${tur} ${olcekMetni}`;
  }

  // ---------- Duyurular ----------
  function duyur(metin) {
    $("durum").textContent = metin;
    $("durumGorsel").textContent = metin;
    if ($("konusma").checked && "speechSynthesis" in window) {
      try {
        speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(metin);
        u.lang = "tr-TR";
        speechSynthesis.speak(u);
      } catch (e) {}
    }
  }

  // ---------- Gezegen düğmeleri ----------
  const kap = $("gezegenler");
  GEZEGENLER.forEach((g, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "planet-btn";
    b.setAttribute("aria-pressed", "false");
    b.innerHTML = `<span class="dot" style="background:${g.renk}"></span><span>${g.ad}</span><span class="key" aria-hidden="true">${i + 1}</span>`;
    b.addEventListener("click", () => gezegenDegistir(i));
    kap.appendChild(b);
  });

  function gezegenDegistir(i) {
    soru = null;
    const g = GEZEGENLER[i];
    if (calanlar.has(i)) { durdur(i); duyur(`${g.ad} durdu.`); return; }
    baslat(i, 0);
    const ar = g.T * olcek;
    if (ar < EN_KISA_ARALIK) {
      duyur(`${g.ad} bu ölçekte çok hızlı. Zaman ölçeğini büyütün.`);
    } else if (ar > 20) {
      duyur(gezegenMetni(i, ar, olcek) + " Sonraki ses için bekle ya da zaman ölçeğini küçült.");
    } else {
      duyur(gezegenMetni(i, ar, olcek));
    }
  }

  function dugmeleriGuncelle() {
    [...kap.children].forEach((b, i) => b.setAttribute("aria-pressed", calanlar.has(i) ? "true" : "false"));
  }

  $("hepsi").addEventListener("click", () => {
    soru = null;
    hepsiniDurdur();
    GEZEGENLER.forEach((g, i) => baslat(i, -0.9 + (1.8 * i) / (GEZEGENLER.length - 1)));
    duyur(HEPSI_METNI);
  });
  $("gunes").addEventListener("click", () => {
    gunesiCal();
    duyur(GUNES_METNI);
  });
  $("durdur").addEventListener("click", () => { soru = null; hepsiniDurdur(); duyur("Tüm sesler durdu."); });

  // ---------- Ses türü ----------
  document.querySelectorAll('input[name="sesTuru"]').forEach((r) => r.addEventListener("change", (e) => {
    sesTuru = e.target.value;
    sesMotoru();
    duyur(sesTuru === "calgi" ? "Çalgı kayıtları seçildi." : "Yapay ses seçildi.");
  }));

  // ---------- Ölçek ----------
  $("olcek").addEventListener("input", (e) => {
    olcek = parseFloat(e.target.value);
    $("olcekDeger").textContent = fmt(olcek);
    tabloyuYaz();
    // çalan gezegenleri yeni ölçekle yeniden başlat
    if (!soru) for (const i of [...calanlar.keys()]) baslat(i, calanlar.get(i).pan);
  });

  // ---------- Tablo ----------
  function tabloyuYaz() {
    $("tablo").innerHTML = GEZEGENLER.map((g) =>
      `<tr><td>${g.ad}</td><td>${fmt(g.T, g.T < 10 ? 3 : 1)}</td><td>${fmt(g.a, 3)}</td><td>${fmt(g.T * olcek, 2)}</td><td>${fmt(frekans(g), 0)}</td><td>${fmt((g.T * g.T) / (g.a ** 3), 3)}</td></tr>`
    ).join("");
  }
  tabloyuYaz();

  // ---------- Kulak testi ----------
  let soru = null, dogru = 0, toplam = 0;
  function yeniSoru() {
    hepsiniDurdur();
    const a = Math.floor(Math.random() * 8);
    let b; do { b = Math.floor(Math.random() * 8); } while (b === a);
    const hizli = GEZEGENLER[a].T < GEZEGENLER[b].T ? a : b;
    const yavas = hizli === a ? b : a;
    // yavaş gezegen en geç ~3 sn'de bir tıklasın, hızlı olan vızıldamasın
    const s = Math.max(0.12 / GEZEGENLER[hizli].T, Math.min(1, 3 / GEZEGENLER[yavas].T));
    soru = { sol: a, sag: b };
    baslat(a, -1, s);
    baslat(b, 1, s);
    $("soruMetni").textContent = "Soru: Sol mu daha hızlı, sağ mı?";
    duyur("Yeni soru. Sol kulaktaki mi daha hızlı, sağ kulaktaki mi? Sol için sol ok, sağ için sağ ok tuşu.");
  }
  function cevapla(taraf) {
    if (!soru) { duyur("Önce yeni soru alın. T tuşuna basın."); return; }
    const { sol, sag } = soru;
    const solHizli = GEZEGENLER[sol].T < GEZEGENLER[sag].T;
    const dogruMu = (taraf === "sol") === solHizli;
    toplam++; if (dogruMu) dogru++;
    hepsiniDurdur();
    const hizli = GEZEGENLER[solHizli ? sol : sag].ad;
    const mesaj = `${dogruMu ? "Doğru!" : "Yanlış."} Solda ${GEZEGENLER[sol].ad}, sağda ${GEZEGENLER[sag].ad} vardı. ${hizli} daha hızlı, çünkü Güneş'e daha yakın.`;
    $("soruMetni").innerHTML = `<span class="${dogruMu ? "ok" : "bad"}">${mesaj}</span>`;
    $("skor").textContent = `Puan: ${toplam} sorudan ${dogru} doğru.`;
    duyur(mesaj + ` Puanınız ${toplam} sorudan ${dogru}.`);
    soru = null;
  }
  $("testBasla").addEventListener("click", yeniSoru);
  $("solBtn").addEventListener("click", () => cevapla("sol"));
  $("sagBtn").addEventListener("click", () => cevapla("sag"));

  // ---------- Klavye ----------
  document.addEventListener("keydown", (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const odakRange = e.target && e.target.type === "range";
    if (e.key >= "1" && e.key <= "8") { gezegenDegistir(parseInt(e.key, 10) - 1); e.preventDefault(); }
    else if (e.key === "Escape") { soru = null; hepsiniDurdur(); duyur("Tüm sesler durdu."); }
    else if (e.key === "t" || e.key === "T") { yeniSoru(); }
    else if (e.key === "g" || e.key === "G") { gunesiCal(); duyur(GUNES_METNI); }
    else if (!odakRange && e.key === "ArrowLeft") { cevapla("sol"); e.preventDefault(); }
    else if (!odakRange && e.key === "ArrowRight") { cevapla("sag"); e.preventDefault(); }
  });

  // ---------- Görsel yörüngeler ----------
  const cv = $("yorunge"), c2 = cv.getContext("2d");
  function ciz() {
    const W = cv.width, M = W / 2;
    c2.clearRect(0, 0, W, W);
    c2.fillStyle = "#ffd166";
    c2.beginPath(); c2.arc(M, M, 22, 0, Math.PI * 2); c2.fill();
    const simdi = ctx ? ctx.currentTime : 0;
    GEZEGENLER.forEach((g, i) => {
      const r = 70 + i * 44;
      c2.strokeStyle = "#26304f"; c2.lineWidth = 2;
      c2.beginPath(); c2.arc(M, M, r, 0, Math.PI * 2); c2.stroke();
      const d = calanlar.get(i);
      let aci = -Math.PI / 2;
      if (d) {
        const ar = Math.max(g.T * d.olcek, EN_KISA_ARALIK);
        aci =-Math.PI / 2 + 2 * Math.PI * ((((simdi - d.baslangic) / ar) % 1 + 1) % 1);
      }
      const x = M + r * Math.cos(aci), y = M + r * Math.sin(aci);
      c2.globalAlpha = d ? 1 : 0.35;
      c2.fillStyle = g.renk;
      c2.beginPath(); c2.arc(x, y, d ? 13 : 9, 0, Math.PI * 2); c2.fill();
      c2.globalAlpha = 1;
    });
    requestAnimationFrame(ciz);
  }
  requestAnimationFrame(ciz);
})();
