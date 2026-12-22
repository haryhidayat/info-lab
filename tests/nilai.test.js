const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), vm = require('vm'), path = require('path');
const g = { console, Date, Math, S: { db: { PC: [], Riwayat_Kerusakan: [] } }, jumlah: (a, f) => a.reduce((s, x) => s + (+f(x) || 0), 0), isoLokal: d => d.toISOString().slice(0, 10), aktif: () => true };
vm.createContext(g); vm.runInContext(fs.readFileSync(path.join(__dirname, '../js/nilai.js'), 'utf8') + ';this.nilaiPC=nilaiPC;this.bacaProsesor=bacaProsesor', g);
const cpu = (s, t) => g.bacaProsesor(s, t), thn = new Date().getFullYear();
test('prosesor dikenali dari berbagai penulisan', () => {
  for (const [s, gen] of [['Intel(R) Core(TM) i5-10400 CPU', 10], ['i3 4170', 4], ['Core i5-1135G7', 11], ['i7-12700', 12], ['Core i5 gen 8', 8], ['i5 6th gen', 6], ['i5-650', 1], ['AMD Ryzen 5 3600', 3], ['Ryzen 5 PRO 4650G', 4]]) assert.equal(cpu(s, 2020)?.gen, gen, s);
  assert.equal(cpu('Core i5', 2018).kira, true); assert.equal(cpu('prosesor aneh', 2020), null); assert.equal(cpu('', 2020), null);
  const n = s => cpu(s, 2020).n; assert.ok(n('i5-12400') > n('i5-10400') && n('i5-10400') > n('i5-4570') && n('i5-4570') > n('Celeron G1840') && n('i7-8700') > n('i3-8100'));
});
test('urutan nilai dan saran masuk akal', () => {
  const pc = o => g.nilaiPC({ id: 'x', prosesor: 'i5-12400', ram_gb: 16, jenis_penyimpanan: 'SSD NVMe', kapasitas_gb: 512, tahun_beli: thn - 1, ...o });
  const baru = pc(), sedang = pc({ prosesor: 'i5-7400', ram_gb: 4, jenis_penyimpanan: 'HDD', tahun_beli: thn - 8 }), tua = pc({ prosesor: 'Core 2 Duo', ram_gb: 2, jenis_penyimpanan: 'HDD', tahun_beli: 2009 });
  assert.equal(baru.grade[0], 'prima'); assert.equal(baru.saran.length, 0); assert.ok(baru.skor > sedang.skor && sedang.skor > tua.skor); assert.equal(sedang.saran.length, 2); assert.ok(sedang.sesudah > sedang.skor); assert.equal(tua.grade[0], 'ganti'); assert.equal(tua.saran.join(), 'Siapkan PC pengganti'); assert.equal(sedang.win11, true);
  assert.match(pc({ prosesor: '' }).catatan, /belum diisi/); assert.ok(pc({ prosesor: '' }).skor > 80);
});
