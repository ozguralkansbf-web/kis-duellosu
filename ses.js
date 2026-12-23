// Sesler ve müzik. Müzik, gerçek piyano ve yaylı kayıtlarıyla bu oyun için düzenlenip kaydedildi; dosyalar muzik/ klasöründe.
// Telifsiz ezgiler, sözsüz: Jingle Bells (J. Pierpont, 1857), Deck the Halls (Galler halk ezgisi), O Tannenbaum (Alman halk ezgisi), Stille Nacht (F. X. Gruber, 1818),
// Greensleeves (İngiliz halk ezgisi), Auld Lang Syne (İskoç halk ezgisi), Şçedrik / Carol of the Bells (M. Leontoviç, 1916)
// Piyano kayıtları: Alexander Holm, Salamander Grand Piano, CC BY 3.0 (perde, uzunluk ve ton rengi değiştirildi). Yaylılar ve arp: Versilian Studios, VSCO 2 Community Edition, CC0.
const Ses = (() => {
  // ad: [döngü saniyesi, majör eksen]. Dosyanın döngüden sonra kalan kuyruğu bir sonraki tekrarın üstünde söner. Oyun sesleri çalan parçanın tonuna uydurulur.
  const PARCA = { jingle: [84.1419, 4], deck: [76.4926, 2], cam: [71.0103, 4], gece: [100.3824, 9], yesil: [74.9553, 7], auld: [92.0261, 4], carol: [63.0975, 5] };
  let ac = null, ana = null, muz = null, saat = 0, sesAcik = true, muzikAcik = true, istek = 'jingle', simdi = null, arp = [];
  const hz = (n) => 440 * Math.pow(2, (n - 69) / 12), ham = {}, tampon = {}, bekleyen = {};
  // Dosyayı bir kez indirir; çözme işi ilk dokunuştan sonra yapılır.
  function indir(ad) { return ham[ad] || (ham[ad] = fetch('muzik/' + ad + '.mp3').then((y) => { if (!y.ok) throw Error(y.status); return y.arrayBuffer(); }).catch((e) => { delete ham[ad]; throw e; })); }
  const coz = (ad) => indir(ad).then((b) => { delete ham[ad]; return new Promise((t, r) => { const s = ac.decodeAudioData(b, t, r); if (s && s.catch) s.catch(r); }); });
  function hazirla(ad) {
    if (tampon[ad] || bekleyen[ad] > Date.now()) return; bekleyen[ad] = Date.now() + 20000;
    coz(ad).then((b) => { bekleyen[ad] = 0; tampon[ad] = b; Object.keys(tampon).forEach((k) => { if (k !== ad && k !== istek && !(simdi && simdi.ad === k)) delete tampon[k]; }); bak(); }, () => { bekleyen[ad] = Date.now() + 4000; });
  }
  function kur() {
    if (ac) { if (ac.state !== 'running') ac.resume().catch(() => {}); return; }
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      const s = ac.createDynamicsCompressor(); s.threshold.value = -8; s.knee.value = 8; s.ratio.value = 5; s.connect(ac.destination);
      ana = ac.createGain(); ana.gain.value = 0.5; ana.connect(s); muz = ac.createGain(); muz.gain.value = 0.8; muz.connect(s);
      ['arp1', 'arp2'].forEach((a, i) => coz(a).then((b) => { arp[i] = b; }, () => {}));
      hazirla(istek); clearInterval(saat); saat = setInterval(bak, 200);
    } catch (e) { ac = null; }
  }
  function parca(ad) { if (!PARCA[ad]) return; istek = ad; if (!muzikAcik) return; if (!ac) indir(ad).catch(() => {}); else bak(); }
  function sustur(p, sn) { const t = ac.currentTime, g = p.g.gain, v = g.value; g.cancelScheduledValues(t); g.setValueAtTime(v, t); g.linearRampToValueAtTime(0, t + sn); p.k.forEach((s) => { try { s.stop(t + sn + 0.05); } catch (e) { /* bitmiş */ } }); }
  // Çalan parçayı sürdürür, istenen değiştiyse yumuşak geçiş yapar.
  function bak() {
    if (!ac || ac.state !== 'running') return; const t = ac.currentTime;
    if (!muzikAcik) { if (simdi) { sustur(simdi, 0.5); simdi = null; } return; }
    if (!simdi || simdi.ad !== istek) {
      if (!tampon[istek]) hazirla(istek);
      else { const ilk = !simdi; if (simdi) sustur(simdi, 2.2); const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + (ilk ? 0.8 : 1.6)); g.connect(muz); simdi = { ad: istek, g, k: [], s: t + (ilk ? 0.1 : 0.7) }; }
    }
    if (simdi && simdi.s < t + 1.2) { const s = ac.createBufferSource(); s.buffer = tampon[simdi.ad]; s.connect(simdi.g); s.start(Math.max(t + 0.02, simdi.s)); simdi.s = Math.max(t + 0.02, simdi.s) + PARCA[simdi.ad][0]; simdi.k = [...simdi.k.slice(-1), s]; }
  }
  // Oyun sesleri re majör yazılıdır; o an çalan parçanın tonuna kaydırılır.
  const eksen = () => (((simdi ? PARCA[simdi.ad][1] : 2) - 2 + 18) % 12) - 6;
  function nota(n, t, sure, guc) {
    n += eksen(); const i = n > 65 ? 1 : 0, b = arp[i] || arp[1 - i], g = ac.createGain(); g.connect(ana);
    if (b) { const s = ac.createBufferSource(); s.buffer = b; s.playbackRate.value = Math.pow(2, (n - (b === arp[0] ? 62 : 69)) / 12); g.gain.setValueAtTime(guc, t); g.gain.setTargetAtTime(0, t + sure, 0.12); s.connect(g); s.start(t); s.stop(t + sure + 0.7); return; }
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(guc * 0.6, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0006, t + sure); [[1, 1], [2, 0.16]].forEach(([k, a]) => { const o = ac.createOscillator(), h = ac.createGain(); o.frequency.value = hz(n) * k; h.gain.value = a; o.connect(h).connect(g); o.start(t); o.stop(t + sure + 0.05); });
  }
  function hisir(t, sure, f1, f2, guc) {
    const n = Math.floor(ac.sampleRate * sure), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.min(1, i / (n * 0.12)) * (1 - i / n);
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; f.type = 'bandpass'; f.Q.value = 0.7; f.frequency.setValueAtTime(f1, t); f.frequency.exponentialRampToValueAtTime(f2, t + sure); g.gain.value = guc; s.connect(f).connect(g).connect(ana); s.start(t);
  }
  const MERDIVEN = [0, 2, 4, 7, 9, 12, 14, 16], S = {
    sec: (t) => nota(62, t, 0.16, 0.22), kay: (t) => hisir(t, 0.18, 420, 800, 0.16), olmaz: (t) => { nota(54, t, 0.18, 0.4); nota(50, t + 0.11, 0.3, 0.4); },
    pat: (t, z) => { const b = Math.min(z, 5); [0, 2, 3].forEach((x, i) => nota(62 + MERDIVEN[Math.min(7, b + x)], t + i * 0.07, 0.6, 0.42)); },
    dort: (t) => [57, 62, 66, 69, 74].forEach((n, i) => nota(n, t + i * 0.08, 1, 0.42)),
    kar: (t) => { hisir(t, 0.36, 1300, 380, 0.3); hisir(t + 0.3, 0.26, 340, 140, 0.8); }, kir: (t) => { hisir(t, 0.14, 1500, 700, 0.28); nota(69, t, 0.4, 0.34); nota(74, t + 0.07, 0.5, 0.28); },
    sira: (t) => { nota(62, t, 0.4, 0.3); nota(69, t + 0.12, 0.6, 0.3); }, son: (t) => nota(57, t, 0.14, 0.34),
    kazan: (t) => [50, 57, 62, 66, 69, 74].forEach((n, i) => nota(n, t + i * 0.13, 1.4, 0.46)), kaybet: (t) => [66, 62, 59, 57].forEach((n, i) => nota(n, t + i * 0.24, 0.9, 0.36)),
    sus: (t) => [62, 66, 69, 74].forEach((n, i) => nota(n, t + i * 0.11, 1.2, 0.38))
  };
  return { kur, parca, PARCA, cal: (ad, z) => { if (ac && sesAcik && ac.state === 'running') try { S[ad](ac.currentTime + 0.005, z || 0); } catch (e) { /* ses yoksa oyun sürer */ } }, ayar: (s, m) => { sesAcik = s; muzikAcik = m; bak(); }, uyu: (d) => { if (ac) (d ? ac.suspend() : ac.resume()).catch(() => {}); }, durum: () => ({ ac: ac && ac.state, istek, calan: simdi && simdi.ad, bellek: Object.keys(tampon), arp: arp.filter(Boolean).length }) };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = Ses;
