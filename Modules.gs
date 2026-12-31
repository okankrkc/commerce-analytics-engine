/**
 * Commerce Analytics Engine / Ek modüller: Trendyol, Ürün Analiz, Yönetmelik Uyumu, Kategori Planlama, Özel Günler, Kategori Optimizasyonu, Feed
 * DASH_EK: modülün ihtiyaç duyduğu ek veriyi okur (Google servisleri). DASH_MODUL2: saf hesap.
 */
/** Kârlılık sistemindeki Trendyol sipariş saatleri 3 saat ileri kayıtlı; geri alınıp aralık gerçek İstanbul gününe göre süzülür */
function dashTy_(bas, bit) {
  var e = panelVerisi(bas, dashGunEkle_(bit, 1)); if (e.kapsamMin) e.kapsamMin -= 108e5;
  e.siparisler = e.siparisler.filter(function (s) { s.t -= 108e5; var g = new Date(s.t + 108e5).toISOString().slice(0, 10); return g >= bas && g <= bit; }); return e;
}
var DASH_EK = {
  // Trendyol siparişleri ve net kârı mevcut kârlılık sisteminden gelir; burada yeniden hesaplanmaz
  trendyol: function (ar) { return dashTy_(ar.obas, ar.bit); },
  trendyolurun: function (ar) { return panelVerisi(ar.bas, ar.bit); },
  trendyolsiparis: function (ar) {
    var e = dashTy_(ar.bas, ar.bit), k = {}, sh = tablo_().getSheetByName(SAYFA.SIPARIS), n = sh.getLastRow() - 1;
    if (n > 0) sh.getRange(2, 2, n, 12).getValues().forEach(function (r) { k[String(r[0])] = r[11]; }); e.kargo = k; return e;   // B: sipariş no, M: kargo kaynağı
  },
  urunanaliz: function (ar) {
    if (typeof AnalyticsData === 'undefined') throw new Error('GA4 bağlı değil.');
    var dun = dashGunEkle_(dashBugun_(), -1), bit = ar.bit > dun ? dun : ar.bit, bas = ar.bas > bit ? bit : ar.bas;
    var r = AnalyticsData.Properties.runReport({ dateRanges: [{ startDate: bas, endDate: bit }], dimensions: [{ name: 'itemId' }, { name: 'itemName' }], metrics: [{ name: 'itemsViewed' }, { name: 'itemsAddedToCart' }], orderBys: [{ metric: { metricName: 'itemsViewed' }, desc: true }], limit: 10000 }, 'properties/' + dashAyar_('GA4_PROPERTY'));
    return { bas: bas, bit: bit, l: (r.rows || []).map(function (x) { return [x.dimensionValues[0].value, x.dimensionValues[1].value, Number(x.metricValues[0].value), Number(x.metricValues[1].value)]; }) };
  },
  yonetmelik: function () { return dashOku_(DASH.FIY, DASH.FIY_B).map(function (r) { return [dashGunStr_(r[0]), String(r[1]), Number(r[3]), Number(r[4])]; }); }
};
function dashYuz_(l, p) { if (!l.length) return 0; var s = l.slice().sort(function (a, b) { return a - b; }); return s[Math.min(s.length - 1, Math.floor(s.length * p))]; }
function dashNorm_(s) { return String(s || '').toLocaleLowerCase('tr').replace(/\s+/g, ' ').trim(); }
function dashTop_(o, k, n) { return Object.keys(o).map(function (x) { return o[x]; }).sort(function (a, b) { return b[k] - a[k]; }).slice(0, n); }
/** Trendyol satırlarını web kataloğuyla stok koduna göre eşler */
var DASH_MODUL2 = {
  trendyol: function (v, ar) {
    var top = function (a, b) {
      var t = { ciro: 0, sip: 0, adet: 0, net: 0, gh: 0, iade: 0, iptal: 0, zarar: 0, eksik: 0 };
      v.ek.siparisler.forEach(function (s) {
        var g = new Date(s.t + 108e5).toISOString().slice(0, 10); if (g < a || g > b) return;
        if (s.d === 'İptal') { t.iptal++; return; } if (s.d === 'İade') { t.iade++; return; }
        t.ciro += s.gd; t.sip++; t.adet += s.ad; if (s.me) { t.eksik++; return; } t.net += s.net; t.gh += s.gh; if (s.net < 0) t.zarar++;
      }); t.marj = t.gh ? t.net / t.gh * 100 : null; t.aov = t.sip ? t.ciro / t.sip : null; return t;
    };
    var S = dashSat_(v, ar.bas, ar.bit).k, web = 0; Object.keys(S).forEach(function (k) { web += S[k].c; });
    return { b: top(ar.bas, ar.bit), o: top(ar.obas, ar.obit), web: web, eksik: v.ek.kapsamMin && new Date(v.ek.kapsamMin + 108e5).toISOString().slice(0, 10) > ar.obas,
      gun: dashGunler_(ar.bas, ar.bit).map(function (g) { var t = top(g, g); return { g: g, ciro: t.ciro, sip: t.sip, net: t.net, marj: t.marj, iade: t.iade + t.iptal }; }) };
  },
  /** Sipariş sipariş kâr/zarar. Net kâr mevcut sistemden aynen alınır: satış − maliyet − komisyon − kargo − hizmet − stopaj (hepsi KDV hariç) */
  trendyolsiparis: function (v, ar) {
    var t = { sip: 0, net: 0, gh: 0, kar: 0, karT: 0, zarar: 0, zararT: 0, eksik: 0, iade: 0, iadeT: 0, tahmin: 0, tk: 0, tg: 0 }, r2 = function (n) { return Math.round((n || 0) * 100) / 100; };
    var l = v.ek.siparisler.map(function (s) {
      var x = { t: new Date(s.t + 108e5).toISOString().slice(0, 16), no: s.no, d: s.d, u: s.u, ad: s.ad, gd: r2(s.gd), gh: r2(s.gh), m: r2(s.m), kh: r2(s.kh), kg: r2(s.kg), hz: r2(s.hz), st: r2(s.st), net: r2(s.net), kt: s.kk === 'Ekstre' ? 0 : 1, gt: v.ek.kargo[s.no] === 'Fatura' ? 0 : 1 };
      if (s.d === 'İptal' || s.d === 'İade') { x.s = 'i'; t.iade++; t.iadeT += x.net; return x; }
      t.sip++; t.tk += x.kt; t.tg += x.gt; if (x.kt || x.gt) t.tahmin++; if (s.me) { x.s = 'e'; t.eksik++; return x; }
      t.net += s.net; t.gh += s.gh; if (s.net < 0) { x.s = 'z'; t.zarar++; t.zararT += s.net; } else { x.s = 'k'; t.kar++; t.karT += s.net; }
      // başabaş: komisyon ve stopaj satışla orantılı, kalan giderler sabit
      var pay = s.gh ? 1 - (s.kh + s.st) / s.gh : 0; x.bb = x.s === 'z' && pay > 0 ? r2((s.m + s.kg + s.hz) / pay * s.gd / s.gh) : null;
      x.nd = x.s !== 'z' ? '' : s.m >= s.gh ? 'Ürün maliyeti satıştan yüksek' : s.net + s.kg >= 0 ? 'Kârı kargo götürüyor' : 'Fiyat giderleri karşılamıyor'; return x;
    }).sort(function (a, b) { return a.t < b.t ? 1 : -1; });
    t.marj = t.gh ? t.net / t.gh * 100 : null; var km = v.ek.kapsamMin ? new Date(v.ek.kapsamMin + 108e5).toISOString().slice(0, 10) : null;
    return { t: t, n: l.length, l: l.slice(0, 6000), kapsam: km && km > ar.bas ? km : null };
  },
  trendyolurun: function (v, ar) {
    var K = dashKartlar_(v), S = dashSat_(v, ar.bas, ar.bit), o = {};
    v.ek.urunler.forEach(function (u) {
      var c = K.sk[u.k], k = c ? 'k' + c.k : 't' + u.k, x = o[k] = o[k] || Object.assign(c ? dashOzUrun_(c) : { ad: u.ad, sk: u.k, kt: 'Web kataloğunda yok', stok: null, f: null }, { tq: 0, tc: 0, tn: 0, me: false, wq: 0, wc: 0 });
      x.tq += u.adet; x.tc += u.ciro; x.tn += u.net; x.me = x.me || !!u.me;
    });
    Object.keys(S.k).forEach(function (k) { var c = K.o[k], s = S.k[k]; if (!c || !s.q) return; var x = o['k' + k] = o['k' + k] || Object.assign(dashOzUrun_(c), { tq: 0, tc: 0, tn: 0, me: false }); x.wq = s.q; x.wc = s.c; });
    var l = Object.keys(o).map(function (k) { return o[k]; }), tw = 0, tt = 0; l.forEach(function (x) { tw += x.wq || 0; tt += x.tq; });
    l.forEach(function (x) {
      x.i = !x.me && x.tn < 0 ? "Trendyol'da zararda" : x.stok !== null && x.stok <= 0 && x.tq + x.wq >= 5 ? 'Stok bitti' : x.tq >= 5 && !x.wq && x.stok !== null ? "Web'de öne çıkar" : x.wq >= 5 && !x.tq ? "Trendyol'da satmıyor" : '';
    });
    return { n: l.length, tt: tt, tw: tw, l: l.sort(function (a, b) { return b.tc + b.wc - a.tc - a.wc; }).slice(0, 400) };
  },
  /** GA4 ürün görüntüleme × web satışı. Eşikler markanın kendi dağılımından: üst %25 ve orta değer */
  urunanaliz: function (v, ar) {
    var K = dashKartlar_(v), ad = {}, S = dashSat_(v, v.ek.bas, v.ek.bit).k, z = {}, es = 0, tum = 0;
    Object.keys(K.o).forEach(function (k) { ad[dashNorm_(K.o[k].ad)] = K.o[k]; });
    v.ek.l.forEach(function (r) { tum += r[2]; var c = K.sk[r[0]] || K.o[r[0]] || ad[dashNorm_(r[1])]; if (!c) return; es += r[2]; var x = z[c.k] = z[c.k] || [0, 0]; x[0] += r[2]; x[1] += r[3]; });
    var l = Object.keys(K.o).filter(function (k) { return K.o[k].a; }).map(function (k) { var c = K.o[k], x = z[k] || [0, 0], s = S[k] || { q: 0, c: 0 }, bd = c.bd.filter(function (b) { return b.a; }); return Object.assign(dashOzUrun_(c), { z: x[0], sp: x[1], q: s.q, c: s.c, cr: x[0] ? s.q / x[0] * 100 : null, yas: c.e ? dashFark_(c.e, v.bugun) : null, dol: bd.length ? bd.filter(function (b) { return b.s > 0; }).length / bd.length : 0 }); });
    var gz = l.filter(function (x) { return x.z > 0; }), yz = Math.max(20, dashYuz_(gz.map(function (x) { return x.z; }), .75)), oz = dashYuz_(gz.map(function (x) { return x.z; }), .5), ycr = dashYuz_(gz.filter(function (x) { return x.q; }).map(function (x) { return x.cr; }), .75);
    var G = {
      satmayan: l.filter(function (x) { return x.z >= yz && !x.q && x.stok > 0; }), donusum: l.filter(function (x) { return x.q >= 3 && x.cr >= ycr && x.dol >= .6; }),
      gizli: l.filter(function (x) { return x.z > 0 && x.z <= oz && x.q >= 2 && x.cr >= ycr && x.stok > 0; }), sepet: l.filter(function (x) { return x.sp >= 5 && !x.q && x.stok > 0; }),
      yeni: l.filter(function (x) { return x.yas !== null && x.yas <= 30 && x.z <= oz && x.stok > 0; }), dip: l.filter(function (x) { return x.z <= oz / 2 && !x.q && x.stok > 0 && (x.yas === null || x.yas > 30); }), tum: l
    }, n = {}; Object.keys(G).forEach(function (k) { n[k] = G[k].length; G[k] = G[k].sort(function (a, b) { return b.z - a.z; }).slice(0, 150); });
    return { G: G, n: n, bas: v.ek.bas, bit: v.ek.bit, yz: yz, ycr: ycr, es: tum ? es / tum * 100 : 0 };
  },
  /** İndirimden önceki 10 günde uygulanan en düşük fiyat, üstü çizili fiyatın altındaysa aykırı */
  yonetmelik: function (v) {
    var h = {}, ilk = null, l = [], n = { ilan: 0, aykiri: 0, uygun: 0, olculemedi: 0 }; v.ek.forEach(function (r) { (h[r[1]] = h[r[1]] || []).push(r); if (!ilk || r[0] < ilk) ilk = r[0]; });
    var M = dashKartlar_(v), gor = {};
    v.kat.forEach(function (x) {
      if (!x.a || x.s <= 0 || !(x.lf > x.f * 1.01) || gor[x.k]) return; gor[x.k] = 1; n.ilan++;
      var t = (h[x.sk] || []).slice().sort(function (a, b) { return a[0] < b[0] ? -1 : 1; }), bas = null, i;
      for (i = t.length - 1; i >= 0 && Math.abs(t[i][3] - x.f) < .01; i--) bas = t[i][0];
      var o = dashOzUrun_(M.o[x.k]); o.f = x.f; o.lf = x.lf; o.ind = (1 - x.f / x.lf) * 100;
      if (i < 0 || !bas || dashFark_(ilk, bas) < 10) { o.d = 'olculemedi'; n.olculemedi++; l.push(o); return; }
      var p = dashGunEkle_(bas, -10), ref = null; t.forEach(function (r, j) { var son = t[j + 1] ? t[j + 1][0] : '9999'; if (r[0] < bas && son > p) ref = ref === null ? r[3] : Math.min(ref, r[3]); });
      o.bas = bas; o.ref = ref; o.d = ref !== null && ref < x.lf - .01 ? 'aykiri' : 'uygun'; o.yas = ref ? Math.max(0, (1 - x.f / ref) * 100) : null; n[o.d]++; l.push(o);
    });
    var s = { aykiri: 0, olculemedi: 1, uygun: 2 }; return { n: n, ilk: ilk, gun: ilk ? dashFark_(ilk, v.bugun) + 1 : 0, l: l.sort(function (a, b) { return s[a.d] - s[b.d] || b.ind - a.ind; }).slice(0, 300) };
  },
  /** Tahmin = geçen yılın karşılık gelen dilimi × son 90 günün yıllık büyümesi (0,3–3 arası). Geçen yıl yoksa son 30 gün aynen taşınır. */
  katplan: function (v) {
    var K = dashKartlar_(v).o, b = v.bugun, kt = {}, P = { s30: [-29, 0], o30: [-59, -30], g30: [-393, -364], s90: [-89, 0], g90: [-453, -364], t1: [-363, -334], t2: [-333, -304], t3: [-303, -274] };
    Object.keys(K).forEach(function (k) { var c = K[k], z = kt[c.kt] = kt[c.kt] || { kt: c.kt, stok: 0, c30: 0 }; if (c.a) z.stok += Math.max(0, c.stok); });
    Object.keys(P).forEach(function (p) { var S = dashSat_(v, dashGunEkle_(b, P[p][0]), dashGunEkle_(b, P[p][1])).k; Object.keys(S).forEach(function (k) { var c = K[k]; if (!c) return; var z = kt[c.kt]; z[p] = (z[p] || 0) + S[k].q; if (p === 's30') z.c30 += S[k].c; }); });
    var l = Object.keys(kt).map(function (k) {
      var z = kt[k], f = function (x) { return z[x] || 0; }, bu = f('g90') >= 10 ? Math.min(3, Math.max(.3, f('s90') / f('g90'))) : null, T = ['t1', 't2', 't3'].map(function (t) { return bu === null ? f('s30') : Math.round(f(t) * bu); });
      var o = { kt: k, s: f('s30'), c: z.c30, iv: f('o30') ? (f('s30') / f('o30') - 1) * 100 : null, yy: f('g30') ? (f('s30') / f('g30') - 1) * 100 : null, T: T, stok: z.stok, gs: T[0] ? z.stok / (T[0] / 30) : null, gv: bu === null ? 'Düşük' : f('g90') >= 100 && f('s90') >= 100 ? 'Yüksek' : 'Orta' };
      o.yon = !o.s ? 0 : T[0] > o.s * 1.1 ? 1 : T[0] < o.s * .9 ? -1 : 0; o.a = o.gs !== null && o.gs < 30 ? 'Stok tamamla' : o.yon > 0 ? 'Talep artıyor: bütçe ve stok hazırla' : o.gs !== null && o.gs > 365 && o.yon < 0 ? 'Fazla stok: erit' : ''; return o;
    }).filter(function (o) { return o.s || o.T[0]; }).sort(function (a, z) { return z.c - a.c; });
    return { l: l, eksik: !v.ilk || v.ilk > dashGunEkle_(b, -453), ilk: v.ilk };
  },
  /** Talep başlangıcı: olaydan önceki 30 günde 3 günlük ortalamanın tabanın 1,3 katını ilk geçtiği gün. Taban: −60…−31. günlerin orta değeri */
  ozelgun: function (v) {
    var y0 = Number(v.bugun.slice(0, 4)), paz = function (y, ay, n) { var d = new Date(Date.UTC(y, ay - 1, 1)); return y + '-' + dash2_(ay) + '-' + dash2_(1 + (7 - d.getUTCDay()) % 7 + 7 * (n - 1)); }, sabit = { ramazan: { 2025: '2025-03-01', 2026: '2026-02-19', 2027: '2027-02-08' }, kurban: { 2025: '2025-06-06', 2026: '2026-05-27', 2027: '2027-05-16' } };
    var cuma = function (y) { for (var g = 30, n = 0; ; g--) if (new Date(Date.UTC(y, 10, g)).getUTCDay() === 5) return y + '-11-' + dash2_(g); };
    var E = [['Yılbaşı', function (y) { return y + '-12-31'; }], ['Ramazan başlangıcı', function (y) { return sabit.ramazan[y]; }], ['Sevgililer Günü', function (y) { return y + '-02-14'; }], ['Kadınlar Günü', function (y) { return y + '-03-08'; }], ['Anneler Günü', function (y) { return paz(y, 5, 2); }], ['Kurban Bayramı', function (y) { return sabit.kurban[y]; }], ['Babalar Günü', function (y) { return paz(y, 6, 3); }], ['11.11', function (y) { return y + '-11-11'; }], ['Kara Cuma', cuma]];
    var gc = {}, K = dashKartlar_(v).o; Object.keys(v.gun).forEach(function (g) { gc[g] = v.gun[g].reduce(function (t, x) { return t + x[3]; }, 0); });
    return { ilk: v.ilk, l: E.map(function (e) {
      var s = [y0, y0 + 1].map(e[1]).filter(function (d) { return d && d >= v.bugun; })[0], p = [y0, y0 - 1, y0 - 2].map(e[1]).filter(function (d) { return d && d < v.bugun; })[0], o = { ad: e[0], g: s || null, kal: s ? dashFark_(v.bugun, s) : null, once: p || null, seri: [] };
      if (!p || !v.ilk || v.ilk > dashGunEkle_(p, -60)) return o;
      var tb = dashYuz_(dashGunler_(dashGunEkle_(p, -60), dashGunEkle_(p, -31)).map(function (g) { return gc[g] || 0; }), .5), S = dashGunler_(dashGunEkle_(p, -30), dashGunEkle_(p, 3)).map(function (g) { return [g, gc[g] || 0]; }), zi = 0;
      S.forEach(function (x, i) { if (x[1] > S[zi][1]) zi = i; if (i > 1 && o.ramp === undefined && tb && (S[i][1] + S[i - 1][1] + S[i - 2][1]) / 3 >= tb * 1.3) o.ramp = i - 32; });
      o.seri = S; o.taban = tb; o.zirve = zi - 30; o.kat = tb ? S[zi][1] / tb : null; if (s && o.ramp !== undefined) o.basla = dashGunEkle_(s, o.ramp);
      var U = dashSat_(v, dashGunEkle_(p, -14), p).k; o.u = Object.keys(U).filter(function (k) { return K[k]; }).sort(function (a, b) { return U[b].c - U[a].c; }).slice(0, 5).map(function (k) { return { ad: K[k].ad, q: U[k].q, stok: K[k].stok }; }); return o;
    }).sort(function (a, b) { return (a.kal === null ? 9999 : a.kal) - (b.kal === null ? 9999 : b.kal); }) };
  },
  /** Sıralama skoru (0–100): %40 son 30 gün cirosu, %25 son 7 gün ivmesi, %20 beden doluluğu, %15 yenilik. Stoksuz ürün sona iner. */
  katopt: function (v) {
    var K = dashKartlar_(v).o, b = v.bugun, A = dashSat_(v, dashGunEkle_(b, -29), b).k, H = dashSat_(v, dashGunEkle_(b, -6), b).k, kt = {};
    Object.keys(K).forEach(function (k) { var c = K[k]; if (!c.a) return; var a = A[k] || { q: 0, c: 0 }, h = H[k] || { q: 0 }, bd = c.bd.filter(function (x) { return x.a; }), yas = c.e ? dashFark_(c.e, b) : 999; (kt[c.kt] = kt[c.kt] || []).push(Object.assign(dashOzUrun_(c), { c: a.c, q: a.q, h: h.q, iv: a.q ? Math.min(1, h.q / 7 / (a.q / 30) / 2) : 0, dol: bd.length ? bd.filter(function (x) { return x.s > 0; }).length / bd.length : 0, yn: yas <= 30 ? 1 : yas <= 60 ? .5 : 0 })); });
    var o = {}; Object.keys(kt).forEach(function (k) { var m = Math.max.apply(0, kt[k].map(function (x) { return x.c; })) || 1; o[k] = kt[k].map(function (x) { x.p = Math.round(40 * Math.sqrt(Math.max(0, x.c) / m) + 25 * x.iv + 20 * x.dol + 15 * x.yn); if (x.stok <= 0) x.p = 0; delete x.g; delete x.u; return x; }).sort(function (a, z) { return z.p - a.p || z.c - a.c; }).slice(0, 60); });
    return { K: o, l: Object.keys(o).sort(function (a, z) { var t = function (k) { return o[k].reduce(function (s, x) { return s + x.c; }, 0); }; return t(z) - t(a); }) };
  },
  /** Ürün akışı kontrolü ve reklam etiketleri (custom_label) */
  feed: function (v) {
    var K = dashKartlar_(v).o, A = dashSat_(v, dashGunEkle_(v.bugun, -29), v.bugun).k, C = Object.keys(A).map(function (k) { return A[k].c; }).filter(function (c) { return c > 0; }), y = dashYuz_(C, .8), n = { gorselsiz: 0, fiyatsiz: 0, adressiz: 0, kategorisiz: 0, uzunad: 0 }, l = [], top = 0;
    Object.keys(K).forEach(function (k) {
      var c = K[k]; if (!c.a) return; top++; var h = [], a = A[k] || { q: 0, c: 0 }, yas = c.e ? dashFark_(c.e, v.bugun) : 999;
      if (!c.g) { h.push('Görsel yok'); n.gorselsiz++; } if (!(c.f > 0)) { h.push('Fiyat yok'); n.fiyatsiz++; } if (!c.u) { h.push('Adres yok'); n.adressiz++; } if (!c.kt || c.kt === 'Diğer') { h.push('Kategori yok'); n.kategorisiz++; } if (c.ad.length > 150) { h.push('Ad 150 karakterden uzun'); n.uzunad++; }
      l.push([c.k, c.ad, c.lf, c.f, c.stok, c.u, c.g, c.kt, a.c >= y && a.q ? 'cok-satan' : a.q ? 'satan' : 'satmayan', c.lf > c.f * 1.01 ? 'indirimli' : 'indirimsiz', c.stok <= 0 ? 'stoksuz' : c.stok <= 10 ? 'dusuk-stok' : 'stoklu', yas <= 30 ? 'yeni' : 'eski', h.join(', ')]);
    });
    return { top: top, n: n, l: l };
  }
};

