/**
 * Sadeeda Property — backend borang & dashboard (Google Sheet + Apps Script)
 * ---------------------------------------------------------------------------
 * Sheet "Prospek"   : semua borang pembeli (landing page, tempahan galeri, Sadeeda Talk)
 * Sheet "Ambassador": pendaftaran ambassador
 * Dashboard membaca & mengemas kini data dengan KUNCI_DASHBOARD (Script Properties).
 * Panduan pasang: lihat SETUP.md
 */
const SH_LEAD = 'Prospek';
const SH_AMB = 'Ambassador';
const H_LEAD = ['id','tarikh','jenis','nama','whatsapp','emel','negara','kategori','bajet','niat','tarikh_sesi','waktu_sesi','mod','sumber','kempen','ref','halaman','peringkat','pic','susulan','catatan','dikemaskini'];
const H_AMB = ['id','tarikh','jenis','nama','whatsapp','emel','negara','kerjaya','rangkaian','kod_rujukan','sumber','peringkat','pic','susulan','catatan','dikemaskini'];
const EDITABLE = ['peringkat','pic','susulan','catatan','tarikh_sesi','waktu_sesi','kategori','bajet'];

function doPost(e) {
  let d = {};
  try { d = JSON.parse((e && e.postData && e.postData.contents) || '{}'); } catch (err) { return out({ ok: false, error: 'bad_json' }); }
  if (d.action === 'list' || d.action === 'update') {
    const key = PropertiesService.getScriptProperties().getProperty('KUNCI_DASHBOARD');
    if (!key || String(d.key || '') !== key) return out({ ok: false, error: 'unauthorized' });
    if (d.action === 'list') return out({ ok: true, prospek: rows_(SH_LEAD, H_LEAD), ambassador: rows_(SH_AMB, H_AMB), masa: new Date().toISOString() });
    return out(update_(d));
  }
  if (d.website) return out({ ok: true }); // perangkap spam (honeypot)
  return out(submit_(d));
}

function doGet() { return out({ ok: true, service: 'Sadeeda Property' }); }

function submit_(d) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const amb = d.jenis === 'ambassador';
    const sh = sheet_(amb ? SH_AMB : SH_LEAD, amb ? H_AMB : H_LEAD);
    const now = new Date();
    const id = (amb ? 'AMB-' : 'SDP-') + Utilities.formatDate(now, 'Asia/Kuala_Lumpur', 'yyMMdd') + '-' + Math.random().toString(36).slice(2, 6).toUpperCase();
    const rec = Object.assign({}, d, { id: id, tarikh: now, peringkat: amb ? 'Daftar' : 'Prospek Baharu', dikemaskini: now });
    if (amb) rec.kod_rujukan = 'AMB' + String(sh.getLastRow()).padStart(3, '0');
    const head = amb ? H_AMB : H_LEAD;
    sh.appendRow(head.map(function (h) { return clean_(rec[h]); }));
    notify_(amb, rec);
    return { ok: true, id: id, kod_rujukan: rec.kod_rujukan || '' };
  } finally { lock.releaseLock(); }
}

function update_(d) {
  const amb = d.sheet === 'ambassador';
  const head = amb ? H_AMB : H_LEAD;
  const sh = sheet_(amb ? SH_AMB : SH_LEAD, head);
  const ids = sh.getRange(2, 1, Math.max(sh.getLastRow() - 1, 1), 1).getValues().map(function (r) { return r[0]; });
  const i = ids.indexOf(d.id);
  if (i < 0) return { ok: false, error: 'not_found' };
  const row = i + 2;
  Object.keys(d.fields || {}).forEach(function (k) {
    if (EDITABLE.indexOf(k) < 0) return;
    const c = head.indexOf(k);
    if (c >= 0) sh.getRange(row, c + 1).setValue(clean_(d.fields[k]));
  });
  sh.getRange(row, head.indexOf('dikemaskini') + 1).setValue(new Date());
  return { ok: true };
}

function rows_(name, head) {
  const sh = sheet_(name, head);
  if (sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, head.length).getValues().map(function (r) {
    const o = {};
    head.forEach(function (h, j) { o[h] = r[j] instanceof Date ? r[j].toISOString() : r[j]; });
    return o;
  });
}

function sheet_(name, head) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(name);
  if (!sh) { sh = ss.insertSheet(name); sh.appendRow(head); sh.setFrozenRows(1); sh.getRange(1, 1, 1, head.length).setFontWeight('bold'); }
  return sh;
}

// Elak suntikan formula & potong teks panjang
function clean_(v) {
  if (v instanceof Date) return v;
  if (v === undefined || v === null) return '';
  let s = String(v).slice(0, 600).trim();
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function notify_(amb, r) {
  const to = PropertiesService.getScriptProperties().getProperty('EMEL_NOTIFIKASI');
  if (!to) return;
  const subj = (amb ? 'Ambassador baharu: ' : 'Prospek baharu: ') + (r.nama || '') + ' (' + (r.negara || '') + ')';
  const body = Object.keys(r).filter(function (k) { return r[k]; }).map(function (k) { return k + ': ' + r[k]; }).join('\n');
  try { MailApp.sendEmail(to, subj, body); } catch (err) {}
}

function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

/** Jalankan sekali dari editor untuk cipta kedua-dua sheet. */
function sediakan() { sheet_(SH_LEAD, H_LEAD); sheet_(SH_AMB, H_AMB); }
