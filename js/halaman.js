// Halaman: setiap fungsi mengembalikan HTML dari keadaan S.
'use strict';
const NAV = [['beranda', 'home', 'Beranda'], ['aset', 'pc', 'Aset'], ['tinta', 'ink', 'Tinta'], ['kerusakan', 'fix', 'Kerusakan'], ['kondisi', 'nilai', 'Kondisi PC'], ['kas', 'kas', 'Kas'], ['laporan', 'rep', 'Laporan'], ['pengaturan', 'set', 'Pengaturan']];
const bulanLalu = n => { const d = new Date(); d.setDate(1); return Array.from({ length: n }, (_, i) => { const x = new Date(d.getFullYear(), d.getMonth() - (n - 1 - i)); return { k: isoLokal(x).slice(0, 7), t: BULAN[x.getMonth()] }; }); };
const kritis = () => S.db.Stok_Tinta.filter(t => t.aktif === 'Ya' && +t.stok <= +t.stok_minimum);
const spekPC = a => `RAM ${num(a.ram_gb)} GB, ${esc(a.jenis_penyimpanan)} ${num(a.kapasitas_gb)} GB`;
const lama = r => [...r].sort((a, b) => String(b.tanggal || b.tanggal_lapor).localeCompare(String(a.tanggal || a.tanggal_lapor)) || b.id.localeCompare(a.id, undefined, { numeric: true }));
const barisRusak = r => { const a = A(r.aset_id); return `<button class="li" data-a="rusak" data-k="${r.id}"><span class="x" style="border-radius:12px">${ic(IKON_ASET[a.tabel])}</span><span class="g"><b>${esc(r.keluhan)}</b><small>${esc(tempat(a))}. ${sh(tgl(r.tanggal_lapor), tgl(r.tanggal_lapor, false))}</small></span>${st(r.hasil)}</button>`; };

