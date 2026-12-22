// Inti: alat bantu, keadaan aplikasi, dan komunikasi dengan backend.
'use strict';
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const num = n => (+n || 0).toLocaleString('id-ID');
const rp = n => (n === undefined || n === null || n === '' ? '…' : 'Rp ' + Math.round(n).toLocaleString('id-ID'));
const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const isoLokal = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const hariIni = () => isoLokal(new Date());
const tgl = (s, tahun = true) => { if (!s) return ''; const [y, m, d] = String(s).slice(0, 10).split('-'); return `${+d} ${BULAN[m - 1]}${tahun ? ' ' + y : ''}`; };
const jumlah = (a, f) => a.reduce((s, x) => s + (+f(x) || 0), 0);
const unik = a => [...new Set(a)];

const WARNA = { C: 'Cyan', M: 'Magenta', Y: 'Yellow', K: 'Black' };
const DISK = ['SSD SATA', 'SSD NVMe', 'HDD', 'SSD + HDD'];
const KAT = { Lab: 'PC Lab', Kantor: 'PC Kantor', Printer: 'Printer', Perangkat_Lain: 'Perangkat lain' };
const TABEL = ['Lokasi', 'PC', 'Printer', 'Perangkat_Lain', 'Riwayat_Kerusakan', 'Stok_Tinta', 'Mutasi_Tinta', 'Pengisian_Tinta', 'Kas', 'Pengguna'];

/* ---------- keadaan ---------- */
const S = {
  token: '', saya: null, email: '', ai: {}, siap: false, sementara: false, sibuk: false, luring: false, versi: 0, dimuat: 0,
  db: Object.fromEntries(TABEL.map(t => [t, []])),
  v: 'beranda',
  ui: { kat: 'Lab', lihat: 'denah', lab: '', q: '', fl: '', fs: '', tinta: 'isi', printer: '', sel: {}, tglIsi: '', rusak: 'buka', lap: 'aset', lapLok: '', per: '12', kasPer: hariIni().slice(0, 7), grade: '', kondLok: '' }
};
const adm = () => S.saya?.peran === 'Admin', tek = () => S.saya?.peran !== 'Pimpinan', hrg = () => S.saya?.peran !== 'Teknisi', punyaKas = () => !!S.saya?.kas;

/* ---------- data turunan ---------- */
const lok = id => S.db.Lokasi.find(l => l.id === id) || { nama: 'Lokasi dihapus', jenis: 'Kantor' };
const lokAktif = jenis => S.db.Lokasi.filter(l => l.aktif === 'Ya' && (!jenis || l.jenis === jenis));
const labKini = () => lokAktif('Lab').find(l => l.id === S.ui.lab) || lokAktif('Lab')[0];
const semuaAset = () => ['PC', 'Printer', 'Perangkat_Lain'].flatMap(t => S.db[t].map(a => ({ ...a, tabel: t })));
const A = id => semuaAset().find(a => a.id === id) || { id, merek_tipe: id, tabel: 'PC', status: 'Keluar' };
const kat = a => (a.tabel === 'PC' ? (lok(a.lokasi_id).jenis === 'Lab' ? 'Lab' : 'Kantor') : a.tabel);
const aktif = a => a.status !== 'Keluar';
const buka = r => r.hasil === 'Menunggu' || r.hasil === 'Diperbaiki';
const tempat = a => {
  const l = lok(a.lokasi_id).nama;
  if (a.nomor_duduk) return `${l}, ${/\d/.test(a.nomor_duduk) ? 'duduk ' + a.nomor_duduk : 'PC ' + a.nomor_duduk}`;
  return l + (a.pengguna_pc ? ', ' + a.pengguna_pc : '');
};
const tin = id => S.db.Stok_Tinta.find(t => t.id === id);
const namaTinta = id => { const t = tin(id); return t ? `${t.merek_tipe} ${WARNA[t.warna]}` : id; };
const merekTinta = () => unik(S.db.Stok_Tinta.map(t => t.merek_tipe));
const level = (p, w) => p['level_' + w.toLowerCase()];
/** "A:5,B:6,Guru:D-E": A paling timur, nomor 1 paling selatan, Guru di selatan antara D dan E */
function susun(l) {
  const kolom = [], khusus = [];
  String(l?.susunan_kursi || '').split(',').filter(Boolean).forEach(s => {
    const [n, v] = s.split(':');
    if (/^\d+$/.test(v)) kolom.push({ n, jml: +v }); else khusus.push({ n, dari: v[0], ke: v[2] });
  });
  return { kolom, khusus, kursi: kolom.flatMap(k => Array.from({ length: k.jml }, (_, i) => k.n + (i + 1))).concat(khusus.map(k => k.n)) };
}

