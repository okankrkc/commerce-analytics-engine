/** Fictional, repeatable sample data. Contains no real customers, orders or products. */
module.exports = function () {
  let t = 42; const r = () => (t = (t * 16807) % 2147483647) / 2147483647, pick = (l) => l[Math.floor(r() * l.length)];
  const bugun = '2030-03-15', geri = (n) => new Date(Date.parse(bugun) - n * 864e5).toISOString().slice(0, 10);
  const AD = [['Yeşil Bitkili Seramik Kupa', 'Mutfak'], ['Yeşil Bitkili Keten Defter', 'Kırtasiye'], ['Yeşil Bitkili Bez Çanta', 'Aksesuar'], ['Çizgili Duvar Saati', 'Dekorasyon'], ['Ahşap Masa Lambası', 'Aydınlatma'], ['Çelik Termos', 'Mutfak'], ['Cam Karaf', 'Mutfak'], ['Yün Battaniye', 'Tekstil'], ['Mum Seti', 'Dekorasyon'], ['Bambu Tepsi', 'Mutfak'], ['Pamuklu Havlu', 'Tekstil'], ['Kalem Kutusu', 'Kırtasiye']];
  const kat = [];
  AD.forEach(([ad, kt], i) => ['S', 'M', 'L'].forEach((b, j) => { const f = 120 + i * 35; kat.push({ k: 'P' + (i + 1), ad, sk: 'DMO-' + (i + 1) + '-' + b, b, s: (i === 3 && j === 1) || i === 11 ? 0 : 5 + Math.floor(r() * 60), a: true, f, lf: i % 3 === 0 ? Math.round(f * 1.25) : f, kt, e: geri(i === 9 ? 12 : 300 + i), u: '/urun/' + (i + 1), g: i === 7 ? '' : '/gorsel/' + (i + 1) + '.jpg' }); }));
  // günlük satış: [kart, sku, adet, ciro]; "Yeşil Bitkili" grubu son 7 günde hızlanır
  const gun = {};
  for (let d = 460; d >= 0; d--) gun[geri(d)] = kat.filter((x, i) => r() < (i < 9 && d < 8 && d > 0 ? .75 : .12)).map((x) => { const q = 1 + Math.floor(r() * 2); return [x.k, x.sk, q, q * x.f]; });
  // siparişler: 120 müşteri
  const sip = []; let no = 1000;
  for (let m = 1; m <= 120; m++) {
    const n = 1 + Math.floor(Math.pow(r(), 2.2) * 9), ara = 20 + Math.floor(r() * 50), son = Math.floor(Math.pow(r(), 1.5) * 420), ilkUrun = pick(kat);
    for (let k = n - 1; k >= 0; k--) { const u = k === n - 1 ? ilkUrun : pick(kat), q = 1 + Math.floor(r() * 2); sip.push({ id: String(no++), t: geri(son + k * ara) + 'T1' + (m % 10) + ':30', d: r() < .05 ? 'İptal' : 'Teslim edildi', i: false, c: u.f * q, q, m: 'M' + m, uye: String(m), u: u.sk + '*' + q }); }
  }
  sip.forEach((s) => { s.i = s.d === 'İptal'; }); sip.sort((a, b) => a.t < b.t ? -1 : 1);
  const reh = {}; for (let m = 1; m <= 120; m += 2) reh['M' + m] = [String(m), 'Demo Müşteri ' + m, 'musteri' + m + '@example.com', '', 1, m % 3 ? 1 : 0];
  const crm = { sip, R: [30, 90, 180, 365], F: [1, 2, 4, 7], ilk: geri(460), hedef: geri(460), reh };
  const fiyat = []; kat.forEach((x) => { fiyat.push([geri(90), x.sk, null, x.lf]); if (x.lf > x.f) { if (x.k === 'P4') { fiyat.push([geri(8), x.sk, null, x.f * 1.05]); } fiyat.push([geri(5), x.sk, null, x.f]); } });
  const pazar = Array.from({ length: 40 }, (_, i) => { const x = kat[(i * 7) % kat.length], gh = Math.round(x.f / 1.2 * 100) / 100, m = i % 13 === 4 ? null : Math.round(gh * (i % 9 === 2 ? .95 : .42) * 100) / 100, kh = gh * .17, kg = 32, hz = 5, st = gh * .01; return { t: Date.parse(geri(i % 20) + 'T06:00:00Z'), no: 'ORN-' + (500 + i), d: i % 17 === 3 ? 'İade' : 'Delivered', u: x.ad, ad: 1, gd: x.f, gh, m: m || 0, me: m === null, kh, kg, hz, st, kk: i % 2 ? 'Ekstre' : 'Tahmini', net: gh - (m || 0) - kh - kg - hz - st }; });
  return { bugun, geri, kat, gun, crm, fiyat, pazar };
};