const P = {
  /* ===== Beranda ===== */
  beranda() {
    const a = semuaAset(), h = a.filter(aktif), c = s => a.filter(x => x.status === s).length, low = kritis(), op = lama(S.db.Riwayat_Kerusakan.filter(buka));
    if (!a.length && !S.db.Stok_Tinta.length) return P.mulai();
    const K = [['Baik', 'ok'], ['Diperbaiki', 'fix'], ['Rusak', 'bad'], ['Keluar', 'out']], b = bulanLalu(6).map(m => [m.t, S.db.Riwayat_Kerusakan.filter(r => r.tanggal_lapor.startsWith(m.k)).length]), mx = Math.max(1, ...b.map(x => x[1])), sejak = bulanLalu(6)[0].k;
    const pakai = [...'CMYK'].map(w => [dot(w), jumlah(S.db.Pengisian_Tinta.filter(i => i.warna === w && i.dibatalkan !== 'Ya' && i.tanggal >= sejak), i => i.jumlah), `var(--${w})`]);
    const cepat = [...(tek() ? [['lapor', 'fix', 'Lapor rusak'], ['bukaIsi', 'ink', 'Isi tinta']] : []), ['bukaDenah', 'map', 'Denah lab'], ...(tek() ? [] : [['go', 'rep', 'Laporan', 'laporan']])];
    return `<div class="row sp wrap"><h1>${op.length ? `${op.length} kerusakan perlu ditangani` : 'Semua perangkat tertangani'}</h1>${tek() ? btn('lapor', 'Lapor kerusakan', { c: 'p dk', i: 'add' }) : ''}</div>
    <div class="cepat">${cepat.map(x => `<button data-a="${x[0]}" data-k="${x[3] || ''}">${ic(x[1])}${x[2]}</button>`).join('')}</div>
    <div class="two"><div class="col">
      <section class="card sum"><div class="row sp wrap"><div class="row" style="align-items:flex-end"><span class="big n">${h.length}</span><span class="s">aset aktif di<br>${unik(h.map(x => x.lokasi_id)).length} lokasi</span></div>${hrg() ? `<div><small>Total harga beli</small><br><b class="n" style="font-size:21px">${S.sementara ? '…' : rp(jumlah(h, x => x.harga_awal))}</b></div>` : ''}</div>
        <div class="bar">${K.map(([k, v]) => (c(k) ? `<i style="flex:${c(k)};background:var(--${v})"></i>` : '')).join('')}</div>
        <div class="key">${K.map(([k]) => `<button class="${k}" data-a="status" data-k="${k}"><b class="n">${c(k)}</b><span>${ic(IKON_ST[k])}${k}</span></button>`).join('')}</div></section>
      <section class="card dk"><div class="row sp" style="margin-bottom:12px"><h2>Denah ${esc(labKini()?.nama || 'lab')}</h2><button class="lnk" data-a="bukaDenah">Buka denah</button></div>${denah(labKini())}</section></div>
    <div class="col">
      <section class="card beli3"><div class="row sp"><h2>Tinta perlu dibeli</h2><button class="lnk" data-a="bukaStok">Lihat stok</button></div>${low.slice(0, 5).map(t => `<button class="li" data-a="tinta" data-k="${t.id}">${dot(t.warna)}<span class="g"><b>${esc(t.merek_tipe)} ${WARNA[t.warna]}</b><small>Minimum ${num(t.stok_minimum)} ${t.satuan.toLowerCase()}</small></span><b class="n">Sisa ${num(t.stok)}</b></button>`).join('') || '<p class="s">Semua stok aman.</p>'}${low.length > 5 ? `<small class="dk">dan ${low.length - 5} tinta lainnya</small>` : ''}${low.length > 3 ? `<small class="mb">dan ${low.length - 3} tinta lainnya</small>` : ''}</section>
      <section class="card"><div class="row sp"><h2>Belum selesai</h2><button class="lnk" data-a="go" data-k="kerusakan">Lihat semua</button></div>${op.slice(0, 5).map(barisRusak).join('') || '<p class="s">Tidak ada kerusakan terbuka.</p>'}</section></div></div>
    <div class="half">${S.db.PC.some(aktif) ? P.kartuKondisi() : ''}${punyaKas() ? `<section class="card"><div class="row sp"><h2>Saldo kas</h2><button class="lnk" data-a="go" data-k="kas">Buka kas</button></div><div class="n" style="font-size:30px;font-weight:800">${S.sementara ? '…' : rp(saldoKas())}</div></section>` : ''}</div>
    <div class="half"><section class="card"><h2>Kerusakan per bulan</h2><div class="cols">${b.map(x => `<div title="${x[0]}: ${x[1]} laporan"><b class="n">${x[1]}</b><i style="height:${x[1] / mx * 70}%"></i><span>${x[0]}</span></div>`).join('')}</div></section>
      <section class="card"><h2>Pemakaian tinta 6 bulan</h2><div style="margin-top:14px">${hbar(pakai, v => num(v) + ' unit', '30px')}</div></section></div>`;
  },
  mulai: () => `<h1>Selamat datang, ${esc(S.saya.nama)}</h1><section class="card">${adm()
    ? `<h2>Mulai pendataan</h2>${[['bukaImpor', 'pc', 'Isi PC lab dari Excel', 'Unduh templat, lengkapi spesifikasi, lalu impor'], ['bukaDenah', 'map', 'Atau isi lewat denah', 'Ketuk kursi kosong satu per satu'], ['jenisTinta', 'ink', 'Tambah jenis tinta', 'Diperlukan sebelum mendata printer'], ['go', 'set', 'Atur lokasi dan pengguna', 'Tambahkan kantor, teknisi, dan pimpinan', 'pengaturan']].map(x => `<button class="li" data-a="${x[0]}" data-k="${x[4] || ''}"><span class="x">${ic(x[1])}</span><span class="g"><b>${x[2]}</b><small>${x[3]}</small></span></button>`).join('')}`
    : kosong('pc', 'Belum ada data', 'Admin belum memasukkan aset.')}</section>`,

  /* ===== Aset ===== */
  aset() {
    const u = S.ui, k = u.kat, lab = k === 'Lab', l = labKini(), peta = lab && u.lihat === 'denah', semua = semuaAset(), p = lab ? asetKat('Lab').filter(aktif) : [], labs = lokAktif('Lab');
    const opsi = lab ? [...susun(l).kolom.map(x => [x.n, 'Baris ' + x.n]), ...susun(l).khusus.map(x => [x.n, 'PC ' + x.n])] : S.db.Lokasi.filter(x => k !== 'Kantor' || x.jenis !== 'Lab').map(x => [x.id, x.nama]);
    return `<div class="row sp wrap"><h1>Aset</h1>${adm() ? btn('tambah', `Tambah<span class="dk"> ${KAT[k]}</span>`, { c: 'p', i: 'add' }) : ''}</div>
    ${tabs('kat', k, Object.keys(KAT).map(x => [x, sh(`${KAT[x]} (${semua.filter(a => kat(a) === x).length})`, { Lab: 'PC Lab', Kantor: 'Kantor', Printer: 'Printer', Perangkat_Lain: 'Lainnya' }[x])]), 'Jenis aset')}
    ${lab && labs.length > 1 ? tabs('lab', l.id, labs.map(x => [x.id, esc(x.nama)]), 'Pilih lab') : ''}
    <section class="card"><div class="row sp wrap alat">${lab ? tabs('lihat', u.lihat, [['denah', sh('Denah duduk', 'Denah')], ['daftar', 'Daftar']], 'Tampilan') : `<h2>${KAT[k]}</h2>`}${hrg() ? `<div class="exc">${adm() ? btn('impor', 'Impor Excel', { c: 'dk' }) + btn('impor', 'Excel', { c: 'mb' }) : ''}${btn('ekspor', 'Ekspor Excel', { c: adm() ? 'dk' : '', off: S.sementara })}</div>` : ''}</div>
    ${peta ? `${denah(l)}<div class="row wrap" style="margin-top:16px;justify-content:center">${['Baik', 'Diperbaiki', 'Rusak'].map(s => `<span class="row" style="gap:6px">${st(s)}<b class="n">${p.filter(a => a.status === s).length}</b></span>`).join('')}<span class="s dk">Kursi kosong <b class="n">${susun(l).kursi.length - p.length}</b></span></div><p class="s" style="text-align:center;margin-top:8px">Ketuk PC untuk rinciannya${adm() ? ', atau kursi kosong untuk mengisi PC baru' : ''}.</p>`
      : `<div class="half" style="gap:10px;margin-bottom:12px"><input id="q" type="search" placeholder="${lab ? 'Cari nomor duduk, kode, atau merek' : 'Cari kode, merek, atau spesifikasi'}" aria-label="Cari aset" value="${esc(u.q)}"><div class="row"><select id="fl" aria-label="${lab ? 'Baris' : 'Lokasi'}"><option value="">${lab ? 'Semua baris' : 'Semua lokasi'}</option>${isiSelect(opsi, u.fl)}</select><select id="fs" aria-label="Status"><option value="">Semua status</option>${isiSelect(['Baik', 'Diperbaiki', 'Rusak', 'Keluar'].map(x => [x, x]), u.fs)}</select></div></div><div id="list">${P.daftar()}</div>`}</section>`;
  },
  daftar() {
    const u = S.ui, k = u.kat, q = u.q.toLowerCase(), punya = asetKat(k);
    if (!punya.length) return kosong(IKON_ASET[k] || 'pc', `Belum ada ${KAT[k]}`, adm() ? 'Tambahkan satu per satu, atau impor dari Excel.' : 'Admin belum memasukkan data.', adm() ? btn('tambah', 'Tambah ' + KAT[k], { i: 'add' }) : '');
    const r = punya.filter(a => (!u.fl || (k === 'Lab' ? a.nomor_duduk.replace(/\d+$/, '') : a.lokasi_id) === u.fl) && (!u.fs || a.status === u.fs) && (!q || [a.id, a.merek_tipe, a.prosesor, a.jenis_penyimpanan, a.pengguna_pc, a.nomor_duduk, a.jenis, a.spesifikasi, a.tinta, a.monitor, a.catatan, lok(a.lokasi_id).nama].join(' ').toLowerCase().includes(q)));
    if (k === 'Lab') r.sort(urutDuduk);
    const spek = { Lab: ['Spesifikasi', spekPC], Kantor: ['Spesifikasi', spekPC], Printer: ['Tinta', a => esc(a.tinta)], Perangkat_Lain: ['Jenis', a => esc(a.jenis)] }[k];
    return table(['Aset', k === 'Lab' ? 'Duduk' : 'Lokasi', spek[0], 'Tahun', ...(hrg() ? ['>Harga beli'] : []), 'Status'], r.map(a => ({ at: `data-a="aset" data-k="${a.id}" tabindex="0"`, c: [`<b>${esc(a.merek_tipe)}</b><br><small>${a.id}</small>`, k === 'Lab' ? `<b>${esc(a.nomor_duduk)}</b>` : esc(tempat(a)), spek[1](a), a.tahun_beli, ...(hrg() ? [rp(a.harga_awal)] : []), st(a.status)] })));
  },

  /* ===== Kerusakan ===== */
  kerusakan() {
    const semua = S.db.Riwayat_Kerusakan, o = semua.filter(buka), r = lama(S.ui.rusak === 'buka' ? o : semua.filter(x => !buka(x)));
    return `<div class="row sp wrap"><h1>Kerusakan</h1>${tek() ? btn('lapor', 'Lapor kerusakan', { c: 'p', i: 'add' }) : ''}</div>${tabs('rusakTab', S.ui.rusak, [['buka', `Belum selesai (${o.length})`], ['riwayat', `Riwayat (${semua.length - o.length})`]])}
    <section class="card">${r.slice(0, 200).map(barisRusak).join('') || (S.ui.rusak === 'buka' ? kosong('ok', 'Tidak ada kerusakan terbuka', 'Laporan baru akan muncul di sini.') : kosong('fix', 'Belum ada riwayat', 'Perbaikan yang selesai tersimpan di sini.'))}${r.length > 200 ? '<p class="s">Menampilkan 200 terbaru. Riwayat lengkap ada di Laporan.</p>' : ''}</section>`;
  },

  /* ===== Tinta ===== */
  tinta() {
    const o = [['isi', sh('Pengisian', 'Isi')], ['stok', sh('Stok tinta', 'Stok')], ['riwayat', 'Riwayat'], ...(hrg() ? [['harga', sh('Harga toko', 'Harga')]] : [])];
    return `<div class="row sp wrap"><h1>Tinta</h1>${tabs('tintaTab', S.ui.tinta, o)}</div>` + P['t_' + S.ui.tinta]();
  },
  printerKini: () => { const p = S.db.Printer.filter(aktif); return p.find(x => x.id === S.ui.printer) || p[0]; },
  t_isi() {
    const p = P.printerKini();
    if (!p) return `<section class="card">${S.db.Stok_Tinta.length ? kosong('prn', 'Belum ada printer', adm() ? 'Tambahkan printer supaya level tintanya bisa dicatat.' : 'Admin belum memasukkan printer.', adm() ? btn('tambahPrinter', 'Tambah printer', { i: 'add' }) : '') : P.nihilTinta()}</section>`;
    const u = S.ui, ks = Object.keys(u.sel), stok = w => S.db.Stok_Tinta.find(t => t.merek_tipe === p.tinta && t.warna === w)?.stok || 0, sat = p.jenis_tinta.toLowerCase();
    const isi = !tek() ? '<h2>Level tinta</h2><p class="s">Peran Pimpinan hanya dapat melihat level tinta.</p>'
      : ks.length ? `<h2>Isi ${ks.map(w => WARNA[w]).join(', ')}</h2>${ks.map(w => { const s = u.sel[w], r = stok(w) - s.n; return `<div class="fr" style="${hw(w)}"><div class="row">${dot(w)}<b class="g">${esc(p.tinta)} ${WARNA[w]}</b><div class="step"><button data-a="kurang" data-k="${w}" aria-label="Kurangi jumlah ${WARNA[w]}">−</button><output class="n">${num(s.n)}</output><button data-a="lebih" data-k="${w}" aria-label="Tambah jumlah ${WARNA[w]}">+</button></div></div><small ${r < 0 ? 'class="err"' : ''}>${r < 0 ? `Stok tidak cukup. Tersedia ${num(stok(w))} ${sat}.` : `Stok ${num(stok(w))}, sisa ${num(r)} ${sat} setelah diisi`}</small>${[['a', 'Level sebelum'], ['b', 'Level sesudah']].map(([f, t]) => `<label><span class="row sp"><span>${t}</span><span class="n" id="e${f}${w}">${s[f]}%</span></span><input type="range" id="r${f}${w}" data-w="${w}" data-f="${f}" min="0" max="100" value="${s[f]}" style="--p:${s[f]}%"></label>`).join('')}</div>`; }).join('')}<label style="margin-bottom:14px">Tanggal pengisian<input type="date" id="tglisi" value="${u.tglIsi || hariIni()}" max="${hariIni()}"></label><p class="err" id="erisi" role="alert"></p>${btn('simpanIsi', 'Simpan pengisian', { c: 'p w', off: ks.some(w => stok(w) < u.sel[w].n) })}`
        : `<h2>Pilih warna yang diisi</h2><p class="s" style="margin:4px 0 14px">Ketuk satu atau beberapa tabung.</p>${[...p.warna_aktif].map(w => `<button class="li" data-a="warna" data-k="${w}">${dot(w)}<span class="g"><b>${WARNA[w]}</b><small>Stok ${num(stok(w))} ${sat}</small></span><span class="lnk" style="line-height:44px">Isi</span></button>`).join('')}<div style="margin-top:12px">${btn('level', 'Perbarui level saja', { c: 'w', k: p.id })}</div>`;
    return `<div class="two"><section class="ink"><div style="padding:0 0 14px"><label>Printer<select id="printer">${isiSelect(S.db.Printer.filter(aktif).map(a => [a.id, `${a.merek_tipe}, ${lok(a.lokasi_id).nama}`]), p.id)}</select></label></div>${tanks(p, { v: w => (u.sel[w] ? u.sel[w].b : level(p, w)), t: w => ({ btn: tek(), on: u.sel[w] }) })}<p class="s" style="text-align:center;margin-top:6px">${p.level_diperbarui ? 'Perkiraan petugas, diperbarui ' + tgl(p.level_diperbarui) : 'Level belum pernah dicatat'}</p></section><section class="card">${isi}</section></div>`;
  },
  nihilTinta: () => kosong('ink', 'Belum ada jenis tinta', adm() ? 'Tambahkan merek tinta yang dipakai, misalnya Epson 003.' : 'Admin belum memasukkan tinta.', adm() ? btn('jenisTinta', 'Tambah jenis tinta', { i: 'add' }) : ''),
  t_stok() {
    if (!S.db.Stok_Tinta.length) return `<section class="card">${P.nihilTinta()}</section>`;
    return merekTinta().map(m => `<section class="card"><div class="row sp" style="margin-bottom:8px"><h2>${esc(m)}</h2><small style="text-align:end">${esc(S.db.Printer.filter(p => p.tinta === m && aktif(p)).map(p => p.merek_tipe).join(', '))}</small></div><div class="bots">${S.db.Stok_Tinta.filter(t => t.merek_tipe === m).map(t => { const kr = +t.stok <= +t.stok_minimum; return `<div class="bot"><button class="bt" data-a="tinta" data-k="${t.id}" aria-label="${esc(m)} ${WARNA[t.warna]}, stok ${num(t.stok)}">${botol(t.warna)}<div><small class="dk">${WARNA[t.warna]}</small><div class="n jml">${num(t.stok)} <span>${t.satuan.toLowerCase()}</span></div><small class="${kr ? 'err' : ''}">${kr ? sh(`Perlu beli, min. ${num(t.stok_minimum)}`, 'Perlu beli') : sh(`Aman, min. ${num(t.stok_minimum)}`, 'Aman')}</small></div></button><div class="row">${adm() ? btn('beli', 'Beli', { c: 'g', k: t.id }) + btn('sesuai', 'Sesuaikan', { c: 'g', k: t.id }) : btn('tinta', 'Riwayat stok', { c: 'g', k: t.id })}</div></div>`; }).join('')}</div></section>`).join('') + (adm() ? `<div>${btn('jenisTinta', 'Tambah jenis tinta', { i: 'add' })}</div>` : '');
  },
  t_riwayat() {
    const r = lama(S.db.Pengisian_Tinta);
    return `<section class="card">${table(['Tanggal', 'Printer', 'Warna', 'Jumlah', 'Level', 'Petugas', ''], r.slice(0, 200).map(i => ({ c: [tgl(i.tanggal), esc(A(i.printer_id).merek_tipe), `<span class="row" style="gap:8px">${dot(i.warna)}${WARNA[i.warna]}</span>`, `${num(i.jumlah)} ${(tin(i.tinta_id)?.satuan || 'unit').toLowerCase()}`, `${i.level_sebelum}% ke ${i.level_sesudah}%`, esc(i.petugas), i.dibatalkan === 'Ya' ? st('Dibatalkan') : tek() ? `<button class="lnk" data-a="batal" data-k="${i.id}">Batalkan</button>` : ''] })), kosong('ink', 'Belum ada pengisian', 'Setiap pengisian tinta tercatat di sini.'))}${r.length > 200 ? '<p class="s">Menampilkan 200 terbaru.</p>' : ''}</section>`;
  },
  t_harga() {
    const isi = merekTinta().map(m => {
      const T = {};
      [...S.db.Mutasi_Tinta].filter(x => x.jenis === 'Masuk' && tin(x.tinta_id)?.merek_tipe === m).sort((a, b) => a.tanggal.localeCompare(b.tanggal)).forEach(x => { const t = (T[x.toko] ||= { min: Infinity }); t.akhir = x.harga_satuan; t.min = Math.min(t.min, x.harga_satuan); });
      const r = Object.entries(T).sort((a, b) => a[1].akhir - b[1].akhir);
      return r.length ? `<section class="card"><h2>${esc(m)}</h2><small>Harga terakhir per unit. Termurah: ${esc(r[0][0])}</small>${hbar(r.map(x => [`${esc(x[0])}<br><small>Terendah ${rp(x[1].min)}</small>`, x[1].akhir]), rp)}</section>` : '';
    }).join('');
    return S.sementara ? '<div class="rangka" style="height:160px"></div>' : isi ? `<div class="half">${isi}</div>` : `<section class="card">${kosong('rep', 'Belum ada harga', 'Catat pembelian tinta untuk membandingkan harga antartoko.')}</section>`;
  },

  /* ===== Kondisi PC ===== */
  kartuKondisi() {
    const r = semuaNilai(), rata = Math.round(jumlah(r, x => x.skor) / r.length), kurang = r.filter(x => x.skor < 60).length;
    return `<section class="card"><div class="row sp"><h2>Nilai rata-rata PC</h2><button class="lnk" data-a="go" data-k="kondisi">Lihat kondisi</button></div><div class="row" style="gap:12px"><span class="n" style="font-size:30px;font-weight:800">${rata}<small> / 100</small></span>${lencana(rata, 1)}</div><p class="s">${kurang ? `${kurang} dari ${r.length} PC perlu upgrade atau diganti` : 'Semua PC masih layak pakai'}</p></section>`;
  },
  kondisi() {
    const u = S.ui, semua = semuaNilai();
    if (!semua.length) return `<h1>Kondisi PC</h1><section class="card">${kosong('nilai', 'Belum ada PC', 'Nilai muncul otomatis setelah spesifikasi PC dicatat.')}</section>`;
    const r = semua.filter(x => !u.kondLok || x.p.lokasi_id === u.kondLok), rata = r.length ? Math.round(jumlah(r, x => x.skor) / r.length) : 0, c = GRADE.map(g => r.filter(x => x.grade === g).length), mx = Math.max(1, ...c), lokasi = S.db.Lokasi.filter(l => semua.some(x => x.p.lokasi_id === l.id));
    const bagian = Object.keys(BOBOT).map(k => { const a = r.flatMap(x => x.bagian.filter(b => b[0] === k)); return [k, a.length ? Math.round(jumlah(a, b => b[1]) / a.length) : 0]; });
    const upg = {}; r.forEach(x => x.saran.forEach(s => { upg[s] = (upg[s] || 0) + 1; }));
    const pilih = GRADE.find(g => g[0] === u.grade), tampil = r.filter(x => !pilih || x.grade === pilih).sort((a, b) => a.skor - b.skor), w11 = r.filter(x => x.win11).length;
    return `<div class="row sp wrap"><h1>Kondisi PC</h1>${lokasi.length > 1 ? `<select id="kondLok" aria-label="Lokasi" style="width:auto;max-width:220px"><option value="">Semua lokasi</option>${isiSelect(lokasi.map(l => [l.id, l.nama]), u.kondLok)}</select>` : ''}</div>
    <div class="half"><section class="card"><h2>Nilai rata-rata</h2><div class="row" style="gap:14px;margin-top:8px"><span class="big n">${rata}</span>${lencana(rata, 1)}</div><p class="s" style="margin:8px 0 0">${gradeDari(rata)[5]}</p>
      <div class="cols" role="group" aria-label="Jumlah PC per tingkat">${GRADE.map((g, i) => `<button class="kg" data-a="grade" data-k="${g[0]}" aria-pressed="${u.grade === g[0]}" title="${g[1]}: ${c[i]} PC. ${g[5]}"><b class="n">${c[i]}</b><i style="height:${c[i] / mx * 62}%;background:var(--${g[3]})"></i><span>${ic(g[4])}${g[1]}</span></button>`).join('')}</div></section>
    <section class="card"><h2>Nilai tiap bagian</h2><p class="s">Rata-rata, dari 0 sampai 100</p><div style="margin-top:10px">${bagian.map(b => `<div class="hb" style="--lw:110px" title="${b[0]}: ${b[1]} dari 100, bobot ${BOBOT[b[0]]}%"><span>${b[0]}</span><span class="rel"><i style="width:${b[1]}%;background:var(--pri)"></i></span><b class="n">${b[1]}</b></div>`).join('')}</div>
      <h3 style="margin-top:16px">Saran</h3>${Object.entries(upg).sort((a, b) => b[1] - a[1]).map(([s, n]) => `<div class="li" style="min-height:44px;padding:8px 0"><span class="g">${s}</span><b class="n">${n} PC</b></div>`).join('') || '<p class="s">Belum ada yang perlu di-upgrade.</p>'}${w11 ? `<p class="s">${w11} PC memakai prosesor di bawah syarat resmi Windows 11.</p>` : ''}</section></div>
    ${hrg() ? P.ai() : ''}
    <section class="card"><div class="row sp"><h2>${pilih ? pilih[1] : 'Semua PC'} (${tampil.length})</h2>${pilih ? '<button class="lnk" data-a="grade" data-k="">Tampilkan semua</button>' : '<small>Terendah dulu</small>'}</div>${tampil.slice(0, 200).map(x => `<button class="li" data-a="aset" data-k="${x.p.id}"><span class="g"><b>${esc(tempat(x.p))}</b><small>${esc(x.p.merek_tipe)}. ${esc(x.p.prosesor || 'Prosesor belum diisi')}, ${spekPC(x.p)}${x.saran.length ? '<br>' + x.saran.join(', ') : ''}</small></span>${lencana(x.skor)}</button>`).join('') || '<p class="s">Tidak ada PC di tingkat ini.</p>'}</section>
    <p class="s">Bobot nilai: ${Object.entries(BOBOT).map(b => `${b[0].toLowerCase()} ${b[1]}%`).join(', ')}. Keandalan dihitung dari laporan kerusakan setahun terakhir.</p>`;
  },
  ai() {
    const { siap, hasil: h } = S.ai;
    if (!h && !adm()) return '';
    return `<section class="card" id="ai"><div class="row sp wrap"><h2 class="row" style="gap:8px">${ic('ai')}Analisa AI</h2>${adm() ? (siap ? btn('analisa', h ? 'Analisa ulang' : 'Analisa sekarang', { c: h ? '' : 'p' }) : btn('kunciAi', 'Aktifkan')) : ''}</div>${h ? `<p style="margin:8px 0">${esc(h.ringkasan)}</p>${h.prioritas.map((p, i) => `<div class="li"><b class="x n" style="display:grid">${i + 1}</b><span class="g"><b>${esc(p.tindakan)}</b><small>${esc(p.kelompok)}${p.jumlah ? `, ${num(p.jumlah)} PC` : ''}. ${esc(p.alasan)}</small></span></div>`).join('')}<p class="s">Ditulis Gemini pada ${tgl(h.tanggal)} dari ${num(h.jumlah_pc)} PC. AI bisa keliru, jadi periksa sebelum membeli.</p>` : `<p class="s">${siap ? 'AI menulis ringkasan kondisi dan urutan tindakan. Hanya spesifikasi dan jumlah kerusakan yang dikirim.' : 'Opsional. Nilai di atas sudah berjalan tanpa AI. Dengan kunci Gemini, AI menuliskan ringkasan dan urutan tindakan.'}</p>`}<p class="err" id="erai" role="alert"></p></section>`;
  },

  /* ===== Kas ===== */
  kas() {
    if (S.sementara) return '<h1>Kas</h1><div class="rangka" style="height:160px"></div><div class="rangka" style="height:320px"></div>';
    const semua = S.db.Kas, u = S.ui;
    if (!semua.length) return `<h1>Kas</h1><section class="card">${kosong('kas', 'Mulai buku kas', 'Isi uang yang ada sekarang sebagai saldo awal. Hanya akun Anda yang bisa membuka halaman ini.', btn('kasBaru', 'Isi saldo awal', { c: 'p', k: 'Saldo awal' }))}</section>`;
    const l = susunKas(), bulan = bulanLalu(6).map(m => { const r = semua.filter(k => k.dibatalkan !== 'Ya' && k.tanggal.startsWith(m.k)); return [m.t, jumlah(r.filter(k => k.jenis === 'Masuk'), k => k.jumlah), jumlah(r.filter(k => k.jenis === 'Keluar'), k => k.jumlah)]; }), mx = Math.max(1, ...bulan.flatMap(b => [b[1], b[2]]));
    const opsi = [['', 'Semua waktu'], ...unik([hariIni().slice(0, 4), ...semua.map(k => k.tanggal.slice(0, 4))]).sort().reverse().map(t => [t, 'Tahun ' + t]), ...unik([hariIni().slice(0, 7), ...semua.map(k => k.tanggal.slice(0, 7))]).sort().reverse().map(b => [b, BULAN[b.slice(5) - 1] + ' ' + b.slice(0, 4)])];
    const kat = {}; l.rows.filter(k => k.jenis === 'Keluar').forEach(k => { kat[k.kategori] = (kat[k.kategori] || 0) + k.jumlah; });
    const daftar = lama(semua.filter(k => k.tanggal.startsWith(u.kasPer)));
    return `<div class="row sp wrap"><h1>Kas</h1><select id="kasPer" aria-label="Periode" style="width:auto">${isiSelect(opsi, u.kasPer)}</select></div>
    <section class="card"><small>Saldo sekarang</small><div class="n saldo">${rp(saldoKas())}</div><div class="dua">${btn('kasBaru', 'Uang masuk', { c: 'p', i: 'turun', k: 'Masuk' })}${btn('kasBaru', 'Uang keluar', { i: 'naik', k: 'Keluar' })}</div></section>
    <div class="half"><section class="card"><h2>${esc(l.periode)}</h2>${dl([['Saldo sebelumnya', rp(l.awal)], ['Uang masuk', rp(l.masuk)], ['Uang keluar', rp(l.keluar)], ['Saldo akhir', `<b>${rp(l.akhir)}</b>`]])}</section>
    <section class="card"><div class="row sp wrap"><h2>6 bulan terakhir</h2><span class="row s" style="gap:12px"><span class="lg" style="--h:var(--pri)">Masuk</span><span class="lg" style="--h:var(--fix)">Keluar</span></span></div><div class="cols ps">${bulan.map(b => `<div title="${b[0]}: masuk ${rp(b[1])}, keluar ${rp(b[2])}" tabindex="0" aria-label="${b[0]}: masuk ${rp(b[1])}, keluar ${rp(b[2])}"><p><i style="height:${b[1] / mx * 100}%"></i><i style="height:${b[2] / mx * 100}%;background:var(--fix)"></i></p><span>${b[0]}</span></div>`).join('')}</div></section></div>
    ${Object.keys(kat).length ? `<section class="card"><h2>Pengeluaran per kategori</h2><div style="margin-top:8px">${hbar(Object.entries(kat).sort((a, b) => b[1] - a[1]).map(([k, v]) => [esc(k), v]), rp)}</div></section>` : ''}
    <section class="card"><div class="row sp wrap"><h2>Catatan</h2><div class="row">${btn('kasExcel', 'Excel', { off: !l.rows.length })}${btn('kasPdf', 'PDF', { off: !l.rows.length })}</div></div>${daftar.slice(0, 300).map(k => `<button class="li ${k.dibatalkan === 'Ya' ? 'batal' : ''}" data-a="kasLihat" data-k="${k.id}"><span class="x" style="color:var(--${k.jenis === 'Keluar' ? 'fix' : 'pri'})">${ic(k.jenis === 'Keluar' ? 'naik' : 'turun')}</span><span class="g"><b>${esc(k.keterangan || k.kategori)}</b><small>${esc(k.kategori)}. ${tgl(k.tanggal)}${k.dibatalkan === 'Ya' ? '. Dibatalkan' : ''}</small></span><b class="n">${k.jenis === 'Keluar' ? '−' : '+'}${rp(k.jumlah)}</b></button>`).join('') || '<p class="s">Belum ada catatan pada periode ini.</p>'}${daftar.length > 300 ? '<p class="s">Menampilkan 300 terbaru. Unduh Excel untuk semuanya.</p>' : ''}</section>`;
  },

  /* ===== Laporan ===== */
  laporan() {
    const u = S.ui;
    if (S.sementara) return '<h1>Laporan</h1><div class="rangka" style="height:180px"></div><div class="rangka" style="height:320px"></div>';
    const l = susunLaporan(), sel = (v, k) => (v === '' ? '' : k.uang ? rp(v) : k.tgl ? tgl(v) : k.angka ? num(v) : k.st ? st(v) : esc(v));
    return `<div class="row sp wrap"><h1>Laporan</h1><div class="row">${btn('lapExcel', 'Unduh Excel', { off: !l.baris.length })}${btn('lapPdf', 'Unduh PDF', { off: !l.baris.length })}</div></div>
    ${tabs('lap', u.lap, [['aset', 'Aset'], ['rusak', 'Kerusakan'], ['pakai', sh('Pemakaian tinta', 'Pakai tinta')], ['beli', sh('Stok dan pembelian', 'Beli tinta')]])}
    <div class="row wrap">${u.lap === 'beli' ? '' : `<select id="lapLok" aria-label="Lokasi" style="flex:1 1 140px;max-width:240px"><option value="">Semua lokasi</option>${isiSelect(S.db.Lokasi.map(x => [x.id, x.nama]), u.lapLok)}</select>`}${u.lap === 'aset' ? '' : `<select id="per" aria-label="Periode" style="flex:1 1 140px;max-width:240px">${isiSelect(PERIODE, u.per)}</select>`}</div>
    <section class="card"><small>${l.total[0]}</small><div class="n" style="font-size:34px;font-weight:800;line-height:1.2;margin-bottom:10px">${l.total[1]}</div>${hbar(l.grafik, l.fg)}</section>
    <section class="card">${table(l.kolom.map(k => (k.uang || k.angka ? '>' : '') + k.t), l.baris.map(r => ({ c: r.map((v, i) => sel(v, l.kolom[i])) })), '<p class="s">Tidak ada data pada pilihan ini.</p>')}</section>`;
  },

  /* ===== Pengaturan ===== */
  pengaturan() {
    const li = (a, k, i, t, s, e = '') => `<button class="li" data-a="${a}" data-k="${k}"><span class="x">${ic(i)}</span><span class="g"><b>${t}</b><small>${s}</small></span>${e}</button>`;
    return `<h1>Pengaturan</h1><div class="two" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,360px),1fr))">
    <section class="card"><div class="row" style="margin-bottom:8px"><span class="ava">${inisial(S.saya.nama)}</span><div><h2>${esc(S.saya.nama)}</h2><small>${S.saya.peran}, ${esc(S.saya.username)}</small></div></div>${li('gantiSandi', '', 'set', 'Ganti kata sandi', 'Minimal 8 karakter')}${li('keluarSemua', '', 'out', 'Keluar dari semua perangkat', 'Pakai ini bila HP hilang')}${li('keluarAkun', '', 'x', 'Keluar', 'Dari perangkat ini')}</section>
    ${adm() ? `<section class="card"><div class="row sp"><h2>Pengguna</h2><button class="lnk" data-a="pengguna">Tambah</button></div>${S.db.Pengguna.map(u => li('pengguna', u.id, 'orang', esc(u.nama), `${u.peran}, ${esc(u.username)}`, u.aktif === 'Ya' ? '' : st('Keluar').replace('>Keluar', '>Nonaktif').replace('Keluar</span>', 'Nonaktif</span>'))).join('')}</section>
    <section class="card"><div class="row sp"><h2>Lokasi</h2><button class="lnk" data-a="lokasi">Tambah</button></div>${S.db.Lokasi.map(l => li('lokasi', l.id, 'pin', esc(l.nama), l.jenis === 'Lab' ? `Lab, ${susun(l).kursi.length} kursi` : 'Kantor' + (l.penanggung_jawab ? ', ' + esc(l.penanggung_jawab) : ''))).join('')}</section>
    <section class="card"><h2>Layanan</h2>${li('email', '', 'surat', 'Email stok tinta', S.email ? esc(S.email) : 'Belum diisi')}${li('kunciAi', '', 'ai', 'Kunci Gemini', S.ai.siap ? 'Terpasang' : 'Belum dipasang, opsional')}</section>` : ''}</div>`;
  },
  lainnya: () => `<h1>Lainnya</h1><section class="card">${[['go', 'kondisi', 'nilai', 'Kondisi PC', 'Nilai, saran upgrade, dan analisa'], ...(punyaKas() ? [['go', 'kas', 'kas', 'Kas', 'Uang masuk dan keluar']] : []), ['bukaDenah', '', 'map', 'Denah lab', 'Posisi PC menurut nomor duduk'], ...(hrg() ? [['go', 'laporan', 'rep', 'Laporan', 'Aset, kerusakan, dan tinta']] : []), ['go', 'pengaturan', 'set', 'Pengaturan', adm() ? 'Akun, pengguna, lokasi, peringatan' : 'Akun dan kata sandi']].map(x => `<button class="li" data-a="${x[0]}" data-k="${x[1]}"><span class="x">${ic(x[2])}</span><span class="g"><b>${x[3]}</b><small>${x[4]}</small></span></button>`).join('')}</section>`
};

