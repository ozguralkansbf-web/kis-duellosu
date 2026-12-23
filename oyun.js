// Kış Düellosu: ekranlar, düello akışı ve kayıt.
{
  'use strict';
  const M = Motor, $ = (s, k) => (k || document).querySelector(s), $$ = (s, k) => [...(k || document).querySelectorAll(s)];
  const sahne = $('#sahne'), ekran = $('#ekran'), yaz = (n) => Math.round(n).toLocaleString('tr-TR');
  const TAS = ['top', 'kardan', 'noel', 'geyik', 'hediye', 'can'], TAS_AD = ['kırmızı top', 'kardan adam', 'Noel Baba', 'geyik', 'hediye', 'altın çan'];
  const img = (n, w, st, alt) => `<img src="img/${n}.webp" alt="${alt || ''}" width="${w}" height="${w}" style="${st || ''}">`;
  const az = matchMedia('(prefers-reduced-motion: reduce)');
  const SUS = [['top', 'Kırmızı top'], ['top2', 'Mavi top'], ['can', 'Altın çan'], ['baston', 'Şeker baston'], ['kardan', 'Kardan adam'], ['hediye', 'Hediye paketi'], ['kartopu', 'Kar topu'], ['geyik', 'Geyik'], ['civil', 'Kızılgerdan'], ['penguen-b', 'Penguen'], ['cuce-b', 'Cüce'], ['noel', 'Noel Baba'], ['rakun', 'Rakun'], ['kupa', 'Altın kupa']];
  const kucuk = (t) => (t === 'Noel Baba' ? t : t.toLocaleLowerCase('tr'));
  const SUS_YER = [[195, 549], [231, 469], [137, 387], [267, 544], [195, 395], [123, 544], [253, 387], [159, 469], [311, 532], [282, 458], [79, 532], [195, 318], [108, 458], [166, 323]];
  SUS_YER[11] = [224, 323];
  const LAF = [
    { bas: 'Hoş geldin {ad}. Bu tahtayı dedem oymuştu.', iyi: 'Gözlerim zayıf ama bunu gördüm.', kotu: 'Bak sen, elin çabukmuş.', kar: 'Kürekle değil, elle atarım.', kazan: 'Yaşlı kurt kolay pes etmez.', kaybet: 'Güzel oynadın {ad}. Çay benden.' },
    { bas: 'Soğuk benim işim.', iyi: 'Buz gibi bir hamle.', kotu: 'Bunu not ettim.', kar: 'Biraz serinle.', kazan: 'Buz üstünde kimse beni geçemez.', kaybet: 'Kaydım. Bir daha olmaz.' },
    { bas: 'Ben hazırım, ya sen {ad}?', iyi: 'Göz açıp kapayana kadar.', kotu: 'Fena değil, ama yavaşsın.', kar: 'Kaçabilirsen kaç.', kazan: 'Daha düşünüyordun galiba.', kaybet: 'Acele ettim, kabul.' },
    { bas: 'Bu orman benim.', iyi: 'Yolumdan çekil.', kotu: 'Bu seferlik geçtin.', kar: 'Tipi yaklaşıyor.', kazan: 'Güç sabırla gelir.', kaybet: 'Hakkını verdin.' },
    { bas: '{ad}, hediyelerine göz kulak ol.', iyi: 'O hamleyi bana bıraktığın için teşekkürler.', kotu: 'Dikkatliymişsin. Şimdilik.', kar: 'Orayı görmesen daha iyi.', kazan: 'Sessizce geldim, sessizce aldım.', kaybet: 'Bu gece ellerim boş dönüyor.' },
    { bas: 'Listemin başında adın yazıyor {ad}.', iyi: 'Bunu listeye yazıyorum.', kotu: 'İşte buna hediye denir.', kar: 'Kutuptan sevgilerle.', kazan: 'Seneye yine gel.', kaybet: 'Bu yıl en güzel hediyeyi sen hak ettin {ad}.' }
  ];

  // ---- Kayıt: her maçın sonunda ve her hamleden sonra bu telefona yazılır.
  const ANAHTAR = 'kis-duellosu-1', BOS = { s: 1, toplam: 0, takili: 0, kis: 1, acik: 0, r: M.RAKIP.map(() => ({ g: 0, m: 0, y: 0, en: 0, k: 0, w: 0, ky: 0 })), ses: true, muzik: true, gordu: false, kart: false, ad: 'Özge', gun: null, mac: null, no: 1, iki: [0, 0, 0] };
  // Noel Baba yenilince bir üst kış başlar: yol baştan açılır, rakipler ustalaşır, puan ve süsler kalır.
  const yeniKis = (o) => { o.kis++; o.acik = 0; o.r.forEach((x) => { x.y = 0; x.w = 0; x.ky = 0; }); };
  const temiz = (v) => {
    const o = JSON.parse(JSON.stringify(BOS)); if (!v || typeof v !== 'object') return o; const say = (x, u) => (Number.isFinite(x) ? Math.min(u, Math.max(0, Math.floor(x))) : 0);
    o.toplam = say(v.toplam, 1e9); o.takili = Math.min(say(v.takili, 14), M.seviye(o.toplam)); o.acik = say(v.acik, 5); o.no = say(v.no, 1e9) || 1; o.ses = v.ses !== false; o.muzik = v.muzik !== false; o.gordu = !!v.gordu; o.kart = !!v.kart; o.ad = v.ad === 'Özgür' ? 'Özgür' : 'Özge';
    if (Array.isArray(v.r)) o.r = o.r.map((x, i) => { const q = v.r[i] || {}; const g = say(q.g, 1e6); return { g, m: say(q.m, 1e6), y: say(q.y, 3), en: say(q.en, 1e7), k: q.k === undefined ? (g ? 1 : 0) : say(q.k, 999), w: q.w === undefined ? Math.min(g, 3) : say(q.w, 99), ky: say(q.ky, 99) }; });
    o.kis = Math.max(1, say(v.kis, 999)); if (o.r[5].k >= o.kis) yeniKis(o);
    if (v.gun && typeof v.gun.t === 'string' && /^\d{4}-\d\d-\d\d$/.test(v.gun.t)) o.gun = { t: v.gun.t, puan: say(v.gun.puan, 1e7), rak: say(v.gun.rak, 1e7) };
    if (Array.isArray(v.iki)) o.iki = [0, 1, 2].map((i) => say(v.iki[i], 1e5));
    const m = v.mac; // tahta boyu değiştiyse yarım kalan maç bırakılır, puan ve süsler kalır
    if (m && Array.isArray(m.b) && m.b.length === M.SATIR && m.b.every((s) => Array.isArray(s) && s.length === M.SUTUN && s.every((x) => x && x.t >= 0 && x.t < M.TUR)) && M.RAKIP[m.r]) o.mac = m;
    return o;
  };
  let D, kayitVar = true;
  try { D = temiz(JSON.parse(localStorage.getItem(ANAHTAR) || 'null')); } catch (e) { D = temiz(null); }
  const sakla = () => { try { localStorage.setItem(ANAHTAR, JSON.stringify(D)); } catch (e) { if (kayitVar) { kayitVar = false; haber('Bu tarayıcı kayda izin vermiyor. İlerlemen kapanınca silinir.'); } } };
  const ozet = (s) => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h.toString(36).slice(-4).padStart(4, '0'); };
  const kodYap = () => { const g = btoa([2, D.toplam, D.takili, D.acik, D.r.map((x) => [x.g, x.m, x.y, x.en, x.k, x.w].join('.')).join('-'), D.kis, D.iki.join('.')].join('|')).replace(/=+$/, ''); return 'KIS-' + g + '-' + ozet(g); };
  const kodOku = (k) => { const e = /^KIS-([A-Za-z0-9+/]+)-([a-z0-9]{4})$/.exec(k.replace(/\s+/g, '')); if (!e || ozet(e[1]) !== e[2]) return null; try { const p = atob(e[1]).split('|'); return temiz({ toplam: +p[1], takili: +p[2], acik: +p[3], kis: +p[5] || 1, iki: (p[6] || '').split('.').map(Number), r: p[4].split('-').map((x) => { const q = x.split('.').map(Number); return { g: q[0], m: q[1], y: q[2], en: q[3], k: q[4], w: q[5] }; }), gordu: true, kart: true }); } catch (x) { return null; } };

  // ---- Ekran ölçüsü
  let YUK = 844, OLC = 1; const karC = document.createElement('canvas'); karC.setAttribute('aria-hidden', 'true'); karC.style.cssText = 'position:absolute;left:0;top:0;pointer-events:none';
  function boyut() {
    const w = $('#kap').clientWidth, h = $('#kap').clientHeight; OLC = Math.min(w / 390, h / 706); YUK = Math.min(900, Math.max(706, Math.floor(h / OLC)));
    sahne.style.height = YUK + 'px'; sahne.style.transform = `translate(${Math.max(0, (w - 390 * OLC) / 2)}px,${Math.max(0, (h - YUK * OLC) / 2)}px) scale(${OLC})`;
    for (const c of [$('#efekt'), karC]) { c.width = 780; c.height = YUK * 2; c.style.width = '390px'; c.style.height = YUK + 'px'; }
  }
  let haberS = 0; function haber(t, sn) { const h = $('#haber'); h.textContent = t; h.classList.add('ac'); clearTimeout(haberS); haberS = setTimeout(() => h.classList.remove('ac'), (sn || 2.6) * 1000); }
  const bekle = (ms) => new Promise((r) => setTimeout(r, ms));

  // ---- Kar yağışı ve parıltılar
  const kar = Array.from({ length: 34 }, () => ({ x: Math.random() * 390, y: Math.random() * 900, r: 1.2 + Math.random() * 2.2, v: 14 + Math.random() * 24, s: Math.random() * 6 })), pul = [];
  function parilti(x, y, n, renk) { if (az.matches) return; for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = 50 + Math.random() * 130; pul.push({ x, y, u: Math.cos(a) * v, w: Math.sin(a) * v - 50, o: 0.55 + Math.random() * 0.35, r: 1.6 + Math.random() * 2.6, c: renk[i % renk.length] }); } if (pul.length > 260) pul.splice(0, pul.length - 260); }
  let son = 0; function ciz(t) {
    requestAnimationFrame(ciz); const d = Math.min(0.05, (t - son) / 1000 || 0); son = t; if (document.hidden) return;
    const hz = (q) => { const x = q.getContext('2d'); x.setTransform(2, 0, 0, 2, 0, 0); x.clearRect(0, 0, 390, YUK); return x; }; let c = hz(karC); c.fillStyle = 'rgba(255,253,246,.9)';
    for (const k of kar) { if (!az.matches) { k.y += k.v * d; k.s += d; } if (k.y > YUK) { k.y = -4; k.x = Math.random() * 390; } c.beginPath(); c.arc(k.x + Math.sin(k.s) * 7, k.y, k.r, 0, 6.3); c.fill(); }
    c = hz($('#efekt')); for (let i = pul.length - 1; i >= 0; i--) { const p = pul[i]; p.o -= d; if (p.o <= 0) { pul.splice(i, 1); continue; } p.w += 260 * d; p.x += p.u * d; p.y += p.w * d; c.globalAlpha = Math.min(1, p.o * 3); c.fillStyle = p.c; c.beginPath(); c.arc(p.x, p.y, p.r, 0, 6.3); c.fill(); } c.globalAlpha = 1;
  }

  // ---- Ortak parçalar
  const cerceve = '<div class="cer"></div>';
  const bg = (n, y) => `<img class="bg" src="img/${n}.webp" alt="" style="${y || ''}">`;
  const yildiz = (k) => `<svg width="54" height="17" viewBox="0 0 54 17" role="img" aria-label="${k} yıldız">${[0, 1, 2].map((i) => `<path transform="translate(${9 + 18 * i} 9)" d="M0-8 2.3-2.7 8-2.3 3.7 1.5 5 7 0 4-5 7-3.7 1.5-8-2.3-2.3-2.7Z" fill="${i < k ? '#D99A22' : '#E6D8B8'}" stroke="${i < k ? '#8A5A10' : '#BFA878'}"/>`).join('')}</svg>`;
  const kilit = '<svg width="30" height="30" viewBox="0 0 30 30" role="img" aria-label="Kilitli" style="right:4px;top:6px"><circle cx="15" cy="15" r="14" fill="#A81420" stroke="#E3BC6A" stroke-width="2"/><path d="M10.5 14v-3a4.5 4.5 0 0 1 9 0v3" stroke="#FFF6E0" stroke-width="2.6" fill="none"/><rect x="8.5" y="13.5" width="13" height="9" rx="2" fill="#FFF6E0"/></svg>';
  const halka = (s, res, ek, altin, alt) => `<span class="hal" style="width:${s}px;height:${s}px"><span class="disk${altin ? ' o' : ''}"></span>${img('celenk', s, 'left:0;top:0')}${img(res, Math.round(s * 0.68), `left:${s * 0.16}px;top:${s * 0.16}px`, alt)}${ek || ''}</span>`;
  const sev = () => { const n = M.seviye(D.toplam), a = M.esik(n), b = M.esik(n + 1); return { n, kalan: b - D.toplam, yuz: Math.max(3, ((D.toplam - a) / (b - a)) * 100) }; };
  const gunAd = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const yeniYil = () => { const d = new Date(), a = d.getMonth(), g = d.getDate(); if (a === 0 && g < 8) return null; return Math.round((new Date(d.getFullYear(), 11, 31) - new Date(d.getFullYear(), a, g)) / 864e5); };
  let simdi = ''; const EZGI = { kasaba: 'jingle', agac: 'cam', lobi: 'auld', hediye: 'gece', zarf: 'gece', kart: 'gece', nasil: 'cam', kurulum: 'gece', sonuc: 'auld' };
  function goster(ad, html) { simdi = ad; if (EZGI[ad]) Ses.parca(EZGI[ad]); ekran.innerHTML = `<section class="ekr" id="e-${ad}">${html}${cerceve}</section>`; const g = $('.bg'); if (g) g.after(karC); }
  const tikla = (s, f) => $$(s).forEach((b) => b.addEventListener('click', (e) => { Ses.kur(); Ses.cal('sec'); f(e.currentTarget); }));
  const kopyala = async (t, tamam) => { try { await navigator.clipboard.writeText(t); haber(tamam); return true; } catch (e) { return false; } };

  // ---- Ses düğmesi: oyun seslerini ve müziği birlikte kapatır, açınca eski ayara döner.
  let sesOnce = [true, true]; const sesVar = () => D.ses || D.muzik;
  const sesSvg = () => `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#A81420" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5v5h3.4L12 18.5v-13L7.4 9.5Z" fill="#A81420"/>${sesVar() ? '<path d="M15.5 9.2a4 4 0 0 1 0 5.6M18.2 6.6a7.7 7.7 0 0 1 0 10.8"/>' : '<path d="M16 9.5l5 5M21 9.5l-5 5"/>'}</svg>`;
  function sesCevir(e) {
    if (sesVar()) { sesOnce = [D.ses, D.muzik]; D.ses = D.muzik = false; } else [D.ses, D.muzik] = sesOnce;
    Ses.ayar(D.ses, D.muzik); if (EZGI[simdi]) Ses.parca(EZGI[simdi]); else if (simdi === 'duello' && X) Ses.parca(muzik(X.m)); Ses.cal('sec'); sakla();
    e.innerHTML = sesSvg(); e.setAttribute('aria-pressed', sesVar()); haber(sesVar() ? 'Ses açıldı.' : 'Ses kapandı.', 1.4);
  }

  // ---- Kasaba
  function kasaba() {
    canliKapat(); macNo++; const s = sev(), alt = YUK - 180, m = Math.round(Math.max(76, Math.min(102, (alt - 160) / 5))), sol = 134 + m / 2, sag = 160 + m / 2, ar = (alt - 44 - m / 2 - sag) / 2;
    // Yol aşağıdan yukarı çıkar: cüce en altta, Noel Baba evinin önünde.
    const yer = [[290, sag + 2 * ar], [100, sol + 2 * ar], [290, sag + ar], [100, sol + ar], [290, sag], [100, sol]];
    const n = yeniYil(), g = D.gun && D.gun.t === gunAd() ? D.gun : null, m2 = D.mac;
    goster('kasaba', bg('kasaba') + `<h1 class="bas" style="top:24px;font-size:33px">Özge'nin Kış Düellosu</h1>` +
      M.RAKIP.map((r, i) => { const ac = i <= D.acik, x = D.r[i], yendi = x.k >= D.kis, sira = i === D.acik && !yendi; return `<button class="mad${ac ? '' : ' kil'}" data-r="${i}" aria-label="${r.ad}${ac ? '' : ', kilitli'}" style="left:${yer[i][0] - 85}px;top:${yer[i][1] - m / 2}px">${halka(m, r.res, ac ? '' : kilit, sira)}<span class="et kutu">${r.ad}${yendi ? yildiz(x.y) : `<small style="font-size:14px;line-height:15px;font-weight:700;color:${sira ? '#A81420' : 'inherit'}">${sira ? 'Sıradaki rakip' : i === 5 ? 'Şampiyon' : 'Kilitli'}</small>`}</span></button>`; }).join('') +
      `<div style="position:absolute;left:18px;top:82px;display:flex;gap:5px"><button class="yuv" id="b-kart" aria-label="Yılbaşı hediyeni yeniden aç"><svg width="26" height="20" viewBox="0 0 26 20" fill="none" stroke="#A81420" stroke-width="2.2" stroke-linejoin="round"><rect x="1.5" y="1.5" width="23" height="17" rx="2.5"/><path d="M2 3l11 9 11-9"/></svg></button><button class="yuv" id="b-nasil" aria-label="Nasıl oynanır" style="font:400 25px Lob;color:var(--red)">?</button><button class="yuv" id="b-ayar" aria-label="Ayarlar"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#A81420" stroke-width="2.4" stroke-linecap="round"><path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.6"/><circle cx="8" cy="17" r="2.6"/></svg></button><button class="yuv" id="b-ses" aria-label="Ses" aria-pressed="${sesVar()}">${sesSvg()}</button></div>` +
      `<div class="kutu" style="position:absolute;left:201px;top:87px;border-radius:12px;padding:3px 0;width:60px;text-align:center;font-weight:800;font-size:16px;line-height:22px;white-space:nowrap">${D.kis}. Kış</div>` +
      `<button id="b-gun" class="kutu" style="position:absolute;right:18px;top:80px;border-radius:12px;overflow:hidden;text-align:center;width:104px"><span style="display:block;background:var(--red);color:#FFF6E0;font-size:14px;line-height:20px">${n === null ? 'Mutlu yıllar' : n === 0 ? 'Bu gece yılbaşı' : n < 32 ? `Yılbaşına ${n} gün` : 'Bugün'}</span><span style="display:block;font-weight:800;font-size:16px;line-height:18px;padding:4px 4px 5px">Günün düellosu${g ? `<br><span style="color:var(--red)">${yaz(g.puan)}</span>` : ''}</span></button>` +
      `<div class="kutu" style="position:absolute;left:18px;width:250px;top:${YUK - 180}px;height:80px;display:flex;align-items:center;gap:6px;padding:0 14px 0 6px">${img('tavsan', 62, 'flex:none')}<div style="flex:1"><div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:3px;white-space:nowrap;font-weight:800"><span style="font-size:15px">Seviye ${s.n}</span><span id="toplam" style="font-size:16px;color:var(--red)">${yaz(D.toplam)} puan</span></div><div class="cub"><i style="width:${s.yuz}%"></i></div><div style="font-size:14px;line-height:18px;margin-top:2px;white-space:nowrap">${s.n < 14 ? 'Yeni süse' : 'Sonraki seviyeye'} ${yaz(s.kalan)} puan</div></div></div><button class="dug a" id="b-iki" aria-label="İkimiz: iki telefondan canlı maç" style="position:absolute;right:18px;width:96px;top:${YUK - 180}px;height:77px;font-size:20px;line-height:20px"><span style="display:flex;justify-content:center;margin-bottom:-2px">${img('tavsan', 46, 'margin-right:-8px')}${img('ozgur', 46)}</span>İkimiz</button>` +
      `<div style="position:absolute;left:18px;right:18px;top:${YUK - 88}px;display:flex;gap:10px"><button class="dug y" id="b-agac" style="width:106px;height:58px;font-size:21px">Ağacın</button><button class="dug" id="b-oyna" style="flex:1;height:58px">${m2 ? 'Maça devam et' : `${M.RAKIP[D.acik].kisa} ile oyna`}</button></div>`);
    tikla('#b-nasil', () => nasil()); tikla('#b-kart', () => (D.r[5].g > 0 ? kart(kasaba, true) : hediye(kasaba))); tikla('#b-ses', sesCevir); tikla('#b-ayar', ayar); tikla('#b-agac', () => agac()); tikla('#b-gun', gunun); tikla('#b-iki', () => lobi(false));
    tikla('#b-oyna', () => (D.mac ? surdur() : hazirlik(D.acik)));
    tikla('.mad', (b) => { const i = +b.dataset.r; if (i > D.acik) { Ses.cal('olmaz'); haber(`Önce ${M.RAKIP[i - 1].ad} yenilmeli.`); } else hazirlik(i); });
  }
  function pencere(ic) { const p = document.createElement('div'); p.className = 'perde'; p.innerHTML = `<div class="kutu" role="dialog" aria-modal="true" style="width:320px;padding:18px 20px 20px;text-align:center">${ic}</div>`; $('.ekr').append(p); const kapat = () => p.remove(); p.addEventListener('click', (e) => { if (e.target === p) kapat(); }); const b = $('button', p); if (b) b.focus({ preventScroll: true }); return kapat; }
  function hazirlik(i) {
    const x = D.r[i], r = M.rakip(i, { kis: D.kis, w: x.w, ky: x.ky }), basla = () => macBaslat(i);
    const kosul = [`Hamle başına ${r.sure} saniye.`, r.buz ? `Tahtada ${r.buz} buzlu süs var, yanında eşleşme yapınca çözülür.` : '', i > 2 || D.kis > 1 ? 'Son iki turda daha dikkatli oynar.' : ''].filter(Boolean).join(' ');
    const kapat = pencere(`<div style="width:132px;margin:0 auto" class="mad" >${halka(132, r.res, '', false, r.ad).replace('class="hal"', 'class="hal" ')}</div><h2 style="margin-top:138px;font:400 28px Lob,Georgia,serif;color:var(--red)">${r.ad}</h2><p style="font-size:17px;line-height:21px;margin:6px 0 10px">${r.ozel}</p><p style="font-size:15px;line-height:19px;margin-bottom:10px">${kosul}</p>${x.m ? `<p style="font-size:15px;margin-bottom:14px;color:var(--yes)">${x.m} maçta ${x.g} galibiyet. En yüksek puanın ${yaz(x.en)}.</p>` : ''}${D.mac ? '<p style="font-size:15px;color:var(--red);margin-bottom:10px">Yarım kalan maçın silinir.</p>' : ''}<div style="display:flex;gap:10px"><button class="dug a" id="p-vaz" style="width:100px;height:54px;font-size:20px">Vazgeç</button><button class="dug" id="p-git" style="flex:1;height:54px">Başla</button></div>`);
    $('.perde .mad').style.cssText = 'position:absolute;left:129px;width:132px;'; tikla('#p-vaz', kapat); tikla('#p-git', basla);
  }
  function gunun() {
    const t = gunAd(), g = D.gun && D.gun.t === t ? D.gun : null, i = [1, 2, 3][Number(t.slice(-2)) % 3], ad = new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' });
    const kapat = pencere(`<h2 style="font:400 28px Lob,Georgia,serif;color:var(--red)">Günün düellosu</h2><p style="font-size:17px;line-height:21px;margin:8px 0 14px">${g ? `${ad} puanın <b style="font-weight:800;color:var(--red)">${yaz(g.puan)}</b>. Yarın yeni bir tahta gelecek.` : `Bugün herkese aynı tahta gelir. Rakip ${M.RAKIP[i].ad}. Günde tek hakkın var, puanını gönderip meydan okuyabilirsin.`}</p>${D.mac && !g ? '<p style="font-size:15px;color:var(--red);margin-bottom:10px">Yarım kalan maçın silinir.</p>' : ''}<div style="display:flex;gap:10px"><button class="dug a" id="p-vaz" style="width:100px;height:54px;font-size:20px">Kapat</button><button class="dug" id="p-git" style="flex:1;height:54px;font-size:22px">${g ? 'Meydan oku' : 'Başla'}</button></div>`);
    tikla('#p-vaz', kapat); tikla('#p-git', () => { if (g) meydan(meydanMetni(`Günün düellosunda ${yaz(g.puan)} puan yaptım.`)); else macBaslat(i, t); });
  }
  // ---- İkimiz: iki telefondan aynı anda canlı maç. Herkes aynı başlangıç tahtasında kendi hamlesini yapar, süre ikisinde birlikte işler.
  // C: açık oturum. Her telefon saniyede bir kendi durumunun tamamını yollar; kaybolan mesajı bir sonraki tamamlar.
  const ODA = '0710e7597513c8473f536753dd774cc9', KISI = ['Özge', 'Özgür'], YUZ = ['tavsan', 'ozgur'], CANLI_SN = 120, KAR_SN = 7;
  let C = null; const benNo = () => (D.ad === 'Özgür' ? 1 : 0), oKisi = () => KISI[1 - benNo()], oBurada = () => !!(C && C.o && Date.now() - C.oSon < 5000);
  const ekiE = (k) => (k ? 'Özgür\'e' : 'Özge\'ye'), ekiNin = (k) => (k ? 'Özgür\'ün' : 'Özge\'nin');
  function canliKapat() { if (!C) return; const c = C; C = null; clearInterval(c.saat); c.bag.yolla({ e: 'cik', n: D.ad }); if (c.kilit) c.kilit.release().catch(() => {}); setTimeout(() => c.bag.kapat(), 400); }
  function canliAc() {
    if (C) return; C = { e: 'lobi', hazir: false, o: null, oSon: 0, bagli: 0, mac: null, sp: null, bas: Date.now() };
    C.bag = Bag.ac({ oda: ODA, sunucu: window.__sunucu, gelen: canliGelen, durum: (n) => { if (C) { C.bagli = n; canliYolla(); lobiYaz(); } } });
    C.saat = setInterval(() => { canliYolla(); lobiYaz(); }, 1000);
    if (navigator.wakeLock) navigator.wakeLock.request('screen').then((k) => { if (C) C.kilit = k; else k.release(); }).catch(() => {});
  }
  function canliYolla() {
    if (!C || !C.bagli) return; const m = X && X.m.canli ? X.m : null;
    C.bag.yolla({ e: C.e, n: D.ad, h: C.hazir, mac: C.mac, p: m ? m.ben : 0, at: m ? m.atilan : 0, sp: C.sp, iki: D.iki });
  }
  function canliGelen(v) {
    if (!C || !KISI.includes(v.n)) return; if (v.n === D.ad) { C.ayni = Date.now(); lobiYaz(); return; }
    if (C.e === 'oyun' && C.oKim && v.k !== C.oKim) return; if (v.e === 'cik') { if (C.o && C.o.k === v.k) { C.o = null; C.oSon = 0; } lobiYaz(); return; }
    C.o = v; C.oSon = Date.now(); if (C.e !== 'oyun' && Array.isArray(v.iki)) [0, 1, 2].forEach((i) => { if (Number.isInteger(v.iki[i]) && v.iki[i] > D.iki[i] && v.iki[i] < 1e5) D.iki[i] = v.iki[i]; });
    // Kimliği küçük olan maçı kurar, öteki kabul edince ikisi de geri sayar.
    if (C.e === 'lobi' && C.hazir) {
      if (v.mac && v.mac.id !== C.sonMac && v.k < C.bag.ben && (v.h || v.e === 'oyun')) { C.mac = v.mac; canliBasla(); return; }
      if (C.bag.ben < v.k) { if (C.mac && C.mac.id !== C.sonMac && v.e === 'oyun' && v.mac && v.mac.id === C.mac.id) { canliBasla(); return; } if (v.h && (!C.mac || C.mac.id === C.sonMac)) { C.mac = { id: Math.random().toString(36).slice(2, 10), t: (Math.random() * 2 ** 31) | 0 }; canliYolla(); } }
    }
    if (C.e === 'oyun' && X && X.m.canli && v.mac && v.mac.id === C.mac.id) {
      const m = X.m; if (v.p !== m.rak && v.p >= 0) { m.rak = v.p; puanYaz(1, m.rak); durum(); } while (m.gelen < v.at) { m.gelen++; X.karlar++; }
    }
    if (C.bekle && v.sp && v.sp.id === C.mac.id) C.bekle(v.sp.p); lobiYaz();
  }
  function lobi(hazir) {
    if (!SITE && !window.__sunucu) { const k = pencere(`<h2 style="font:400 28px Lob,Georgia,serif;color:var(--red)">Özge ile Özgür</h2><p style="font-size:17px;line-height:22px;margin:10px 0 14px">İki telefondan canlı maç, oyunun kendi adresinde çalışır. Siteye yükledikten sonra ikiniz de aynı bağlantıdan açın.</p><button class="dug" id="p-vaz" style="width:100%;height:54px">Tamam</button>`); tikla('#p-vaz', k); return; }
    canliAc(); C.e = 'lobi'; C.hazir = !!hazir; X = null; macNo++;
    const sec = benNo(), y = Math.min(24, (YUK - 706) * 0.12);
    goster('lobi', bg('duello') + `<h1 class="bas" style="top:${22 + y}px;font-size:36px">Özge ile Özgür</h1><div style="position:absolute;left:18px;right:18px;top:${84 + y}px;display:grid;grid-template-columns:1fr auto 1fr;align-items:start;text-align:center">${[0, 1].map((k) => `<div class="lob" style="display:grid;justify-items:center">${halka(126, YUZ[k], '', false, KISI[k])}<span class="kutu" id="l-d${k}" style="margin-top:-6px;border-radius:12px;padding:3px 0;width:132px;font-weight:800;font-size:16px;line-height:20px;white-space:nowrap"></span></div>`).join('<div class="kutu" id="l-skor" style="margin-top:42px;border-radius:12px;padding:2px 10px;font-weight:800;font-size:24px;line-height:32px;color:var(--red);white-space:nowrap"></div>')}</div>` +
      `<div class="kutu" style="position:absolute;left:18px;right:18px;top:${262 + y}px;padding:13px 18px 14px"><div style="display:flex;justify-content:space-between;align-items:center;font-size:17px;margin-bottom:10px"><span>Bu telefonda</span><span style="display:flex;gap:6px">${KISI.map((a, k) => `<button class="l-ad" data-ad="${a}" aria-pressed="${k === sec}" style="height:38px;padding:0 16px;border-radius:12px;border:2px solid var(--alt);${k === sec ? 'background:#A81420;color:#FFF6E0' : 'background:#FFFDF6'}">${a}</button>`).join('')}</span></div><div style="height:1.5px;background:#D9BE86;margin-bottom:10px"></div><p style="font-size:16px;line-height:21px">İkiniz de kendi telefonunuzda bu sayfayı açın. İkinize de aynı tahta gelir, 2 dakikada çok puan toplayan kazanır.</p><p style="font-size:16px;line-height:21px;margin-top:7px">Dörtlü yapınca kar topu kazanırsın. Atınca ${ekiNin(1 - sec)} üç süsü ${KAR_SN} saniye karla örtülür.</p></div>` +
      `<p id="l-not" role="status" style="position:absolute;left:30px;right:30px;top:${YUK - 206}px;height:42px;display:grid;place-items:center;text-align:center;font-size:17px;line-height:21px"></p><div style="position:absolute;left:18px;right:18px;top:${YUK - 156}px;display:flex;flex-direction:column;gap:12px"><button class="dug" id="l-haz" style="height:64px;font-size:29px"></button><div style="display:flex;gap:10px"><button class="dug a" id="l-cag" style="flex:1;height:52px;font-size:20px">${ekiE(1 - sec)} haber ver</button><button class="dug y" id="l-kas" style="width:112px;height:52px;font-size:20px">Kasaba</button></div></div>`);
    tikla('.l-ad', (b) => { if (D.ad === b.dataset.ad) return; D.ad = b.dataset.ad; sakla(); C.ayni = 0; C.o = null; lobi(false); }); tikla('#l-haz', () => { C.hazir = !C.hazir; if (!C.hazir) C.mac = null; canliYolla(); lobiYaz(); }); tikla('#l-kas', kasaba);
    tikla('#l-cag', () => meydan(`${oKisi()}, canlı düelloya gel! Oyunu aç, İkimiz'e dokun, seni bekliyorum.`)); lobiYaz();
  }
  function lobiYaz() {
    if (!C || simdi !== 'lobi') return; const b = benNo(), var_ = oBurada(), o = C.o, cak = Date.now() - (C.ayni || 0) < 4000, t = [];
    t[b] = C.hazir ? 'Hazır' : C.bagli ? 'Burada' : 'Bağlanıyor…'; t[1 - b] = var_ ? (o.h ? 'Hazır' : o.e === 'oyun' ? 'Maçta' : 'Burada') : 'Bekleniyor…'; [0, 1].forEach((k) => { const e = $('#l-d' + k); e.textContent = t[k]; e.style.color = t[k] === 'Hazır' ? 'var(--yes)' : 'inherit'; }); $('#l-skor').textContent = `${D.iki[0]} : ${D.iki[1]}`;
    $('#l-not').textContent = !navigator.onLine ? 'İnternet bağlantısı yok.' : !C.bagli ? (Date.now() - C.bas > 12000 ? 'Bağlanılamadı, yeniden deneniyor. Başka bir ağı dene, örneğin mobil veriyi.' : 'Bağlanıyor…') : cak && !var_ ? `İki telefonda da ${D.ad} seçili. Birinde ${oKisi()} seçilsin.` : !var_ ? `${oKisi()} bekleniyor. Telefonunda İkimiz'e dokunsun.` : C.hazir && !o.h ? `${ekiNin(1 - b)} hazır olması bekleniyor.` : C.hazir ? 'Başlıyor…' : o.h ? `${oKisi()} hazır, seni bekliyor!` : `${oKisi()} geldi. İkiniz de Hazırım deyin.`;
    const h = $('#l-haz'); h.textContent = C.hazir ? 'Vazgeç' : 'Hazırım'; h.disabled = !var_ && !C.hazir; h.style.opacity = h.disabled ? 0.55 : 1;
  }
  async function canliBasla() {
    if (C.e === 'oyun') return; C.e = 'oyun'; C.sonMac = C.mac.id; C.hazir = false; C.sp = null; C.oKim = C.o.k; const z = M.zar(C.mac.t), no = ++macNo;
    const m = { r: 0, canli: true, b: M.yeni(z), ben: 0, rak: 0, tur: 1, kim: 0, h: 1, ek: 0, kb: 0, kr: 0, bas: 1, mix: 1, ip: 1, kisa: 0, atilan: 0, gelen: 0, z: z.t, y: (Math.random() * 1e9) | 0, enz: 0 }; canliYolla(); duello(true, m); if (macNo !== no + 1) return; const n = macNo;
    for (const x of ['3', '2', '1']) { ucan(x, 195, X.top + 190, 110); Ses.cal('son'); await bekle(850); if (n !== macNo) return; }
    ucan('Başla!', 195, X.top + 190, 64); Ses.cal('sira'); X.bitis = Date.now() + CANLI_SN * 1000; X.kalan = X.sure = CANLI_SN; X.mod = 'oyna'; durum();
  }
  // Canlı maçta karşıdan gelen karlar ve eriyenler, tahta boştayken işlenir.
  async function canliAdim() {
    const m = X.m, no = macNo, t = Date.now(); if (X.mod !== 'oyna' || X.adimda) return; X.adimda = true;
    try {
      if (X.erime.length && X.erime[0].t <= t) {
        const ids = X.erime.shift().ids; m.b.forEach((s) => s.forEach((x) => { if (x.k === 1 && ids.includes(x.id)) x.k = 0; })); tasCiz(false);
        if (M.gruplar(m.b).length) { X.mod = 'mesgul'; secSil(); await cozGoster(M.coz(m.b, X.z)); if (no !== macNo) return; X.mod = 'oyna'; } durum(); return;
      }
      if (X.karlar) {
        X.karlar--; const h = M.karHedef(m.b, X.y) || [(X.y() * M.SATIR) | 0, 1 + ((X.y() * (M.SUTUN - 2)) | 0)]; secSil(); ucan(`${oKisi()} kar attı!`, 195, X.top + 60, 34); X.mod = 'mesgul'; await karAt(h[0], h[1], 310, 60); if (no !== macNo) return;
        X.erime.push({ t: Date.now() + KAR_SN * 1000, ids: M.karAlani(h[0], h[1]).map(([a, b]) => m.b[a][b]).filter((x) => x.k === 1).map((x) => x.id) }); X.mod = 'oyna'; if (!M.hamleler(m.b).length) canliAc3(); durum();
      }
    } finally { if (X) X.adimda = false; }
  }
  // Hamle kalmadıysa önce kar erir, yetmezse süsler karışır.
  function canliAc3() { const m = X.m; if (M.hamleler(m.b).length) return; X.erime = []; if (!M.karErit(m.b) || !M.hamleler(m.b).length || M.gruplar(m.b).length) { M.karistir(m.b, X.z); haber('Hamle kalmadı, süsler karıştı.'); } tasCiz(false); }
  function canliKarAt() { const m = X.m; if (!m.kb || (X.mod !== 'oyna' && X.mod !== 'mesgul')) return; m.kb--; m.atilan++; canliYolla(); Ses.cal('kar'); const d = document.createElement('div'); d.style.cssText = 'position:absolute;left:0;top:0;z-index:9;pointer-events:none'; d.innerHTML = img('kartopu', 60, 'margin:-30px'); $('.ekr').append(d); d.animate([{ transform: `translate(60px,${X.top + 460}px)` }, { transform: `translate(200px,${X.top + 60}px) scale(1.4) rotate(200deg)` }, { transform: 'translate(322px,60px) scale(.7) rotate(340deg)' }], { duration: az.matches ? 1 : 480 }).onfinish = () => { d.remove(); parilti(322, 60, 26, ['#FFFFFF', '#DCEBFA']); }; durum(); }
  async function canliBitir() {
    const m = X.m, no = macNo; X.mod = 'mesgul'; X.bitti = true; secSil(); ipucuSil(true); C.sp = { id: C.mac.id, p: m.ben }; canliYolla(); ucan('Süre doldu!', 195, X.top + 160, 48); Ses.cal('sira');
    const son = C.o && C.o.sp && C.o.sp.id === C.mac.id ? C.o.sp.p : await new Promise((t) => { const s = setTimeout(() => t(null), 9000); C.bekle = (p) => { clearTimeout(s); t(p); }; }); if (C) C.bekle = null; await bekle(700); if (no !== macNo || !C) return;
    canliSonuc(son === null ? m.rak : son, son === null);
  }
  function canliSonuc(rak, kopuk) {
    const m = X.m, b = benNo(), p = b ? [rak, m.ben] : [m.ben, rak], fark = Math.abs(p[0] - p[1]), kim = p[0] === p[1] ? -1 : p[0] > p[1] ? 0 : 1, once = sev(); if (!kopuk) { if (kim >= 0) D.iki[kim]++; D.iki[2]++; } D.toplam += m.ben; sakla(); const s = sev(), yeniSus = Math.min(14, s.n) > Math.min(14, once.n);
    C.e = 'son'; C.hazir = false; canliYolla(); const by = Math.max(160, YUK - 844 + 220), q = by / 220, py = 128 + by + 4;
    goster('sonuc', bg('sonuc', `top:${-4 - (1 - q) * 150}px`) + `<h1 class="bas" style="top:20px;font-size:42px">${kim < 0 ? 'Berabere!' : kim === b ? `Kazandın ${KISI[b]}!` : `${KISI[kim]} kazandı!`}</h1><div style="position:absolute;left:0;right:0;top:80px;text-align:center"><span class="kutu" style="display:inline-block;border-radius:12px;padding:5px 16px;font-weight:800;font-size:17px">${kim < 0 ? 'Bir rövanş çözer' : `${yaz(fark)} puan farkla${fark < 600 ? ', kıl payı' : ''}`}</span></div>` +
      (kim < 0 ? img('tavsan', 165 * q, `position:absolute;left:${195 - 167 * q}px;top:150px`) + img('ozgur', 165 * q, `position:absolute;left:${195 + 2 * q}px;top:150px`) : img(YUZ[kim], 212 * q, `position:absolute;left:${195 - 106 * q}px;top:126px`) + img('kupa', 92 * q, `position:absolute;left:${195 + 62 * q}px;top:${126 + 116 * q}px;transform:rotate(10deg)`) + img(YUZ[1 - kim], 100 * q, `position:absolute;left:36px;top:${126 + 116 * q}px`)) +
      `<div class="kutu" style="position:absolute;left:18px;right:18px;top:${py}px;padding:11px 20px 12px;text-align:center"><div style="display:grid;grid-template-columns:1fr auto 1fr;align-items:center">${[0, 1].map((k) => `<div><div style="font-size:16px">${KISI[k]}</div><div style="font-weight:800;font-size:31px;line-height:33px;color:${k === kim ? 'var(--red)' : 'inherit'}">${yaz(p[k])}</div></div>`).join('<span style="font:400 20px Lob,Georgia,serif;color:#8A5F1C">karşı</span>')}</div><div style="height:1.5px;background:#D9BE86;margin:8px 0"></div><div style="font-weight:800;font-size:22px;line-height:28px">Özge <span style="color:var(--red)">${D.iki[0]} : ${D.iki[1]}</span> Özgür</div><div style="font-size:15px;line-height:19px;margin-top:3px;color:var(--yes)">${kopuk ? `${ekiNin(1 - b)} bağlantısı koptu, bu maç skora yazılmadı.` : yeniSus ? 'Yeni süs kazandın, ağacında seni bekliyor.' : `${yaz(m.ben)} puan ağacına eklendi`}</div></div>` +
      `<div style="position:absolute;left:18px;right:18px;top:${YUK - 158}px;display:flex;flex-direction:column;gap:12px"><button class="dug" id="s-ana" style="height:66px;font-size:32px">Rövanş!</button><button class="dug y" id="s-kas" style="height:52px;font-size:20px">Kasaba</button></div>`);
    Ses.cal(kim === b || kim < 0 ? 'kazan' : 'kaybet'); if (kim === b) [0, 350, 800].forEach((t, j) => setTimeout(() => { if (simdi === 'sonuc') parilti(90 + j * 105, 150, 46, ['#FFD23F', '#E8303C', '#FFFFFF', '#2A7A50']); }, t));
    tikla('#s-ana', () => lobi(true)); tikla('#s-kas', kasaba); X = null; macNo++;
  }
  const meydanMetni = (t) => `${D.ad === 'Özge' ? 'Özgür' : 'Özge'}, sana meydan okuyorum! ${t} Geçebilir misin?`;
  async function meydan(t) {
    if (SITE && navigator.share) try { await navigator.share({ text: t + ' ' + location.origin + location.pathname }); return; } catch (e) { if (e.name === 'AbortError') return; }
    if (await kopyala(t, 'Kopyalandı. WhatsApp\'a yapıştırıp gönder.')) return; const k = pencere(`<p style="font-size:16px;margin-bottom:8px">Metni seçip kopyala:</p><textarea id="m-met" readonly></textarea><button class="dug" id="p-vaz" style="width:100%;height:50px;margin-top:10px">Kapat</button>`); $('#m-met').value = t; $('#m-met').select(); tikla('#p-vaz', k); }

  // ---- Özge'ye gelen zarf ve kart. Kartın yazısı burada; Özgür'ün sözleriyle değiştirilebilir.
  const KART = {
    ilk: { bas: 'Mutlu yıllar Özge', yazi: ['Özge,', 'bu oyun yalnız senin için yapıldı.', 'Kasabada herkesi yen, ağacını süsle.', 'İyi ki varsın.'], son: 'Özgür', res: 'kasaba', y: -58 },
    son: { bas: 'Kasabanın şampiyonu', yazi: ['Özge,', 'Noel Baba\'yı bile yendin.', 'Şampiyon artık sensin.', 'Seninle gurur duyuyorum.'], son: 'Özgür', res: 'agac', y: -66 }
  };
  // Kutu bir dokunuşla açılır: kapak kalkar, zarf içinden yükselir.
  const kutu = (w, ek) => `<span class="hkutu" style="width:${w}px;height:${w * 400 / 340}px"><i class="golge"></i>${img('kutu', w, 'height:auto')}${ek || ''}<img class="kap" src="img/kapak.webp" alt="" width="${w}" style="height:auto"></span>`;
  function hediye(sonra) {
    const w = 330, ust = Math.round(YUK * 0.5 - 200);
    goster('hediye', bg('sonuc') + `<h1 class="bas" style="top:${YUK * 0.09}px;font-size:38px">Yılbaşı hediyen geldi</h1><button id="h" class="hedi" style="top:${ust}px" aria-label="Özge'ye gelen yılbaşı hediyesini aç"><span class="isik"></span>${kutu(w, '<span class="cik"><span class="mz"><i>Ö</i></span></span>')}<span class="etik">Özge'ye<small>Özgür'den</small></span></button><p id="h-p" style="position:absolute;left:0;right:0;top:${Math.min(YUK - 60, ust + 372)}px;text-align:center;font-size:19px">Açmak için dokun</p>`);
    $('#h').addEventListener('click', async (e) => { const z = e.currentTarget; if (z.classList.contains('ac')) return; Ses.kur(); Ses.cal('sira'); z.classList.add('ac'); $('#h-p').style.opacity = 0; if (navigator.vibrate) try { navigator.vibrate(20); } catch (x) { /* titreşim yok */ }
      const R = ['#FFD23F', '#E8303C', '#FFFFFF', '#2A7A50'], az_ = az.matches; await bekle(az_ ? 50 : 420); if (simdi !== 'hediye') return; Ses.cal('kazan'); parilti(195, ust + 150, 60, R); await bekle(az_ ? 50 : 450); if (simdi !== 'hediye') return; parilti(150, ust + 110, 40, R); parilti(245, ust + 110, 40, R); await bekle(az_ ? 300 : 1150); if (simdi === 'hediye') zarf(sonra, true); }, { passive: true });
  }
  function zarf(sonra, kutudan) {
    goster('zarf', bg('sonuc') + `<h1 class="bas" style="top:${YUK * 0.1}px;font-size:36px">${kutudan ? 'İçinden bir kart çıktı' : 'Sana bir kart var'}</h1><button class="zarf${kutudan ? ' gel' : ''}" id="z" style="top:${YUK * 0.5 - 106}px" aria-label="Özge'ye gelen zarfı aç"><span class="g"></span><span class="i">Özge'ye</span><span class="k"></span><span class="m">Ö</span></button><p style="position:absolute;left:0;right:0;top:${YUK * 0.5 + 132}px;text-align:center;font-size:18px">Zarfı açmak için dokun</p>`);
    $('#z').addEventListener('click', async (e) => { const z = e.currentTarget; if (z.classList.contains('ac')) return; Ses.kur(); Ses.cal('sus'); z.classList.add('ac'); parilti(195, YUK * 0.5, 40, ['#FFD23F', '#E8303C', '#FFFFFF']); if (navigator.vibrate) try { navigator.vibrate(20); } catch (x) { /* titreşim yok */ } await bekle(az.matches ? 50 : 650); kart(sonra); }, { passive: true });
  }
  function kart(sonra, sampiyon) {
    const k = sampiyon ? KART.son : KART.ilk, h = Math.min(640, YUK - 130), rh = h - 296, ust = (YUK - 78 - h) / 2 + 4; EZGI.kart = sampiyon ? 'auld' : 'gece';
    goster('kart', bg('sonuc') + `<article class="kpost" style="top:${ust}px;height:${h}px"><div class="rs" style="height:${rh}px"><img src="img/${k.res}.webp" alt="" style="position:absolute;left:-14px;top:${k.y}px;width:350px;height:757px">${sampiyon ? img('kupa', 74, 'position:absolute;right:10px;bottom:6px') : img('noel-b', 92, 'position:absolute;left:4px;bottom:-4px')}<div class="bas" style="width:320px;top:8px;font-size:35px">${k.bas}</div></div>` +
      `<div class="el" style="position:absolute;left:24px;top:${rh + 26}px;width:196px">${k.yazi.map((x) => `<p style="margin-bottom:5px">${x}</p>`).join('')}<p style="font-size:32px;margin-top:8px;color:#A81420">${k.son}</p></div>` +
      `<div style="position:absolute;left:232px;top:${rh + 26}px;bottom:24px;width:1.5px;background:#D9BE86"></div><div class="pul" style="position:absolute;right:20px;top:${rh + 26}px"><div style="height:100%;background:#2A6A8C;display:grid;place-items:center">${img('kardan', 52)}</div></div>` +
      `<svg width="104" height="74" viewBox="0 0 104 74" aria-hidden="true" style="position:absolute;right:38px;top:${rh + 64}px;transform:rotate(-12deg);opacity:.72" fill="none" stroke="#3B2A50" stroke-width="1.6"><circle cx="34" cy="37" r="30"/><circle cx="34" cy="37" r="20"/><path d="M66 26q9-6 18 0t18 0M66 36q9-6 18 0t18 0M66 46q9-6 18 0t18 0"/><g fill="#3B2A50" stroke="none" font-family="Ale,Georgia,serif" font-weight="800" text-anchor="middle"><text x="34" y="35" font-size="11">31 ARA</text><text x="34" y="47" font-size="11">${new Date().getMonth() === 0 ? new Date().getFullYear() - 1 : new Date().getFullYear()}</text></g></svg>` +
      `<div style="position:absolute;left:242px;right:18px;top:${rh + 158}px;font-size:14px;line-height:16px">${[['Kime', 'Özge'], ['Kimden', 'Özgür']].map(([a, b]) => `<div style="border-bottom:1.5px solid #CDB27C;margin-bottom:10px;padding-bottom:1px">${a}<div class="el" style="font-size:26px;line-height:25px">${b}</div></div>`).join('')}</div></article>` +
      `<button class="dug" id="b-kapat" style="position:absolute;left:22px;right:22px;top:${YUK - 78}px;height:54px">${sonra === kasaba ? 'Kasabaya dön' : sampiyon ? 'Devam et' : 'Oyuna geç'}</button>`);
    tikla('#b-kapat', () => { D.kart = true; sakla(); sonra(); });
  }

  // ---- Ana ekrana ekleme: yalnız kendi sitesinde ve telefonda, simgeden açılmadıysa görünür.
  const SITE = document.documentElement.dataset.site === '1', uygulama = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches, telefon = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent), iPhone = !/Android/i.test(navigator.userAgent);
  let kurTeklif = null; if (SITE) addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); kurTeklif = e; });
  function kurulum(sonra) {
    const sv = (ic) => `<svg width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="#A81420" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" style="flex:none">${ic}</svg>`;
    const A = iPhone ? [[sv('<circle cx="9" cy="20" r="2.2" fill="#A81420"/><circle cx="20" cy="20" r="2.2" fill="#A81420"/><circle cx="31" cy="20" r="2.2" fill="#A81420"/>'), 'Safari\'de alttaki <b>üç noktaya</b> dokun, <b>Paylaş</b>\'ı seç. Paylaş simgesi görünüyorsa doğrudan ona dokun.'], [sv('<path d="M20 25V6M13 12l7-7 7 7M11 17H8v17h24V17h-3"/>'), 'Listeyi aşağı kaydır, <b>Ana Ekrana Ekle</b>\'ye dokun.'], [sv('<rect x="5" y="5" width="30" height="30" rx="8"/><path d="M20 13v14M13 20h14"/>'), 'Web uygulaması olarak açma seçeneği açık kalsın, <b>Ekle</b>\'ye dokun.']]
      : [[sv('<circle cx="20" cy="9" r="2.2" fill="#A81420"/><circle cx="20" cy="20" r="2.2" fill="#A81420"/><circle cx="20" cy="31" r="2.2" fill="#A81420"/>'), 'Tarayıcının <b>üç nokta</b> menüsünü aç.'], [sv('<rect x="5" y="5" width="30" height="30" rx="8"/><path d="M20 13v14M13 20h14"/>'), '<b>Ana ekrana ekle</b>\'ye dokun ve onayla.']];
    goster('kurulum', bg('sonuc') + `<div style="position:absolute;left:0;right:0;top:${YUK * 0.05 + 58}px;display:grid;justify-items:center">${kutu(132)}</div><h1 class="bas" style="top:${YUK * 0.05 - 14}px;font-size:35px">Yılbaşı hediyen hazır</h1><p style="position:absolute;left:24px;right:24px;top:${YUK * 0.05 + 38}px;text-align:center;font-size:18px">Özge, açmadan önce telefonuna ekle.</p><div class="kutu" style="position:absolute;left:18px;right:18px;top:${YUK * 0.05 + 208}px;padding:14px 16px 4px">${A.map((a) => `<div style="display:flex;gap:13px;align-items:center;margin-bottom:12px;font-size:17px;line-height:21px">${a[0]}<span>${a[1]}</span></div>`).join('')}</div><p style="position:absolute;left:30px;right:30px;top:${YUK - 166}px;text-align:center;font-size:18px;line-height:22px">Sonra bu sayfayı kapat, ana ekrandaki simgeye dokun. Hediyen orada açılacak.</p><div style="position:absolute;left:18px;right:18px;top:${YUK - 84}px;display:flex;gap:10px">${kurTeklif ? '<button class="dug" id="k-ekle" style="flex:1;height:54px">Ekle</button>' : ''}<button class="dug a" id="k-gec" style="flex:1;height:54px;font-size:20px">Eklemeden burada aç</button></div>`);
    $$('#e-kurulum b').forEach((b) => { b.style.fontWeight = 800; b.style.color = '#A81420'; });
    tikla('#k-gec', () => sonra()); tikla('#k-ekle', async () => { try { await kurTeklif.prompt(); } catch (e) { haber('Tarayıcının menüsünden ekleyebilirsin.'); } });
  }
  if (SITE) { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {})); }

  // ---- Nasıl oynanır
  function nasil(ilk) {
    const h = (n, x, y, p, kr) => `<span style="position:absolute;left:${x}px;top:${y}px;width:37px;height:37px;border-radius:8px;background:${p ? 'radial-gradient(circle,#FFE9A0,#E0A92E)' : '#2C5C48'}">${img(n, 35, 'left:1px;top:1px')}${kr ? img('kartopu', 35, 'left:1px;top:1px;opacity:.88') : ''}</span>`;
    const ok = (x, y, a) => `<svg width="36" height="18" viewBox="0 0 40 20" style="position:absolute;left:${x}px;top:${y}px;transform:rotate(${a}deg)"><path d="M3 10H30" stroke="#FFE9A8" stroke-width="5" stroke-linecap="round"/><path d="M26 2 38 10 26 18Z" fill="#FFE9A8"/></svg>`;
    const ah = Math.min(160, Math.floor((YUK - 84 - 72 - 24) / 4)), y = (ah - 28) / 2;
    const A = [['Üçünü dizin', 'Yan yana iki süsün yerini değiştir. Üç aynı süs dizilince puan alırsın.', h('geyik', 0, y - 39) + h('top', 38, y - 39) + h('hediye', 76, y - 39) + h('top', 0, y, 1) + h('kardan', 38, y) + h('top', 76, y, 1) + ok(39, y - 11, 90)],
      ['Sırayla oynanır', 'Tahta ortak. Sen iki hamle yaparsın, sonra rakip oynar. Ona kolay hamle bırakma.', img('tavsan', 66, `left:0;top:${y - 58}px`) + img('rakun', 66, `left:48px;top:${y - 8}px`) + ok(68, y - 36, 40) + ok(8, y + 26, 220)],
      ['Kar topu at', 'Dört süs dizersen bir hamle ve bir kar topu kazanırsın. Karlı süsleri rakip oynatamaz.', img('kartopu', 42, `left:4px;top:${y - 50}px`) + h('noel', 36, y - 6, 0, 1) + h('can', 74, y - 6, 0, 1) + ok(34, y - 32, 40)],
      ['Puanın birikir', 'Altı turda puanı çok olan kazanır. Kaybetsen de puanın silinmez, ağacına süs olur.', `<img src="img/agac.webp" alt="" style="left:-92px;top:-116px;width:300px;height:650px">` + img('kupa', 54, `left:60px;top:${y + 2}px`) + img('top', 30, 'left:42px;top:66px')]];
    goster('nasil', bg('duello') + `<h1 class="bas" style="top:22px">Nasıl oynanır?</h1><div style="position:absolute;left:18px;right:18px;top:82px;display:flex;flex-direction:column;gap:6px;--ah:${ah}px">${A.map((a) => `<div class="kutu adim"><div class="rs">${a[2]}</div><div><h2>${a[0]}</h2><p>${a[1]}</p></div></div>`).join('')}</div><button class="dug" id="b-tamam" style="position:absolute;left:18px;right:18px;top:${YUK - 74}px;height:50px">${ilk ? 'İlk maça başla' : 'Tamam'}</button>`);
    tikla('#b-tamam', () => { D.gordu = true; sakla(); if (ilk) macBaslat(0); else kasaba(); });
  }

  // ---- Ağaç
  function agac(yeniler) {
    const s = sev(), acik = Math.min(14, s.n), k = Math.max(-72, Math.min(0, YUK - 834)), once = D.takili; D.takili = acik; sakla();
    goster('agac', bg('agac', `top:${k - 4}px`) + `<h1 class="bas" style="top:24px">Özge'nin Ağacı</h1><div style="position:absolute;left:0;right:0;top:${YUK - 206}px;text-align:center;z-index:2"><span class="kutu" style="display:inline-block;border-radius:12px;padding:3px 14px;font-weight:800;font-size:16px">${acik === 14 ? 'Bütün süsler tamam' : `14 süsün ${acik} tanesi asıldı`}</span></div>` +
      SUS.map((x, i) => { const [a, b] = SUS_YER[i], y = b + k; return i < acik ? `<img class="sus${i >= once ? ' yeni' : ''}" src="img/${x[0]}.webp" alt="${x[1]}" width="44" height="44" style="left:${a}px;top:${y}px;animation-delay:${Math.max(0, i - once) * 0.35}s;animation-fill-mode:backwards">` : `<span class="sus bos" style="left:${a}px;top:${y}px"></span>`; }).join('') +
      `<div class="kutu" style="position:absolute;left:18px;right:18px;top:${YUK - 186}px;height:90px;display:flex;align-items:center;gap:10px;padding:8px 18px 0 10px">${img(acik < 14 ? SUS[acik][0] : 'kupa', 66, 'flex:none')}<div style="flex:1"><div style="font-weight:800;font-size:18px;margin-bottom:4px">${acik < 14 ? 'Sıradaki süs: ' + kucuk(SUS[acik][1]) : `Seviye ${s.n}`}</div><div class="cub"><i style="width:${s.yuz}%"></i></div><div style="font-size:15px;margin-top:3px">${yaz(D.toplam)} puandasın, ${yaz(s.kalan)} kaldı</div></div></div><button class="dug" id="b-don" style="position:absolute;left:18px;right:18px;top:${YUK - 86}px;height:56px">Oynamaya devam et</button>`);
    if (acik > once) { Ses.cal('sus'); setTimeout(() => { if (simdi === 'agac') for (let i = once; i < acik; i++) parilti(SUS_YER[i][0], SUS_YER[i][1] + k, 26, ['#FFD23F', '#FFF6DC', '#E8485A']); }, 800); }
    tikla('#b-don', kasaba);
  }

  // ---- Ayarlar ve yedek kodu
  function ayar() {
    const an = (id, ad, v) => `<button id="${id}" role="switch" aria-checked="${v}" style="display:flex;width:100%;justify-content:space-between;align-items:center;height:46px;font-size:18px"><span>${ad}</span><span style="width:54px;height:30px;border-radius:15px;border:2px solid var(--alt);background:${v ? '#2A7A50' : '#E6D3A8'};position:relative"><span style="position:absolute;top:2px;${v ? 'right' : 'left'}:2px;width:22px;height:22px;border-radius:50%;background:#FFFDF6"></span></span></button>`;
    goster('ayar', bg('sonuc') + `<h1 class="bas" style="top:18px">Ayarlar</h1><div class="kutu" style="position:absolute;left:18px;right:18px;top:74px;padding:6px 20px 9px"><div style="display:flex;justify-content:space-between;align-items:center;height:46px;font-size:18px"><span>Oynayan</span><span style="display:flex;gap:6px">${['Özge', 'Özgür'].map((a) => `<button class="a-ad" data-ad="${a}" aria-pressed="${D.ad === a}" style="height:36px;padding:0 14px;border-radius:12px;border:2px solid var(--alt);${D.ad === a ? 'background:#A81420;color:#FFF6E0' : 'background:#FFFDF6'}">${a}</button>`).join('')}</span></div>${an('a-ses', 'Oyun sesleri', D.ses)}${an('a-muz', 'Müzik', D.muzik)}<div style="height:1.5px;background:#D9BE86;margin:4px 0 7px"></div><h2 style="font:400 22px Lob,Georgia,serif;color:var(--red)">Yedek kodu</h2><p style="font-size:15px;line-height:19px;margin:3px 0 8px">Puanın ve süslerin bu telefonda saklanır. Kodu bir yere yazarsan telefon değişince de geri yüklersin.</p><textarea id="a-kod" readonly aria-label="Yedek kodun"></textarea><button class="dug" id="a-kop" style="width:100%;height:48px;font-size:21px;margin:6px 0 10px">Kodu kopyala</button><textarea id="a-gir" aria-label="Eski kodunu yapıştır" placeholder="Eski kodunu buraya yapıştır" autocomplete="off" autocapitalize="off" spellcheck="false"></textarea><button class="dug a" id="a-yuk" style="width:100%;height:46px;font-size:20px;margin-top:6px">Koddan geri yükle</button><p style="font-size:12px;line-height:14px;margin:8px 0 0;color:#6B4A32;text-align:center;white-space:nowrap">Piyano: Alexander Holm, Salamander, CC BY 3.0</p></div><button class="dug y" id="b-don" style="position:absolute;left:18px;right:18px;top:${YUK - 84}px;height:54px">Kasabaya dön</button>`);
    $('#a-kod').value = kodYap(); tikla('.a-ad', (b) => { D.ad = b.dataset.ad; sakla(); ayar(); }); tikla('#a-ses', () => { D.ses = !D.ses; Ses.ayar(D.ses, D.muzik); sakla(); ayar(); }); tikla('#a-muz', () => { D.muzik = !D.muzik; Ses.ayar(D.ses, D.muzik); sakla(); ayar(); });
    tikla('#a-kop', async () => { if (!await kopyala(kodYap(), 'Kod kopyalandı.')) { $('#a-kod').focus(); $('#a-kod').select(); haber('Kod seçildi, kopyala tuşuna bas.'); } });
    tikla('#a-yuk', () => { const y = kodOku($('#a-gir').value); if (!y) { Ses.cal('olmaz'); haber('Bu kod geçerli değil. Tamamını yapıştırdığından emin ol.'); return; } const k = pencere(`<p style="font-size:18px;line-height:23px;margin-bottom:14px">Kodda <b style="font-weight:800;color:var(--red)">${yaz(y.toplam)}</b> puan var. Şu anki ${yaz(D.toplam)} puanın yerine geçecek.</p><div style="display:flex;gap:10px"><button class="dug a" id="p-vaz" style="flex:1;height:52px;font-size:20px">Vazgeç</button><button class="dug" id="p-git" style="flex:1;height:52px;font-size:21px">Yükle</button></div>`); tikla('#p-vaz', k); tikla('#p-git', () => { y.ses = D.ses; y.muzik = D.muzik; y.no = D.no; y.ad = D.ad; D = y; sakla(); kasaba(); haber('İlerlemen geri yüklendi.'); }); });
    tikla('#b-don', kasaba);
  }

  // ---- Düello
  const CW = 342 / M.SUTUN, CH = 382 / M.SATIR, IX = 24, IY = 21; let macNo = 0, X = null; const el = new Map();
  function macBaslat(i, gun) {
    const tohum = gun ? [...gun].reduce((h, c) => (h * 33 + c.charCodeAt(0)) | 0, 5381) : (Date.now() ^ (D.no * 7919)) | 0, z = M.zar(tohum), zk = gun ? { kis: 1, w: 0, ky: 0 } : { kis: D.kis, w: D.r[i].w, ky: D.r[i].ky }, rk = M.rakip(i, zk); D.no++;
    D.mac = { r: i, zk, gun: gun || null, b: M.yeni(z, rk.buz), ben: 0, rak: 0, tur: 1, kim: 0, h: M.HAMLE, ek: 0, kb: 0, kr: rk.bas || 0, bas: 1, mix: 1, ip: gun ? 0 : 1, kisa: 0, z: z.t, y: (tohum * 31 + 7) | 0, enz: 0 };
    if (gun) D.gun = { t: gun, puan: 0, rak: 0 };
    sakla(); duello(true);
  }
  // Son iki turda müzik Carol of the Bells'e geçer ve hızlanır.
  const muzik = (m) => (m.canli ? (X && X.kalan <= 40 && X.bitis ? 'carol' : 'deck') : m.tur >= M.TUR_SAYISI - 1 ? 'carol' : ['deck', 'auld', 'yesil', 'deck', 'yesil', 'carol'][m.r]);
  function surdur() { D.mac.b.forEach((s) => s.forEach((x) => M.sayacKur(x.id + 1))); duello(false); }
  const kaydet = () => { if (X.m.canli) return; X.m.z = X.z.t; X.m.y = X.y.t; D.mac = X.m; sakla(); };
  function duello(yeniMac, cm) {
    macNo++; const m = cm || D.mac, r = m.canli ? { ad: oKisi(), kisa: oKisi(), res: YUZ[1 - benNo()], sure: CANLI_SN, ozel: `Dörtlü yap, ${ekiE(1 - benNo())} kar topu at.` } : M.rakip(m.r, m.zk), benRes = m.canli ? YUZ[benNo()] : 'tavsan'; if (m.ip === undefined) m.ip = m.gun ? 0 : 1; const bol = YUK - 706, ust = 10 + Math.min(16, bol * 0.12), c = Math.min(100, 84 + bol * 0.12), sy = ust + c + 38, ty = sy + 38 + Math.min(8, bol * 0.05), py = ty + 424 + Math.min(10, bol * 0.08), gh = Math.min(98, 78 + bol * 0.14);
    X = { no: macNo, m, r, z: M.zar(m.z), y: M.zar(m.y), mod: 'mesgul', sec: null, kalan: m.canli ? CANLI_SN : 0, top: ty, karlar: 0, erime: [] }; el.clear();
    goster('duello', bg('duello') + [0, 1].map((k) => `<div class="oy" id="oy${k}" style="${k ? 'right' : 'left'}:12px;top:${ust}px">${halka(c, k ? r.res : benRes, '', false, k ? r.ad : D.ad)}<div class="kutu">${k ? r.kisa : D.ad}<b id="p${k}" style="color:${k ? 'inherit' : 'var(--red)'}">${yaz(k ? m.rak : m.ben)}</b></div></div>`).join('') +
      `<svg width="80" height="92" viewBox="0 0 86 98" style="position:absolute;left:155px;top:${ust - 2}px;overflow:visible" role="img" aria-label="Kalan süre"><circle cx="43" cy="9" r="7" fill="none" stroke="#B4842F" stroke-width="4"/><rect x="37" y="13" width="12" height="9" rx="2" fill="#D9A441"/><circle cx="43" cy="56" r="38" fill="#8A5F1C"/><circle cx="43" cy="55" r="37" fill="#E3B24C"/><circle cx="43" cy="55" r="31" fill="#FFFAEC" stroke="#B4842F" stroke-width="1.5"/><circle id="yay" cx="43" cy="55" r="27" fill="none" stroke="#C4202C" stroke-width="6" stroke-linecap="round" stroke-dasharray="169.6" transform="rotate(-90 43 55)"/><text id="sn" x="43" y="66" text-anchor="middle" font-family="Ale,Georgia,serif" font-weight="800" font-size="32" fill="#A81420"></text></svg>` +
      `<div style="position:absolute;left:135px;top:${ust + 97}px;width:120px;text-align:center"><span id="tur" class="kutu" style="display:inline-block;border-radius:10px;padding:1px 10px;font-weight:800;font-size:16px"></span></div>` +
      `<button id="serit" style="position:absolute;left:62px;right:62px;top:${sy}px;height:33px;border-radius:17px;border:2px solid #E3BC6A;color:#FFF6E0;font-weight:800;font-size:17px;line-height:28px;text-align:center;white-space:nowrap"></button>` +
      `<div id="tahta" tabindex="0" role="application" aria-label="Oyun tahtası. Ok tuşlarıyla gez, boşlukla seç." style="top:${ty}px"><div id="ic"><div id="izgara">${'<i></i>'.repeat(M.SATIR * M.SUTUN)}</div><div id="taslar"></div></div></div>` +
      `<div style="position:absolute;left:18px;right:18px;top:${py}px;display:flex;gap:7px;--gh:${gh}px"><button class="guc" id="g-kar" style="flex:1.12">${img('kartopu', 40)}<b>Kar topu</b><span></span></button><button class="guc" id="g-bas" style="flex:1">${img('baston', 40)}<b>Baston</b><span></span></button><button class="guc" id="g-mix" style="flex:1">${img('dongu', 40)}<b>Karıştır</b><span></span></button><button class="guc" id="g-ip" style="flex:1">${img('fener', 40)}<b>İpucu</b><span></span></button><div style="flex:.6;display:flex;flex-direction:column;gap:8px;--gh:${(gh - 8) / 2}px"><button class="guc tek" id="g-ses" aria-label="Ses" aria-pressed="${sesVar()}">${sesSvg()}</button><button class="guc tek" id="g-cik" aria-label="Kasabaya dön"><svg width="23" height="23" viewBox="0 0 26 26" fill="none" stroke="#A81420" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M4 13 13 5l9 8M7 11v10h12V11"/></svg></button></div></div>` +
      (bol > 106 ? `<div class="kutu" id="bal" style="position:absolute;left:18px;right:18px;top:${py + gh + 16}px;height:${Math.min(66, YUK - py - gh - 36)}px;border-radius:14px;display:flex;align-items:center;gap:10px;padding:0 14px 0 8px;font-size:17px;line-height:20px">${img(r.res, 50, 'flex:none')}<span>${r.ozel}</span></div>` : `<div class="bal kutu" id="bal" style="left:22px;right:22px;max-width:none;top:${sy - 3}px;height:38px;padding:9px 6px;white-space:nowrap"><span></span></div>`));
    tasCiz(true); durum(); tahtaOlay();
    tikla('#g-kar', () => guc('kar')); tikla('#g-bas', () => guc('bas')); tikla('#g-mix', karistirBas); tikla('#g-ip', ipucuBas); tikla('#serit', () => { if (X.mod === 'son') turBitir(); }); tikla('#g-ses', sesCevir); tikla('#g-cik', () => { if (X && X.m.canli) { const k = pencere(`<p style="font-size:18px;line-height:23px;margin-bottom:14px">Maç sürüyor. Çıkarsan yarıda kalır ve skora yazılmaz.</p><div style="display:flex;gap:10px"><button class="dug" id="p-vaz" style="flex:1;height:52px;font-size:20px">Devam et</button><button class="dug a" id="p-git" style="flex:1;height:52px;font-size:20px">Çık</button></div>`); tikla('#p-vaz', k); tikla('#p-git', kasaba); return; } if (X) kaydet(); kasaba(); haber('Maçın kaydedildi, kaldığın yerden sürer.'); });
    Ses.parca(muzik(m)); if (m.canli) return; if (yeniMac) laf('bas'); if (yeniMac && r.buz && D.r[m.r].m < 2) haber('Buzlu süsler oynatılamaz. Yanında eşleşme yapınca çözülür.', 4.5); const no = macNo; setTimeout(() => { if (no === macNo) sira(); }, yeniMac ? 900 : 400);
  }
  const yerlestir = (d, r, c, sn) => { d.style.transition = sn ? `transform ${sn}s ${sn > 0.2 ? 'cubic-bezier(.4,.1,.5,1.15)' : 'ease'}` : 'none'; d.style.transform = `translate3d(${c * CW}px,${r * CH}px,0)`; };
  // Tahtayı kayıttaki haline getirir; yeni taşlar yukarıdan düşer.
  function tasCiz(ani, b) {
    b = b || X.m.b; const kap = $('#taslar'), var_ = new Set(), bosluk = Array(M.SUTUN).fill(0);
    for (let c = 0; c < M.SUTUN; c++) for (let r = 0; r < M.SATIR; r++) if (!el.has(b[r][c].id)) bosluk[c]++;
    const yeniler = [];
    for (let r = 0; r < M.SATIR; r++) for (let c = 0; c < M.SUTUN; c++) {
      const t = b[r][c]; var_.add(t.id); let d = el.get(t.id);
      if (!d) { d = document.createElement('div'); d.className = 'tas'; d.innerHTML = `<b>${img(TAS[t.t], 44, '', TAS_AD[t.t])}<img class="kr" src="img/kartopu.webp" alt=""><img class="bz" src="img/buz.webp" alt=""></b>`; kap.append(d); el.set(t.id, d); yerlestir(d, ani ? r : r - bosluk[c] - 0.4, c, 0); yeniler.push([d, r, c]); } else yerlestir(d, r, c, ani ? 0 : 0.34);
      d.classList.toggle('kar', t.k === 1 || t.k === 2); d.classList.toggle('buz', t.k === 3);
    }
    for (const [id, d] of el) if (!var_.has(id)) { d.remove(); el.delete(id); }
    if (!ani && yeniler.length) { kap.offsetWidth; yeniler.forEach(([d, r, c]) => yerlestir(d, r, c, 0.34)); }
  }
  function durum() {
    const m = X.m, s = $('#serit'); if (!s) return; $('#tur').textContent = m.canli ? 'Canlı' : `Tur ${Math.min(m.tur, M.TUR_SAYISI)} / ${M.TUR_SAYISI}`; $('#oy0').classList.toggle('on', !m.kim); $('#oy1').classList.toggle('on', !!m.kim);
    if (m.canli) { $('#oy1').classList.add('on'); const f = m.ben - m.rak, y = m.ben + m.rak ? Math.max(8, Math.min(92, m.ben / (m.ben + m.rak) * 100)) : 50, R = [['#C4202C', '#8E0F1A'], ['#2A5FB0', '#173A74']], b = benNo(); s.style.background = `linear-gradient(90deg,${R[b][0]} ${y}%,${R[1 - b][0]} ${y}%)`; s.textContent = X.sec === 'bas' ? 'Kırılacak süse dokun' : C && !oBurada() ? `${ekiNin(1 - b)} bağlantısı bekleniyor` : !f ? 'Başa baş' : f > 0 ? `${yaz(f)} öndesin` : `${oKisi()} ${yaz(-f)} önde`; s.style.textShadow = '0 1px 3px rgba(20,10,30,.85),0 0 6px rgba(20,10,30,.6)'; }
    else s.style.background = X.mod === 'son' ? 'linear-gradient(#2A6FB8,#174A82)' : m.kim ? 'linear-gradient(#2A7A50,#17482F)' : 'linear-gradient(#C4202C,#8E0F1A)';
    if (!m.canli) s.textContent = X.sec === 'kar' ? 'Karlanacak yere dokun' : X.sec === 'bas' ? 'Kırılacak süse dokun' : X.mod === 'son' ? 'Kar topu at ya da turu bitir' : m.kim ? `Sıra ${r_eki(X.r.kisa)}` : `Sıra sende, ${m.h} hamlen var`;
    const benim = !m.kim && (X.mod === 'oyna' || X.mod === 'son' || (m.canli && X.bitis && !X.bitti)), k = $('#g-kar'), b = $('#g-bas'), x = $('#g-mix');
    $('#g-ip').disabled = !benim || X.mod === 'son' || !m.ip; $('#g-ip span').textContent = m.ip ? '1 kez' : m.gun ? 'Bugün yok' : 'Bitti'; k.disabled = !benim || !m.kb; b.disabled = !benim || X.mod === 'son' || !m.bas; x.disabled = !benim || X.mod === 'son' || !m.mix;
    $('span', k).textContent = m.kb ? `${m.kb} hazır` : 'Dörtlü yap'; $('span', b).textContent = m.bas ? '1 kez' : 'Bitti'; $('span', x).textContent = m.mix ? '1 kez' : 'Bitti';
    k.classList.toggle('v', m.kb > 0); k.classList.toggle('sec', X.sec === 'kar'); b.classList.toggle('sec', X.sec === 'bas');
  }
  const r_eki = (ad) => ({ Zemheri: 'Zemheri\'de', Ayaz: 'Ayaz\'da', Kıvılcım: 'Kıvılcım\'da', Boran: 'Boran\'da', Gölge: 'Gölge\'de', 'Noel Baba': 'Noel Baba\'da' })[ad];
  let lafS = 0; function laf(k) { const b = $('#bal'); if (!b || X.m.canli) return; $('span', b).textContent = LAF[X.m.r][k].replace('{ad}', D.ad); b.classList.add('ac'); clearTimeout(lafS); lafS = setTimeout(() => b.classList.remove('ac'), 1900); }
  function ucan(t, x, y, b) { const d = document.createElement('div'); d.className = 'uc'; d.textContent = t; d.style.cssText = `left:${Math.min(320, Math.max(70, x))}px;top:${y}px;font-size:${b || 34}px`; $('.ekr').append(d); setTimeout(() => d.remove(), 1200); }
  const orta = (h) => { let x = 0, y = 0; h.forEach((i) => { x += (i % M.SUTUN) + 0.5; y += ((i / M.SUTUN) | 0) + 0.5; }); return [IX + (x / h.length) * CW, X.top + IY + (y / h.length) * CH]; };
  const RENK = [['#E8303C', '#FFD23F'], ['#FFFFFF', '#1F5FA8'], ['#E8303C', '#FFFFFF'], ['#C08040', '#FFE2B0'], ['#2A5FB0', '#E8303C'], ['#FFD23F', '#FFF3B0']];
  let puanS = {}; function puanYaz(k, hedef) { const e = $('#p' + k); if (!e) return; const b = +(e.dataset.v || (k ? X.m.rak : X.m.ben)), t0 = performance.now(); clearInterval(puanS[k]); e.dataset.v = hedef; puanS[k] = setInterval(() => { const t = Math.min(1, (performance.now() - t0) / 450); e.textContent = yaz(b + (hedef - b) * t); if (t === 1) clearInterval(puanS[k]); }, 33); }

  // Çözülen adımları gösterir ve puanı oyuncuya yazar (canlı maçta kar eriyince de kullanılır).
  async function cozGoster(adim) {
    const no = macNo, m = X.m, hc = $$('#izgara i');
    for (const a of adim) {
      a.g.forEach((x) => { x.h.forEach((i) => hc[i].classList.add('p')); x.id.forEach((i) => { const d = el.get(i); if (d) d.classList.add('pat'); }); const [ox, oy] = orta(x.h); ucan('+' + yaz(x.puan), ox, oy); parilti(ox, oy, x.n * 7, RENK[x.t]); }); Ses.cal(a.ek ? 'dort' : 'pat', a.zincir);
      m.ben += a.puan; m.kb = Math.min(3, m.kb + a.kar); puanYaz(0, m.ben); await bekle(230); if (no !== macNo) return; hc.forEach((i) => i.classList.remove('p')); tasCiz(false, a.b); await bekle(300); if (no !== macNo) return;
    }
    if (m.canli) canliYolla();
  }
  async function oynat(p, q) {
    const no = macNo, m = X.m, kim = m.kim, r = X.r, eski = M.kopya(m.b), hz = m.canli ? 0.72 : 1, da = el.get(m.b[p[0]][p[1]].id), db = el.get(m.b[q[0]][q[1]].id);
    X.mod = 'mesgul'; ipucuSil(true); Ses.cal('kay'); yerlestir(da, q[0], q[1], 0.18); yerlestir(db, p[0], p[1], 0.18); await bekle(200 * hz); if (no !== macNo) return;
    const adim = M.oyna(m.b, p, q, X.z, kim ? r.iki : undefined), t = M.topla(adim); let g = kim ? m.rak : m.ben;
    let onceki = eski; M.degis(onceki, p, q);
    for (const a of adim) {
      if (a.cozulen.length) { Ses.cal('kir'); onceki.forEach((x, y) => x.forEach((t, k) => { if (a.cozulen.includes(t.id)) { const [bx, by] = orta([y * M.SUTUN + k]); parilti(bx, by, 14, ['#DFF4FF', '#9AD4F2']); const d = el.get(t.id); if (d) d.classList.remove('buz'); } })); } onceki = a.b;
      const hc = $$('#izgara i'); a.g.forEach((x) => { x.h.forEach((i) => hc[i].classList.add('p')); x.id.forEach((i) => { const d = el.get(i); if (d) d.classList.add('pat'); }); const [ox, oy] = orta(x.h); ucan('+' + yaz(x.puan), ox, oy, x.n >= 4 ? 42 : 34); parilti(ox, oy, x.n * 7, RENK[x.t]); });
      Ses.cal(a.ek ? 'dort' : 'pat', a.zincir); if (a.ek && navigator.vibrate) try { navigator.vibrate(30); } catch (e) { /* titreşim yok */ }
      g += a.puan; puanYaz(kim, g); if (m.canli) { m.ben = g; canliYolla(); durum(); } await bekle(330 * hz); if (no !== macNo) return; hc.forEach((i) => i.classList.remove('p')); tasCiz(false, a.b); await bekle(380 * hz); if (no !== macNo) return;
    }
    if (kim) m.rak = g; else { m.ben = g; m.enz = Math.max(m.enz, adim.length); }
    m.h--; if (t.kar) { if (kim) m.kr = Math.min(3, m.kr + t.kar); else m.kb = Math.min(3, m.kb + t.kar); }
    if (m.canli) { if (t.ek) ucan('Kar topu!', 195, X.top + 60, 34); if (!M.hamleler(m.b).length) { canliAc3(); await bekle(350); if (no !== macNo) return; } X.mod = 'oyna'; durum(); return; }
    const ekHamle = t.ek && m.ek < M.EK_SINIR; if (ekHamle) { m.h++; m.ek++; }
    if (kim && r.cal !== undefined) { const c = Math.min(m.ben, 200 * t.g.filter((x) => x.t === r.cal).length); if (c) { m.ben -= c; m.rak += c; puanYaz(0, m.ben); puanYaz(1, m.rak); ucan(`${r.kisa} ${yaz(c)} puan çaldı`, 195, X.top + 90, 26); } }
    if (kim && t.ek && m.r === 2) m.kisa = 5;
    if (t.ek) ucan(ekHamle ? 'Bir hamle daha' : 'Kar topu!', 195, X.top + 60, 34);
    if (kim) { if (t.puan >= 700) laf('iyi'); } else if (t.puan >= 900) laf('kotu');
    if (!M.hamleler(m.b).length) { if (!M.karErit(m.b) || !M.hamleler(m.b).length) { M.karistir(m.b, X.z); haber('Hamle kalmadı, süsler karıştı.'); } tasCiz(false); await bekle(450); if (no !== macNo) return; }
    kaydet(); sira();
  }
  async function sira() {
    const no = macNo, m = X.m; X.sec = null; hedefSil();
    if (m.tur > M.TUR_SAYISI) return bitir();
    if (!M.hamleler(m.b).length) { if (!M.karErit(m.b) || !M.hamleler(m.b).length) M.karistir(m.b, X.z); tasCiz(false); }
    if (!m.kim) {
      if (m.h > 0) { X.mod = 'oyna'; X.sure = X.r.sure - m.kisa; m.kisa = 0; X.kalan = X.sure; X.bos = 0; Ses.cal('sira'); durum(); return; }
      if (m.kb) { X.mod = 'son'; X.sure = X.kalan = 12; durum(); return; }
      return turBitir();
    }
    X.mod = 'rakip'; durum();
    if (m.h > 0) {
      await bekle(X.r.bekle * (0.8 + Math.random() * 0.5)); if (no !== macNo) return; const h = M.rakipHamle(m.b, X.r, m.h === 1, X.y, m.tur >= M.TUR_SAYISI - 1); if (!h) { m.h = 0; return sira(); }
      await parmak(h[0], h[1]); if (no !== macNo) return; return oynat(h[0], h[1]);
    }
    if (M.karErit(m.b)) tasCiz(false);
    if (m.kr && X.y() < X.r.kar) { const h = M.karHedef(m.b, X.y); if (h) { m.kr--; laf('kar'); await bekle(500); if (no !== macNo) return; await karAt(h[0], h[1], 310, 60); if (no !== macNo) return; } }
    m.kim = 0; m.h = M.HAMLE; m.ek = 0; m.tur++; kaydet(); await bekle(350); if (no !== macNo) return;
    if (m.tur <= M.TUR_SAYISI) Ses.parca(muzik(m)); if (m.tur === M.TUR_SAYISI - 1) ucan('Son iki tur!', 195, X.top + 130, 40); else if (m.tur === M.TUR_SAYISI) ucan('Son tur!', 195, X.top + 130, 44); sira();
  }
  function turBitir() { const m = X.m; X.mod = 'mesgul'; ipucuSil(true); m.kim = 1; m.h = M.HAMLE; m.ek = 0; kaydetVeSira(); }
  async function kaydetVeSira() { const no = macNo, m = X.m, benKar = X.atildi; X.atildi = false; // rakibin karı turun sonunda erir, seninki onun turu boyunca kalır
    m.b.forEach((s) => s.forEach((x) => { if (x.k === 1) x.k = 0; else if (x.k === 2) x.k = 1; })); tasCiz(false); kaydet(); await bekle(benKar ? 250 : 150); if (no === macNo) sira(); }
  async function parmak(p, q) {
    const no = macNo, d = document.createElement('div'), yer = (h) => `translate(${IX + (h[1] + 0.55) * CW}px,${X.top + IY + (h[0] + 0.45) * CH}px)`; d.style.cssText = 'position:absolute;left:0;top:0;z-index:7;pointer-events:none;transition:transform .42s ease;transform:translate(300px,60px)'; d.innerHTML = img(X.r.res, 44); $('.ekr').append(d); d.offsetWidth; d.style.transform = yer(p);
    const hiz = X.m.r === 2 ? 260 : 440; d.style.transitionDuration = hiz / 1000 + 's'; await bekle(hiz + 60); if (no !== macNo) return; d.style.transitionDuration = '.18s'; d.style.transform = yer(q); setTimeout(() => d.remove(), 420);
  }
  async function karAt(r, c, x, y, deger) {
    const no = macNo, h = M.karAlani(r, c), d = document.createElement('div'), hx = IX + (h[1][1] + 0.5) * CW, hy = X.top + IY + (h[1][0] + 0.5) * CH; d.style.cssText = 'position:absolute;left:0;top:0;z-index:9;pointer-events:none'; d.innerHTML = img('kartopu', 74, 'margin:-37px'); $('.ekr').append(d); Ses.cal('kar');
    d.animate([{ transform: `translate(${x}px,${y}px) scale(.7)` }, { transform: `translate(${(x + hx) / 2}px,${Math.min(y, hy) - 60}px) scale(1.5) rotate(180deg)`, easing: 'ease-in' }, { transform: `translate(${hx}px,${hy}px) scale(1) rotate(320deg)` }], { duration: az.matches ? 1 : 420, fill: 'forwards' });
    await bekle(400); d.remove(); if (no !== macNo) return; h.forEach(([a, b]) => { if (X.m.b[a][b].k !== 3) X.m.b[a][b].k = deger || 1; }); parilti(hx, hy, 34, ['#FFFFFF', '#DCEBFA']); tasCiz(false); kaydet(); await bekle(260);
  }

  // ---- Oyuncunun dokunuşları
  function guc(k) { const m = X.m; if (m.canli && k === 'kar') return canliKarAt(); if (m.kim || (X.mod !== 'oyna' && X.mod !== 'son')) return; X.sec = X.sec === k ? null : k; secSil(); durum(); }
  // Maçta bir kez: en çok puan getiren hamle, hamle yapılana kadar yanıp söner.
  function ipucuBas() { const m = X.m; if (X.mod !== 'oyna' || !m.ip) return; const h = M.enPuanli(m.b); if (!h) return; m.ip = 0; X.sec = null; secSil(); ipucuSil(true); X.ipk = h; h.forEach(([a, b]) => el.get(m.b[a][b].id).classList.add('ipu')); kaydet(); durum(); }
  async function karistirBas() { const m = X.m; if (X.mod !== 'oyna' || !m.mix) return; const no = macNo; m.mix = 0; ipucuSil(true); X.mod = 'mesgul'; X.sec = null; Ses.cal('kay'); M.karistir(m.b, X.z); tasCiz(false); await bekle(450); if (no !== macNo) return; kaydet(); X.mod = 'oyna'; durum(); }
  async function kir(r, c) {
    const m = X.m, no = macNo, t = m.b[r][c]; if (t.k) { t.k = 0; } m.bas = 0; ipucuSil(true); X.mod = 'mesgul'; X.sec = null; durum(); Ses.cal('kir'); const i = r * M.SUTUN + c, [x, y] = orta([i]); el.get(t.id).classList.add('pat'); parilti(x, y, 24, RENK[t.t]); ucan('+100', x, y); m.ben += 100; puanYaz(0, m.ben); await bekle(320); if (no !== macNo) return;
    for (let k = r; k > 0; k--) m.b[k][c] = m.b[k - 1][c]; const u = M.yeni(X.z)[0][c]; m.b[0][c] = u; tasCiz(false); await bekle(370); if (no !== macNo) return;
    for (const a of M.coz(m.b, X.z)) { a.g.forEach((g) => { g.id.forEach((q) => { const d = el.get(q); if (d) d.classList.add('pat'); }); const [ox, oy] = orta(g.h); ucan('+' + yaz(g.puan), ox, oy); parilti(ox, oy, 22, RENK[g.t]); }); Ses.cal(a.ek ? 'dort' : 'pat', a.zincir); m.ben += a.puan; m.kb = Math.min(3, m.kb + a.kar); puanYaz(0, m.ben); await bekle(330); if (no !== macNo) return; tasCiz(false, a.b); await bekle(380); if (no !== macNo) return; }
    if (!M.hamleler(m.b).length) { M.karistir(m.b, X.z); tasCiz(false); } kaydet(); X.mod = 'oyna'; durum();
  }
  let sec = null, imlec = null; const hucre = (r, c) => $$('#izgara i')[r * M.SUTUN + c], secSil = () => { sec = null; $$('#izgara .s').forEach((x) => x.classList.remove('s')); }, hedefSil = () => $$('#izgara .h').forEach((x) => x.classList.remove('h'));
  const ipucuSil = (hep) => { if (hep) X.ipk = null; if (!X.ipk) $$('.tas.ipu').forEach((x) => x.classList.remove('ipu')); };
  async function dokun(r, c) {
    const m = X.m; if (m.kim) return; X.bos = 0; ipucuSil();
    if (X.sec === 'kar' && m.kb && (X.mod === 'oyna' || X.mod === 'son')) { ipucuSil(true); const onceki = X.mod, no = macNo; m.kb--; X.atildi = true; X.sec = null; X.mod = 'mesgul'; durum(); await karAt(r, c, 80, 60, 2); if (no !== macNo) return; if (onceki === 'son' && !m.kb) return turBitir(); if (!M.hamleler(m.b).length && onceki === 'oyna') m.h = 0; X.mod = onceki; if (!m.h && onceki === 'oyna') return sira(); durum(); return; }
    if (X.sec === 'bas' && X.mod === 'oyna' && m.bas) return kir(r, c);
    if (X.mod !== 'oyna') return;
    if (m.b[r][c].k) { salla(r, c); if (m.b[r][c].k === 3) haber('Bu süs buzlu. Yanında eşleşme yapınca çözülür.'); return; }
    if (sec && Math.abs(sec[0] - r) + Math.abs(sec[1] - c) === 1) return dene(sec, [r, c]);
    const ayni = sec && sec[0] === r && sec[1] === c; secSil(); if (!ayni) { sec = [r, c]; hucre(r, c).classList.add('s'); Ses.cal('sec'); }
  }
  const salla = (r, c) => { const d = el.get(X.m.b[r][c].id); d.classList.remove('olmaz'); d.offsetWidth; d.classList.add('olmaz'); Ses.cal('olmaz'); };
  async function dene(p, q) {
    if (X.mod !== 'oyna' || q[0] < 0 || q[1] < 0 || q[0] >= M.SATIR || q[1] >= M.SUTUN) return; secSil(); ipucuSil(); X.bos = 0;
    if (M.gecerli(X.m.b, p, q)) return oynat(p, q);
    const no = macNo, a = el.get(X.m.b[p[0]][p[1]].id), b = el.get(X.m.b[q[0]][q[1]].id); if (X.m.b[p[0]][p[1]].k || X.m.b[q[0]][q[1]].k) { const y = X.m.b[p[0]][p[1]].k ? p : q; salla(...y); if (X.m.b[y[0]][y[1]].k === 3) haber('Bu süs buzlu. Yanında eşleşme yapınca çözülür.'); return; }
    X.mod = 'mesgul'; Ses.cal('olmaz'); yerlestir(a, ...q, 0.13); yerlestir(b, ...p, 0.13); await bekle(150); yerlestir(a, ...p, 0.13); yerlestir(b, ...q, 0.13); await bekle(150); if (no === macNo && X.mod === 'mesgul') X.mod = 'oyna';
  }
  function tahtaOlay() {
    const t = $('#tahta'), bul = (e) => { const k = $('#ic').getBoundingClientRect(), c = Math.floor((e.clientX - k.left) / k.width * M.SUTUN), r = Math.floor((e.clientY - k.top) / k.height * M.SATIR); return r >= 0 && c >= 0 && r < M.SATIR && c < M.SUTUN ? [r, c] : null; }; let bas = null; sec = null; imlec = null;
    t.addEventListener('pointerdown', (e) => { Ses.kur(); const h = bul(e); if (!h) return; bas = { h, x: e.clientX, y: e.clientY, id: e.pointerId }; if (X.sec === 'kar') { hedefSil(); M.karAlani(...h).forEach(([a, b]) => hucre(a, b).classList.add('h')); } });
    t.addEventListener('pointermove', (e) => { if (!bas || bas.id !== e.pointerId) return; if (X.sec) { const h = bul(e); if (h && X.sec === 'kar') { bas.h = h; hedefSil(); M.karAlani(...h).forEach(([a, b]) => hucre(a, b).classList.add('h')); } return; } const dx = e.clientX - bas.x, dy = e.clientY - bas.y; if (Math.max(Math.abs(dx), Math.abs(dy)) > 15 * OLC) { const p = bas.h, q = Math.abs(dx) > Math.abs(dy) ? [p[0], p[1] + Math.sign(dx)] : [p[0] + Math.sign(dy), p[1]]; bas = null; dene(p, q); } });
    t.addEventListener('pointerup', (e) => { if (bas && bas.id === e.pointerId) { const h = bas.h; bas = null; hedefSil(); dokun(...h); } }); t.addEventListener('pointercancel', () => { bas = null; hedefSil(); });
    t.addEventListener('keydown', (e) => { const d = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key]; if (d) { e.preventDefault(); imlec = imlec ? [Math.min(M.SATIR - 1, Math.max(0, imlec[0] + d[0])), Math.min(M.SUTUN - 1, Math.max(0, imlec[1] + d[1]))] : [3, 3]; hedefSil(); hucre(...imlec).classList.add('h'); } else if ((e.key === ' ' || e.key === 'Enter') && imlec) { e.preventDefault(); Ses.kur(); dokun(...imlec); } });
  }
  // Süre yalnız sıra sendeyken ve ekran açıkken işler. Canlı maçta ise gerçek saate bağlıdır, durmaz.
  setInterval(() => {
    if (!X || simdi !== 'duello' || X.no !== macNo) return; const s = $('#sn'), y = $('#yay'); if (!s) return;
    if (X.m.canli) {
      if (!X.bitis || X.bitti) { s.textContent = X.bitti ? 0 : CANLI_SN; return; } const once = Math.ceil(X.kalan); X.kalan = Math.max(0, (X.bitis - Date.now()) / 1000); const sn = Math.ceil(X.kalan); s.textContent = sn; y.style.strokeDashoffset = 169.6 * (1 - X.kalan / X.sure);
      if (sn !== once) { if (sn <= 10 && sn > 0) Ses.cal('son'); if (once > 40 && sn <= 40) Ses.parca('carol'); if (once > 30 && sn <= 30) ucan('Son 30 saniye!', 195, X.top + 120, 40); if (X.mod === 'oyna') durum(); }
      if (X.mod === 'oyna') { if (X.kalan <= 0) canliBitir(); else canliAdim(); } return;
    }
    if ((X.mod === 'oyna' || X.mod === 'son') && !document.hidden && !$('.perde')) {
      const once = Math.ceil(X.kalan); X.kalan -= 0.1; X.bos += 0.1; const sn = Math.max(0, Math.ceil(X.kalan)); if (sn !== once && sn <= 5 && sn > 0) Ses.cal('son'); s.textContent = sn; y.style.strokeDashoffset = 169.6 * (1 - Math.max(0, X.kalan / X.sure)); y.style.opacity = 1;
      if (X.mod === 'oyna' && X.m.r === 0 && !X.m.gun && X.bos > 12 && !$('.tas.ipu') && !X.sec) { const h = M.hamleler(X.m.b)[0]; if (h) h.forEach(([a, b]) => el.get(X.m.b[a][b].id).classList.add('ipu')); }
      if (X.kalan <= 0) { if (X.mod === 'son') turBitir(); else { X.mod = 'mesgul'; secSil(); ipucuSil(true); X.m.h--; ucan('Süre doldu', 195, X.top + 120, 36); Ses.cal('olmaz'); kaydet(); const no = macNo; setTimeout(() => { if (no === macNo) sira(); }, 700); } }
    } else if (X.mod === 'rakip') { s.textContent = '…'; y.style.opacity = 0; }
  }, 100);

  // ---- Maç sonu
  function bitir() {
    const m = X.m, r = X.r, i = m.r, fark = m.ben - m.rak, kazandi = fark > 0, x = D.r[i], once = sev(), kisi = m.zk ? m.zk.kis : 1, odul = kazandi ? 1000 * kisi : 0, ilk = kazandi && !x.g, rekor = m.ben > x.en && x.m > 0;
    x.m++; if (kazandi) { x.g++; if (!m.gun) { x.y = Math.max(x.y, M.yildiz(fark)); x.w++; x.ky = 0; } } else if (fark < 0 && !m.gun) x.ky++; x.en = Math.max(x.en, m.ben); D.toplam += m.ben + odul; if (m.gun) D.gun = { t: m.gun, puan: m.ben, rak: m.rak };
    const taci = ilk && i === 5; let acilan = null, kisAcildi = false; if (kazandi && !m.gun && x.k < D.kis) { x.k = D.kis; if (i === 5) { yeniKis(D); kisAcildi = true; } else if (i === D.acik) { D.acik++; acilan = M.RAKIP[D.acik]; } } D.mac = null; sakla(); const s = sev(), sus = Math.min(14, s.n) - Math.min(14, once.n), yeniSus = sus > 0;
    const bas = kazandi ? (fark < 600 ? 'Kıl payı kazandın!' : `Kazandın ${D.ad}!`) : fark === 0 ? 'Berabere' : fark > -600 ? 'Kıl payı!' : 'Bu sefer olmadı', alt = kazandi ? `${r.kisa} ${yaz(fark)} puan geride kaldı` : fark === 0 ? 'Bir rövanş çözer' : `${r.kisa} ${yaz(-fark)} puanla kaçtı`, k = Math.min(1, (YUK - 330) / 514), yy = 128, by = Math.max(150, YUK - 844 + 208), py = yy + by + 8, b = by / 208;
    goster('sonuc', bg('sonuc', `top:${-4 - (1 - b) * 150}px`) + `<h1 class="bas" style="top:20px;font-size:${bas.length > 13 ? 37 : 44}px">${bas}</h1><div style="position:absolute;left:0;right:0;top:80px;text-align:center"><span class="kutu" style="display:inline-block;border-radius:12px;padding:5px 16px;font-weight:800;font-size:17px">${alt}</span></div>` +
      img(kazandi ? 'tavsan' : i === 4 ? 'rakungul' : r.res, 212 * b, `position:absolute;left:${195 - 106 * b}px;top:${yy}px`) + img('kupa', 92 * b, `position:absolute;left:${195 + 62 * b}px;top:${yy + 112 * b}px;transform:rotate(10deg)`) + img(kazandi ? r.res : 'hirs', 112 * b, `position:absolute;left:${36}px;top:${yy + 104 * b}px`) +
      `<div class="kutu" style="position:absolute;left:18px;right:18px;top:${py}px;padding:12px 20px 13px"><div style="display:grid;grid-template-columns:1fr auto 1fr;align-items:center;text-align:center"><div><div style="font-size:15px">${D.ad}</div><div style="font-weight:800;font-size:31px;line-height:33px;color:var(--red)">${yaz(m.ben)}</div></div><div>${kazandi ? yildiz(M.yildiz(fark)) : '<span style="font:400 20px Lob,Georgia,serif;color:#8A5F1C">karşı</span>'}</div><div><div style="font-size:15px">${r.kisa}</div><div style="font-weight:800;font-size:31px;line-height:33px">${yaz(m.rak)}</div></div></div><div style="height:1.5px;background:#D9BE86;margin:8px 0"></div><div style="display:flex;justify-content:space-between;align-items:baseline;font-size:17px"><span>Toplam puanın</span><span id="s-top" style="font-weight:800;font-size:23px;color:var(--red)">${yaz(D.toplam)}</span></div><div style="font-size:15px;color:var(--yes);margin-bottom:5px">${yaz(m.ben)} puan eklendi${odul ? `, galibiyet ödülü ${yaz(odul)}` : ', kaybetsen de silinmez'}</div><div class="cub"><i id="s-cub" style="width:${s.n > once.n ? 0 : once.yuz}%"></i></div><div style="font-size:15px;margin-top:4px">${yeniSus ? `<b style="font-weight:800;color:var(--red)">${sus > 1 ? `${sus} yeni süs kazandın` : `Yeni süs kazandın: ${kucuk(SUS[Math.min(14, s.n) - 1][1])}`}</b>` : kisAcildi ? `<b style="font-weight:800;color:var(--red)">${D.kis}. Kış açıldı, rakipler güçlendi</b>` : acilan ? `<b style="font-weight:800;color:var(--red)">Yeni rakip: ${acilan.ad}</b>` : rekor ? `<b style="font-weight:800;color:var(--red)">${r.kisa} karşısında yeni rekorun</b>` : `Seviye ${s.n + 1} için ${yaz(s.kalan)} puan kaldı`}</div></div>` +
      `<div style="position:absolute;left:18px;right:18px;top:${YUK - 158}px;display:flex;flex-direction:column;gap:12px"><button class="dug" id="s-ana" style="height:66px;font-size:32px">${taci ? 'Sana bir kart geldi' : kisAcildi ? `${D.kis}. Kış başlıyor` : m.gun ? 'Meydan oku' : yeniSus ? 'Ağaca as' : acilan ? `Sıradaki: ${acilan.kisa}` : kazandi ? 'Tekrar oyna' : 'Rövanş!'}</button><div style="display:flex;gap:10px"><button class="dug a" id="s-iki" style="flex:1;height:52px;font-size:20px">${yeniSus && acilan ? `Sıradaki: ${acilan.kisa}` : yeniSus || m.gun ? (m.gun && !yeniSus ? 'Ağacın' : m.gun ? 'Ağaca as' : 'Rövanş') : 'Meydan oku'}</button><button class="dug y" id="s-kas" style="width:112px;height:52px;font-size:20px">Kasaba</button></div></div>`);

    Ses.cal(kazandi ? 'kazan' : 'kaybet'); if (kazandi) [0, 350, 800].forEach((t, j) => setTimeout(() => { if (simdi === 'sonuc') parilti(90 + j * 105, 150, 46, ['#FFD23F', '#E8303C', '#FFFFFF', '#2A7A50']); }, t)); setTimeout(() => { const c = $('#s-cub'); if (c) c.style.width = s.yuz + '%'; }, 500);
    const met = meydanMetni(m.gun ? `Günün düellosunda ${yaz(m.ben)} puan yaptım.` : `${r.ad} karşısında ${yaz(m.ben)} puan yaptım.`);
    tikla('#s-ana', () => (taci ? kart(yeniSus ? agac : kasaba, true) : kisAcildi ? kasaba() : m.gun ? meydan(met) : yeniSus ? agac() : acilan ? hazirlik(D.acik) : macBaslat(i))); tikla('#s-iki', () => (yeniSus && acilan ? hazirlik(D.acik) : m.gun ? agac() : yeniSus ? macBaslat(i) : meydan(met))); tikla('#s-kas', kasaba); X = null; macNo++;
  }

  // ---- Açılış
  boyut(); Ses.ayar(D.ses, D.muzik);
  let olcu = 0; addEventListener('resize', () => { clearTimeout(olcu); olcu = setTimeout(() => { const e = YUK, a = document.activeElement; if (a && a.tagName === 'TEXTAREA') return; boyut(); if (Math.abs(e - YUK) < 2) return; if (simdi === 'lobi') lobi(C && C.hazir); else if (simdi === 'duello' && X && !X.m.canli && X.mod !== 'mesgul' && X.mod !== 'rakip') { kaydet(); surdur(); } else if (simdi === 'kasaba') kasaba(); else if (simdi === 'agac') agac(); }, 180); });
  document.addEventListener('visibilitychange', () => { Ses.uyu(document.hidden); if (document.hidden) sakla(); });
  document.addEventListener('contextmenu', (e) => { if (e.target.tagName !== 'TEXTAREA') e.preventDefault(); });
  const RES = [...TAS, ...'kartopu buz baston dongu fener top2 kupa celenk tavsan hirs rakun rakungul civil cuce-b penguen-b geyik-b noel-b tahta6 ozgur kutu kapak kasaba duello sonuc agac'.split(' ')]; let yuklenen = 0;
  Promise.all(RES.map((n) => new Promise((t) => { const i = new Image(); i.onload = i.onerror = () => { yuklenen++; $('#yuz').style.width = 4 + 96 * yuklenen / RES.length + '%'; t(); }; i.src = `img/${n}.webp`; }))).then(() => (document.fonts ? Promise.race([Promise.all(['400 24px Lob', '700 16px Ale', '800 16px Ale', '400 25px Cav'].map((f) => document.fonts.load(f, 'Aaçğış').catch(() => 0))), bekle(8000)]) : 0)).then(() => { const ac = () => (D.gordu ? kasaba() : nasil(true)); const basla = () => { if (D.kart) ac(); else hediye(ac); }; if (SITE && telefon && !uygulama) kurulum(basla); else basla(); const y = $('#yukle'); y.style.opacity = 0; setTimeout(() => y.remove(), 420); });
  requestAnimationFrame(ciz);
  window.__oyun = { get D() { return D; }, get X() { return X; }, kodYap, kodOku };
}
