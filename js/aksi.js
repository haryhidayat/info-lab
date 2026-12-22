// Aksi: dipanggil dari tombol lewat data-a="nama" data-k="kunci".
'use strict';
const opsiAset = () => semuaAset().filter(aktif).map(a => [a.id, `${tempat(a)}: ${a.merek_tipe}`]);
let hasilImpor = null;
async function berkas(janji, pesan) { toast('Menyiapkan berkas...'); try { await janji(); toast(pesan); } catch (e) { console.error(e); toast(e instanceof Galat ? e.message : 'Berkas gagal dibuat. Coba lagi.'); } }

const X = {
  /* ---------- navigasi ---------- */
  async go(k) { await tutup(); if (location.hash.slice(1) === k) pindah(k); else location.hash = k; },
  bukaDenah() { S.ui.kat = 'Lab'; S.ui.lihat = 'denah'; X.go('aset'); },
  bukaStok() { S.ui.tinta = 'stok'; X.go('tinta'); },
  bukaIsi() { S.ui.tinta = 'isi'; X.go('tinta'); },
  async bukaImpor() { S.ui.kat = 'Lab'; await X.go('aset'); X.impor(); },
  status(k) { const u = S.ui; u.fs = k; u.fl = u.q = ''; u.lihat = 'daftar'; u.kat = Object.keys(KAT).find(x => semuaAset().some(a => kat(a) === x && a.status === k)) || 'Lab'; X.go('aset'); },
  kat(k) { Object.assign(S.ui, { kat: k, q: '', fl: '' }); render(); },
  lab(k) { S.ui.lab = k; S.ui.fl = ''; render(); },
  lihat(k) { S.ui.lihat = k; render(); },
  rusakTab(k) { S.ui.rusak = k; render(); },
  tintaTab(k) { S.ui.tinta = k; render(); },
  lap(k) { S.ui.lap = k; render(); },
  async tutup() { if (bolehTutup()) await tutup(); },
  segarkan() { muat(true); },
  lihatSandi(k, b) { const i = $('#' + k), t = i.type === 'password'; i.type = t ? 'text' : 'password'; b.textContent = t ? 'Tutup' : 'Lihat'; },

  /* ---------- aset ---------- */
  aset(k) {
    const a = A(k), r = lama(S.db.Riwayat_Kerusakan.filter(r => r.aset_id === k)), pr = a.tabel === 'Printer';
    panel(esc(a.merek_tipe), `${a.id}. ${esc(tempat(a))}`, `<div>${st(a.status)}</div>${a.foto_id ? '<div id="fotolihat"><div class="foto rangka"></div></div>' : ''}${pr ? tanks(a) : ''}
    ${dl([['Jenis', esc(a.jenis)], ['Prosesor', esc(a.prosesor)], ['RAM', a.ram_gb && num(a.ram_gb) + ' GB'], ['Penyimpanan', a.jenis_penyimpanan && `${esc(a.jenis_penyimpanan)} ${num(a.kapasitas_gb)} GB`], ['Sistem operasi', esc(a.os)], ['Monitor', esc(a.monitor)], ['Spesifikasi', esc(a.spesifikasi)], ['Tinta', esc(a.tinta)], ['Tahun beli', a.tahun_beli], ['Harga awal', hrg() ? rp(a.harga_awal) : ''], ['Tanggal keluar', a.tanggal_keluar && tgl(a.tanggal_keluar)], ['Alasan keluar', esc(a.alasan_keluar)], ['Catatan', esc(a.catatan)]])}
    ${a.tabel === 'PC' && aktif(a) ? X.nilai(a) : ''}<div><h3>Riwayat kerusakan</h3>${r.map(r => `<button class="li" data-a="rusak" data-k="${r.id}"><span class="g"><b>${esc(r.keluhan)}</b><small>${tgl(r.tanggal_lapor)}${r.tindakan ? '. ' + esc(r.tindakan) : ''}${r.biaya ? '. ' + rp(r.biaya) : ''}</small></span>${st(r.hasil)}</button>`).join('') || '<p class="s">Belum pernah rusak.</p>'}</div>
    <div class="row wrap">${!aktif(a) ? (adm() ? btn('kembali', 'Kembalikan jadi aktif', { c: 'g', k }) : '') : `${tek() && pr ? btn('isiPrinter', 'Isi tinta', { c: 'p g', k }) : ''}${tek() ? btn('lapor', 'Lapor kerusakan', { c: (pr ? '' : 'p') + ' g', k }) : ''}${adm() ? btn('ubah', 'Ubah', { c: 'g', k, off: S.sementara }) + (a.tabel === 'PC' ? btn('duplikat', 'Duplikat', { c: 'g', k, off: S.sementara }) : '') + btn('keluarkan', 'Tandai keluar', { c: 'd g', k }) : ''}`}</div>`);
    if (a.foto_id) tampilFoto(a.id, a.foto_id);
  },
  nilai(a) {
    const n = nilaiPC(a);
    return `<div><div class="row sp" style="margin-bottom:6px"><h3>Nilai PC</h3>${lencana(n.skor)}</div>${n.bagian.map(b => `<div class="hb" style="--lw:110px"><span>${b[0]}</span><span class="rel"><i style="width:${b[1]}%;background:var(--pri)"></i></span><b class="n">${b[1]}</b></div>`).join('')}${n.saran.length ? `<p><b>${n.saran.join(', ')}</b>${n.sesudah > n.skor ? `<br><small>Nilainya naik dari ${n.skor} menjadi ${n.sesudah}</small>` : ''}</p>` : ''}${n.win11 ? '<p class="s">Prosesor di bawah syarat resmi Windows 11.</p>' : ''}${n.catatan ? `<p class="s">${n.catatan}</p>` : ''}</div>`;
  },
  isiPrinter(k) { S.ui.printer = k; S.ui.sel = {}; X.bukaIsi(); },
  tambah() { X.formAset(S.ui.kat); },
  async tambahPrinter() { S.ui.kat = 'Printer'; await X.go('aset'); X.formAset('Printer'); },
  kursi(d) { X.formAset('Lab', null, { kursi: d }); },
  ubah(k) { X.formAset(kat(A(k)), A(k)); },
  duplikat(k) { X.formAset(kat(A(k)), A(k), { dup: true }); },
  formAset(K, a, { dup, kursi } = {}) {
    const e = a || {}, t = K === 'Lab' || K === 'Kantor' ? 'PC' : K, baru = !a || dup, thn = new Date().getFullYear();
    if (t === 'Printer' && !merekTinta().length) { toast('Tambahkan jenis tintanya dulu, lalu printernya.'); return X.jenisTinta(); }
    const lokasi = lokAktif(baru && t === 'PC' ? K : '').map(l => [l.id, l.nama]);
    if (!lokasi.length) return toast(`Belum ada lokasi ${K === 'Lab' ? 'lab' : 'kantor'}. Tambahkan di Pengaturan.`);
    const lokAwal = e.lokasi_id || (K === 'Lab' ? labKini().id : S.ui.fl && lokasi.some(l => l[0] === S.ui.fl) ? S.ui.fl : lokasi[0][0]), bebas = kursiBebas(lokAwal, baru ? '' : a.id);
    if (K === 'Lab' && !bebas.length) return toast('Semua kursi lab sudah terisi. Tandai keluar PC lama dulu.');
    const urut = susun(lok(lokAwal)).kursi, duduk = kursi || (dup ? bebas.find(d => urut.indexOf(d) > urut.indexOf(a.nomor_duduk)) || bebas[0] : e.nomor_duduk);
    formulir({
      judul: dup ? 'Duplikat PC' : a ? 'Ubah aset' : 'Tambah ' + KAT[K], sub: dup ? 'Spesifikasi disalin.' + (K === 'Lab' ? ' Kursi kosong berikutnya dipilihkan.' : '') : a ? a.id : 'Kode aset dibuat otomatis.', tombol: 'Simpan aset',
      isi: `${F('lokasi_id', 'Lokasi', { op: lokasi, v: lokAwal })}${t === 'PC' ? `<div id="bd">${F('nomor_duduk', 'Nomor duduk', { op: bebas, v: duduk })}</div><div id="bu">${F('pengguna_pc', 'Pengguna PC', { v: dup ? '' : e.pengguna_pc, opt: 1 })}</div>` : ''}${t === 'Perangkat_Lain' ? F('jenis', 'Jenis perangkat', { v: e.jenis, at: 'list="jenislist"' }) + `<datalist id="jenislist">${unik(['Proyektor', 'Switch', 'Router', 'UPS', 'Scanner', ...S.db.Perangkat_Lain.map(x => x.jenis)]).map(x => `<option>${esc(x)}</option>`).join('')}</datalist>` : ''}
      ${F('merek_tipe', 'Merek dan tipe', { v: e.merek_tipe })}${t === 'PC' ? `${F('prosesor', 'Prosesor', { v: e.prosesor, opt: 1 })}<div class="row" style="align-items:flex-end">${F('ram_gb', 'RAM (GB)', { t: 'number', min: 1, v: e.ram_gb || 8, step: 'any' })}${F('kapasitas_gb', 'Kapasitas (GB)', { t: 'number', min: 1, v: e.kapasitas_gb || 256, step: 'any' })}</div>${F('jenis_penyimpanan', 'Jenis penyimpanan', { op: DISK, v: e.jenis_penyimpanan })}<div class="row" style="align-items:flex-end">${F('os', 'Sistem operasi', { v: e.os, opt: 1 })}${F('monitor', 'Monitor', { v: e.monitor, opt: 1 })}</div>` : ''}
      ${t === 'Printer' ? F('tinta', 'Tinta yang dipakai', { op: unik([...merekTinta(), ...(e.tinta ? [e.tinta] : [])]), v: e.tinta, ket: a ? 'Mengganti jenis tinta mengosongkan catatan level.' : '' }) : ''}${t === 'Perangkat_Lain' ? F('spesifikasi', 'Spesifikasi', { v: e.spesifikasi, opt: 1 }) : ''}
      <div class="row" style="align-items:flex-end">${F('tahun_beli', 'Tahun beli', { t: 'number', min: 1990, max: thn, v: e.tahun_beli || thn })}${F('harga_awal', 'Harga awal (Rp)', { t: 'number', v: e.harga_awal })}</div>${F('catatan', 'Catatan', { v: dup ? '' : e.catatan, opt: 1 })}${baru ? FKas() : ''}${FFoto(!baru && e.foto_id)}`,
      async kirim(f, kid) { await kirim('aset.simpan', { ...f, kas_jumlah: kasDipakai(f, f.harga_awal), tabel: t, id: baru ? '' : a.id, foto: fotoBaru }, kid); await beres('Aset tersimpan.'); }
    });
    X.aturLokasi(true);
  },
  /** Tampilkan nomor duduk untuk lab, nama pengguna untuk kantor. */
  aturLokasi(awal) {
    const l = $('#lokasi_id'), bd = $('#bd');
    if (!l || !bd) return;
    const lab = lok(l.value).jenis === 'Lab';
    bd.hidden = !lab; $('#bu').hidden = lab;
    if (!awal && lab) $('#nomor_duduk').innerHTML = isiSelect(kursiBebas(l.value, '').map(d => [d, d]));
  },
  keluarkan(k) {
    formulir({ judul: 'Tandai keluar', sub: `${esc(A(k).merek_tipe)}, ${k}. Riwayatnya tetap tersimpan.`, tombol: 'Tandai keluar', bahaya: true,
      isi: F('tanggal', 'Tanggal keluar', { t: 'date', v: hariIni(), at: `max="${hariIni()}"` }) + F('alasan', 'Alasan', { op: ['Dihibahkan', 'Dijual', 'Hilang', 'Rusak total', 'Lainnya'] }) + F('keterangan', 'Keterangan', { opt: 1 }),
      async kirim(f, kid) { await kirim('aset.keluar', { ...f, id: k }, kid); await beres(`${k} ditandai keluar.`); } });
  },
  kembali(k) { formulir({ judul: 'Kembalikan aset', sub: `${esc(A(k).merek_tipe)}, ${k}`, isi: '<p>Aset akan aktif lagi dengan status Baik.</p>', tombol: 'Kembalikan', async kirim(_, kid) { await kirim('aset.kembali', { id: k }, kid); await beres(`${k} aktif kembali.`); } }); },

  /* ---------- Excel dan laporan ---------- */
  ekspor() { berkas(() => eksporAset(S.ui.kat), 'Berkas Excel diunduh.'); },
  templat() { berkas(() => templatAset(S.ui.kat), 'Templat diunduh.'); },
  lapExcel() { X.unduhExcel(susunLaporan()); },
  unduhExcel(l) { berkas(() => tulisExcel(l.judul, [l.kolom.map(k => k.t), ...l.baris.map(r => r.map(v => v ?? ''))], { uang: l.kolom.flatMap((k, i) => (k.uang ? [i] : [])) }), 'Berkas Excel diunduh.'); },
  lapPdf() { const l = susunLaporan(); berkas(() => tulisPdf(l), 'Berkas PDF diunduh.'); },
  impor() {
    const k = S.ui.kat; hasilImpor = null;
    if (k === 'Lab' && !labKini()) return toast('Belum ada lab. Tambahkan di Pengaturan.');
    if (k === 'Printer' && !merekTinta().length) { toast('Tambahkan jenis tintanya dulu.'); return X.jenisTinta(); }
    panel('Excel ' + esc(namaKat(k)), 'Isi atau ambil banyak data sekaligus.', `<div class="li mb"><span class="g"><b>Ekspor data</b><small>Semua ${esc(namaKat(k))} yang tercatat.</small></span>${btn('ekspor', 'Ekspor')}</div><div class="li"><span class="g"><b>Unduh templat</b><small>${k === 'Lab' ? 'Nomor duduk sudah terisi, tinggal lengkapi spesifikasinya.' : 'Kolomnya sudah siap, tinggal diisi.'}</small></span>${btn('templat', 'Unduh')}</div><label class="drop">${ic('add')}<b>Pilih berkas Excel</b><small>Berkas .xlsx yang sudah diisi. Data diperiksa dulu sebelum disimpan.</small><input type="file" id="berkas" accept=".xlsx"></label><div id="hasil" aria-live="polite"></div>`);
  },
  async periksa(file) {
    const h = $('#hasil'), k = S.ui.kat; hasilImpor = null; h.innerHTML = '<p class="row s"><span class="putar"></span>Memeriksa berkas...</p>';
    try {
      const x = await bacaExcel(file, k); if (!h.isConnected) return;
      const b = x.ok.filter(r => !r.id).length; hasilImpor = { ...x, k, kid: idKirim() };
      h.innerHTML = `<h3 style="margin-bottom:10px;overflow-wrap:anywhere">${esc(file.name)}</h3><div class="key" style="grid-template-columns:repeat(3,minmax(0,1fr));margin-bottom:12px">${[['Baik', b, 'Baru'], ['Keluar', x.ok.length - b, 'Diperbarui'], ['Rusak', x.bad.length, 'Bermasalah']].map(c => `<div class="${c[0]}" style="border-radius:12px;padding:10px 12px"><b class="n">${c[1]}</b><span>${c[2]}</span></div>`).join('')}</div>${x.bad.length ? `<b>Perlu diperbaiki di Excel</b>${x.bad.slice(0, 20).map(r => `<div class="li"><span class="g"><b>Baris ${r.no}</b><small class="err">${esc(r.e.join('. '))}</small></span></div>`).join('')}${x.bad.length > 20 ? `<p class="s">dan ${x.bad.length - 20} baris lainnya</p>` : ''}` : ''}<p class="err" id="erimpor" role="alert"></p>${x.ok.length ? btn('terapkanImpor', `Impor ${x.ok.length} data${x.bad.length ? ', lewati yang bermasalah' : ''}`, { c: 'p w' }) : '<p class="s">Belum ada data yang bisa diimpor.</p>'}`;
    } catch (e) { if (!(e instanceof Galat)) console.error(e); if (h.isConnected) h.innerHTML = `<p class="err">${esc(e instanceof Galat ? e.message : 'Berkas gagal dibaca. Coba lagi.')}</p>`; }
  },
  async terapkanImpor(_, b) {
    const x = hasilImpor; if (!x) return;
    b.disabled = true; b.classList.add('muat');
    try {
      await kirim('aset.impor', { tabel: x.k === 'Lab' || x.k === 'Kantor' ? 'PC' : x.k, baris: x.ok.map(r => ({ ...r.o, id: r.id, no: r.no })) }, x.kid);
      const n = x.ok.filter(r => !r.id).length; hasilImpor = null; await beres(`${x.ok.length} data diimpor: ${n} baru, ${x.ok.length - n} diperbarui.`);
    } catch (e) { if (e.kode !== 'JARINGAN') x.kid = idKirim(); if ($('#erimpor')) $('#erimpor').textContent = e.message; b.disabled = false; b.classList.remove('muat'); }
  },

  /* ---------- kerusakan ---------- */
  lapor(k) {
    const o = opsiAset(); if (!o.length) return toast('Belum ada aset yang bisa dilaporkan.');
    formulir({ judul: 'Lapor kerusakan', sub: 'Status aset berubah menjadi Rusak.', tombol: 'Kirim laporan', isi: F('aset_id', 'Aset', { op: o, v: k }) + F('keluhan', 'Keluhan', { ta: 1 }) + FFoto(),
      async kirim(f, kid) { await kirim('rusak.lapor', { ...f, tanggal: hariIni(), foto: fotoBaru }, kid); await beres('Laporan kerusakan terkirim.'); } });
  },
  rusak(k) {
    const r = S.db.Riwayat_Kerusakan.find(r => r.id === k), a = A(r.aset_id), foto = r.foto_id ? '<div id="fotolihat"><div class="foto rangka"></div></div>' : '';
    const info = `<div>${st(r.hasil)}</div>${foto}${dl([['Dilaporkan', `${tgl(r.tanggal_lapor)}${r.pelapor ? ' oleh ' + esc(r.pelapor) : ''}`], ['Teknisi', esc(r.teknisi)], ['Tindakan', esc(r.tindakan) || (buka(r) ? 'Belum ada' : '')], ['Biaya', buka(r) ? '' : rp(r.biaya || 0)], ['Selesai', r.tanggal_selesai && tgl(r.tanggal_selesai)]])}`;
    if (tek() && r.hasil === 'Diperbaiki') formulir({ judul: esc(r.keluhan), sub: `${esc(a.merek_tipe)}. ${esc(tempat(a))}`, tombol: 'Simpan hasil', isi: info + F('tindakan', 'Tindakan yang dilakukan', { ta: 1, v: r.tindakan }) + F('biaya', 'Biaya (Rp)', { t: 'number', v: 0 }) + F('hasil', 'Hasil', { op: ['Selesai', 'Tidak bisa diperbaiki'] }) + FKas(),
      async kirim(f, kid) { await kirim('rusak.selesai', { ...f, kas_jumlah: kasDipakai(f, f.biaya), id: k }, kid); await beres('Hasil perbaikan tersimpan.'); } });
    else if (tek() && r.hasil === 'Menunggu') formulir({ judul: esc(r.keluhan), sub: `${esc(a.merek_tipe)}. ${esc(tempat(a))}`, tombol: 'Mulai perbaikan', isi: info, async kirim(_, kid) { await kirim('rusak.mulai', { id: k }, kid); render(); X.rusak(k); toast('Status menjadi Diperbaiki.'); } });
    else panel(esc(r.keluhan), `${esc(a.merek_tipe)}. ${esc(tempat(a))}`, info + (punyaKas() && dariKas(k) ? dl([['Dibayar dari kas', rp(dariKas(k))]]) : '') + (punyaKas() && !buka(r) && r.biaya > dariKas(k) ? btn('kasServis', 'Bayar dari kas', { c: 'w', k }) : ''));
    if (r.foto_id) tampilFoto(r.id, r.foto_id);
  },

  /* ---------- tinta ---------- */
  warna(w) {
    const p = P.printerKini(), s = S.ui.sel, y = scrollY, ada = s[w], a = +level(p, w) || 0;
    if (ada) delete s[w]; else s[w] = { n: 1, a, b: 100 };
    render(); scrollTo(0, y); if (!ada) naikkan(w, a, 100);
  },
  kurang(w) { S.ui.sel[w].n = Math.max(.5, S.ui.sel[w].n - .5); render(); },
  lebih(w) { S.ui.sel[w].n += .5; render(); },
  async simpanIsi(_, b) {
    const u = S.ui, p = P.printerKini(), ks = Object.keys(u.sel); if (!ks.length || b.disabled) return;
    b.disabled = true; b.classList.add('muat'); u.kid ||= idKirim();
    try {
      await kirim('tinta.isi', { printer_id: p.id, tanggal: u.tglIsi || hariIni(), item: ks.map(w => ({ warna: w, jumlah: u.sel[w].n, level_sebelum: u.sel[w].a, level_sesudah: u.sel[w].b })) }, u.kid);
      Object.assign(u, { sel: {}, kid: '', tglIsi: '' }); render(); scrollTo({ top: 0 }); toast(`Pengisian ${ks.map(w => WARNA[w]).join(', ')} tersimpan. Stok sudah berkurang.`);
    } catch (e) { if (e.kode !== 'JARINGAN') u.kid = ''; if ($('#erisi')) $('#erisi').textContent = e.message; if (b.isConnected) { b.disabled = false; b.classList.remove('muat'); } }
  },
  level(k) {
    const p = A(k);
    formulir({ judul: 'Perbarui level', sub: `${esc(p.merek_tipe)}. Stok tidak berubah.`, tombol: 'Simpan level', isi: [...p.warna_aktif].map(w => `<div style="${hw(w)}">${F('l' + w, WARNA[w] + ' (%)', { t: 'number', max: 100, v: level(p, w) })}</div>`).join(''),
      async kirim(f, kid) { await kirim('tinta.level', { printer_id: k, level: Object.fromEntries([...p.warna_aktif].map(w => [w, f['l' + w]])) }, kid); S.ui.sel = {}; await beres('Level tinta diperbarui.'); } });
  },
  batal(k) {
    const i = S.db.Pengisian_Tinta.find(i => i.id === k);
    formulir({ judul: 'Batalkan pengisian', sub: `${esc(A(i.printer_id).merek_tipe)}, ${WARNA[i.warna]}, ${tgl(i.tanggal)}. Stok akan kembali ${num(i.jumlah)}.`, tombol: 'Batalkan pengisian', bahaya: true, isi: F('alasan', 'Alasan'),
      async kirim(f, kid) { const d = await kirim('tinta.batal', { ...f, id: k }, kid); await beres(d.level_pulih === false ? 'Stok kembali. Periksa lagi level printer.' : 'Pengisian dibatalkan. Stok dan level kembali.'); } });
  },
  tinta(k) {
    const t = tin(k), r = lama(S.db.Mutasi_Tinta.filter(m => m.tinta_id === k)); let s = +t.stok;
    panel(`${esc(t.merek_tipe)} ${WARNA[t.warna]}`, `Stok ${num(t.stok)}, minimum ${num(t.stok_minimum)} ${t.satuan.toLowerCase()}`, `${adm() ? `<div class="row wrap">${btn('beli', 'Beli', { c: 'p g', k })}${btn('sesuai', 'Sesuaikan', { c: 'g', k })}${btn('batas', 'Ubah batas minimum', { c: 'g', k })}</div>` : ''}<div><h3>Riwayat stok</h3>${r.slice(0, 100).map(m => { const sa = s; s = Math.round((s - m.jumlah) * 100) / 100; return `<div class="li"><span class="g"><b>${m.jenis === 'Keluar' ? 'Dipakai mengisi printer' : m.jenis === 'Masuk' ? 'Pembelian' : m.jenis}</b><small>${tgl(m.tanggal)}${hrg() && m.toko ? `. ${esc(m.toko)}, ${rp(m.harga_satuan)}` : ''}${m.alasan ? '. ' + esc(m.alasan) : ''}</small></span><span class="n" style="text-align:end"><b>${m.jumlah > 0 ? '+' : '−'}${num(Math.abs(m.jumlah))}</b><small>Saldo ${num(sa)}</small></span></div>`; }).join('') || '<p class="s">Belum ada pergerakan stok.</p>'}</div>`);
  },
  jenisTinta() {
    formulir({ judul: 'Tambah jenis tinta', sub: 'Satu merek bisa dipakai beberapa printer.', tombol: 'Simpan jenis tinta', isi: `${F('merek_tipe', 'Merek dan tipe', { at: 'placeholder="Epson 003"' })}${F('satuan', 'Satuan', { op: ['Botol', 'Cartridge', 'Toner'] })}${F('warna', 'Warna', { op: [['CMYK', 'Empat warna (CMYK)'], ['K', 'Hitam saja']] })}${F('stok_minimum', 'Ingatkan saat stok tinggal', { t: 'number', v: 1 })}<div><b>Stok yang ada sekarang</b><div class="row wrap" id="stokawal" style="margin-top:8px">${[...'CMYK'].map(w => `<div style="flex:1 1 40%" data-w="${w}">${F('s' + w, WARNA[w], { t: 'number', step: 'any', v: 0 })}</div>`).join('')}</div></div>`,
      async kirim(f, kid) { await kirim('stok.jenis', { ...f, stok: { C: f.sC, M: f.sM, Y: f.sY, K: f.sK } }, kid); S.ui.tinta = 'stok'; await beres('Jenis tinta tersimpan.'); X.go('tinta'); } });
  },
  batas(k) { formulir({ judul: 'Batas minimum', sub: esc(namaTinta(k)), tombol: 'Simpan', isi: F('stok_minimum', 'Ingatkan saat stok tinggal', { t: 'number', v: tin(k).stok_minimum }), async kirim(f, kid) { await kirim('stok.batas', { ...f, id: k }, kid); await beres('Batas minimum tersimpan.'); } }); },
  beli(k) {
    const semua = S.db.Mutasi_Tinta.filter(m => m.jenis === 'Masuk'), m = semua.filter(m => m.tinta_id === k).pop() || semua.filter(m => tin(m.tinta_id)?.merek_tipe === tin(k).merek_tipe).pop();
    formulir({ judul: 'Catat pembelian', sub: `${esc(namaTinta(k))}. Stok sekarang ${num(tin(k).stok)}.`, tombol: 'Simpan pembelian', isi: `<div class="row" style="align-items:flex-end">${F('jumlah', 'Jumlah', { t: 'number', min: 1, v: 1 })}${F('harga_satuan', 'Harga satuan (Rp)', { t: 'number', v: m?.harga_satuan })}</div>${F('toko', 'Beli di mana', { v: m?.toko, at: 'list="tokolist"' })}<datalist id="tokolist">${unik(semua.map(x => x.toko).filter(Boolean)).map(x => `<option>${esc(x)}</option>`).join('')}</datalist>${F('tanggal', 'Tanggal', { t: 'date', v: hariIni(), at: `max="${hariIni()}"` })}${FKas()}`,
      async kirim(f, kid) { await kirim('stok.beli', { ...f, kas_jumlah: kasDipakai(f, f.jumlah * f.harga_satuan), id: k }, kid); await beres(`Stok ${namaTinta(k)} menjadi ${num(tin(k).stok)}.`); } });
  },
  sesuai(k) { formulir({ judul: 'Sesuaikan stok', sub: `${esc(namaTinta(k))}. Stok di aplikasi: ${num(tin(k).stok)}`, tombol: 'Simpan penyesuaian', isi: F('jumlah', 'Jumlah hasil hitung fisik', { t: 'number', step: 'any', v: tin(k).stok }) + F('alasan', 'Alasan selisih'), async kirim(f, kid) { await kirim('stok.sesuai', { ...f, id: k }, kid); await beres(`Stok disesuaikan menjadi ${num(tin(k).stok)}.`); } }); },

  /* ---------- kas ---------- */
  kasBaru(j) {
    const awal = j === 'Saldo awal', kat = unik([...S.db.Kas.filter(k => k.jenis === j).map(k => k.kategori).reverse(), ...(j === 'Masuk' ? ['Dana BOS', 'Iuran', 'Bantuan'] : ['Tinta', 'Servis', 'Beli aset', 'Perlengkapan', 'Konsumsi'])]);
    formulir({ judul: awal ? 'Saldo awal' : j === 'Masuk' ? 'Uang masuk' : 'Uang keluar', sub: awal ? 'Uang kas yang ada sekarang.' : `Saldo sekarang ${rp(saldoKas())}`, tombol: 'Simpan', isi: `${F('jumlah', 'Jumlah (Rp)', { t: 'number', min: 1, rp: 1 })}${awal ? '' : F('kategori', 'Kategori', { at: 'list="katlist" maxlength="40"', ket: 'Pilih dari daftar atau ketik yang baru.' }) + `<datalist id="katlist">${kat.map(k => `<option>${esc(k)}</option>`).join('')}</datalist>`}${F('keterangan', 'Keterangan', { opt: 1, at: 'maxlength="200"' })}${F('tanggal', 'Tanggal', { t: 'date', v: hariIni(), at: `max="${hariIni()}"` })}${awal ? '' : FFoto().replace('Tambah foto', 'Tambah foto nota')}`,
      async kirim(f, kid) { await kirim('kas.simpan', { ...f, jenis: j, foto: fotoBaru }, kid); S.ui.kasPer = f.tanggal.slice(0, 7); await beres(`Tersimpan. Saldo kas ${rp(saldoKas())}.`); } });
  },
  kasLihat(k) {
    const x = S.db.Kas.find(r => r.id === k), rk = String(x.ref_id).startsWith('RK-');
    panel(esc(x.keterangan || x.kategori), x.id, `<div class="n" style="font-size:28px;font-weight:800">${x.jenis === 'Keluar' ? '−' : '+'}${rp(x.jumlah)}</div>${x.dibatalkan === 'Ya' ? `<div>${st('Dibatalkan')}</div>` : ''}${x.foto_id ? '<div id="fotolihat"><div class="foto rangka"></div></div>' : ''}${dl([['Jenis', x.jenis], ['Kategori', esc(x.kategori)], ['Tanggal', tgl(x.tanggal)], ['Total belanja', x.total_belanja ? rp(x.total_belanja) : ''], ['Dari sumber lain', x.total_belanja > x.jumlah ? rp(x.total_belanja - x.jumlah) : ''], ['Alasan batal', esc(x.alasan_batal)]])}<div class="row wrap">${rk ? btn('rusak', 'Lihat perbaikan', { c: 'g', k: x.ref_id }) : ''}${x.dibatalkan === 'Ya' ? '' : btn('kasBatal', 'Batalkan catatan', { c: 'd g', k })}</div>`);
    if (x.foto_id) tampilFoto(x.id, x.foto_id);
  },
  kasBatal(k) {
    const x = S.db.Kas.find(r => r.id === k);
    formulir({ judul: 'Batalkan catatan', sub: `${esc(x.keterangan || x.kategori)}, ${rp(x.jumlah)}`, tombol: 'Batalkan catatan', bahaya: true, isi: `<p>Saldo dihitung ulang dan catatannya tetap terlihat.${x.ref_id ? ' Stok, aset, dan perbaikan tidak berubah.' : ''}</p>${F('alasan', 'Alasan')}`, async kirim(f, kid) { await kirim('kas.batal', { ...f, id: k }, kid); await beres(`Dibatalkan. Saldo kas ${rp(saldoKas())}.`); } });
  },
  kasServis(k) {
    const r = S.db.Riwayat_Kerusakan.find(r => r.id === k), sisa = r.biaya - dariKas(k);
    formulir({ judul: 'Bayar dari kas', sub: `${esc(r.keluhan)}. Saldo kas ${rp(saldoKas())}`, tombol: 'Potong kas', isi: F('kas_jumlah', 'Jumlah dari kas (Rp)', { t: 'number', min: 1, max: sisa, v: sisa, rp: 1 }), async kirim(f, kid) { await kirim('kas.servis', { ...f, id: k }, kid); await beres(`Tersimpan. Saldo kas ${rp(saldoKas())}.`); } });
  },
  kasExcel() { X.unduhExcel(susunKas()); },
  kasPdf() { const l = susunKas(); berkas(() => tulisPdf(l), 'Berkas PDF diunduh.'); },

  /* ---------- kondisi PC ---------- */
  grade(k) { const y = scrollY; S.ui.grade = S.ui.grade === k ? '' : k; render(); scrollTo(0, y); },
  async analisa(_, b) {
    b.disabled = true; b.classList.add('muat'); $('#erai').textContent = '';
    try { S.ai.hasil = (await api('ai.analisa')).data; const y = scrollY; if (S.v === 'kondisi') render(); scrollTo(0, y); toast('Analisa selesai.'); } catch (e) { if ($('#erai')) $('#erai').textContent = e.message; if (b.isConnected) { b.disabled = false; b.classList.remove('muat'); } }
  },
  kunciAi() {
    formulir({ judul: 'Kunci Gemini', sub: S.ai.siap ? 'Sudah terpasang. Isi untuk mengganti.' : 'Untuk mengaktifkan Analisa AI.', tombol: 'Simpan kunci', isi: `<ol class="langkah"><li>Buka <a class="lnk" href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">Google AI Studio</a> dan masuk dengan akun Google.</li><li>Klik <b>Create API key</b>, lalu salin kuncinya.</li><li>Tempel di bawah ini.</li></ol>${FSandi('nilai', 'Kunci API', 'off')}<small>Kunci disimpan di server dan tidak bisa dilihat lagi. Saat dianalisa, spesifikasi PC dikirim ke Google tanpa nama orang, lokasi, dan harga.</small>${S.ai.siap ? btn('hapusAi', 'Hapus kunci', { c: 'w' }).replace('<button', '<button type="button"') : ''}`,
      async kirim(f, kid) { await kirim('rahasia.simpan', { kunci: 'GEMINI_API_KEY', nilai: f.nilai }, kid); S.ai.siap = true; await beres('Kunci Gemini terpasang.'); } });
  },
  hapusAi() { formulir({ judul: 'Hapus kunci Gemini', sub: 'Nilai PC tetap berjalan.', isi: '<p>Analisa AI tidak bisa dijalankan sampai kunci baru dipasang.</p>', tombol: 'Hapus kunci', bahaya: true, async kirim(_, kid) { await kirim('rahasia.simpan', { kunci: 'GEMINI_API_KEY', nilai: '__HAPUS__' }, kid); S.ai.siap = false; await beres('Kunci Gemini dihapus.'); } }); },

  /* ---------- pengaturan ---------- */
  gantiSandi() { formulir({ judul: 'Ganti kata sandi', sub: 'Perangkat lain akan keluar otomatis.', tombol: 'Simpan kata sandi', isi: FSandi('lama', 'Kata sandi sekarang', 'current-password') + FSandi('baru', 'Kata sandi baru', 'new-password') + '<small>Minimal 8 karakter, memuat huruf dan angka.</small>', async kirim(f) { masukDengan((await api('auth.sandi', f)).data); await beres('Kata sandi diganti.'); } }); },
  keluarAkun() { tutup().then(() => keluar()); },
  keluarSemua() { formulir({ judul: 'Keluar dari semua perangkat', sub: 'Termasuk perangkat ini.', isi: '<p>Semua perangkat harus masuk lagi dengan kata sandi.</p>', tombol: 'Keluar dari semua', bahaya: true, async kirim() { await api('auth.keluarSemua'); await tutup(); keluar('Semua perangkat sudah keluar.'); } }); },
  tampilSandi(d) { panel('Kata sandi sementara', `Untuk ${esc(d.username)}`, `<div class="sandi">${esc(d.sandi)}</div><p>Catat dan berikan langsung ke orangnya. Sandi ini tidak bisa dilihat lagi dan wajib diganti saat pertama masuk.</p>${btn('tutup', 'Sudah dicatat', { c: 'p w' })}`); },
  pengguna(k) {
    const u = S.db.Pengguna.find(u => u.id === k) || {}, diri = k && k === S.saya.id;
    formulir({ judul: k ? 'Ubah pengguna' : 'Tambah pengguna', sub: k ? '' : 'Kata sandi sementara dibuat otomatis.', tombol: 'Simpan pengguna', isi: `${F('nama', 'Nama', { v: u.nama })}${F('username', 'Username', { v: u.username, at: 'autocapitalize="none" spellcheck="false"', ket: 'Huruf kecil, angka, titik, atau garis bawah.' })}${diri ? '' : F('peran', 'Peran', { op: [['Teknisi', 'Teknisi: mencatat kerusakan dan tinta'], ['Pimpinan', 'Pimpinan: hanya melihat'], ['Admin', 'Admin: akses penuh']], v: u.peran })}${k && !diri ? F('aktif', 'Status akun', { op: [['Ya', 'Aktif'], ['Tidak', 'Nonaktif']], v: u.aktif }) + btn('resetSandi', 'Reset kata sandi', { k, c: 'w' }).replace('<button', '<button type="button"') : ''}`,
      async kirim(f, kid) { const d = await kirim('pengguna.simpan', { ...(diri ? { peran: 'Admin' } : {}), ...f, id: k }, kid); if (diri) S.saya.nama = f.nama; render(); if (d.sandi) X.tampilSandi(d); else await beres(k || S.db.Pengguna.some(x => x.username === f.username.toLowerCase()) ? 'Pengguna tersimpan.' : 'Muat ulang, lalu periksa daftar pengguna.'); } });
  },
  resetSandi(k) { const u = S.db.Pengguna.find(u => u.id === k); formulir({ judul: 'Reset kata sandi', sub: esc(u.nama), isi: '<p>Kata sandi lama tidak berlaku lagi dan pengguna ini keluar dari semua perangkat.</p>', tombol: 'Reset kata sandi', bahaya: true, async kirim(_, kid) { const d = await kirim('pengguna.reset', { id: k }, kid); if (d.sandi) X.tampilSandi(d); else await beres('Sandi sudah direset. Ulangi reset untuk melihat sandi baru.'); } }); },
  lokasi(k) {
    const l = S.db.Lokasi.find(l => l.id === k) || {}, lab = l.jenis === 'Lab';
    formulir({ judul: k ? 'Ubah lokasi' : 'Tambah lokasi', sub: k ? l.jenis : '', tombol: 'Simpan lokasi', isi: `${F('nama', 'Nama lokasi', { v: l.nama })}${k ? '' : F('jenis', 'Jenis', { op: [['Kantor', 'Kantor'], ['Lab', 'Lab dengan nomor duduk']] })}<div id="bs" ${lab ? '' : 'hidden'}>${F('susunan_kursi', 'Susunan kursi', { v: l.susunan_kursi || 'A:5,B:5,Guru:A-B', ket: 'Baris:jumlah kursi, dari timur ke barat. Guru:D-E berarti PC Guru di selatan antara D dan E.' })}</div>${F('penanggung_jawab', 'Penanggung jawab', { v: l.penanggung_jawab, opt: 1 })}${k ? F('aktif', 'Status', { op: [['Ya', 'Dipakai'], ['Tidak', 'Tidak dipakai lagi']], v: l.aktif }) : ''}`,
      async kirim(f, kid) { await kirim('lokasi.simpan', { ...f, id: k }, kid); await beres('Lokasi tersimpan.'); } });
  },
  email() { formulir({ judul: 'Email peringatan stok', sub: 'Dikirim pagi hari hanya bila ada tinta yang perlu dibeli.', tombol: 'Simpan email', isi: F('email_notif', 'Alamat email', { t: 'email', v: S.email, opt: 1, ket: 'Kosongkan untuk mematikan peringatan.' }), async kirim(f, kid) { await kirim('pengaturan.simpan', f, kid); S.email = f.email_notif; await beres('Email peringatan tersimpan.'); } }); }
};
const kursiBebas = (lokasiId, kecuali) => susun(lok(lokasiId)).kursi.filter(d => !S.db.PC.some(p => p.lokasi_id === lokasiId && p.nomor_duduk === d && aktif(p) && p.id !== kecuali));