/* ---------- kas ---------- */
const saldoKas = () => jumlah(S.db.Kas.filter(k => k.dibatalkan !== 'Ya'), k => (k.jenis === 'Keluar' ? -k.jumlah : k.jumlah));
const dariKas = ref => jumlah(S.db.Kas.filter(k => k.ref_id === ref && k.dibatalkan !== 'Ya'), k => k.jumlah);
/** Buku kas satu periode: '' semua, '2026' setahun, '2026-12' sebulan. */
function susunKas() {
  const p = S.ui.kasPer, sah = lama(S.db.Kas.filter(k => k.dibatalkan !== 'Ya')).reverse(), rows = sah.filter(k => k.tanggal.startsWith(p)), tanda = k => (k.jenis === 'Keluar' ? -k.jumlah : k.jumlah);
  const awal = p ? jumlah(sah.filter(k => k.tanggal.slice(0, p.length) < p), tanda) : 0, masuk = jumlah(rows.filter(k => k.jenis !== 'Keluar'), k => k.jumlah), keluar = jumlah(rows.filter(k => k.jenis === 'Keluar'), k => k.jumlah), periode = !p ? 'Semua waktu' : p.length === 4 ? 'Tahun ' + p : BULAN[p.slice(5) - 1] + ' ' + p.slice(0, 4);
  let s = awal;
  return { rows, awal, masuk, keluar, akhir: awal + masuk - keluar, periode, judul: 'Laporan Kas', ket: periode,
    kolom: [{ t: 'Tanggal', tgl: 1 }, { t: 'Kategori' }, { t: 'Keterangan' }, { t: 'Masuk', uang: 1 }, { t: 'Keluar', uang: 1 }, { t: 'Saldo', uang: 1 }],
    baris: [['', '', 'Saldo sebelumnya', '', '', awal], ...rows.map(k => { s += tanda(k); return [k.tanggal, k.kategori, k.keterangan, k.jenis === 'Keluar' ? '' : k.jumlah, k.jenis === 'Keluar' ? k.jumlah : '', s]; })],
    total: [`Masuk ${rp(masuk)}, keluar ${rp(keluar)}, saldo akhir`, rp(awal + masuk - keluar)] };
}

