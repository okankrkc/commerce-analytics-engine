/**
 * Data adapter for Modules.gs. Written for this repository so that the calculation modules
 * run on their own, without the original data layer.
 * v = { bugun, ilk, kat:[variant rows], gun:{ 'YYYY-MM-DD': [[cardId, sku, qty, revenue]] }, ek: module data }
 * variant row: { k:cardId, ad:name, sk:sku, b:size, s:stock, a:active, f:price, lf:listPrice, kt:category, e:createdAt, u:url, g:image }
 */
var GUN_MS_ = 864e5;
function dash2_(n) { return ('0' + n).slice(-2); }
function dashGunEkle_(g, n) { return new Date(Date.parse(g + 'T00:00:00Z') + n * GUN_MS_).toISOString().slice(0, 10); }
function dashFark_(a, b) { return Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / GUN_MS_); }
function dashGunler_(a, b) { var l = []; for (var g = a; g <= b; g = dashGunEkle_(g, 1)) l.push(g); return l; }
/** Groups variants into product cards. */
function dashKartlar_(v) {
  var o = {}, sk = {};
  v.kat.forEach(function (x) {
    var c = o[x.k] = o[x.k] || { k: x.k, ad: x.ad, sk: x.sk, kt: x.kt || 'Diğer', f: x.f, lf: x.lf, e: x.e, u: x.u, g: x.g, a: false, stok: 0, bd: [] };
    c.a = c.a || !!x.a; c.stok += x.s; c.bd.push({ sk: x.sk, b: x.b, s: x.s, a: x.a }); sk[x.sk] = c;
  });
  return { o: o, sk: sk };
}
/** Sales between two days, by card (k) and by sku (s). */
function dashSat_(v, a, b) {
  var r = { k: {}, s: {} };
  dashGunler_(a, b).forEach(function (g) {
    (v.gun[g] || []).forEach(function (x) { [[r.k, x[0]], [r.s, x[1]]].forEach(function (p) { var z = p[0][p[1]] = p[0][p[1]] || { q: 0, c: 0 }; z.q += x[2]; z.c += x[3]; }); });
  });
  return r;
}
function dashOzUrun_(c) { return { k: c.k, ad: c.ad, sk: c.sk, kt: c.kt, stok: c.stok, f: c.f, u: c.u, g: c.g }; }
