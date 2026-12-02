# Pasang backend Sadeeda (Google Sheet) — sekali sahaja, ±10 minit

Borang di website, landing page dan pendaftaran ambassador akan masuk ke **Google Sheet** milik Haji,
dan **Dashboard** membaca sheet yang sama. Lebih mudah buat di MacBook (Chrome/Safari).

1. Buka **https://sheets.new** (login akaun Google syarikat). Namakan fail: `Sadeeda Prospek`.
2. Menu **Extensions → Apps Script**. Padam kod sedia ada, tampal semua isi fail `Code.gs` (folder ini). Tekan ikon **Save**.
3. Di atas, pilih fungsi **sediakan** → tekan **Run** → **Review permissions** → pilih akaun → *Advanced* → *Go to project* → **Allow**.
   (Ini cipta tab `Prospek` dan `Ambassador` dalam sheet.)
4. Ikon gear **Project Settings** → bahagian **Script Properties** → **Add script property**:
   - `KUNCI_DASHBOARD` = kata laluan panjang untuk dashboard (contoh: `Sadeeda-Haramain-2026-xxxx`). **Rahsiakan.**
   - `EMEL_NOTIFIKASI` = emel yang terima notis setiap prospek baharu (pilihan).
5. **Deploy → New deployment** → ikon gear → **Web app**:
   - *Execute as*: **Me**
   - *Who has access*: **Anyone**
   - **Deploy** → salin **Web app URL** (bermula `https://script.google.com/macros/s/…/exec`).
6. Hantar URL itu kepada Claude (atau isi `endpoint` dalam `config.js`). Siap.

**Keselamatan**
- Sesiapa boleh *menghantar* borang, tetapi data hanya boleh *dibaca/diubah* dengan `KUNCI_DASHBOARD`.
- Data prospek kekal dalam Google Sheet Haji, bukan dalam GitHub.
- Kongsi sheet hanya dengan PIC yang perlu. Tukar `KUNCI_DASHBOARD` jika ada staf berhenti.
- Jika kod `Code.gs` dikemas kini: **Deploy → Manage deployments → Edit → Version: New version → Deploy** (URL kekal sama).