/* ---------- laporan: satu sumber untuk layar, Excel, dan PDF ---------- */
const PERIODE = [['0', 'Bulan ini'], ['2', '3 bulan terakhir'], ['12', '1 tahun terakhir'], ['semua', 'Semua waktu']];
function susunLaporan() {
  const u = S.ui, awal = u.per === 'semua' ? '' : bulanLalu(+u.per + 1)[0].k, di = id => !u.lapLok || id === u.lapLok, waktu = d => String(d) >= awal;
  const ket = [u.lap === 'beli' ? 'Semua tinta' : u.lapLok ? lok(u.lapLok).nama : 'Semua lokasi', ...(u.lap === 'aset' ? [] : [PERIODE.find(p => p[0] === u.per)[1].toLowerCase()])].join(', '), lokasi = S.db.Lokasi.filter(l => di(l.id));
  const T = (t, o) => ({ t, ...o });
  if (u.lap === 'aset') {
    const r = semuaAset().filter(a => di(a.lokasi_id));
    return { judul: 'Laporan Aset', ket, kolom: [T('Aset'), T('Kode'), T('Lokasi'), T('Spesifikasi'), T('Tahun'), T('Harga beli', { uang: 1 }), T('Status', { st: 1 })], total: ['Total harga beli', rp(jumlah(r, a => a.harga_awal))], fg: v => v + ' aset',
      baris: r.map(a => [a.merek_tipe, a.id, tempat(a), a.tabel === 'PC' ? `${a.prosesor ? a.prosesor + ', ' : ''}${a.ram_gb} GB, ${a.jenis_penyimpanan} ${a.kapasitas_gb} GB` : a.tinta || a.jenis || '', a.tahun_beli, a.harga_awal, a.status]), grafik: lokasi.map(l => [esc(l.nama), r.filter(a => a.lokasi_id === l.id).length]) };
  }
  if (u.lap === 'rusak') {
    const r = lama(S.db.Riwayat_Kerusakan).filter(x => waktu(x.tanggal_lapor) && di(A(x.aset_id).lokasi_id));
    return { judul: 'Laporan Kerusakan', ket, kolom: [T('Tanggal', { tgl: 1 }), T('Aset'), T('Keluhan'), T('Tindakan'), T('Hasil'), T('Biaya', { uang: 1 })], total: ['Total biaya perbaikan', rp(jumlah(r, x => x.biaya))], fg: v => v + ' laporan',
      baris: r.map(x => [x.tanggal_lapor, `${A(x.aset_id).merek_tipe} (${tempat(A(x.aset_id))})`, x.keluhan, x.tindakan || 'Belum ada', x.hasil, x.biaya || 0]), grafik: lokasi.map(l => [esc(l.nama), r.filter(x => A(x.aset_id).lokasi_id === l.id).length]) };
  }
  if (u.lap === 'pakai') {
    const r = lama(S.db.Pengisian_Tinta).filter(i => i.dibatalkan !== 'Ya' && waktu(i.tanggal) && di(A(i.printer_id).lokasi_id));
    return { judul: 'Laporan Pemakaian Tinta', ket, kolom: [T('Tanggal', { tgl: 1 }), T('Printer'), T('Tinta'), T('Petugas'), T('Jumlah', { angka: 1 })], total: ['Total pemakaian', num(jumlah(r, i => i.jumlah)) + ' unit'], fg: v => num(v) + ' unit',
      baris: r.map(i => [i.tanggal, `${A(i.printer_id).merek_tipe} (${lok(A(i.printer_id).lokasi_id).nama})`, namaTinta(i.tinta_id), i.petugas, i.jumlah]), grafik: S.db.Printer.filter(p => di(p.lokasi_id)).map(p => [esc(p.merek_tipe), jumlah(r.filter(i => i.printer_id === p.id), i => i.jumlah)]) };
  }
  const r = lama(S.db.Mutasi_Tinta).filter(m => ['Masuk', 'Penyesuaian', 'Stok awal'].includes(m.jenis) && waktu(m.tanggal)), beli = r.filter(m => m.jenis === 'Masuk');
  return { judul: 'Laporan Stok dan Pembelian Tinta', ket, kolom: [T('Tanggal', { tgl: 1 }), T('Tinta'), T('Jenis'), T('Toko atau alasan'), T('Jumlah', { angka: 1 }), T('Stok kini', { angka: 1 }), T('Total', { uang: 1 })], total: ['Total pembelian', rp(jumlah(beli, m => m.jumlah * m.harga_satuan))], fg: rp,
    baris: r.map(m => [m.tanggal, namaTinta(m.tinta_id), m.jenis === 'Masuk' ? 'Pembelian' : m.jenis, m.toko || m.alasan, m.jumlah, tin(m.tinta_id)?.stok, m.jenis === 'Masuk' ? m.jumlah * m.harga_satuan : '']), grafik: unik(beli.map(m => m.toko)).map(t => [esc(t), jumlah(beli.filter(m => m.toko === t), m => m.jumlah * m.harga_satuan)]) };
}

