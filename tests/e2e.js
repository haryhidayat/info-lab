// Uji antarmuka lengkap terhadap backend tiruan. Jalankan: PUSTAKA=<folder node_modules> node tests/e2e.js [folder tangkapan layar]
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), assert = require('assert'), http = require('http'), buat = require('./tiruan-gas');
const AKAR = path.join(__dirname, '..'), LIB = process.env.PUSTAKA, OUT = process.argv[2];
const URLGAS = 'https://script.google.com/macros/s/UJI-e2e_1/exec', CDN = { exceljs: 'exceljs/dist/exceljs.min.js', 'jspdf@': 'jspdf/dist/jspdf.umd.min.js', autotable: 'jspdf-autotable/dist/jspdf.plugin.autotable.min.js' };
const MIME = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png' };
const srv = http.createServer((q, r) => {
  const f = path.join(AKAR, q.url.split('?')[0] === '/' ? 'index.html' : q.url.split('?')[0]);
  if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  let b = fs.readFileSync(f); if (f.endsWith('config.js') && !q.headers.cookie) b = `window.APP_CONFIG={GAS_URL:'${URLGAS}'}`;
  r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); r.end(b);
});
(async () => {
  await new Promise(r => srv.listen(0, r)); const B = `http://localhost:${srv.address().port}/`, br = await chromium.launch();
  const jalan = async (nama, vp) => {
    const x = buat(), galat = [], ctx = await br.newContext({ viewport: vp, acceptDownloads: true, hasTouch: vp.width < 700, reducedMotion: 'reduce' }), p = await ctx.newPage(); p.setDefaultTimeout(8000); let mati = 0, telat = 40;
    p.on('pageerror', e => galat.push('pageerror ' + e.message)); p.on('console', m => { if (m.type() === 'error' && !/ERR_FAILED|status of 404/.test(m.text())) galat.push(m.text()); }); p.on('dialog', d => d.accept());
    await ctx.route('https://script.google.com/**', async r => {
      const isi = r.request().postData(); const j = JSON.parse(x.g.doPost({ postData: { contents: isi } }).s ?? '{}');
      if (mati > 0 && !/data\.muat/.test(isi)) { mati--; return r.abort(); }               // tersimpan, tetapi jawabannya hilang
      await new Promise(z => setTimeout(z, telat)); r.fulfill({ contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(j) });
    });
    await ctx.route('https://cdn.jsdelivr.net/**', r => { const k = Object.keys(CDN).find(k => r.request().url().includes(k)); r.fulfill({ path: path.join(LIB, CDN[k]), contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' } }); });
    await ctx.route(/fonts\.g/, r => r.abort());
    const klik = s => p.locator(s).filter({ visible: true }).first().click(), foto = async n => { await p.waitForTimeout(60); const o = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); assert(o <= 0, `${nama} ${n}: meluber ${o}px`); if (OUT) await p.screenshot({ path: `${OUT}/${nama}-${n}.png` }); };
    const toast = t => p.waitForFunction(t => document.querySelector('#toast.on')?.textContent.includes(t), t, { timeout: 15000 }), isi = o => Promise.all([]).then(async () => { for (const [k, v] of Object.entries(o)) { const e = p.locator('#' + k); (await e.evaluate(e => e.tagName)) === 'SELECT' ? await e.selectOption(v) : await e.fill(String(v)); } }), kirim = () => p.locator('#d [type=submit]').click();
    const ke = async h => { await p.evaluate(h => X.go(h), h); await p.waitForTimeout(80); };
    const masuk = async (u, s, b) => { await p.fill('#username', u); await p.fill('#sandi', s); await p.keyboard.press('Enter'); await p.waitForSelector('#fsandi'); await foto('sandi'); await p.fill('#lama', s); await p.fill('#baru', b); await p.keyboard.press('Enter'); await p.waitForSelector('#app .card'); };
    const db = f => p.evaluate(f);

    await p.goto(B); await p.waitForSelector('#fmasuk'); await foto('masuk');
    await p.keyboard.press('Tab'); await p.fill('#username', 'admin'); await p.fill('#sandi', 'keliru'); await p.keyboard.press('Enter'); await p.waitForFunction(() => /salah/.test(document.querySelector('.err').textContent));
    await masuk('admin', x.sandiAwal, 'rahasia123'); await p.waitForFunction(() => S.siap && !S.sibuk); await foto('mulai');
    // jenis tinta dengan stok awal
    await klik('[data-a=jenisTinta]'); await isi({ merek_tipe: 'Epson 003', stok_minimum: 1, sC: 4, sM: 1, sY: 3, sK: 5 }); await foto('form-tinta'); await kirim(); await toast('tersimpan'); await p.waitForTimeout(200); assert.equal(await db(() => S.v), 'tinta'); await foto('stok');
    // templat -> isi -> impor PC lab
    await db(() => { S.ui.kat = 'Lab'; }); await ke('aset'); await klik('[data-a=impor]'); await foto('dialog-excel');
    let [d] = await Promise.all([p.waitForEvent('download'), klik('#d [data-a=templat]')]); const ExcelJS = require(path.join(LIB, 'exceljs')), w = new ExcelJS.Workbook(); await w.xlsx.readFile(await d.path());
    const h = w.worksheets[0], H = h.getRow(1).values; assert.equal(h.rowCount >= 35, true);
    for (let i = 2; i <= 35; i++) Object.entries({ 'Merek dan Tipe': ['Lenovo ThinkCentre M70q', 'Acer Veriton N4680G', 'HP ProDesk 400 G7'][i % 3], Prosesor: 'Core i5-10400', 'RAM (GB)': i % 4 ? 8 : 16, 'Jenis Penyimpanan': i % 5 ? 'SSD NVMe' : 'HDD', 'Kapasitas (GB)': 512, 'Sistem Operasi': 'Windows 11', 'Tahun Beli': 2020 + i % 4, 'Harga Awal': 7250000 }).forEach(([k, v]) => { h.getCell(i, H.indexOf(k)).value = v; });
    h.getCell(35, H.indexOf('RAM (GB)')).value = 'banyak';
    const buf = async w => ({ name: 'isi.xlsx', mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', buffer: Buffer.from(await w.xlsx.writeBuffer()) });
    await p.setInputFiles('#berkas', await buf(w)); await p.waitForSelector('[data-a=terapkanImpor]'); assert.match(await p.textContent('#hasil'), /33.*Baru.*1.*Bermasalah.*Baris 35/s); await foto('impor');
    mati = 1; await klik('[data-a=terapkanImpor]'); await p.waitForFunction(() => document.querySelector('#erimpor')?.textContent); await klik('[data-a=terapkanImpor]'); await toast('33 data diimpor');
    assert.equal(await db(() => S.db.PC.length), 33, 'kirim ulang tidak menggandakan'); await p.waitForTimeout(150); await foto('denah');
    // ekspor lalu impor kembali tanpa perubahan
    if (vp.width < 700) { await klik('[data-a=impor]'); } [d] = await Promise.all([p.waitForEvent('download'), klik('[data-a=ekspor]')]); const w2 = new ExcelJS.Workbook(); await w2.xlsx.readFile(await d.path()); if (vp.width >= 700) await klik('[data-a=impor]');
    await p.setInputFiles('#berkas', await buf(w2)); await p.waitForSelector('[data-a=terapkanImpor]'); assert.match(await p.textContent('#hasil'), /0\s*Baru.*33.*Diperbarui.*0\s*Bermasalah/s); await klik('[data-a=terapkanImpor]'); await toast('0 baru, 33 diperbarui');
    // kursi kosong -> PC baru dengan foto
    await p.waitForTimeout(150); await klik('.seat.e'); await isi({ merek_tipe: 'PC <Guru>', harga_awal: 9000000 }); await p.setInputFiles('#foto', path.join(AKAR, 'assets/ikon-512.png')); await p.waitForSelector('#pratinjau img'); await foto('form-aset'); await kirim(); await toast('Aset tersimpan'); assert.equal(await db(() => S.db.PC.length), 34);
    await klik('.guru'); await p.waitForSelector('#fotolihat img'); await foto('detail'); await p.goBack(); await p.waitForFunction(() => !D.open); assert.equal(await db(() => S.v), 'aset');
    // printer
    await klik('[data-a=kat][data-k=Printer]'); await foto('kosong'); await klik('[data-a=tambah]'); await isi({ lokasi_id: { label: 'Kantor TU' }, merek_tipe: 'Epson L3210', harga_awal: 2300000 }); await kirim(); await toast('Aset tersimpan');
    // kerusakan
    await ke('kerusakan'); await klik('[data-a=lapor]'); await kirim(); assert.match(await p.textContent('#er'), /Keluhan wajib/); await isi({ aset_id: 'PC-0002', keluhan: 'Layar bergaris' }); await kirim(); await toast('terkirim'); await p.waitForTimeout(100); await foto('kerusakan');
    await klik('[data-a=rusak]'); await kirim(); await toast('Diperbaiki'); await isi({ tindakan: 'Ganti kabel', biaya: 50000 }); await kirim(); await toast('Hasil perbaikan'); assert.equal(await db(() => A('PC-0002').status), 'Baik');
    await db(() => { }); await klik('[data-a=lapor]'); await isi({ aset_id: 'PC-0008', keluhan: 'Tidak menyala' }); await kirim(); await toast('terkirim');
    // tinta: isi C + M, jawaban pertama hilang
    await db(() => { S.ui.tinta = 'isi'; }); await ke('tinta'); await foto('tinta-awal'); await klik('#tkC'); await klik('#tkM'); await foto('tinta-isi'); mati = 1; await klik('[data-a=simpanIsi]'); await p.waitForFunction(() => document.querySelector('#erisi')?.textContent); await klik('[data-a=simpanIsi]'); await toast('Pengisian');
    assert.deepEqual(await db(() => S.db.Stok_Tinta.map(t => t.stok)), [3, 0, 3, 5]); assert.equal(await db(() => S.db.Pengisian_Tinta.length), 2); await foto('tinta-sesudah');
    await klik('#tkM'); assert.equal(await p.isDisabled('[data-a=simpanIsi]'), true); await klik('#tkM'); await klik('[data-k=riwayat]'); await foto('riwayat'); await klik('[data-a=batal]'); await isi({ alasan: 'Salah catat' }); await kirim(); await toast('Pengisian dibatalkan'); assert.equal(await db(() => S.db.Stok_Tinta[1].stok), 1);
    await klik('[data-a=tintaTab][data-k=stok]'); if (vp.width < 700) await klik('.bt'); await klik('[data-a=beli]'); await isi({ jumlah: 2, harga_satuan: 85000, toko: 'Toko Maju' }); await kirim(); await toast('menjadi 5'); await klik('[data-a=tintaTab][data-k=harga]'); assert.match(await p.textContent('#m'), /Toko Maju.*85\.000/s); await foto('harga');
    await db(() => { S.ui.tinta = 'stok'; render(); }); await klik('.bot [data-a=tinta]'); assert.match(await p.textContent('#d'), /Pembelian/); await foto('detail-tinta'); await klik('#d [data-a=tutup]');
    // laporan
    for (const l of ['aset', 'rusak', 'pakai', 'beli']) { await db(() => 0); await ke('laporan'); await klik(`[data-a=lap][data-k=${l}]`); for (const a of ['lapPdf', 'lapExcel']) { [d] = await Promise.all([p.waitForEvent('download'), klik(`[data-a=${a}]`)]); assert(fs.statSync(await d.path()).size > 3000); if (OUT && a === 'lapPdf') await d.saveAs(`${OUT}/${nama}-${l}.pdf`); } } await foto('laporan');
    // keluar dan kembali
    await db(() => { X.aset('PC-0005'); }); await klik('[data-a=keluarkan]'); await kirim(); await toast('ditandai keluar'); assert.equal(await db(() => A('PC-0005').status), 'Keluar'); await db(() => { X.aset('PC-0005'); }); await klik('[data-a=kembali]'); await kirim(); await toast('aktif kembali');
    // kas: saldo awal, masuk, jalan pintas sebagian, batal, unduhan
    await ke('kas'); await foto('kas-kosong'); await klik('[data-a=kasBaru]'); await isi({ jumlah: 500000 }); assert.match(await p.textContent('[data-rp]'), /Rp 500\.000/); await kirim(); await toast('Saldo kas Rp 500.000');
    await p.waitForTimeout(150); await klik('[data-a=kasBaru][data-k=Masuk]'); await isi({ jumlah: 250000, kategori: 'Iuran', keterangan: 'Iuran kelas X' }); await foto('kas-form'); await kirim(); await toast('Saldo kas Rp 750.000');
    await db(() => { S.ui.tinta = 'stok'; }); await ke('tinta'); await db(() => X.beli('TN-0004')); await isi({ jumlah: 4, harga_satuan: 85000, toko: 'Toko Maju', kas_pakai: 'sebagian' }); await kirim(); assert.match(await p.textContent('#er'), /kas.* wajib/i); await isi({ kas_jumlah: 200000 }); await foto('beli-kas'); await kirim(); await toast('Stok'); assert.equal(await db(() => saldoKas()), 550000);
    await db(() => X.rusak('RK-0001')); await klik('[data-a=kasServis]'); await kirim(); await toast('Saldo kas Rp 500.000');
    await db(() => { S.ui.kasPer = ''; }); await ke('kas'); await p.waitForTimeout(100); await foto('kas'); if (OUT) await p.screenshot({ path: `${OUT}/${nama}-kas-penuh.png`, fullPage: true });
    for (const a of ['kasPdf', 'kasExcel']) { [d] = await Promise.all([p.waitForEvent('download'), klik(`[data-a=${a}]`)]); if (OUT) await d.saveAs(`${OUT}/${nama}-${a}${a === 'kasPdf' ? '.pdf' : '.xlsx'}`); }
    await db(() => X.kasLihat('KS-0003')); assert.match(await p.textContent('#d'), /Dari sumber lain\s*Rp 140\.000/); await foto('kas-rinci'); await klik('[data-a=kasBatal]'); await isi({ alasan: 'Salah' }); await kirim(); await toast('Saldo kas Rp 700.000');
    // kondisi PC dan AI
    await ke('kondisi'); await foto('kondisi'); assert.equal(await db(() => semuaNilai().length), 34); await klik('[data-a=grade]'); await klik('[data-a=grade][data-k=""]').catch(() => { }); await db(() => { S.ui.grade = ''; render(); });
    await klik('[data-a=kunciAi]'); await foto('kunci-ai'); await isi({ nilai: 'KUNCI-UJI-' + '1'.repeat(20) }); await kirim(); await toast('terpasang'); await klik('[data-a=analisa]'); await toast('Analisa selesai'); assert.match(await p.textContent('#ai'), /PC <b>HDD<\/b>/); if (OUT) await p.screenshot({ path: `${OUT}/${nama}-kondisi-penuh.png`, fullPage: true }); await db(() => X.aset('PC-0004')); await foto('nilai-rinci'); await klik('#d [data-a=tutup]');
    // pengaturan: pengguna baru
    await ke('pengaturan'); await klik('.lnk[data-a=pengguna]'); await isi({ nama: 'Budi', username: 'budi', peran: 'Teknisi' }); await kirim(); await p.waitForSelector('.sandi'); const sd = await p.textContent('.sandi'); await foto('sandi-sementara'); await klik('#d [data-a=tutup]'); await p.waitForFunction(() => !D.open); await foto('pengaturan');
    await klik('.lnk[data-a=lokasi]'); await isi({ nama: 'Lab Bahasa', jenis: 'Lab', susunan_kursi: 'A:4,B:4,C:3,Guru:A-B' }); await kirim(); await toast('Lokasi tersimpan'); await db(() => { S.ui.lab = S.db.Lokasi.at(-1).id; S.ui.kat = 'Lab'; S.ui.lihat = 'denah'; }); await ke('aset'); await foto('lab-dua'); await db(() => { S.ui.lab = ''; S.ui.lihat = 'daftar'; render(); }); await foto('daftar'); await p.fill('#q', 'acer'); assert(await db(() => document.querySelectorAll('#list tbody tr').length) < 34);
    // panel tutup dengan Escape dan isian belum disimpan; muat ulang tetap masuk
    await ke('beranda'); await foto('beranda'); const simpan = await db(() => localStorage.infolab_data); assert(!simpan.includes('7250000') && !simpan.includes('Iuran'), 'harga dan kas tidak disimpan di perangkat');
    telat = 900; await p.reload(); await p.waitForSelector('#app h1'); assert.match(await p.textContent('#m'), /…/); await p.waitForFunction(() => !S.sementara); telat = 40;
    await ke('kerusakan'); await ke('laporan'); await p.goBack(); await p.waitForFunction(() => S.v === 'kerusakan');
    // Teknisi
    await ke('pengaturan'); await klik('[data-a=keluarAkun]'); await p.waitForSelector('#fmasuk'); assert.equal(await db(() => localStorage.infolab_data), undefined); await p.goto(B); await masuk('budi', sd, 'sandibudi1'); await p.waitForFunction(() => S.siap && !S.sibuk);
    for (const v of ['beranda', 'aset', 'kerusakan', 'tinta', 'pengaturan', 'laporan', 'kas', 'kondisi', 'lainnya']) { await ke(v); assert(!/Rp |Toko Maju/.test(await p.textContent('#m')), 'harga tampil untuk Teknisi di ' + v); }
    assert.equal(await db(() => S.v), 'lainnya'); assert.equal(await p.locator('[data-k=laporan]').count(), 0); await ke('beranda'); await foto('teknisi');
    assert.deepEqual(galat, []); console.log('lulus', nama); await ctx.close();
  };
  const kasus = [['hp', { width: 390, height: 844 }], ['hpkecil', { width: 360, height: 640 }], ['tablet', { width: 820, height: 1100 }], ['desktop', { width: 1280, height: 860 }]];
  const r = await Promise.allSettled(kasus.map(k => jalan(...k))); r.forEach((x, i) => { if (x.reason) console.log('GAGAL', kasus[i][0], x.reason.stack.split('\n').slice(0, 14).join('\n')); });
  // konfigurasi belum diisi
  const c = await br.newContext({ viewport: { width: 390, height: 844 } }); await c.route(/fonts\.g/, r => r.abort()); const p = await c.newPage(); await c.addCookies([{ name: 'asli', value: '1', url: B }]); await p.goto(B); const siap = /Hubungkan ke Apps Script/.test(await p.textContent('body')); console.log(siap || !/GANTI/.test(fs.readFileSync(AKAR + '/js/config.js')) ? 'lulus layar konfigurasi' : 'GAGAL layar konfigurasi'); if (OUT) await p.screenshot({ path: OUT + '/konfigurasi.png' });
  await br.close(); srv.close(); if (r.some(x => x.reason)) process.exit(1);
})();
