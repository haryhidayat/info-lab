// Berkas: Excel (impor, ekspor, templat), PDF, dan foto. Pustaka dimuat hanya saat dipakai.
'use strict';
const PUSTAKA = {
  excel: ['https://cdn.jsdelivr.net/npm/exceljs@4.4.0/dist/exceljs.min.js', 'sha384-Pqp51FUN2/qzfxZxBCtF0stpc9ONI6MYZpVqmo8m20SoaQCzf+arZvACkLkirlPz'],
  pdf: ['https://cdn.jsdelivr.net/npm/jspdf@2.5.2/dist/jspdf.umd.min.js', 'sha384-en/ztfPSRkGfME4KIm05joYXynqzUgbsG5nMrj/xEFAHXkeZfO3yMK8QQ+mP7p1/'],
  tabel: ['https://cdn.jsdelivr.net/npm/jspdf-autotable@3.8.4/dist/jspdf.plugin.autotable.min.js', 'sha384-Xl/CUCfJbzsngMp0CFxkmF0VW/8C160IsGujqeQlIhaGxKz2+JsIGORFqtCPeldF']
};
const dimuat = {};
const pustaka = n => dimuat[n] || (dimuat[n] = new Promise((ok, no) => {
  const e = document.createElement('script');
  [e.src, e.integrity] = PUSTAKA[n]; e.crossOrigin = 'anonymous';
  e.onload = ok; e.onerror = () => { delete dimuat[n]; e.remove(); no(new Galat('Komponen berkas gagal dimuat. Periksa internet, lalu coba lagi.')); };
  document.head.append(e);
}));
function unduh(blob, nama) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = nama; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}

/* ---------- kolom Excel per jenis aset ---------- */
const UMUM = [['Tahun Beli', 'tahun_beli'], ['Harga Awal', 'harga_awal'], ['Status', 'status'], ['Catatan', 'catatan', 1]];
const SPEK = [['Merek dan Tipe', 'merek_tipe'], ['Prosesor', 'prosesor', 1], ['RAM (GB)', 'ram_gb'], ['Jenis Penyimpanan', 'jenis_penyimpanan'], ['Kapasitas (GB)', 'kapasitas_gb'], ['Sistem Operasi', 'os', 1], ['Monitor', 'monitor', 1], ...UMUM];
const KODE = ['Kode Aset', 'id', 1], LOKASI = ['Lokasi', 'lokasi'];
const KOLOM = {                                                              // [judul, kolom data, boleh tidak ada]
  Lab: [KODE, ['Nomor Duduk', 'nomor_duduk'], ...SPEK],
  Kantor: [KODE, LOKASI, ['Pengguna PC', 'pengguna_pc', 1], ...SPEK],
  Printer: [KODE, LOKASI, ['Merek dan Tipe', 'merek_tipe'], ['Tinta', 'tinta'], ...UMUM],
  Perangkat_Lain: [KODE, LOKASI, ['Jenis', 'jenis'], ['Merek dan Tipe', 'merek_tipe'], ['Spesifikasi', 'spesifikasi', 1], ...UMUM]
};
const pilihan = (f, k) => ({ nomor_duduk: susun(labKini()).kursi, jenis_penyimpanan: DISK, status: ['Baik', 'Rusak', 'Diperbaiki'], tinta: merekTinta(), lokasi: lokAktif(k === 'Kantor' ? 'Kantor' : '').map(l => l.nama) }[f]);
const namaKat = k => (k === 'Lab' ? 'PC ' + (labKini()?.nama || 'Lab') : KAT[k]);
const asetKat = k => semuaAset().filter(a => kat(a) === k && (k !== 'Lab' || a.lokasi_id === labKini()?.id));
const urutDuduk = (a, b) => { const k = susun(labKini()).kursi; return k.indexOf(a.nomor_duduk) - k.indexOf(b.nomor_duduk); };

