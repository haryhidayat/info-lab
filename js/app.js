// Penghubung: kejadian, perutean, dan awal aplikasi.
'use strict';
const HALAMAN = [...NAV.map(n => n[0]), 'lainnya'];
function pindah(h) { S.v = HALAMAN.includes(h) ? h : 'beranda'; render(); scrollTo(0, 0); $('#m')?.focus({ preventScroll: true }); }
addEventListener('hashchange', () => { const h = location.hash.slice(1); if (S.token && h !== S.v) pindah(h); });

document.addEventListener('click', e => {
  if (e.target === D) return X.tutup();
  const b = e.target.closest('[data-a]');
  if (b && !b.disabled) X[b.dataset.a]?.(b.dataset.k, b);
});
D.addEventListener('cancel', e => { e.preventDefault(); X.tutup(); });
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('tr[data-a]')) X[e.target.dataset.a](e.target.dataset.k); });

document.addEventListener('submit', async e => {
  e.preventDefault();
  const f = e.target;
  if (f.querySelector('[type=submit]').disabled) return;
  if (f.id === 'fmasuk') formKini = { async fn(d) { masukDengan((await api('auth.masuk', d)).data); render(); if (!S.saya.wajib_ganti) await muat(); } };
  if (f.id === 'fsandi') formKini = { async fn(d) { masukDengan((await api('auth.sandi', d)).data); render(); toast('Kata sandi tersimpan.'); await muat(); } };
  if (formKini) await kirimFormulir(f);
});

document.addEventListener('input', e => {
  const t = e.target;
  if (D.contains(t) && t.type !== 'file') kotor = true;
  const er = t.closest('form')?.querySelector('.err'); if (er) er.textContent = '';
  t.removeAttribute('aria-invalid');
  const h = t.closest('label')?.querySelector('[data-rp]'); if (h) h.textContent = t.value > 0 ? rp(+t.value) : '';
  if (t.id === 'q') { S.ui.q = t.value; $('#list').innerHTML = P.daftar(); }
  if (t.type === 'range') {
    const w = t.dataset.w, s = S.ui.sel[w];
    s[t.dataset.f] = +t.value;
    if (s.b < s.a) { if (t.dataset.f === 'a') s.b = s.a; else s.b = s.a; }
    for (const k of 'ab') { const r = $('#r' + k + w); r.value = s[k]; r.style.setProperty('--p', s[k] + '%'); $('#e' + k + w).textContent = s[k] + '%'; }
    const k = $('#tk' + w); k.style.setProperty('--v', s.b + '%'); k.querySelector('strong').textContent = s.b + '%'; k.querySelector('.low').textContent = s.b <= 20 ? 'Hampir habis' : '';
  }
});
document.addEventListener('change', async e => {
  const t = e.target, u = S.ui;
  if (t.id === 'lokasi_id') X.aturLokasi();
  if (t.id === 'jenis' && $('#bs')) $('#bs').hidden = t.value !== 'Lab';
  if (t.id === 'warna' && $('#stokawal')) document.querySelectorAll('#stokawal [data-w]').forEach(x => { x.hidden = t.value === 'K' && x.dataset.w !== 'K'; });
  if (t.id === 'berkas' && t.files[0]) { X.periksa(t.files[0]); t.value = ''; }
  if (t.id === 'foto' && t.files[0]) {
    const p = $('#pratinjau'); p.innerHTML = '<p class="s">Menyiapkan foto...</p>';
    try { fotoBaru = await kecilkan(t.files[0]); kotor = true; p.innerHTML = `<img class="foto" style="margin-top:10px" alt="Foto yang dipilih" src="${fotoBaru}">`; } catch (x) { fotoBaru = ''; p.innerHTML = `<p class="err">${esc(x.message)}</p>`; }
  }
  if (t.id === 'kas_pakai') $('#bk').hidden = t.value !== 'sebagian';
  if (t.id === 'tglisi') u.tglIsi = t.value;
  const m = { fl: 'fl', fs: 'fs', lapLok: 'lapLok', per: 'per', kasPer: 'kasPer', kondLok: 'kondLok', printer: 'printer' }[t.id];
  if (m && !D.open) { u[m] = t.value; if (m === 'printer') Object.assign(u, { sel: {}, kid: '' }); if (m === 'fl' || m === 'fs') $('#list').innerHTML = P.daftar(); else render(); }
});
// Kembali ke aplikasi setelah beberapa menit: ambil data terbaru, kecuali sedang mengisi sesuatu
document.addEventListener('visibilitychange', () => { if (!document.hidden && S.token && S.siap && !D.open && !Object.keys(S.ui.sel).length && Date.now() - S.dimuat > 120000) muat(); });
addEventListener('online', () => { if (S.token && S.luring) muat(); });
addEventListener('beforeunload', e => { if (kotor) e.preventDefault(); });

(function mulai() {
  S.token = Simpan.ambil('token') || '';
  const d = S.token && Simpan.ambil('data');
  if (d?.db?.Lokasi) { S.saya = d.saya; TABEL.forEach(t => { S.db[t] = d.db[t] || []; }); S.siap = S.sementara = true; }
  const h = location.hash.slice(1); if (HALAMAN.includes(h)) S.v = h;
  if (history.state?.panel) history.replaceState(null, '');
  render();
  if (S.token && urlSiap()) muat();
})();
