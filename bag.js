// İki telefonu canlı maçta buluşturan bağlantı. Sunucumuz yok: ücretsiz, herkese açık MQTT aktarma servisleri kullanılır.
// Mesajlar AES-GCM ile şifrelenir. Aynı mesaj bütün servislere gider, ilk gelen işlenir; biri düşerse öteki sürdürür.
const Bag = (() => {
  const SUNUCU = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt', 'wss://test.mosquitto.org:8081/mqtt'];
  const yaz = new TextEncoder(), oku = new TextDecoder();
  const rasgele = (n) => [...crypto.getRandomValues(new Uint8Array(n))].map((x) => x.toString(16).padStart(2, '0')).join('');
  // MQTT 3.1.1 paketleri
  const metin = (s) => { const b = yaz.encode(s); return [b.length >> 8, b.length & 255, ...b]; };
  function paket(bas, govde) { const u = []; let n = govde.length; do { let b = n % 128; n = Math.floor(n / 128); if (n) b |= 128; u.push(b); } while (n); const p = new Uint8Array(1 + u.length + govde.length); p[0] = bas; p.set(u, 1); p.set(govde, 1 + u.length); return p; }
  const BAGLAN = (kim) => paket(0x10, [...metin('MQTT'), 4, 2, 0, 30, ...metin(kim)]), ABONE = (konu) => paket(0x82, [0, 1, ...metin(konu), 0]), YAYIN = (konu, veri) => { const k = metin(konu), g = new Uint8Array(k.length + veri.length); g.set(k); g.set(veri, k.length); return paket(0x30, g); }, YOKLA = new Uint8Array([0xC0, 0]);
  // Gelen baytlardan bütün paketleri ayırır; yarım kalanı saklar.
  function ayir(tampon, isle) {
    for (;;) {
      let n = 0, k = 1, i = 1; for (;;) { if (i >= tampon.length) return tampon; const b = tampon[i++]; n += (b & 127) * k; if (!(b & 128)) break; k *= 128; if (i > 5) return new Uint8Array(0); }
      if (tampon.length < i + n) return tampon; isle(tampon[0], tampon.subarray(i, i + n)); tampon = tampon.slice(i + n);
    }
  }
  // oda: iki telefonun ortak sırrı. gelen(mesaj): karşıdan gelen. durum(kaç servis bağlı).
  function ac({ oda, gelen, durum, sunucu }) {
    const ben = rasgele(6), hat = [], gorulen = new Map(); let kapali = false, anahtar = null, konu = '', sira = 0;
    const bagli = () => hat.filter((h) => h.hazir).length, bildir = () => { if (!kapali && durum) durum(bagli()); };
    const hazirlik = (async () => {
      const o = new Uint8Array(await crypto.subtle.digest('SHA-256', yaz.encode('konu ' + oda))), a = await crypto.subtle.digest('SHA-256', yaz.encode('anahtar ' + oda));
      konu = 'kd/' + [...o.slice(0, 12)].map((x) => x.toString(16).padStart(2, '0')).join(''); anahtar = await crypto.subtle.importKey('raw', a, 'AES-GCM', false, ['encrypt', 'decrypt']);
    })();
    async function al(veri) {
      try { const m = JSON.parse(oku.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: veri.slice(0, 12) }, anahtar, veri.slice(12)))); if (kapali || m.k === ben || !(m.s > (gorulen.get(m.k) || 0))) return; gorulen.set(m.k, m.s); gelen(m); } catch (e) { /* yabancı ya da bozuk mesaj */ }
    }
    function bagla(h) {
      if (kapali || (h.ws && h.ws.readyState < 2)) return; clearTimeout(h.tekrar); let ws; try { ws = new WebSocket(h.url, 'mqtt'); } catch (e) { sonra(h); return; }
      h.ws = ws; ws.binaryType = 'arraybuffer'; let t = new Uint8Array(0); const zaman = setTimeout(() => { if (!h.hazir) ws.close(); }, 9000);
      ws.onopen = () => ws.send(BAGLAN('kd' + ben + rasgele(3)));
      ws.onmessage = (e) => {
        if (h.ws !== ws) return; h.son = Date.now(); const g = new Uint8Array(e.data), y = new Uint8Array(t.length + g.length); y.set(t); y.set(g, t.length);
        t = ayir(y, (bas, v) => {
          const tur = bas >> 4; if (tur === 2) { if (v[1] === 0) ws.send(ABONE(konu)); else ws.close(); } else if (tur === 9) { if (v[2] < 128) { h.hazir = true; h.deneme = 0; clearTimeout(zaman); bildir(); } else ws.close(); }
          else if (tur === 3) { const n = (v[0] << 8) | v[1], q = (bas >> 1) & 3; al(v.slice(2 + n + (q ? 2 : 0))); }
        });
      };
      ws.onclose = ws.onerror = () => { clearTimeout(zaman); if (h.ws !== ws) return; h.ws = null; const v = h.hazir; h.hazir = false; if (v) bildir(); sonra(h); };
    }
    function sonra(h) { if (kapali) return; clearTimeout(h.tekrar); h.deneme = Math.min(5, (h.deneme || 0) + 1); h.tekrar = setTimeout(() => bagla(h), 600 * 2 ** (h.deneme - 1)); }
    const nabiz = setInterval(() => hat.forEach((h) => { if (!h.hazir) return; if (Date.now() - h.son > 45000) { const w = h.ws; h.ws = null; h.hazir = false; try { w.close(); } catch (e) { /* zaten kapalı */ } bildir(); bagla(h); } else try { h.ws.send(YOKLA); } catch (e) { /* kapanıyor */ } }), 15000);
    // Uygulamaya geri dönünce ya da internet gelince beklemeden yeniden bağlanır.
    const uyan = () => { if (document.hidden) return; hat.forEach((h) => { if (!h.ws || h.ws.readyState > 1) { h.deneme = 0; h.ws = null; h.hazir = false; bagla(h); } }); };
    document.addEventListener('visibilitychange', uyan); addEventListener('online', uyan);
    hazirlik.then(() => (sunucu || SUNUCU).forEach((url) => { const h = { url, ws: null, hazir: false, son: Date.now() }; hat.push(h); bagla(h); }));
    return {
      ben, bagli,
      async yolla(m) { await hazirlik; if (kapali) return; const iv = crypto.getRandomValues(new Uint8Array(12)), g = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, anahtar, yaz.encode(JSON.stringify({ ...m, k: ben, s: ++sira })))), v = new Uint8Array(12 + g.length); v.set(iv); v.set(g, 12); const p = YAYIN(konu, v); hat.forEach((h) => { if (h.hazir) try { h.ws.send(p); } catch (e) { /* o servis kopmuş */ } }); },
      kapat() { kapali = true; clearInterval(nabiz); document.removeEventListener('visibilitychange', uyan); removeEventListener('online', uyan); hat.forEach((h) => { clearTimeout(h.tekrar); const w = h.ws; h.ws = null; if (w) try { w.close(); } catch (e) { /* zaten kapalı */ } }); }
    };
  }
  return { ac, SUNUCU };
})();