async function tulisExcel(nama, rows, { k, templat, uang = [] } = {}) {
  await pustaka('excel');
  const w = new ExcelJS.Workbook(), h = w.addWorksheet(nama.replace(/[\\/?*[\]:]/g, ' ').slice(0, 30), { views: [{ state: 'frozen', ySplit: 1 }] });
  h.addRows(rows);
  h.getRow(1).eachCell(c => { c.font = { bold: true, color: { argb: 'FFFFFFFF' } }; c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF2457D6' } }; });
  rows[0].forEach((t, i) => { const c = h.getColumn(i + 1); c.width = Math.min(40, rows.reduce((m, r) => Math.max(m, String(r[i] ?? '').length), 0) + 4); if (uang.includes(i) || t === 'Harga Awal') c.numFmt = '#,##0'; });
  if (k) {
    KOLOM[k].forEach(([, f], i) => {
      const o = pilihan(f, k);
      if (!o?.length || o.join().length > 250 || o.some(x => /[",]/.test(x))) return;
      for (let n = 2; n <= Math.max(rows.length, templat ? 300 : 2); n++) h.getCell(n, i + 1).dataValidation = { type: 'list', allowBlank: true, formulae: [`"${o.join(',')}"`], showErrorMessage: f !== 'status', error: 'Pilih dari daftar.' };
    });
    const g = w.addWorksheet('Petunjuk');
    g.getColumn(1).width = 100;
    g.addRows([['Isi satu baris untuk satu aset di lembar pertama.'], ['Kosongkan Kode Aset untuk data baru. Isi Kode Aset untuk memperbarui data yang sudah ada.'],
      ...(k === 'Lab' ? [['Nomor duduk yang sudah terisi di aplikasi akan diperbarui, bukan digandakan.'], ['Baris yang hanya berisi nomor duduk dilewati.']] : []),
      ['Kolom berpilihan: klik selnya, lalu pilih dari daftar.'], ['Perangkat yang sudah tidak ada ditandai lewat tombol Tandai keluar di aplikasi.']]);
  }
  unduh(new Blob([await w.xlsx.writeBuffer()], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), `InfoLab ${nama}.xlsx`);
}
const eksporAset = k => tulisExcel(namaKat(k), [KOLOM[k].map(x => x[0]), ...asetKat(k).sort(k === 'Lab' ? urutDuduk : () => 0).map(a => KOLOM[k].map(x => (x[1] === 'lokasi' ? lok(a.lokasi_id).nama : a[x[1]] ?? '')))], { k });
const templatAset = k => tulisExcel('Templat ' + namaKat(k), [KOLOM[k].map(x => x[0]), ...(k === 'Lab' ? susun(labKini()).kursi.map(d => KOLOM[k].map(x => (x[1] === 'nomor_duduk' ? d : ''))) : [])], { k, templat: true });

/* ---------- membaca Excel ---------- */
const sel = v => { if (v === null || v === undefined) return ''; if (v instanceof Date) return v.getFullYear(); if (typeof v === 'object') return v.richText ? v.richText.map(t => t.text).join('') : v.result ?? v.text ?? ''; return v; };
const angka = v => (typeof v === 'number' ? v : /\d/.test(v) ? +String(v).replace(/,\d{1,2}$/, '').replace(/[^\d-]/g, '') : NaN);
const desimal = v => (typeof v === 'number' ? v : /\d/.test(v) ? parseFloat(String(v).replace(',', '.')) : NaN);

async function bacaExcel(file, k) {
  await pustaka('excel');
  const w = new ExcelJS.Workbook();
  try { await w.xlsx.load(await file.arrayBuffer()); } catch { throw new Galat('Berkas tidak terbaca. Simpan sebagai .xlsx, lalu coba lagi.'); }
  const h = w.worksheets[0], C = KOLOM[k], pos = {}, lab = labKini();
  h?.getRow(1).eachCell((c, i) => { const x = C.find(x => x[0].toLowerCase() === String(sel(c.value)).trim().toLowerCase()); if (x) pos[x[1]] = i; });
  const kurang = C.filter(x => !x[2] && !pos[x[1]]);
  if (kurang.length) throw new Galat(`Kolom ${kurang.map(x => x[0]).join(', ')} tidak ada. Pakai templat ${namaKat(k)}.`);
  const R = [], daftar = asetKat(k);
  h.eachRow((row, no) => {
    if (no === 1) return;
    const o = {}, e = [];
    C.forEach(([, f]) => { if (pos[f]) { const v = sel(row.getCell(pos[f]).value); o[f] = typeof v === 'string' ? v.trim() : v; } });
    if (Object.entries(o).every(([f, v]) => f === 'nomor_duduk' || v === '')) return;
    const cocok = (f, l) => { const v = String(o[f] ?? '').toLowerCase(), x = pilihan(f, k).find(x => x.toLowerCase() === v); if (x) o[f] = x; else e.push(o[f] === '' ? `${l} kosong` : `${l} "${o[f]}" tidak dikenal`); };
    let id = String(o.id || '').toUpperCase();
    delete o.id;
    if (id && !daftar.some(a => a.id === id)) e.push(`Kode ${id} tidak ada di ${namaKat(k)}`);
    if (k === 'Lab') {
      o.nomor_duduk = String(o.nomor_duduk).replace(/\s+/g, ' '); if (/\d/.test(o.nomor_duduk)) o.nomor_duduk = o.nomor_duduk.replace(/[\s-]/g, '');
      cocok('nomor_duduk', 'Nomor duduk'); o.lokasi_id = lab.id;
      if (!id) id = daftar.find(a => a.nomor_duduk === o.nomor_duduk && aktif(a))?.id || '';
    } else { cocok('lokasi', 'Lokasi'); o.lokasi_id = lokAktif().find(l => l.nama === o.lokasi)?.id; }
    const lama = daftar.find(a => a.id === id);
    C.filter(x => x[2] && x[1] !== 'id' && !pos[x[1]]).forEach(x => { o[x[1]] = lama?.[x[1]] ?? ''; });          // kolom opsional yang tidak ada: pertahankan isi lama
    o.merek_tipe = String(o.merek_tipe); if (!o.merek_tipe) e.push('Merek dan Tipe kosong');
    if (k === 'Lab' || k === 'Kantor') { cocok('jenis_penyimpanan', 'Jenis Penyimpanan'); [['ram_gb', 'RAM'], ['kapasitas_gb', 'Kapasitas']].forEach(([f, l]) => { o[f] = desimal(o[f]); if (!(o[f] > 0)) e.push(l + ' harus angka'); }); }
    if (k === 'Printer') cocok('tinta', 'Tinta');
    if (k === 'Perangkat_Lain' && !o.jenis) e.push('Jenis kosong');
    o.tahun_beli = angka(o.tahun_beli); if (!(o.tahun_beli >= 1990 && o.tahun_beli <= new Date().getFullYear())) e.push('Tahun Beli tidak benar');
    o.harga_awal = angka(o.harga_awal); if (!(o.harga_awal >= 0)) e.push('Harga Awal harus angka');
    if (!o.status) o.status = lama?.status || 'Baik';
    if (o.status === 'Keluar' || lama?.status === 'Keluar') { if (lama?.status !== o.status) e.push('Status Keluar hanya diubah lewat aplikasi'); } else cocok('status', 'Status');
    R.push({ no, id, o, e });
  });
  if (R.length > 1000) throw new Galat('Maksimal 1.000 baris per berkas. Bagi menjadi beberapa berkas.');
  const kembar = (f, pesan) => { const m = {}; R.forEach(r => { const v = f(r); if (!v) return; if (m[v] && !r.e.some(x => x.includes('dua kali'))) r.e.push(pesan(v)); m[v] = 1; }); };
  kembar(r => r.id, v => `Data ${v} muncul dua kali`);
  if (k === 'Lab') {
    const kursi = r => r.o.status !== 'Keluar' && r.o.nomor_duduk;
    kembar(kursi, v => `Nomor duduk ${v} muncul dua kali`);
    // Kursi boleh ditukar antarbaris; ulangi sampai tidak ada bentrok dengan PC yang tidak ikut berpindah
    for (let ulang = true; ulang;) {
      ulang = false;
      const ikut = new Set(R.filter(r => !r.e.length).map(r => r.id));
      R.forEach(r => { if (r.e.length || !kursi(r)) return; const a = daftar.find(a => aktif(a) && a.nomor_duduk === r.o.nomor_duduk && a.id !== r.id && !ikut.has(a.id)); if (a) { r.e.push(`Nomor duduk ${r.o.nomor_duduk} dipakai ${a.id}`); ulang = true; } });
    }
  }
  return { ok: R.filter(r => !r.e.length), bad: R.filter(r => r.e.length) };
}

/* ---------- PDF ---------- */
async function tulisPdf(l) {
  await pustaka('pdf'); await pustaka('tabel');
  const p = new jspdf.jsPDF({ orientation: l.kolom.length > 5 ? 'landscape' : 'portrait', format: 'a4' }), cetak = (v, k) => (v === '' ? '' : k.uang ? rp(v) : k.tgl ? tgl(v) : k.angka ? num(v) : String(v ?? ''));
  p.setFont('helvetica', 'bold'); p.setFontSize(15); p.text(l.judul, 14, 16);
  p.setFont('helvetica', 'normal'); p.setFontSize(10); p.setTextColor(90); p.text(`${l.ket}. Dicetak ${tgl(hariIni())}`, 14, 22);
  p.autoTable({ startY: 27, head: [l.kolom.map(k => ({ content: k.t, styles: { halign: k.uang || k.angka ? 'right' : 'left' } }))], body: l.baris.map(r => r.map((v, i) => cetak(v, l.kolom[i]))), foot: [[{ content: `${l.total[0]}: ${l.total[1]}`, colSpan: l.kolom.length }]], showFoot: 'lastPage',
    styles: { fontSize: 9, cellPadding: 2 }, headStyles: { fillColor: [36, 87, 214] }, footStyles: { fillColor: [234, 240, 255], textColor: 20 }, columnStyles: Object.fromEntries(l.kolom.map((k, i) => [i, { halign: k.uang || k.angka ? 'right' : 'left' }])),
    didDrawPage: () => { p.setFontSize(8); p.setTextColor(120); p.text('InfoLab, halaman ' + p.getNumberOfPages(), 14, p.internal.pageSize.getHeight() - 8); } });
  unduh(p.output('blob'), `InfoLab ${l.judul}.pdf`);
}

/* ---------- foto ---------- */
async function kecilkan(file) {
  let g;
  try { g = await createImageBitmap(file); } catch { throw new Galat('Foto tidak terbaca. Pilih foto JPG atau PNG.'); }
  const s = Math.min(1, 1280 / Math.max(g.width, g.height)), c = document.createElement('canvas');
  c.width = Math.round(g.width * s); c.height = Math.round(g.height * s);
  const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(g, 0, 0, c.width, c.height); g.close();
  let q = .75, u;
  do { u = c.toDataURL('image/jpeg', q); q -= .15; } while (u.length > 450000 && q > .2);
  return u;
}
const fotoIngat = new Map();
async function tampilFoto(id, fotoId) {
  const w = $('#fotolihat');
  try {
    if (!fotoIngat.has(fotoId)) fotoIngat.set(fotoId, (await api('foto.ambil', { id })).data);
    if (w?.isConnected) w.innerHTML = `<img class="foto" alt="Foto ${esc(id)}" src="${esc(fotoIngat.get(fotoId))}">`;
  } catch (e) { if (w?.isConnected) w.innerHTML = `<p class="s">Foto belum bisa dimuat. ${esc(e.message)}</p>`; }
}
