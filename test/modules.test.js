const test = require('node:test'), assert = require('node:assert/strict');
const M = require('../load.js')().DASH_MODUL2, d = require('../sample-data.js')();
const v = (ek) => ({ bugun: d.bugun, ilk: d.geri(460), kat: d.kat, gun: d.gun, ek });
const ar = { bas: d.geri(29), bit: d.bugun, obas: d.geri(59), obit: d.geri(30) };
const net = d.crm.sip.filter((s) => !s.i);

test('RFM covers every customer once and keeps total revenue', () => {
  const r = M.rfm(v(d.crm)); assert.equal(r.S.reduce((t, x) => t + x.n, 0), new Set(net.map((s) => s.m)).size); assert.equal(r.c, net.reduce((t, s) => t + s.c, 0));
});
test('purchase timing and second order agree on repeat buyers', () => {
  const z = M.zaman(v(d.crm)), i = M.ikinci(v(d.crm)); assert.equal(z.n.reduce((a, b) => a + b, 0), i.iki); assert.equal(z.tek, i.tek); assert.ok(i.L.length > 0);
});
test('web orders match the date range', () => {
  const r = M.websiparis(v(d.crm), ar).t; assert.equal(r.n, net.filter((s) => s.t.slice(0, 10) >= ar.bas).length);
});
test('marketplace profit skips returns and orders without cost', () => {
  const r = M.trendyolsiparis(v({ siparisler: d.pazar, kargo: {}, kapsamMin: null }), ar).t, ok = d.pazar.filter((s) => s.d !== 'İade' && !s.me);
  assert.ok(Math.abs(r.net - ok.reduce((t, s) => t + s.net, 0)) < .01); assert.equal(r.kar + r.zarar, ok.length); assert.ok(r.eksik > 0 && r.iade > 0);
});
test('discount check finds the inflated list price', () => {
  const r = M.yonetmelik(v(d.fiyat)); assert.equal(r.n.aykiri, 1); assert.equal(r.l[0].d, 'aykiri'); assert.equal(r.n.uygun, 3);
});
test('radar detects the accelerating product group', () => { assert.ok(M.radar(v()).l.some((x) => /Yeşil Bitkili/.test(x.ad))); });
test('planning, seasonality, sorting, feed, channel and funnel modules return data', () => {
  assert.ok(M.katplan(v()).l.length > 0); assert.equal(M.ozelgun(v()).l.length, 9); assert.ok(M.katopt(v()).l.length > 0);
  const f = M.feed(v()); assert.equal(f.top, 12); assert.equal(f.n.gorselsiz, 1);
  assert.ok(M.trendyol(v({ siparisler: d.pazar, kapsamMin: null }), ar).b.sip > 0);
  assert.ok(M.trendyolurun(v({ urunler: [{ k: 'DMO-1-S', ad: 'Kupa', adet: 6, ciro: 720, net: -20 }] }), ar).l.some((x) => x.i === "Trendyol'da zararda"));
  assert.ok(M.urunanaliz(v({ bas: ar.bas, bit: ar.bit, l: d.kat.filter((x) => x.b === 'S').map((x, i) => [x.sk, x.ad, 40 + i * 30, 3 + i]) }), ar).n.tum === 12);
  assert.ok(M.dun(v({ d: d.geri(1), h: d.geri(8), a: {}, b: {} })).top.length > 0);
});
