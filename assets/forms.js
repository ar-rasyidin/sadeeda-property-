// Penghantar borang Sadeeda — dikongsi oleh website & landing page.
// Simpan ref ambassador & UTM daripada pautan iklan, kemudian hantar borang ke Google Sheet.
(function () {
  var C = window.SADEEDA || {};
  var q = new URLSearchParams(location.search);
  var keys = ['ref', 'utm_source', 'utm_campaign', 'utm_medium', 'utm_content', 'fbclid'];
  var saved = {};
  try { saved = JSON.parse(localStorage.getItem('sadeedaAttr') || '{}'); } catch (e) {}
  keys.forEach(function (k) { if (q.get(k)) saved[k] = q.get(k).slice(0, 120); });
  try { localStorage.setItem('sadeedaAttr', JSON.stringify(saved)); } catch (e) {}

  function waLink(d) {
    if (!C.whatsapp) return '';
    var t = 'Assalamualaikum Sadeeda Property. Saya ' + (d.nama || '') + ' (' + (d.negara || '') + ') ingin ' +
      (d.jenis === 'ambassador' ? 'mendaftar sebagai Ambassador.' : 'menempah sesi galeri' + (d.tarikh_sesi ? ' pada ' + d.tarikh_sesi + ' ' + (d.waktu_sesi || '') : '') + '.');
    return 'https://wa.me/' + C.whatsapp + '?text=' + encodeURIComponent(t);
  }

  window.sadeedaSend = function (d) {
    var src = saved.utm_source || (saved.fbclid ? 'facebook' : (saved.ref ? 'ambassador' : 'website'));
    d = Object.assign({ sumber: src, kempen: saved.utm_campaign || '', ref: saved.ref || '', halaman: location.pathname }, d);
    if (window.fbq && d.jenis !== 'ambassador') { try { fbq('track', 'Lead'); } catch (e) {} }
    // HQ Induk (Supabase): semua prospek & ambassador masuk ke dashboard pusat
    if (window.HQ) { try { HQ.hantar('sp', d.jenis || 'prospek', { nama: d.nama, tel: d.whatsapp || d.telefon || d.tel || '', emel: d.emel || null, pdpa: true,
      sumber: [d.sumber, d.kempen, d.ref ? 'ref ' + d.ref : '', d.halaman].filter(Boolean).join(' · '), data: d }); } catch (e) {} }
    if (!C.endpoint) {
      // MOD PROTOTAIP: simpan dalam peranti ini supaya muncul dalam dashboard demo
      var amb = d.jenis === 'ambassador', list = [];
      try { list = JSON.parse(localStorage.getItem('sadeedaProto') || '[]'); } catch (e) {}
      var id = (amb ? 'AMB-' : 'SDP-') + 'PROTO-' + Math.random().toString(36).slice(2, 6).toUpperCase();
      var rec = Object.assign({ id: id, tarikh: new Date().toISOString(), peringkat: amb ? 'Daftar' : 'Prospek Baharu', proto: true }, d);
      if (amb) rec.kod_rujukan = 'AMB' + String(900 + list.filter(function (x) { return x.jenis === 'ambassador'; }).length + 1);
      list.push(rec);
      try { localStorage.setItem('sadeedaProto', JSON.stringify(list.slice(-200))); } catch (e) {}
      return Promise.resolve({ ok: true, proto: true, id: id, kod_rujukan: rec.kod_rujukan || '', wa: waLink(d) });
    }
    return fetch(C.endpoint, { method: 'POST', body: JSON.stringify(d) })
      .then(function (r) { return r.json(); })
      .then(function (j) { j.wa = waLink(d); return j; })
      .catch(function () { return { ok: false, wa: waLink(d) }; });
  };
  window.sadeedaRef = saved.ref || '';

  if (C.metaPixel) {
    !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments) }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s) }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    fbq('init', C.metaPixel); fbq('track', 'PageView');
  }
})();
