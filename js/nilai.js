// Nilai PC: skor 0 sampai 100 dari spesifikasi, usia, dan riwayat kerusakan. Dihitung di perangkat, tanpa internet.
'use strict';
const GRADE = [
  ['prima', 'Prima', 80, 'ok', 'ok', 'Lancar untuk semua praktik'],
  ['layak', 'Layak', 60, 'pri', 'ok', 'Cukup untuk praktik sehari-hari'],
  ['upgrade', 'Perlu upgrade', 40, 'fix', 'fix', 'Masih terpakai, tetapi terasa lambat'],
  ['ganti', 'Perlu diganti', 0, 'bad', 'warn', 'Terlalu lambat atau terlalu tua']
];
const BOBOT = { Prosesor: 35, RAM: 25, Penyimpanan: 20, Usia: 10, Keandalan: 10 };
const jepit = (n, a = 5, b = 100) => Math.max(a, Math.min(b, Math.round(n)));

/** Kenali prosesor dari teks bebas. Hasil: { n: nilai, gen, merek, kira } atau null bila tidak dikenal. */
function bacaProsesor(teks, tahun) {
  const s = String(teks || '').toLowerCase().replace(/[®™]|\((r|tm)\)/g, '');
  let m;
  if ((m = s.match(/ultra\s*([3579])/))) return { n: { 3: 80, 5: 88, 7: 94, 9: 100 }[m[1]], gen: 15, merek: 'intel' };
  if ((m = s.match(/\bi\s?([3579])(?:\s*-?\s*(\d{3,5}))?/))) {
    const d = m[2] || '', g = s.match(/gen(?:erasi)?\.?\s*(?:ke-?\s*)?(\d{1,2})/) || s.match(/(\d{1,2})\s*(?:th|st|nd|rd)?\s*gen/);
    let gen = d.length === 5 || (d.length === 4 && d[0] === '1') ? +d.slice(0, 2) : d.length === 4 ? +d[0] : d.length === 3 ? 1 : g ? +g[1] : 0;
    const kira = !gen; if (kira) gen = Math.max(1, Math.min(14, (+tahun || 2015) - 2010));
    return { n: jepit({ 3: 70, 5: 82, 7: 92, 9: 100 }[m[1]] + (gen < 12 ? (gen - 12) * 5 : (gen - 12) * 3)), gen, merek: 'intel', kira };
  }
  if ((m = s.match(/ryzen\s*([3579])(?:\s*(?:pro\s*)?(\d)\d{3})?/))) {
    const kira = !m[2], gen = kira ? Math.max(1, Math.min(9, (+tahun || 2019) - 2016)) : +m[2];
    return { n: jepit({ 3: 68, 5: 82, 7: 92, 9: 100 }[m[1]] + (gen < 5 ? (gen - 5) * 8 : (gen - 5) * 2)), gen, merek: 'ryzen', kira };
  }
  if (/core\s*(2|duo|quad)|dual[\s-]?core|\be[5-8]\d{3}\b/.test(s)) return { n: 8, gen: 0, merek: 'intel' };
  if (/\bn(95|97|100|150|200|305)\b/.test(s)) return { n: 45, gen: 12, merek: 'intel' };
  if (/pentium/.test(s)) return { n: 28 };
  if (/celeron|atom/.test(s)) return { n: 18 };
  if (/athlon/.test(s)) return { n: 28 };
  if (/\ba(4|6|8|9|10|12)\b/.test(s)) return { n: 18 };
  return null;
}
const nilaiRam = g => (g >= 32 ? 100 : g >= 16 ? 95 : g >= 12 ? 82 : g >= 8 ? 72 : g >= 6 ? 50 : g >= 4 ? 30 : 8);
const nilaiDisk = (j, gb) => jepit(({ 'SSD NVMe': 100, 'SSD SATA': 85, 'SSD + HDD': 88, HDD: 20 }[j] ?? 50) - (gb < 200 ? 12 : 0));
function hitung(p, cpu, laporan) {
  const usia = new Date().getFullYear() - p.tahun_beli;
  const b = [['Prosesor', cpu ? cpu.n : null], ['RAM', nilaiRam(p.ram_gb)], ['Penyimpanan', nilaiDisk(p.jenis_penyimpanan, p.kapasitas_gb)], ['Usia', jepit(100 - usia * 10, 0)], ['Keandalan', jepit(100 - laporan * 25, 0)]].filter(x => x[1] !== null);
  return { b, skor: Math.round(jumlah(b, x => x[1] * BOBOT[x[0]]) / jumlah(b, x => BOBOT[x[0]])) };
}
const gradeDari = n => GRADE.find(g => n >= g[2]);
function nilaiPC(p) {
  const cpu = bacaProsesor(p.prosesor, p.tahun_beli), batas = isoLokal(new Date(Date.now() - 365 * 864e5)), laporan = S.db.Riwayat_Kerusakan.filter(r => r.aset_id === p.id && r.tanggal_lapor >= batas).length;
  const h = hitung(p, cpu, laporan), saran = [], baru = { ...p };
  if (p.jenis_penyimpanan === 'HDD') { saran.push('Ganti HDD ke SSD'); baru.jenis_penyimpanan = 'SSD SATA'; baru.kapasitas_gb = Math.max(256, p.kapasitas_gb); }
  if (p.ram_gb < 8) { saran.push('Tambah RAM menjadi 8 GB'); baru.ram_gb = 8; }
  const sesudah = saran.length ? hitung(baru, cpu, laporan).skor : h.skor;
  const ganti = sesudah < 40 || (cpu && cpu.n <= 20 && h.skor < 60);              // prosesor terlalu tua: upgrade tidak sepadan
  if (ganti) saran.splice(0, saran.length, 'Siapkan PC pengganti');
  const win11 = cpu && !cpu.kira && cpu.merek && cpu.gen < (cpu.merek === 'intel' ? 8 : 2);
  return { p, skor: h.skor, bagian: h.b, grade: gradeDari(h.skor), saran, sesudah: ganti ? h.skor : sesudah, laporan, win11, catatan: !cpu ? (p.prosesor ? 'Prosesor tidak dikenali, jadi tidak ikut dinilai.' : 'Prosesor belum diisi, jadi tidak ikut dinilai.') : cpu.kira ? 'Generasi prosesor diperkirakan dari tahun beli. Tulis lengkap, misalnya Core i5-10400, agar lebih tepat.' : '' };
}
const semuaNilai = () => S.db.PC.filter(aktif).map(nilaiPC);
const lencana = (n, polos) => { const g = gradeDari(n); return `<span class="skor" style="--sc:var(--${g[3]});--sb:var(--${g[3] === 'pri' ? 'soft' : g[3] + 'b'})">${polos ? '' : `<b class="n">${n}</b>`}${g[1]}</span>`; };