/* ---------- layar masuk ---------- */
const seni = teks => `<div class="seni"><h2>${teks}</h2><div class="tanks" style="--t:4" aria-hidden="true">${[['C', 72], ['M', 48], ['Y', 86], ['K', 60]].map(([w, v]) => tank(w, v)).join('')}</div></div>`;
const logo = '<div class="logo"><svg aria-hidden="true"><use href="#i-lg"/></svg><span>InfoLab</span></div>';
const layarMasuk = () => `<div class="masuk">${seni('Inventaris PC, printer, dan tinta labkom')}<form id="fmasuk" novalidate>${logo}<h1>Masuk</h1>${F('username', 'Username', { polos: 1, ac: 'username', at: 'autocapitalize="none" spellcheck="false"' })}${FSandi('sandi', 'Kata sandi', 'current-password')}<p class="err" role="alert"></p><button class="b p w" type="submit"><span>Masuk</span></button><p class="s">Lupa kata sandi? Hubungi admin labkom untuk mereset.</p></form></div>`;
const layarSandi = () => `<div class="masuk">${seni('Satu langkah lagi sebelum mulai')}<form id="fsandi" novalidate>${logo}<h1>Buat kata sandi baru</h1><p class="s">Minimal 8 karakter, memuat huruf dan angka.</p>${FSandi('lama', 'Kata sandi sekarang', 'current-password')}${FSandi('baru', 'Kata sandi baru', 'new-password')}<p class="err" role="alert"></p><button class="b p w" type="submit"><span>Simpan kata sandi</span></button><button class="lnk" type="button" data-a="keluarAkun">Keluar</button></form></div>`;
const layarSiapkan = () => `<div class="masuk">${seni('Tinggal menghubungkan backend')}<div class="isi">${logo}<h1>Hubungkan ke Apps Script</h1><ol class="langkah"><li>Buka proyek Apps Script, lalu pilih Deploy dan New deployment.</li><li>Pilih Web app: Execute as <b>Me</b>, Who has access <b>Anyone</b>.</li><li>Salin URL yang berakhiran <b>/exec</b>.</li><li>Tempel ke <b>GAS_URL</b> di berkas <b>js/config.js</b>.</li></ol><p class="s">Langkah lengkapnya ada di PANDUAN-INSTALASI.md.</p></div></div>`;
const layarMuat = () => '<h1>Memuat data</h1><div class="rangka" style="height:150px"></div><div class="half"><div class="rangka" style="height:220px"></div><div class="rangka" style="height:220px"></div></div>';

