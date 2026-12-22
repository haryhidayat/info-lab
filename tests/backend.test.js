// Jalankan: node --test tests/*.test.js
const test = require('node:test'), assert = require('node:assert'), buat = require('./tiruan-gas');
let no = 0;
function siap() {
  const x = buat(), masuk = (username, sandi) => x.kirim({ action: 'auth.masuk', data: { username, sandi } });
  const ganti = (u, s, b) => { const a = masuk(u, s); return x.kirim({ action: 'auth.sandi', token: a.data.token, data: { lama: s, baru: b } }).data.token; };
  const adm = ganti('admin', x.sandiAwal, 'rahasia123');
  const api = (token, action, data, kid) => x.kirim({ action, token, data, kirim_id: kid || 'k' + ++no });
  const A = (a, d, k) => api(adm, a, d, k), ok = r => { assert.equal(r.success, true, r.message); return r; }, tolak = (r, re) => { assert.equal(r.success, false); assert.match(r.message, re); return r; };
  const baru = (username, peran) => { const r = ok(A('pengguna.simpan', { nama: username, username, peran })); return ganti(username, r.data.sandi, 'sandibarué1'); };
  const muat = t => ok(api(t || adm, 'data.muat', {})).data.tabel;
  return { x, masuk, adm, api, A, ok, tolak, baru, muat };
}
const pc = (o = {}) => ({ tabel: 'PC', lokasi_id: 'LK-0001', nomor_duduk: 'A1', merek_tipe: 'Lenovo', prosesor: 'i5', ram_gb: 8, jenis_penyimpanan: 'SSD NVMe', kapasitas_gb: 512, os: 'W11', tahun_beli: 2022, harga_awal: 7e6, ...o });
const tinta = { merek_tipe: 'Epson 003', warna: 'CMYK', satuan: 'Botol', stok_minimum: 2, stok: { C: 5, M: 1, Y: 3, K: 3 } };
const printer = { tabel: 'Printer', lokasi_id: 'LK-0002', merek_tipe: 'Epson L3210', tinta: 'Epson 003', tahun_beli: 2022, harga_awal: 2e6 };