/* ---------- penyimpanan di perangkat ---------- */
const Simpan = {
  ambil(k) { try { return JSON.parse(localStorage.getItem('infolab_' + k)); } catch { return null; } },
  taruh(k, v) { try { localStorage.setItem('infolab_' + k, JSON.stringify(v)); } catch { /* penuh atau diblokir: aplikasi tetap jalan */ } },
  hapus(k) { try { localStorage.removeItem('infolab_' + k); } catch { /* abaikan */ } }
};
const HARGA = ['harga_awal', 'harga_satuan', 'toko', 'biaya'];
/** Salinan untuk tampilan awal yang cepat. Harga, kas, dan daftar pengguna tidak ikut disimpan. */
function simpanSalinan() {
  const db = {};
  TABEL.filter(t => t !== 'Pengguna' && t !== 'Kas').forEach(t => { db[t] = S.db[t].map(o => { const r = { ...o }; HARGA.forEach(k => delete r[k]); return r; }); });
  Simpan.taruh('data', { saya: S.saya, db });
}

/* ---------- API ---------- */
class Galat extends Error { constructor(m, kode) { super(m); this.kode = kode; } }
const urlSiap = () => /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(window.APP_CONFIG?.GAS_URL || '') && !/GANTI|XXXX/.test(window.APP_CONFIG.GAS_URL);

async function api(action, data = {}, kirim_id) {
  const henti = new AbortController(), t = setTimeout(() => henti.abort(), 60000);
  let j;
  try {
    // text/plain menghindari preflight CORS yang tidak dilayani Apps Script
    const r = await fetch(window.APP_CONFIG.GAS_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action, token: S.token, data, kirim_id }), signal: henti.signal });
    j = await r.json();
  } catch (e) {
    throw new Galat(e.name === 'AbortError' ? 'Server terlalu lama menjawab. Coba lagi.' : navigator.onLine ? 'Tidak dapat menghubungi server. Coba lagi.' : 'Tidak ada koneksi internet.', 'JARINGAN');
  } finally { clearTimeout(t); }
  if (j.success) return j;
  if (j.code === 'SESI') keluar(j.message);
  if (j.code === 'GANTI_SANDI' && S.saya) { S.saya.wajib_ganti = true; render(); }
  throw new Galat(j.message || 'Terjadi gangguan.', j.code);
}
const idKirim = () => crypto.randomUUID?.() || Date.now() + '-' + Math.random().toString(36).slice(2);

function terapkan(patch) {
  Object.entries(patch || {}).forEach(([t, rows]) => rows.forEach(r => {
    const i = S.db[t].findIndex(x => x.id === r.id);
    if (i < 0) S.db[t].push(r); else S.db[t][i] = r;
  }));
  S.versi++;
  simpanSalinan();
}
/** Kirim perubahan. kid yang sama membuat pengiriman ulang tidak tercatat dua kali. */
async function kirim(action, data, kid = idKirim()) {
  const j = await api(action, data, kid);
  if (j.ulang) await muat(true); else terapkan(j.patch);
  return j.data || {};
}
async function muat(segar) {
  if (S.sibuk) return;
  S.sibuk = true; tandaMuat();
  try {
    let j, v;
    do { v = S.versi; j = await api('data.muat', { segar: !!segar }); } while (v !== S.versi);  // ada simpanan saat memuat: ulangi
    TABEL.forEach(t => { S.db[t] = j.data.tabel[t] || []; });
    S.saya = j.data.saya; S.email = j.data.email_notif || ''; S.ai = j.data.ai || {};
    S.siap = true; S.sementara = S.luring = false; S.dimuat = Date.now();
    simpanSalinan();
  } catch (e) {
    if (!S.token) return;
    S.luring = e.message;
    if (e.kode !== 'GANTI_SANDI') toast(e.message);
  } finally { S.sibuk = false; tandaMuat(); if (S.token) render(); }
}
function masukDengan(d) { S.token = d.token; S.saya = d.saya; Simpan.taruh('token', d.token); }
function keluar(pesan) {
  S.token = ''; S.saya = null; S.siap = false; S.ai = {}; S.ui.sel = {}; TABEL.forEach(t => { S.db[t] = []; });
  Simpan.hapus('token'); Simpan.hapus('data');
  if (D.open) D.close();
  render(); if (pesan) toast(pesan);
}
