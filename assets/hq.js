/* HQ Induk: hantar borang ke pangkalan data pusat (Supabase).
   Kunci "publishable" memang untuk laman awam; orang awam hanya boleh MENGHANTAR borang, tidak boleh membaca data. */
(function () {
  var URL_ = 'https://xnvewbhjpqlsazaqgmxh.supabase.co', KEY = 'sb_publishable_vU7ngMJU07LZZMb6R24G0Q_AMk6hvOT', Q = 'hq-tertunda';
  function sumber() {
    try {
      var p = new URLSearchParams(location.search), s = p.get('utm_source') || p.get('src') || p.get('ref') || '', c = p.get('utm_campaign') || '';
      if (!s && document.referrer) s = new URL(document.referrer).hostname;
      return (location.pathname.replace(/\/index\.html$/, '/') || '/') + ' · ' + ([s || 'langsung', c].filter(Boolean).join(' · '));
    } catch (e) { return location.pathname; }
  }
  function post(r) {
    return fetch(URL_ + '/rest/v1/prospek', { method: 'POST', keepalive: true,
      headers: { apikey: KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify(r) })
      .then(function (res) { if (!res.ok) throw new Error('HTTP ' + res.status); return true; });
  }
  function simpan(r) { try { var q = JSON.parse(localStorage.getItem(Q) || '[]'); q.push(r); localStorage.setItem(Q, JSON.stringify(q.slice(-20))); } catch (e) {} }
  function hantar(jenama, borang, o) {
    o = o || {};
    var tel = String(o.tel || '').trim().slice(0, 20);
    var r = { jenama: jenama, borang: borang, sumber: o.sumber || sumber(), nama: String(o.nama || '').trim().slice(0, 120) || '(tiada nama)',
      tel: tel, emel: o.emel || null, pdpa: !!o.pdpa, data: o.data || {} };
    return post(r).catch(function () { simpan(r); return false; });
  }
  function flush() {
    var q = []; try { q = JSON.parse(localStorage.getItem(Q) || '[]'); } catch (e) {}
    if (!q.length) return; try { localStorage.removeItem(Q); } catch (e) {}
    q.forEach(function (r) { post(r).catch(function () { simpan(r); }); });
  }
  window.HQ = { hantar: hantar };
  setTimeout(flush, 4000);
})();