test('setup dua kali tidak menimpa rahasia dan data', () => {
  const s = siap(), p = { ...s.x.props }; s.ok(s.A('aset.simpan', pc()));
  s.x.g.setupAppEnvironment();
  assert.deepEqual(s.x.props, p); assert.equal(s.muat().PC.length, 1); assert.equal(s.x.pemicu.length, 2);
});
test('login: wajib ganti sandi, kunci setelah 5 kali gagal, sesi lama dicabut', () => {
  const s = siap(), r = s.ok(s.A('pengguna.simpan', { nama: 'Budi', username: 'budi', peran: 'Teknisi' })), t = s.masuk('budi', r.data.sandi).data.token;
  assert.equal(s.api(t, 'data.muat').code, 'GANTI_SANDI');
  for (let i = 0; i < 5; i++) assert.equal(s.masuk('budi', 'salah').code, 'LOGIN');
  assert.equal(s.masuk('budi', r.data.sandi).code, 'KUNCI');
  s.ok(s.A('pengguna.reset', { id: 'US-0002' }));
  assert.equal(s.api(t, 'data.muat').code, 'SESI');
  assert.equal(s.api(s.adm + 'x', 'data.muat').code, 'SESI'); assert.equal(s.x.kirim('bukan json').success, false); s.tolak(s.A('constructor'), /tidak dikenal/);
});
test('rahasia tidak tersimpan di sheet', () => {
  const s = siap(); s.baru('budi', 'Teknisi');
  const isi = JSON.stringify(Object.values(s.x.db()).map(b => b.d()));
  for (const [k, v] of Object.entries(s.x.props)) if (/^(SANDI|SESSION)/.test(k)) assert.ok(!isi.includes(v));
});
test('kursi: wajib, harus ada, unik di antara PC aktif', () => {
  const s = siap(); s.tolak(s.A('aset.simpan', pc({ nomor_duduk: '' })), /wajib/); s.tolak(s.A('aset.simpan', pc({ nomor_duduk: 'A6' })), /tidak ada/);
  s.ok(s.A('aset.simpan', pc())); s.ok(s.A('aset.simpan', pc({ nomor_duduk: 'Guru' }))); s.tolak(s.A('aset.simpan', pc()), /sedang dipakai PC-0001/);
  assert.equal(s.muat().PC.length, 2);
  s.ok(s.A('rusak.lapor', { aset_id: 'PC-0001', keluhan: 'mati' }));
  s.ok(s.A('aset.keluar', { id: 'PC-0001', tanggal: '2026-01-02', alasan: 'Rusak total' }));
  assert.equal(s.muat().Riwayat_Kerusakan[0].hasil, 'Tidak bisa diperbaiki');
  s.ok(s.A('aset.simpan', pc())); s.tolak(s.A('aset.kembali', { id: 'PC-0001' }), /sedang dipakai/);
});
test('peran: Teknisi tanpa harga, Pimpinan hanya melihat', () => {
  const s = siap(), t = s.baru('budi', 'Teknisi'), p = s.baru('ibu', 'Pimpinan');
  s.ok(s.A('stok.jenis', tinta)); s.ok(s.A('aset.simpan', pc())); s.ok(s.A('stok.beli', { id: 'TN-0001', jumlah: 1, harga_satuan: 85123, toko: 'Toko Rahasia', tanggal: '2026-01-05' }));
  const lihat = JSON.stringify(s.api(t, 'data.muat')); for (const k of ['harga', 'toko', '85123', '7000000', 'Toko Rahasia']) assert.ok(!lihat.includes(k), k);
  const lapor = s.ok(s.api(t, 'rusak.lapor', { aset_id: 'PC-0001', keluhan: 'x' })); assert.ok(!JSON.stringify(lapor).includes('harga'));
  assert.equal(s.api(t, 'aset.simpan', pc()).code, 'IZIN'); assert.equal(s.api(t, 'stok.beli', {}).code, 'IZIN');
  for (const a of Object.keys(require('vm').runInContext('RUTE', s.x.g))) if (/^(aset|rusak|tinta|stok|lokasi|pengguna|pengaturan)/.test(a)) assert.equal(s.api(p, a, {}).code, 'IZIN', a);
  assert.equal(s.muat(p).PC[0].harga_awal, 7e6); assert.equal(s.muat(p).Pengguna, undefined);
});
test('tinta: isi, batal, stok tidak negatif, tanpa pengiriman ganda', () => {
  const s = siap(); s.ok(s.A('stok.jenis', tinta)); s.ok(s.A('aset.simpan', printer));
  const isi = (w, n, a, b) => ({ printer_id: 'PR-0001', item: [{ warna: w, jumlah: n, level_sebelum: a, level_sesudah: b }] }), stok = i => s.muat().Stok_Tinta[i].stok;
  s.ok(s.A('tinta.isi', isi('C', 1, 10, 90), 'sama')); s.ok(s.A('tinta.isi', isi('C', 1, 10, 90), 'sama'));
  assert.equal(stok(0), 4); assert.equal(s.muat().Pengisian_Tinta.length, 1); assert.equal(s.muat().Printer[0].level_c, 90);
  s.ok(s.A('tinta.isi', isi('M', 1, 5, 80))); s.tolak(s.A('tinta.isi', isi('M', 1, 5, 80)), /tidak cukup/);
  s.tolak(s.A('tinta.isi', { printer_id: 'PR-0001', item: [{ warna: 'Y', jumlah: 1, level_sebelum: 0, level_sesudah: 50 }, { warna: 'M', jumlah: 1, level_sebelum: 0, level_sesudah: 50 }] }), /tidak cukup/);
  assert.equal(stok(2), 3, 'gagal sebagian tidak boleh tersimpan');
  assert.equal(s.ok(s.A('tinta.batal', { id: 'IS-0001', alasan: 'salah' })).data.level_pulih, true);
  assert.equal(stok(0), 5); assert.equal(s.muat().Printer[0].level_c, 10); s.tolak(s.A('tinta.batal', { id: 'IS-0001', alasan: 'x' }), /sudah/);
  s.tolak(s.A('stok.sesuai', { id: 'TN-0001', jumlah: 3 }), /Alasan/); s.ok(s.A('stok.sesuai', { id: 'TN-0001', jumlah: 3, alasan: 'hitung' }));
  const t = s.muat(); t.Stok_Tinta.forEach(k => assert.equal(k.stok, t.Mutasi_Tinta.filter(m => m.tinta_id === k.id).reduce((a, m) => a + m.jumlah, 0)));
});
test('kerusakan mengubah status aset', () => {
  const s = siap(), st = () => s.muat().PC[0].status; s.ok(s.A('aset.simpan', pc()));
  s.ok(s.A('rusak.lapor', { aset_id: 'PC-0001', keluhan: 'a' })); assert.equal(st(), 'Rusak');
  s.ok(s.A('rusak.lapor', { aset_id: 'PC-0001', keluhan: 'b' })); s.ok(s.A('rusak.mulai', { id: 'RK-0001' })); assert.equal(st(), 'Rusak');
  s.ok(s.A('rusak.mulai', { id: 'RK-0002' })); assert.equal(st(), 'Diperbaiki');
  s.ok(s.A('rusak.selesai', { id: 'RK-0001', hasil: 'Selesai', tindakan: 'x', biaya: 0 })); assert.equal(st(), 'Diperbaiki');
  s.ok(s.A('rusak.selesai', { id: 'RK-0002', hasil: 'Selesai', tindakan: 'x', biaya: 5000 })); assert.equal(st(), 'Baik');
});
test('impor: tukar kursi boleh, satu baris salah membatalkan semua', () => {
  const s = siap(), kursi = ['A1', 'A2', 'A3', 'A4', 'A5', 'B1', 'B2', 'B3', 'B4', 'B5', 'B6'];
  s.ok(s.A('aset.impor', { tabel: 'PC', baris: kursi.map((k, i) => pc({ no: i + 2, nomor_duduk: k })) }));
  const kini = s.muat().PC; s.ok(s.A('aset.impor', { tabel: 'PC', baris: kini.map((p, i) => ({ ...p, no: i + 2, nomor_duduk: kursi[(i + 1) % 11] })) }));
  assert.deepEqual(s.muat().PC.map(p => p.nomor_duduk), [...kursi.slice(1), 'A1']);
  s.tolak(s.A('aset.impor', { tabel: 'PC', baris: [pc({ no: 2, nomor_duduk: 'C1' }), pc({ no: 3, nomor_duduk: 'C2', ram_gb: 'x' })] }), /Baris 3: RAM/);
  s.tolak(s.A('aset.impor', { tabel: 'PC', baris: [pc({ no: 2, nomor_duduk: 'C1', status: 'Keluar' })] }), /Status Keluar/); assert.equal(s.muat().PC.length, 11);
});
test('teks mirip rumus tetap teks, foto hanya milik data aplikasi', () => {
  const s = siap(); s.ok(s.A('aset.simpan', pc({ merek_tipe: '=IMPORTXML("x")', foto: '/9j/AAAA' }))); assert.equal(s.muat().PC[0].merek_tipe, '=IMPORTXML("x")');
  assert.match(s.ok(s.A('foto.ambil', { id: 'PC-0001' })).data, /^data:image\/jpeg/); s.tolak(s.A('foto.ambil', { id: s.x.props.SPREADSHEET_ID }), /tidak dikenal/); s.tolak(s.A('aset.simpan', pc({ nomor_duduk: 'A2', foto: 'PHN2Zz4=' })), /Foto/);
});
test('lokasi dan pengguna: pengaman', () => {
  const s = siap(), L = { id: 'LK-0001', nama: 'Labkom', susunan_kursi: 'A:5,B:6' }; s.ok(s.A('aset.simpan', pc({ nomor_duduk: 'Guru' })));
  s.tolak(s.A('lokasi.simpan', L), /Guru masih dipakai/); s.tolak(s.A('lokasi.simpan', { ...L, susunan_kursi: 'A5' }), /tidak benar/); s.tolak(s.A('lokasi.simpan', { ...L, susunan_kursi: 'A:5,Guru:A-A', aktif: 'Tidak' }), /aset aktif/);
  s.tolak(s.A('pengguna.simpan', { id: 'US-0001', nama: 'x', username: 'admin', peran: 'Teknisi' }), /akun sendiri/);
});
test('email hanya bila stok rendah; cadangan maksimal 8', () => {
  const s = siap(); s.x.g.doPost({ postData: { contents: '{}' } }); s.x.g.cekStokHarian(); assert.equal(s.x.email.length, 0);
  s.ok(s.A('stok.jenis', tinta)); s.muat(); s.x.g.cekStokHarian(); assert.equal(s.x.email.length, 1); assert.match(s.x.email[0][2], /Magenta: sisa 1/); assert.doesNotMatch(s.x.email[0][2], /Cyan/);
  for (let i = 0; i < 10; i++) s.x.g.cadanganMingguan();
});

