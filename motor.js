// Kış Düellosu oyun motoru: tahta, puan ve rakip zekâsı. Ekrandan bağımsızdır, testler de bunu kullanır.
(function (kok) {
  'use strict';
  const SATIR = 8, SUTUN = 7, TUR = 6, TUR_SAYISI = 6, HAMLE = 2, EK_SINIR = 2;
  let sayac = 1;

  // Tohumlu rastgele sayı: durumu saklanabilir, böylece yarım maç aynen sürer.
  function zar(tohum) {
    const z = () => {
      z.t = (z.t + 0x6D2B79F5) | 0;
      let t = Math.imul(z.t ^ (z.t >>> 15), 1 | z.t);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    z.t = tohum | 0;
    return z;
  }
  const tas = (z) => ({ t: Math.floor(z() * TUR), id: sayac++, k: 0 });
  const kopya = (b) => b.map((s) => s.map((x) => x && { t: x.t, id: x.id, k: x.k }));

  // k: 0 açık, 1 rakibin ya da duran kar, 2 yeni atılan kar, 3 buz. Buz ancak yanında eşleşme olunca çözülür.
  // Aynı türden yan yana en az üç taş. Kesişen diziler tek grup sayılır. Karlı taş eşleşmez.
  function gruplar(b) {
    const diz = [];
    const ayni = (x, y) => x && y && !x.k && !y.k && x.t === y.t;
    for (let r = 0; r < SATIR; r++) for (let c = 0; c < SUTUN;) {
      let k = c; while (k + 1 < SUTUN && ayni(b[r][c], b[r][k + 1])) k++;
      if (k - c >= 2) { const h = []; for (let x = c; x <= k; x++) h.push(r * SUTUN + x); diz.push(h); }
      c = k + 1;
    }
    for (let c = 0; c < SUTUN; c++) for (let r = 0; r < SATIR;) {
      let k = r; while (k + 1 < SATIR && ayni(b[r][c], b[k + 1][c])) k++;
      if (k - r >= 2) { const h = []; for (let x = r; x <= k; x++) h.push(x * SUTUN + c); diz.push(h); }
      r = k + 1;
    }
    const g = [];
    for (const d of diz) {
      let s = new Set(d);
      for (let i = g.length - 1; i >= 0; i--) if (d.some((x) => g[i].has(x))) { g[i].forEach((x) => s.add(x)); g.splice(i, 1); }
      g.push(s);
    }
    return g.map((s) => { const h = [...s]; return { h, n: h.length, t: b[(h[0] / SUTUN) | 0][h[0] % SUTUN].t }; });
  }
  const degis = (b, p, q) => { const x = b[p[0]][p[1]]; b[p[0]][p[1]] = b[q[0]][q[1]]; b[q[0]][q[1]] = x; };

  function gecerli(b, p, q) {
    if (Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) !== 1) return false;
    const x = b[p[0]][p[1]], y = b[q[0]][q[1]];
    if (!x || !y || x.k || y.k || x.t === y.t) return false;
    degis(b, p, q); const v = gruplar(b).length > 0; degis(b, p, q);
    return v;
  }
  function hamleler(b) {
    const o = [];
    for (let r = 0; r < SATIR; r++) for (let c = 0; c < SUTUN; c++) {
      if (c + 1 < SUTUN && gecerli(b, [r, c], [r, c + 1])) o.push([[r, c], [r, c + 1]]);
      if (r + 1 < SATIR && gecerli(b, [r, c], [r + 1, c])) o.push([[r, c], [r + 1, c]]);
    }
    return o;
  }
  function yeni(z, buz) {
    for (;;) {
      const b = []; for (let r = 0; r < SATIR; r++) { b.push([]); for (let c = 0; c < SUTUN; c++) b[r].push(tas(z)); }
      if (gruplar(b).length || hamleler(b).length < 4) continue;
      for (let n = 0, d = 0; n < (buz || 0) && d < 200; d++) { const x = b[Math.floor(z() * SATIR)][Math.floor(z() * SUTUN)]; if (x.k) continue; x.k = 3; if (hamleler(b).length < 4) x.k = 0; else n++; }
      return b;
    }
  }
  function karistir(b, z) {
    const h = []; b.forEach((s) => s.forEach((x) => { if (x.k < 3) x.k = 0; h.push(x); }));
    for (let dene = 0; dene < 400; dene++) {
      if (dene === 250) h.forEach((x) => { x.k = 0; });
      for (let i = h.length - 1; i > 0; i--) { const j = Math.floor(z() * (i + 1)); const x = h[i]; h[i] = h[j]; h[j] = x; }
      for (let i = 0; i < h.length; i++) b[(i / SUTUN) | 0][i % SUTUN] = h[i];
      if (!gruplar(b).length && hamleler(b).length >= 3) return b;
    }
    const y = yeni(z); for (let r = 0; r < SATIR; r++) b[r] = y[r];
    return b;
  }
  const grupPuan = (n) => (n >= 5 ? 150 * n - 100 : n * 100);

  // Boşlukları doldurur. z yoksa (rakip düşünürken) yukarıdan yeni taş gelmez.
  function dusur(b, z) {
    for (let c = 0; c < SUTUN; c++) {
      let y = SATIR - 1;
      for (let r = SATIR - 1; r >= 0; r--) if (b[r][c]) { const x = b[r][c]; b[r][c] = null; b[y][c] = x; y--; }
      for (; y >= 0; y--) b[y][c] = z ? tas(z) : null;
    }
  }
  // Tahtayı durulana kadar çözer. Her adım ekranda ayrı ayrı oynatılır.
  function coz(b, z, iki) {
    const adim = []; let zincir = 0;
    for (;;) {
      const g = gruplar(b); if (!g.length || zincir > 30) break;
      const kat = Math.min(2, 1 + zincir * 0.25); let puan = 0, kar = 0, ek = false;
      for (const x of g) {
        x.puan = Math.round((grupPuan(x.n) * kat * (iki === x.t ? 2 : 1)) / 50) * 50; puan += x.puan;
        if (x.n >= 4) { ek = true; kar += x.n >= 5 ? 2 : 1; }
        x.id = x.h.map((i) => b[(i / SUTUN) | 0][i % SUTUN].id);
      }
      const cozulen = [];
      for (const x of g) for (const i of x.h) { const r = (i / SUTUN) | 0, c = i % SUTUN; for (const [a, d] of [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]]) { const y = b[a] && b[a][d]; if (y && y.k === 3) { y.k = 0; cozulen.push(y.id); } } }
      for (const x of g) for (const i of x.h) b[(i / SUTUN) | 0][i % SUTUN] = null;
      dusur(b, z);
      adim.push({ g, puan, kar, ek, zincir, cozulen, b: kopya(b) }); zincir++;
    }
    return adim;
  }
  const topla = (a) => a.reduce((s, x) => ({ puan: s.puan + x.puan, kar: s.kar + x.kar, ek: s.ek || x.ek, g: s.g.concat(x.g) }), { puan: 0, kar: 0, ek: false, g: [] });
  function oyna(b, p, q, z, iki) { degis(b, p, q); return coz(b, z, iki); }

  const RAKIP = [
    { ad: 'Cüce Zemheri', kisa: 'Zemheri', res: 'cuce-b', hata: 0.42, ileri: 0, sure: 30, kar: 0.45, bekle: 950, ozel: 'Yaşlı ve ağırdır. İyi fırsatları sık sık kaçırır.' },
    { ad: 'Penguen Ayaz', kisa: 'Ayaz', res: 'penguen-b', hata: 0.36, ileri: 0, sure: 30, kar: 0.7, bekle: 850, bas: 1, ozel: 'Maça bir kar topuyla başlar, onu atmaktan çekinmez.' },
    { ad: 'Kızılgerdan Kıvılcım', kisa: 'Kıvılcım', res: 'civil', hata: 0.24, ileri: 0, sure: 30, kar: 0.75, bekle: 380, ozel: 'Dörtlü yapınca sıradaki hamlende süren 5 saniye kısalır.' },
    { ad: 'Geyik Boran', kisa: 'Boran', res: 'geyik-b', hata: 0.24, ileri: 0, sure: 30, kar: 0.8, bekle: 750, iki: 3, ozel: 'Geyik süslerinden iki kat puan alır. Onları önüne bırakma.' },
    { ad: 'Rakun Gölge', kisa: 'Gölge', res: 'rakun', hata: 0.36, ileri: 1, sure: 30, kar: 1, bekle: 700, cal: 4, ozel: 'Hediye paketi patlatınca senden 200 puan çalar.' },
    { ad: 'Noel Baba', kisa: 'Noel Baba', res: 'noel-b', hata: 0.3, ileri: 1, sure: 30, kar: 1, bekle: 750, bas: 1, iki: 2, ozel: 'Kendi süslerinden iki kat puan alır ve sana kolay hamle bırakmaz.' }
  ];

  // İpucu düğmesi: o an en çok puan getiren hamle.
  function enPuanli(b) {
    let en = null, ev = -1;
    for (const h of hamleler(b)) { const t = topla(oyna(kopya(b), h[0], h[1], null)), v = t.puan + (t.ek ? 1 : 0); if (v > ev) { ev = v; en = h; } }
    return en;
  }
  // Zorluk: her kış rakipler ustalaşır, her galibiyet onları biraz daha uyandırır; üst üste yenilgide biraz yumuşarlar.
  // Oranlar test/denge.js ile ölçüldü: alışmış oyuncu en zor rakibi bile yaklaşık dört denemede bir yener.
  const BUZ = [[0, 0, 2, 3, 4, 5], [3, 3, 4, 5, 6, 7], [4, 5, 5, 7, 8, 9]];
  function rakip(i, d) {
    const t = RAKIP[i], k = Math.min(3, (d && d.kis) || 1), w = Math.min(3, (d && d.w) || 0), y = Math.max(0, Math.min(4, ((d && d.ky) || 0) - 1));
    const h = t.hata * [1, 0.85, 0.75][k - 1] * Math.pow(0.93, w) + y * 0.1;
    return Object.assign({}, t, { hata: Math.min(0.8, h), sonHata: Math.min(0.8, h * 0.7), sure: [30, 25, 20][k - 1], kar: Math.min(1, t.kar + 0.1 * (k - 1)), bas: Math.min(2, (t.bas || 0) + (k > 2 ? 1 : 0)), buz: BUZ[k - 1][i] });
  }
  const deger = (t, r) => t.puan + (t.ek ? 380 : 0) + t.kar * 120 + (r && r.cal !== undefined ? t.g.filter((x) => x.t === r.cal).length * 300 : 0);
  function enIyi(b, r) {
    let m = 0;
    for (const [p, q] of hamleler(b)) { const c = kopya(b); const v = deger(topla(oyna(c, p, q, null, r && r.iki)), r); if (v > m) m = v; }
    return m;
  }
  function rakipHamle(b, r, sonHamle, z, sonTur) {
    const h = hamleler(b); if (!h.length) return null;
    if (z() < (sonTur ? r.sonHata : r.hata)) return h[Math.floor(z() * h.length)];
    let en = null, ev = -1e9;
    for (const [p, q] of h) {
      const c = kopya(b), t = topla(oyna(c, p, q, null, r.iki)); let v = deger(t, r);
      if (r.ileri) { const y = enIyi(c, sonHamle && !t.ek ? null : r); v += (sonHamle && !t.ek ? -0.55 : 0.6) * y; }
      v += z() * 20;
      if (v > ev) { ev = v; en = [p, q]; }
    }
    return en;
  }
  // Kar topu üç yan yana taşı örter.
  const karAlani = (r, c) => { const s = Math.max(1, Math.min(SUTUN - 2, c)); return [[r, s - 1], [r, s], [r, s + 1]]; };
  function karHedef(b, z) {
    let en = null, ev = 1e9;
    for (let r = 0; r < SATIR; r++) for (let c = 1; c < SUTUN - 1; c++) {
      const a = karAlani(r, c); if (a.some(([y, x]) => b[y][x].k)) continue;
      a.forEach(([y, x]) => { b[y][x].k = 1; });
      const v = enIyi(b) + z() * 15;
      a.forEach(([y, x]) => { b[y][x].k = 0; });
      if (v < ev) { ev = v; en = [r, c]; }
    }
    return en;
  }
  const karErit = (b) => { let v = false; b.forEach((s) => s.forEach((x) => { if (x.k && x.k < 3) { x.k = 0; v = true; } })); return v; };

  // Toplam puandan seviye: her süs için gereken puan yavaş yavaş artar.
  const esik = (n) => 7500 * n + 950 * n * (n - 1);
  const seviye = (p) => { let n = 0; while (p >= esik(n + 1)) n++; return n; };
  const yildiz = (fark) => (fark <= 0 ? 0 : fark < 1500 ? 1 : fark < 4000 ? 2 : 3);

  const M = { SATIR, SUTUN, TUR, TUR_SAYISI, HAMLE, EK_SINIR, RAKIP, rakip, zar, yeni, kopya, gruplar, hamleler, gecerli, degis, oyna, coz, topla, karistir, rakipHamle, enIyi, enPuanli, karAlani, karHedef, karErit, esik, seviye, yildiz, sayacKur: (n) => { sayac = Math.max(sayac, n); } };
  if (typeof module !== 'undefined' && module.exports) module.exports = M; else kok.Motor = M;
})(this);