/* ---------- kerangka ---------- */
function render() {
  const akar = $('#akar');
  document.title = 'InfoLab';
  if (!urlSiap()) { akar.innerHTML = layarSiapkan(); return; }
  if (!S.token) { akar.innerHTML = layarMasuk(); return; }
  if (S.saya?.wajib_ganti) { akar.innerHTML = layarSandi(); return; }
  if (!hrg()) { if (S.v === 'laporan') S.v = 'beranda'; if (S.ui.tinta === 'harga') S.ui.tinta = 'isi'; }
  if (S.v === 'kas' && !punyaKas()) S.v = 'beranda';
  const n = NAV.filter(x => (x[0] !== 'laporan' || hrg()) && (x[0] !== 'kas' || punyaKas())), b = ([k, i, t], c) => `<button data-a="go" data-k="${k}" title="${t}" ${c ? 'aria-current="page"' : ''}>${ic(i)}<span>${t}</span></button>`;
  const segar = `<button class="bulat ${S.sibuk ? 'jalan' : ''}" data-a="segarkan" aria-label="Muat ulang data">${ic('ulang')}</button>`;
  if (!$('#app')) akar.innerHTML = '<div id="app"><aside id="side"></aside><div><div class="top" id="top"></div><div id="pita"></div><main id="m" tabindex="-1"></main></div></div><nav id="nav" aria-label="Menu utama"></nav>';
  $('#side').innerHTML = `${logo}${n.map(x => b(x, x[0] === S.v)).join('')}<div class="role"><div class="row"><span class="ava">${inisial(S.saya?.nama)}</span><div class="g dkside"><b style="font-size:15px">${esc(S.saya?.nama)}</b><br><small>${S.saya?.peran || ''}</small></div>${segar}</div></div>`;
  $('#top').innerHTML = `${logo}<div class="aksi">${segar}<button class="bulat" data-a="go" data-k="pengaturan" aria-label="Akun ${esc(S.saya?.nama)}"><span class="ava">${inisial(S.saya?.nama)}</span></button></div>`;
  $('#pita').innerHTML = S.luring && S.siap ? `<div class="pita">Data mungkin belum terbaru.<button data-a="segarkan">Coba lagi</button></div>` : '';
  $('#nav').innerHTML = [...NAV.slice(0, 4), ['lainnya', 'more', 'Lainnya']].map(x => b(x, x[0] === S.v || (x[0] === 'lainnya' && ['laporan', 'pengaturan', 'kas', 'kondisi'].includes(S.v)))).join('');
  $('#m').innerHTML = S.siap ? P[S.v]() : S.luring ? `<section class="card">${kosong('ulang', 'Data belum bisa dimuat', esc(S.luring), btn('segarkan', 'Coba lagi'))}</section>` : layarMuat();
}