test('kas: hanya pemilik, saldo tidak minus, pembatalan', () => {
  const s = siap(), a2 = s.baru('admin2', 'Admin'), t = s.baru('budi', 'Teknisi'), H = '2026-01-05', K = (jenis, jumlah, o) => s.A('kas.simpan', { jenis, jumlah, tanggal: H, kategori: 'Umum', ...o });
  s.ok(K('Saldo awal', 100000)); s.tolak(K('Saldo awal', 5), /sudah diisi/); s.ok(K('Masuk', 50000, { foto: '/9j/AAAA' })); s.tolak(K('Keluar', 150001), /tidak cukup. Tersedia Rp 150.000/); s.tolak(K('Keluar', -5), /antara/); s.ok(K('Keluar', 120000));
  s.tolak(s.A('kas.batal', { id: 'KS-0001', alasan: 'x' }), /sudah terpakai/); s.ok(s.A('kas.batal', { id: 'KS-0003', alasan: 'x' })); s.tolak(s.A('kas.batal', { id: 'KS-0003', alasan: 'x' }), /sudah/);
  for (const x of [a2, t]) { assert.equal(s.muat(x).Kas, undefined); for (const r of ['kas.simpan', 'kas.batal', 'kas.servis']) assert.equal(s.api(x, r, {}).code, 'IZIN'); assert.equal(s.api(x, 'foto.ambil', { id: 'KS-0002' }).code, 'IZIN'); }
  assert.match(s.ok(s.A('foto.ambil', { id: 'KS-0002' })).data, /^data:/);
  assert.equal(s.api(a2, 'pengguna.reset', { id: 'US-0001' }).code, 'IZIN'); assert.equal(s.api(a2, 'pengguna.simpan', { id: 'US-0001', nama: 'x', username: 'admin', peran: 'Teknisi' }).code, 'IZIN');
});
test('jalan pintas kas: penuh, sebagian, dan gagal tanpa jejak', () => {
  const s = siap(), t = s.baru('budi', 'Teknisi'), a2 = s.baru('admin2', 'Admin'), saldo = () => s.muat().Kas.reduce((n, k) => n + (k.dibatalkan === 'Ya' ? 0 : k.jenis === 'Keluar' ? -k.jumlah : k.jumlah), 0), beli = o => ({ id: 'TN-0001', jumlah: 4, harga_satuan: 85000, toko: 'Maju', tanggal: '2026-01-05', ...o });
  s.ok(s.A('stok.jenis', tinta)); s.ok(s.A('kas.simpan', { jenis: 'Saldo awal', jumlah: 300000, tanggal: '2026-01-01' }));
  s.tolak(s.A('stok.beli', beli({ kas_jumlah: 340000 })), /tidak cukup/); s.tolak(s.A('stok.beli', beli({ kas_jumlah: 340001 })), /melebihi/); assert.equal(s.muat().Stok_Tinta[0].stok, 5, 'stok tidak berubah bila kas gagal');
  s.ok(s.A('stok.beli', beli({ kas_jumlah: 200000 }))); assert.equal(saldo(), 100000); const k = s.muat().Kas[1]; assert.equal(k.total_belanja, 340000); assert.equal(k.ref_id, s.muat().Mutasi_Tinta.at(-1).id);
  assert.equal(s.api(a2, 'stok.beli', beli({ kas_jumlah: 10 })).code, 'IZIN');
  s.ok(s.A('aset.simpan', pc({ harga_awal: 50000, kas_jumlah: 50000 }))); assert.equal(saldo(), 50000); s.ok(s.A('aset.simpan', { ...pc({ harga_awal: 50000, kas_jumlah: 50000 }), id: 'PC-0001' })); assert.equal(saldo(), 50000, 'mengubah aset tidak memotong kas');
  s.ok(s.api(t, 'rusak.lapor', { aset_id: 'PC-0001', keluhan: 'a' })); assert.equal(s.api(t, 'rusak.selesai', { id: 'RK-0001', hasil: 'Selesai', tindakan: 'x', biaya: 30000, kas_jumlah: 1 }).code, 'IZIN');
  const r = s.ok(s.api(t, 'rusak.selesai', { id: 'RK-0001', hasil: 'Selesai', tindakan: 'x', biaya: 30000 })); assert.equal(r.patch.Kas, undefined);
  s.ok(s.A('kas.servis', { id: 'RK-0001', kas_jumlah: 20000 })); s.tolak(s.A('kas.servis', { id: 'RK-0001', kas_jumlah: 20000 }), /Paling banyak Rp 10.000/); assert.equal(saldo(), 30000);
});
test('AI: kunci tidak bocor, data tanpa nama dan harga', () => {
  const s = siap(), t = s.baru('budi', 'Teknisi'), kunci = 'KUNCI.uji-' + 'x'.repeat(20); s.ok(s.A('aset.simpan', pc({ lokasi_id: 'LK-0002', pengguna_pc: 'Ibu Rahasia', harga_awal: 7654321 })));
  assert.equal(s.A('ai.analisa', {}).code, 'AI_KUNCI'); s.tolak(s.A('rahasia.simpan', { kunci: 'SESSION_SECRET', nilai: kunci }), /tidak diizinkan/); s.tolak(s.A('rahasia.simpan', { kunci: 'GEMINI_API_KEY', nilai: 'x' }), /tidak benar/);
  s.ok(s.A('rahasia.simpan', { kunci: 'GEMINI_API_KEY', nilai: kunci })); assert.equal(s.api(t, 'ai.analisa', {}).code, 'IZIN');
  s.x.ai.kode = 403; const g = s.tolak(s.A('ai.analisa', {}), /ditolak/); delete s.x.cache.ai_jeda; s.x.ai.kode = 200; const h = s.ok(s.A('ai.analisa', {})); assert.equal(h.data.jumlah_pc, 1); s.tolak(s.A('ai.analisa', {}), /Tunggu/);
  const { u, o } = s.x.ai.kirim[0]; assert.ok(!u.includes(kunci)); assert.ok(!/Ibu Rahasia|7654321|Kantor TU/.test(o.payload)); const semua = JSON.stringify([g, h, s.api(s.adm, 'data.muat', {}), Object.values(s.x.db()).map(b => b.d())]); assert.ok(!semua.includes(kunci)); assert.equal(s.ok(s.A('data.muat', {})).data.ai.hasil.jumlah_pc, 1); assert.equal(s.ok(s.api(t, 'data.muat', {})).data.ai, undefined);
});
test('pembaruan: data lama tetap jalan setelah setup diulang', () => {
  const s = siap(); s.ok(s.A('aset.simpan', pc())); delete s.x.db().Kas; delete s.x.props.KAS_PEMILIK;
  assert.equal(s.muat().PC.length, 1, 'sebelum setup ulang aplikasi tetap jalan'); assert.equal(s.A('kas.simpan', {}).code, 'IZIN'); s.x.g.setupAppEnvironment(); assert.deepEqual(s.muat().Kas, []);
});