/**
 * Commerce Analytics Engine / CRM ve Analizler: Segment & RFM, Satın Alma Zamanlaması, Müşteriler, Web Siparişleri, Dünün Özeti, Funnel, Kampanya Radarı
 * Ad, e-posta, telefon ve izinler "Dash Müşteri Rehberi" sayfasından gelir; yalnız proje düzenleyicilerinin açabildiği /dev adresinde gösterilir.
 */
function dashCrmOku_() {
  var h = dashAyar_('DASH_HARIC_DURUM').split(',').map(Number), ip = dashAyar_('DASH_IPTAL_DURUM').split(',').map(Number);
  return { sip: dashOku_(DASH.SIP, DASH.SIP_B).filter(function (r) { return h.indexOf(Number(r[2])) < 0 && !Number(r[5]); }).map(function (r) {
    return { id: String(r[0]), t: dashTarihStr_(r[1]).slice(0, 16), d: String(r[3] || ''), i: ip.indexOf(Number(r[2])) >= 0, c: Number(r[6]) || 0, q: Number(r[7]) || 0, m: String(r[9] || ''), uye: String(r[11] || ''), u: String(r[12] || '') };
  }).sort(function (a, b) { return a.t < b.t ? -1 : a.t > b.t ? 1 : 0; }), R: dashAyar_('DASH_RFM_R').split(',').map(Number), F: dashAyar_('DASH_RFM_F').split(',').map(Number), ilk: dashP_().getProperty('DASH_GECMIS_ticimax') || null, hedef: dashAyar_('DASH_BASLANGIC') };
}
/** Rehber yalnız /dev adresinde yüklenir: panel ileride herkese açık yayınlanırsa iletişim bilgisi dışarı çıkmaz */
function dashCrmTam_() {
  var o = dashCrmOku_(); o.reh = {}; if (!/\/dev$/.test(String(ScriptApp.getService().getUrl()))) return o;
  dashOku_(DASH.UYE, DASH.UYE_B).forEach(function (r) { o.reh[String(r[0])] = [String(r[1]), String(r[2]), String(r[3]), String(r[4]), r[5] === 'evet' ? 1 : 0, r[6] === 'evet' ? 1 : 0]; }); return o;
}
DASH_EK.rfm = function () { return dashCrmOku_(); }; ['zaman', 'musteri', 'websiparis'].forEach(function (m) { DASH_EK[m] = function () { return dashCrmTam_(); }; });
DASH_EK.dun = function () { var d = dashGunEkle_(dashBugun_(), -1), h = dashGunEkle_(d, -7), f = function (g) { return dashVerisi({ r: 'ozel', bas: g, bit: g, iade: 'dahil' }).toplam; }; return { d: d, h: h, a: f(d), b: f(h) }; };
/** GA4 hunisi: ilgili olayı içeren oturum sayısı. Gerçek sipariş Ticimax'ten gelir (iptal/iade hariç). */
DASH_EK.huni = function (ar) {
  if (typeof AnalyticsData === 'undefined') throw new Error('GA4 bağlı değil.');
  var ad = { view_item: 'u', add_to_cart: 's', begin_checkout: 'o', purchase: 'p' };
  var iste = function (bas, bit) {
    var o = { t: { z: 0, u: 0, s: 0, o: 0, p: 0 }, g: { z: 0, u: 0, s: 0, o: 0, p: 0 }, m: { z: 0, u: 0, s: 0, o: 0, p: 0 } }, q = { dateRanges: [{ startDate: bas, endDate: bit }], dimensions: [{ name: 'sessionSource' }, { name: 'sessionMedium' }], metrics: [{ name: 'sessions' }], limit: 10000 };
    var ek = function (r, a, i) { var s = r.dimensionValues[0].value.toLowerCase(), md = r.dimensionValues[1].value.toLowerCase(), n = Number(r.metricValues[0].value) || 0, uc = /cpc|ppc|paid|cpm|ads/.test(md); o.t[a] += n; if (uc && /google/.test(s)) o.g[a] += n; if (uc && /facebook|instagram|meta|^fb|^ig/.test(s)) o.m[a] += n; };
    (AnalyticsData.Properties.runReport(q, 'properties/' + dashAyar_('GA4_PROPERTY')).rows || []).forEach(function (r) { ek(r, 'z'); });
    q.dimensions.push({ name: 'eventName' }); q.dimensionFilter = { filter: { fieldName: 'eventName', inListFilter: { values: Object.keys(ad) } } };
    (AnalyticsData.Properties.runReport(q, 'properties/' + dashAyar_('GA4_PROPERTY')).rows || []).forEach(function (r) { ek(r, ad[r.dimensionValues[2].value]); });
    return o;
  };
  var s = function (a, b) { return dashCrmOku_().sip.filter(function (x) { var g = x.t.slice(0, 10); return !x.i && g >= a && g <= b; }).length; };
  return { b: iste(ar.bas, ar.bit), o: iste(ar.obas, ar.obit), sb: s(ar.bas, ar.bit), so: s(ar.obas, ar.obit), ar: ar };
};
/** Trendyol satır sayfasından gün + barkod bazında adet: [gün, barkod, stok kodu, adet]. Kayıtlı saat 3 saat ileri olduğundan UTC günü İstanbul gününe denktir. */
function dashTySatir_() {
  var sh = tablo_().getSheetByName(SAYFA.SATIR), n = sh.getLastRow() - 1, o = {}; if (n < 1) return [];
  sh.getRange(2, 1, n, 16).getValues().forEach(function (l) { var t = tarihMs_(l[0]); if (!t || /[iİ]ptal|cancel|[iİ]ade|return/i.test(String(l[15]))) return; var g = new Date(t).toISOString().slice(0, 10), k = g + '|' + l[3] + '|' + l[4]; (o[k] = o[k] || [g, String(l[3]), String(l[4]), 0])[3] += Number(l[6]) || 0; });
  return Object.keys(o).map(function (k) { return o[k]; });
}
['planlama', 'strateji'].forEach(function (m) { DASH_EK[m] = function () { return dashTySatir_(); }; });
DASH_EK.ikinci = function () { return dashCrmTam_(); };
/** İkinci siparişte ne alınıyor: ilk siparişteki ürün/kategoriden ikinci siparişe geçişler ve tek siparişlilere öneri */
DASH_MODUL2.ikinci = function (v) {
  var K = dashKartlar_(v), l = dashMusteri_(v), P = {}, C = {}, nP = {}, nC = {}, ara = [], bed = {}, S30 = dashSat_(v, dashGunEkle_(v.bugun, -29), v.bugun).k, i2 = 0; v.kat.forEach(function (x) { bed[x.sk] = x.b; });
  var kart = function (u) { var o = {}; String(u || '').split('|').forEach(function (p) { var c = K.sk[p.split('*')[0]] || K.sk[p.split('#')[0]]; if (c) o[c.k] = bed[p.split('*')[0]] || ''; }); return o; };
  var sip = {}; v.ek.sip.forEach(function (s) { if (!s.i && s.m) (sip[s.m] = sip[s.m] || []).push(s); });
  var artir = function (o, a, b) { var z = o[a] = o[a] || {}; z[b] = (z[b] || 0) + 1; }, ktl = function (o) { var z = {}; Object.keys(o).forEach(function (k) { z[K.o[k].kt] = 1; }); return Object.keys(z); };
  l.forEach(function (x) {
    if (x.g.length < 2) return; ara.push(dashFark_(x.g[0], x.g[1])); var A = {}, B = {}; sip[x.m].forEach(function (s) { var g = s.t.slice(0, 10), h = g === x.g[0] ? A : g === x.g[1] ? B : null; if (h) Object.assign(h, kart(s.u)); });
    var a = Object.keys(A), b = Object.keys(B); if (!a.length || !b.length) return; i2++; a.forEach(function (p) { nP[p] = (nP[p] || 0) + 1; b.forEach(function (q) { artir(P, p, q); }); }); ktl(A).forEach(function (p) { nC[p] = (nC[p] || 0) + 1; ktl(B).forEach(function (q) { artir(C, p, q); }); });
  });
  var sat = Object.keys(K.o).filter(function (k) { var c = K.o[k]; return c.a && c.stok > 0 && S30[k] && S30[k].q > 0; }).sort(function (a, b) { return S30[b].q - S30[a].q; }), ktSat = {}; sat.forEach(function (k) { (ktSat[K.o[k].kt] = ktSat[K.o[k].kt] || []).push(k); });
  var uy = function (k, B) { var c = K.o[k]; if (!c || !c.a || c.stok <= 0) return null; var h = c.bd.filter(function (b) { return b.a && b.s > 0; }); if (!h.length) return null; var e = h.filter(function (b) { return B[b.b]; })[0]; return e ? [e.b, 1] : c.bd.length === 1 || !Object.keys(B).length ? [h.length === 1 ? h[0].b : '', 0] : null; };   // [beden, müşterinin bedeni mi]
  var cins = function (ad) { return /kadın|kız/i.test(ad) ? 'k' : /erkek/i.test(ad) ? 'e' : /çocuk|bebek/i.test(ad) ? 'c' : ''; };
  var U = {}, L = [], urunsuz = 0; l.forEach(function (x) {
    if (x.g.length !== 1) return; var A = {}; sip[x.m].forEach(function (s) { Object.assign(A, kart(s.u)); }); var a = Object.keys(A); if (!a.length) { urunsuz++; return; }
    var B = {}, R = {}, cs = {}; a.forEach(function (k) { if (A[k]) B[A[k]] = 1; cs[cins(K.o[k].ad)] = 1; Object.keys(P[k] || {}).forEach(function (q) { if (!A[q] && A[q] !== '' && P[k][q] >= 3) R[q] = (R[q] || 0) + P[k][q] / nP[k]; }); });
    var dene = function (liste) { for (var i = 0; i < liste.length; i++) { if (A[liste[i]] !== undefined || !cs[cins(K.o[liste[i]].ad)]) continue; var b = uy(liste[i], B); if (b) return [liste[i], b[0]]; } return null; };
    var o = dene(Object.keys(R).filter(function (q) { return K.o[q]; }).sort(function (p, q) { return R[q] - R[p]; })), t = 1;
    if (!o) { t = 2; var Q = {}; ktl(A).forEach(function (c) { Object.keys(C[c] || {}).forEach(function (q) { Q[q] = (Q[q] || 0) + C[c][q] / nC[c]; }); }); var kl = Object.keys(Q).sort(function (p, q) { return Q[q] - Q[p]; }).slice(0, 3); for (var j = 0; j < kl.length && !o; j++) o = dene(ktSat[kl[j]] || []); }
    if (!o) { t = 3; o = dene(sat); } if (o) U[o[0]] = 1; L.push([dashKim_(x, v), x.y, Math.round(x.c), x.son, x.s, a.slice(0, 3).map(function (k) { return K.o[k].ad; }).join(' | '), o ? o[0] : null, o ? o[1] : '', o ? t : 0].concat(dashIlet_(x, v)));
  });
  var pt = []; Object.keys(P).forEach(function (a) { Object.keys(P[a]).forEach(function (b) { if (P[a][b] >= 3 && a !== b && K.o[a] && K.o[b]) pt.push({ a: dashOzUrun_(K.o[a]), b: dashOzUrun_(K.o[b]), n: P[a][b], o: P[a][b] / nP[a] * 100 }); }); });
  var ct = []; Object.keys(C).forEach(function (a) { if (nC[a] < 10) return; ct.push({ a: a, n: nC[a], l: Object.keys(C[a]).map(function (b) { return [b, C[a][b] / nC[a] * 100]; }).sort(function (p, q) { return q[1] - p[1]; }).slice(0, 4) }); });
  Object.keys(U).forEach(function (k) { U[k] = dashOzUrun_(K.o[k]); });
  return { n: l.length, tek: l.filter(function (x) { return x.g.length === 1; }).length, iki: ara.length, i2: i2, urunsuz: urunsuz, q1: dashYuz_(ara, .25), md: dashYuz_(ara, .5), q3: dashYuz_(ara, .75), U: U, L: L.sort(function (a, b) { return b[2] - a[2]; }), pt: pt.sort(function (a, b) { return b.n - a.n; }).slice(0, 100), ct: ct.sort(function (a, b) { return b.n - a.n; }), ilk: v.ek.ilk, hedef: v.ek.hedef };
};
/** Ana ekran: web + Trendyol toplamı, yapılacaklar ve iki kanalda çok satanlar. Kişisel veri içermez. */
function dashGenel(i) {
  i = i || {}; var b = dashBugun_(), ar = dashAralik_(String(i.r || '1'), b, i.bas, i.bit), dk = dashDk_(), ust = ar.mod === 'saat' ? Math.min(24, Math.floor(dk / 60) + 1) : null;
  return dashOnbellek_(['genel', ar.bas, ar.bit, b, ust || ''].join('|'), function () {
    var gb = ar.gun < 7 ? dashGunEkle_(ar.bit, -13) : ar.bas, enb = [ar.obas, gb, dashGunEkle_(b, -14)].sort()[0], V = dashVeriYukle_(), T = dashTy_(enb, ar.bit > b ? ar.bit : b), sinir = ust ? ust * 60 : undefined;
    var gun = function (s) { return new Date(s.t + 108e5).toISOString().slice(0, 10); }, dka = function (s) { return Math.floor((s.t + 108e5) % 864e5 / 6e4); };
    var web = function (x, y, s) { var o = dashOzet_(dashGunSatirlari_(V, x, y, 'dusulmus', s)); return { ciro: o.ciro, sip: o.islem, adet: o.adet }; };
    var ty = function (x, y, s) { var o = { ciro: 0, sip: 0, adet: 0, net: 0, gh: 0, eksik: 0, ip: 0 }; T.siparisler.forEach(function (z) { var g = gun(z); if (g < x || g > y || (s !== undefined && dka(z) >= s)) return; if (z.d === 'İptal' || z.d === 'İade') { o.ip++; return; } o.ciro += z.gd; o.sip++; o.adet += z.ad; if (z.me) { o.eksik++; return; } o.net += z.net; o.gh += z.gh; }); o.marj = o.gh ? o.net / o.gh * 100 : null; return o; };
    var km = T.kapsamMin ? new Date(T.kapsamMin + 108e5).toISOString().slice(0, 10) : null, wg = {}; dashGunSatirlari_(V, gb, ar.bit, 'dusulmus').forEach(function (s) { wg[s.g] = s.ciro; });
    var tg = {}; T.siparisler.forEach(function (z) { if (z.d !== 'İptal' && z.d !== 'İade') tg[gun(z)] = (tg[gun(z)] || 0) + z.gd; });
    var is = [], ekle = function (k, n, m, git, onem) { if (n) is.push({ k: k, n: n, m: m, git: git, o: onem }); }, hata = [], dene = function (ad, f) { try { f(); } catch (e) { hata.push(ad); console.error(ad + ': ' + e.message); } };
    var h7 = dashGunEkle_(b, -6), simdi = Date.now(), zr = 0, zt = 0, me = 0, gec = 0; T.siparisler.forEach(function (z) {
      if (/^(Created|Picking|Invoiced|Repack|UnPacked)(, |$)/.test(z.d) && !/Shipped|Delivered/.test(z.d) && simdi - z.t > 864e5) gec++; if (gun(z) < h7 || z.d === 'İptal' || z.d === 'İade') return; if (z.me) me++; else if (z.net < 0) { zr++; zt += z.net; } });
    dene('Trendyol soruları', function () { var l = soruVerisi().bekleyen, e = l.reduce(function (m, x) { return Math.min(m, x.t || simdi); }, simdi); ekle('Cevap bekleyen Trendyol sorusu', l.length, 'en eskisi ' + Math.max(0, Math.round((simdi - e) / 36e5)) + ' saat önce', 'eski', 3); });
    ekle('Kargoya verilmemiş Trendyol siparişi', gec, '1 günden uzun süredir bekliyor', 'trendyolsiparis', 3);
    dene('Buybox ve stok', function () {
      var f = fiyatVerisi().satir, bb = f.filter(function (x) { return x.cs === 'Evet' && x.bbo > 1 && x.s30 > 0; }), st = f.filter(function (x) { return x.stok !== null && x.stok <= 0 && x.s30 >= 5; }), ad = function (l) { return l.sort(function (p, q) { return q.s30 - p.s30; }).slice(0, 2).map(function (x) { return x.ad.slice(0, 45); }).join(', '); };
      ekle("Trendyol'da kaybedilen Buybox", bb.length, ad(bb), 'eski', 2); ekle("Trendyol'da biten çok satan", st.length, ad(st), 'eski', 3);
    });
    dene('WhatsApp', function () { var w = waVerisi(); if (w.bagli) ekle('Cevap bekleyen WhatsApp mesajı', w.bekleyen.filter(function (x) { return x.id.indexOf('TEST-') !== 0; }).length, '', 'eski', 3); });
    var U = dashUrunYukle_([dashGunEkle_(b, -30), ar.bas].sort()[0]), top = [];
    dene('Beden alarmı', function () { U.ek = dashTySatir_(); var s = DASH_MODUL.strateji(U, null, { tedarik: 7, ty: true }), ac = s.plan.filter(function (x) { return x.d !== 'Planla'; }); ekle('Bitmek üzere olan beden', s.alarm.length, s.alarm.slice(0, 2).map(function (x) { return x.ad; }).join(', '), 'strateji', 2); ekle('7 gün içinde bitecek ya da biten ürün', ac.length, ac.slice().sort(function (p, q) { return q.h30 - p.h30; }).slice(0, 2).map(function (x) { return x.ad; }).join(', '), 'strateji:plan', 2); });
    ekle('Zarar eden Trendyol siparişi', zr, 'son 7 gün, toplam ' + Math.round(zt).toLocaleString('tr-TR') + ' ₺', 'trendyolsiparis:z', 1); ekle('Maliyeti eksik sipariş', me, 'son 7 gün; net kâra katılmıyor', 'trendyolsiparis:e', 1);
    dene('Çok satanlar', function () { U.ek = panelVerisi(ar.bas, ar.bit); top = DASH_MODUL2.trendyolurun(U, ar).l.sort(function (p, q) { return q.tq + (q.wq || 0) - p.tq - (p.wq || 0); }).slice(0, 8).map(function (x) { return { ad: x.ad, sk: x.sk, g: x.g, kt: x.kt, stok: x.stok, tq: x.tq, wq: x.wq || 0, c: x.tc + (x.wc || 0) }; }); });
    return { ar: ar, ust: ust, web: web(ar.bas, ar.bit), oweb: web(ar.obas, ar.obit, sinir), ty: ty(ar.bas, ar.bit), oty: km && km > ar.obas ? null : ty(ar.obas, ar.obit, sinir), webEksik: !V.bas || ar.obas < V.bas, gun: dashGunler_(gb, ar.bit).map(function (g) { return [g, wg[g] || 0, tg[g] || 0]; }), is: is.sort(function (p, q) { return q.o - p.o; }), hata: hata, top: top, url: String(ScriptApp.getService().getUrl() || '') };
  });
}
var DASH_SEG = ['sampiyon', 'sadik', 'potansiyel', 'yeni', 'risk', 'uyku', 'kayip'];
/** Müşteri kartları. İptal/iade siparişler sayılmaz. M puanı: toplam cironun müşteri içindeki yüzde 20'lik dilimi (1–5). */
function dashMusteri_(v) {
  var o = {}, l, R = v.ek.R, F = v.ek.F;
  v.ek.sip.forEach(function (s) { if (s.i || !s.m) return; var x = o[s.m] = o[s.m] || { m: s.m, uye: '', n: 0, c: 0, ilk: s.t.slice(0, 10), g: [], u: [] }; x.n++; x.c += s.c; x.son = s.t.slice(0, 10); if (s.uye && s.uye !== '0') x.uye = s.uye; if (x.g[x.g.length - 1] !== x.son) x.g.push(x.son); if (s.u) x.u.push(s.u); });
  l = Object.keys(o).map(function (k) { return o[k]; }); var C = l.map(function (x) { return x.c; }).sort(function (a, b) { return a - b; }), es = [.2, .4, .6, .8].map(function (p) { return C[Math.min(C.length - 1, Math.floor(C.length * p))] || 0; });
  l.forEach(function (x) {
    x.y = dashFark_(x.son, v.bugun); x.R = 5; R.forEach(function (e) { if (x.y > e) x.R--; }); x.F = 1; F.forEach(function (e) { if (x.n > e) x.F++; }); x.M = 1; es.forEach(function (e) { if (x.c >= e) x.M++; });
    x.s = x.R >= 4 && x.F >= 3 && x.M >= 3 ? 0 : x.R >= 3 && x.F >= 2 && x.M >= 3 ? 1 : x.R >= 4 && x.F === 1 ? 3 : x.R >= 3 ? 2 : x.F >= 3 ? 4 : x.R === 1 && x.F === 1 ? 6 : 5;
  });
  return l;
}
function dashKim_(x, v) { var r = v.ek.reh[x.m]; return r && r[1] ? r[1] : x.uye ? 'Üye ' + x.uye : 'Misafir ' + String(x.m || '').slice(1, 9); }
/** [üye no, e-posta, telefon, izin] – izin: 1 e-posta, 2 SMS, 3 ikisi, 0 yok, null bilinmiyor (üye değil) */
function dashIlet_(x, v) { var r = v.ek.reh[x.m]; if (!r) return [x.uye || '', '', '', null]; return [r[0] || x.uye || '', r[2], r[3], r[0] ? r[4] + 2 * r[5] : null]; }
/** Beklenen aralık: müşterinin kendi ortalama aralığı, az siparişte marka orta değerine çekilir (ağırlık 2) */
function dashZaman_(l) {
  var tum = []; l.forEach(function (x) { x.a = []; for (var i = 1; i < x.g.length; i++) x.a.push(dashFark_(x.g[i - 1], x.g[i])); if (x.a.length) tum.push(x.a.reduce(function (p, q) { return p + q; }, 0) / x.a.length); });   // her müşteri bir kez: sık alanlar orta değeri aşağı çekmesin
  var md = dashYuz_(tum, .5) || null;
  l.forEach(function (x) { if (!x.a.length || !md) return; x.b = Math.max(7, (x.a.reduce(function (a, b) { return a + b; }, 0) + 2 * md) / (x.a.length + 2)); x.k = x.y / x.b; x.e = x.k < .8 ? 0 : x.k < 1.2 ? 1 : x.k < 2 ? 2 : x.k < 4 ? 3 : 4; });
  return md;
}
DASH_MODUL2.rfm = function (v) {
  var l = dashMusteri_(v), S = DASH_SEG.map(function (k) { return { k: k, n: 0, c: 0 }; }), B = {}, bd = {}, pr = 0; v.kat.forEach(function (x) { bd[x.sk] = x.b; });
  l.forEach(function (x) { S[x.s].n++; S[x.s].c += x.c; var g = {}; x.u.join('|').split('|').forEach(function (p) { var b = bd[p.split('*')[0]]; if (b) g[b] = 1; }); g = Object.keys(g); if (g.length) pr++; g.forEach(function (b) { var z = B[b] = B[b] || { b: b, n: 0, c: 0, s: 0 }; z.n++; z.c += x.c; z.s += x.n; }); });
  return { S: S, n: l.length, c: l.reduce(function (t, x) { return t + x.c; }, 0), pr: pr, B: Object.keys(B).map(function (b) { return B[b]; }).sort(function (a, b) { return b.n - a.n; }).slice(0, 60), R: v.ek.R, F: v.ek.F, ilk: v.ek.ilk, hedef: v.ek.hedef };
};
DASH_MODUL2.musteri = function (v) { var l = dashMusteri_(v); dashZaman_(l); return { ilk: v.ek.ilk, hedef: v.ek.hedef, l: l.sort(function (a, b) { return b.c - a.c; }).map(function (x) { return [dashKim_(x, v), x.n, Math.round(x.c), x.ilk, x.son, x.y, x.s, x.R + '-' + x.F + '-' + x.M].concat(dashIlet_(x, v)); }) }; };
DASH_MODUL2.zaman = function (v) {
  var l = dashMusteri_(v), md = dashZaman_(l), n = [0, 0, 0, 0, 0], c = [0, 0, 0, 0, 0], tek = 0, ik = [], w = [];
  l.forEach(function (x) { if (x.e === undefined) { tek++; if (md && x.y >= md * .5 && x.y <= md * 1.5) ik.push(x); return; } n[x.e]++; c[x.e] += x.c; w.push(x); });
  var kis = function (x) { return [dashKim_(x, v), x.s, x.n, Math.round(x.c), x.b ? Math.round(x.b) : null, x.y, x.b ? dashGunEkle_(x.son, Math.round(x.b)) : null, x.k ? Math.round(x.k * 100) / 100 : null, x.e === undefined ? null : x.e, x.son].concat(dashIlet_(x, v)); }, ci = function (a, b) { return b.c - a.c; };
  return { md: md, n: n, c: c, tek: tek, ilk: v.ek.ilk, hedef: v.ek.hedef, w: w.filter(function (x) { return x.e === 2 || x.e === 3; }).sort(ci).map(kis), z: w.filter(function (x) { return x.e === 1; }).sort(ci).map(kis), i: ik.sort(ci).map(kis) };
};
DASH_MODUL2.websiparis = function (v, ar) {
  var M = {}, ad = {}, no = {}, t = { n: 0, c: 0, ilk: 0, ip: 0 }; dashMusteri_(v).forEach(function (x) { M[x.m] = x; }); v.kat.forEach(function (x) { ad[x.sk] = x.ad + (x.b ? ' (' + x.b + ')' : ''); ad[x.sk.split('#')[0]] = ad[x.sk.split('#')[0]] || x.ad; });
  var l = []; v.ek.sip.forEach(function (s) {
    if (!s.i && s.m) no[s.m] = (no[s.m] || 0) + 1; var g = s.t.slice(0, 10); if (g < ar.bas || g > ar.bit) return; var x = M[s.m], k = s.i ? null : no[s.m] || null;
    if (s.i) t.ip++; else { t.n++; t.c += s.c; if (k === 1) t.ilk++; }
    l.push([s.id, s.t, s.d, s.i ? 1 : 0, Math.round(s.c * 100) / 100, s.q, dashKim_(x || { m: s.m, uye: s.uye }, v), k, x ? x.s : null, s.u ? s.u.split('|').map(function (p) { p = p.split('*'); return (ad[p[0]] || p[0]) + (Number(p[1]) > 1 ? ' ×' + p[1] : ''); }).join(' | ').slice(0, 400) : ''].concat(dashIlet_(x || { m: s.m, uye: s.uye }, v)));
  });
  return { t: t, l: l.reverse().slice(0, 5000), n: l.length, ilk: v.ek.ilk, hedef: v.ek.hedef };
};
DASH_MODUL2.huni = function (v) { return v.ek; };
DASH_MODUL2.dun = function (v) {
  var d = v.ek.d, K = dashKartlar_(v).o, S = dashSat_(v, d, d), H = dashSat_(v, dashGunEkle_(d, -6), d).k, l = Object.keys(S.k).filter(function (k) { return K[k] && S.k[k].q > 0; }).map(function (k) {
    var c = K[k], hz = Math.max(S.k[k].q, H[k] ? H[k].q / 7 : 0); return Object.assign(dashOzUrun_(c), { q: S.k[k].q, c: S.k[k].c, sb: c.bd.filter(function (b) { return S.s[b.sk] && S.s[b.sk].q; }).map(function (b) { return [b.b, S.s[b.sk].q]; }), bd: c.bd.filter(function (b) { return b.a; }).map(function (b) { return [b.b, b.s]; }), gn: hz ? Math.max(0, c.stok) / hz : null });
  }).sort(function (a, b) { return b.q - a.q || b.c - a.c; });
  return { d: d, h: v.ek.h, a: v.ek.a, b: v.ek.b, top: l.slice(0, 10), kirik: l.filter(function (x) { return x.bd.length > 1 && x.stok > 0 && x.bd.some(function (b) { return b[1] <= 0; }); }).slice(0, 20), risk: l.filter(function (x) { return x.gn !== null && x.gn <= 7; }).sort(function (a, b) { return a.gn - b.gn; }).slice(0, 20) };
};
/** Yükselen örüntü: ürün adındaki ortak 2–3 kelimenin son 7 gün satışı, önceki 8 haftanın haftalık ortalamasına göre. En az 3 ürün, 10 adet ve 1,5 kat. */
DASH_MODUL2.radar = function (v) {
  var b = dashGunEkle_(v.bugun, -1), K = dashKartlar_(v).o, A = dashSat_(v, dashGunEkle_(b, -6), b).k, O = dashSat_(v, dashGunEkle_(b, -62), dashGunEkle_(b, -7)).k, P = {}, ta = 0, to = 0;
  Object.keys(K).forEach(function (k) {
    var c = K[k], a = A[k] || { q: 0, c: 0 }, o = O[k] || { q: 0 }; ta += a.q; to += o.q / 8; if (!a.q && !o.q) return;
    var w = String(c.ad).replace(/[^\wçğıöşüÇĞİÖŞÜ' ]/g, ' ').split(/\s+/).filter(Boolean), g = {}, i, n; for (i = 0; i < w.length; i++) for (n = 2; n < 4 && i + n <= w.length; n++) { var s = w.slice(i, i + n).join(' '); if (s.length > 3 && !/^\d+$/.test(s)) g[s] = 1; }
    Object.keys(g).forEach(function (s) { var p = P[s] = P[s] || { ad: s, q: 0, c: 0, o: 0, u: [] }; p.q += a.q; p.c += a.c; p.o += o.q / 8; if (a.q) p.u.push(k); });
  });
  var gn = to ? ta / to : 1, l = Object.keys(P).map(function (s) { return P[s]; }).filter(function (p) { return p.u.length >= 3 && p.q >= 10 && p.q / Math.max(p.o, 1) >= 1.5; }).map(function (p) { p.kat = p.q / Math.max(p.o, 1); p.fz = p.q - p.o; return p; }).sort(function (a, z) { return z.fz * Math.log(z.kat) - a.fz * Math.log(a.kat) || z.ad.length - a.ad.length; }), s = [];
  l.forEach(function (p) { if (s.length >= 12) return; var h = {}; p.u.forEach(function (k) { h[k] = 1; }); if (s.some(function (z) { var o = z.u.filter(function (k) { return h[k]; }).length; return o / Math.min(z.u.length, p.u.length) > .6; })) return; s.push(p); });
  return { gn: gn, bas: dashGunEkle_(b, -6), bit: b, l: s.map(function (p) { var st = 0, ky = {}; p.u.forEach(function (k) { st += Math.max(0, K[k].stok); ky[K[k].kt] = 1; }); return { ad: p.ad, q: p.q, c: p.c, o: p.o, kat: p.kat, hf: p.q ? st / p.q : null, kt: Object.keys(ky), n: p.u.length, u: p.u.sort(function (a, b) { return A[b].q - A[a].q; }).slice(0, 12).map(function (k) { return Object.assign(dashOzUrun_(K[k]), { q: A[k].q, c: A[k].c }); }) }; }) };
};
