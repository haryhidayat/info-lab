// Komponen tampilan yang dipakai berulang.
'use strict';
const D = $('#d');
const ic = n => `<svg class="i" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const sh = (l, m) => `<span class="dk">${l}</span><span class="mb">${m}</span>`;           // teks desktop / HP
const IKON_ST = { Baik: 'ok', Selesai: 'ok', Diperbaiki: 'fix', Rusak: 'warn', Menunggu: 'warn', Tidak: 'x', Keluar: 'out', Dibatalkan: 'x' };
const st = s => { const k = String(s).split(' ')[0]; return `<span class="st ${k === 'Dibatalkan' ? 'Keluar' : k}">${ic(IKON_ST[k] || 'ok')}${esc(s)}</span>`; };
const hw = w => `--h:var(--${w})`;
const dot = w => `<span class="dot ${w}" style="${hw(w)}">${w}</span>`;
/** Pilihan bayar dari kas. Hanya muncul untuk pemilik kas. */
const FKas = () => (punyaKas() ? `<div>${F('kas_pakai', 'Pakai uang kas', { op: [['', 'Tidak'], ['penuh', 'Ya, seluruhnya'], ['sebagian', 'Ya, sebagian']], ket: `Saldo kas ${rp(saldoKas())}` })}</div><div id="bk" hidden>${F('kas_jumlah', 'Jumlah dari kas (Rp)', { t: 'number', min: 1, rp: 1 })}</div>` : '');
const kasDipakai = (f, total) => (f.kas_pakai === 'penuh' ? Math.round(total) : f.kas_pakai === 'sebagian' ? f.kas_jumlah : 0);
const IKON_ASET = { PC: 'pc', Printer: 'prn', Perangkat_Lain: 'dev' };
const inisial = n => esc(String(n || '?').split(/\s+/).slice(0, 2).map(x => x[0]).join('').toUpperCase());

function toast(t) {
  const e = $('#toast');
  // Di dalam dialog modal, toast harus ikut lapisan teratas agar terlihat
  (D.open ? D : document.body).append(e);
  e.textContent = t; void e.offsetHeight; e.classList.add('on');
  clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 3500);
}
function tandaMuat() { $('#kepala-muat').hidden = !S.sibuk; document.querySelectorAll('.bulat[data-a=segarkan]').forEach(b => b.classList.toggle('jalan', S.sibuk)); }

/* ---------- blok ---------- */
const tabs = (a, cur, o, label) => `<div class="tabs" role="group" aria-label="${label || 'Pilihan'}">${o.map(([k, t]) => `<button data-a="${a}" data-k="${esc(k)}" aria-pressed="${k === cur}">${t}</button>`).join('')}</div>`;
const kosong = (ikon, judul, teks, tombol = '') => `<div class="kosong">${ic(ikon)}<b>${judul}</b><p class="s">${teks}</p>${tombol}</div>`;
const btn = (a, t, o = {}) => `<button class="b ${o.c || ''}" data-a="${a}" ${o.k !== undefined ? `data-k="${esc(o.k)}"` : ''} ${o.off ? 'disabled' : ''}>${o.i ? ic(o.i) : ''}<span>${t}</span></button>`;
const table = (h, rows, nihil) => rows.length
  ? `<table class="stack"><thead><tr>${h.map(x => `<th class="${x[0] === '>' ? 'r' : ''}">${x.replace('>', '')}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr ${r.at || ''}>${r.c.map((c, i) => `<td class="${h[i][0] === '>' ? 'r n' : ''}" data-l="${h[i].replace('>', '')}"><span>${c}</span></td>`).join('')}</tr>`).join('')}</tbody></table>`
  : nihil || '<p class="s">Tidak ada data yang cocok. Ubah pencarian atau filternya.</p>';
const hbar = (rows, f, lw = 'minmax(0,150px)') => { const mx = Math.max(1, ...rows.map(r => r[1])); return rows.map(([l, v, c]) => `<div class="hb" style="--lw:${lw}"><span>${l}</span><i style="width:${v / mx * 100}%;background:${c || 'var(--pri)'}${c ? ';box-shadow:inset 0 0 0 1px #0002' : ''}"></i><b class="n">${f(v)}</b></div>`).join(''); };
const dl = o => `<dl>${o.filter(x => x[1] !== '' && x[1] !== undefined && x[1] !== null).map(x => `<dt>${x[0]}</dt><dd>${x[1]}</dd>`).join('')}</dl>`;

/* ---------- tabung CMYK ---------- */
const ombak = '<svg viewBox="0 0 200 10" preserveAspectRatio="none" aria-hidden="true"><path d="M0 5Q12.500 -3 25 5T50 5T75 5T100 5T125 5T150 5T175 5T200 5V10H0z"/></svg>';
function tank(w, v, o = {}) {
  const ada = v !== '' && v !== undefined && v !== null, p = ada ? v : 0, el = o.btn ? 'button' : 'div';
  return `<${el} ${o.btn ? `data-a="warna" data-k="${w}" aria-pressed="${!!o.on}" id="tk${w}"` : ''} class="tk ${ada ? '' : 'nihil'}" style="${hw(w)};--v:${p}%" aria-label="${WARNA[w]}, ${ada ? p + ' persen' : 'level belum dicatat'}"><span class="cap"></span><span class="gl">${[25, 50, 75].map(t => `<i class="tick" style="bottom:${t}%"></i>`).join('')}<i class="str"></i><span class="fl">${ada ? ombak + ombak : ''}</span></span><strong class="n">${ada ? p + '%' : 'Belum'}</strong><span class="nm">${dot(w)}<span class="t">${WARNA[w]}</span></span><span class="low">${ada && p <= 20 ? 'Hampir habis' : ''}</span></${el}>`;
}
const tanks = (p, o) => `<div class="tanks" style="--t:${p.warna_aktif.length}">${[...p.warna_aktif].map(w => tank(w, o?.v ? o.v(w) : level(p, w), o?.t?.(w))).join('')}</div>`;
function naikkan(w, a, b) {
  const e = $('#tk' + w), f = e?.querySelector('.fl');
  if (!f) return;
  f.classList.add('now'); e.style.setProperty('--v', a + '%'); void f.offsetHeight;
  f.classList.remove('now'); e.style.setProperty('--v', b + '%'); e.classList.add('pour');
}
const botol = w => `<svg viewBox="0 0 58 84" aria-hidden="true" style="${hw(w)}"><rect x="20" y="2" width="18" height="13" rx="3" fill="#2a3448"/><path d="M22 15h14v5c9 3 13 8 13 16v39a7 7 0 0 1-7 7H16a7 7 0 0 1-7-7V36c0-8 4-13 13-16z" fill="var(--h)" stroke="#0003"/><path d="M15 38c0-5 2-9 6-11v48c-4 0-6-2-6-5z" fill="#fff" opacity=".35"/><rect x="9" y="42" width="40" height="24" fill="#fff"/><text x="29" y="60" text-anchor="middle" font-size="17" font-weight="800" fill="#172033">${w}</text></svg>`;

/* ---------- denah ---------- */
function denah(l) {
  if (!l) return kosong('map', 'Belum ada lab', 'Tambahkan lokasi berjenis Lab di Pengaturan.');
  const { kolom, khusus } = susun(l), N = kolom.length, tinggi = Math.max(...kolom.map(k => k.jml)), VAR = { Baik: 'ok', Rusak: 'bad', Diperbaiki: 'fix' };
  const isi = new Map(S.db.PC.filter(p => p.lokasi_id === l.id && aktif(p)).map(p => [p.nomor_duduk, p]));
  const satu = (d, area, c = '') => {
    const a = isi.get(d);
    return a
      ? `<button class="seat ${c}" data-a="aset" data-k="${a.id}" aria-label="Duduk ${esc(d)}, ${a.status}" style="grid-area:${area};--sb:var(--${VAR[a.status]}b);--sc:var(--${VAR[a.status]})"><span class="scr">${esc(d)}${a.status === 'Baik' ? '' : ic(IKON_ST[a.status])}</span><span class="desk"></span></button>`
      : `<button class="seat e ${c}" ${adm() ? `data-a="kursi" data-k="${esc(d)}"` : 'disabled'} aria-label="Duduk ${esc(d)}, kosong" style="grid-area:${area}"><span class="scr">${esc(d)}</span><span class="desk"></span></button>`;
  };
  let h = '';
  for (let n = tinggi; n; n--) [...kolom].reverse().forEach((k, c) => { if (n <= k.jml) h += satu(k.n + n, `${tinggi - n + 1}/${c + 1}`); });
  khusus.forEach((k, i) => {
    const x = [k.dari, k.ke].map(b => N - kolom.findIndex(z => z.n === b)).sort((p, q) => p - q);
    h += satu(k.n, `${tinggi + 1 + i}/${Math.min(x[0], N)}/auto/${Math.min(x[1], N) + 1}`, 'guru');
  });
  return `<div class="lab"><div class="arah"><span>Barat</span><b>Utara</b><span>Timur</span></div><div class="seats" style="--c:${N}">${h}</div><div class="arah"><span></span><b>Selatan</b><span></span></div></div>`;
}

/* ---------- panel dan formulir ---------- */
let kotor = false, formKini = null, fotoBaru = '';
function panel(judul, sub, isi) {
  kotor = false; formKini = null; fotoBaru = '';
  D.innerHTML = `<div class="dl"><div class="row sp" style="align-items:flex-start"><div><h2 style="font-size:22px" tabindex="-1">${judul}</h2><small>${sub || ''}</small></div><button class="x" data-a="tutup" aria-label="Tutup">${ic('x')}</button></div>${isi}</div>`;
  if (!D.open) { D.showModal(); history.pushState({ panel: 1 }, ''); }       // tombol Kembali HP menutup panel
  D.scrollTop = 0; D.querySelector('h2').focus();
}
function tutup() {
  kotor = false;
  if (!D.open) return Promise.resolve();
  D.close(); document.body.append($('#toast'));
  if (!history.state?.panel) return Promise.resolve();
  return new Promise(r => { addEventListener('popstate', () => r(), { once: true }); history.back(); });
}
const bolehTutup = () => !kotor || confirm('Buang isian yang belum disimpan?');
addEventListener('popstate', () => {
  if (!D.open || history.state?.panel) return;
  if (bolehTutup()) { kotor = false; D.close(); document.body.append($('#toast')); } else history.pushState({ panel: 1 }, '');
});

/** kirim(isian, kid) dijalankan saat formulir dikirim; galatnya tampil di atas tombol. */
function formulir({ judul, sub, isi, tombol, kirim: fn, bahaya }) {
  panel(judul, sub, `<form class="dl" style="padding:0" novalidate>${isi}<p class="err" id="er" role="alert"></p><button class="b ${bahaya ? 'd' : 'p'} w" type="submit"><span>${tombol}</span></button></form>`);
  formKini = { fn, kid: idKirim() };
}
async function kirimFormulir(f) {
  const er = f.querySelector('.err'), b = f.querySelector('[type=submit]'), kini = formKini;
  er.textContent = '';
  const cacat = [...f.elements].find(e => e.willValidate && !e.checkValidity() && !e.closest('[hidden]'));
  if (cacat) {
    const n = cacat.closest('label')?.dataset.n || 'Isian', v = cacat.validity;
    er.textContent = v.valueMissing ? `${n} wajib diisi.` : v.rangeUnderflow ? `${n} minimal ${cacat.min}.` : v.rangeOverflow ? `${n} maksimal ${cacat.max}.` : `${n} tidak benar.`;
    cacat.setAttribute('aria-invalid', 'true'); cacat.focus(); return;
  }
  const isian = Object.fromEntries([...new FormData(f)].map(([k, v]) => [k, typeof v === 'string' ? v.trim() : v]));
  b.disabled = true; b.classList.add('muat');
  try { await kini.fn(isian, kini.kid); } catch (e) {
    if (er.isConnected) er.textContent = e.message;
    if (e.kode !== 'JARINGAN') kini.kid = idKirim();                        // galat jaringan: kid tetap agar tidak tercatat dua kali
    if (!(e instanceof Galat)) console.error(e);
  }
  if (b.isConnected) { b.disabled = false; b.classList.remove('muat'); }
}
/** Selesai menyimpan: tutup panel, gambar ulang, beri tahu. */
async function beres(pesan) { await tutup(); render(); toast(pesan); }

const F = (id, l, o = {}) => {
  const w = o.opt || o.op || o.polos ? '' : '<span class="wajib" aria-hidden="true"> *</span>', at = `id="${id}" name="${id}" ${o.opt ? '' : 'required'}`;
  let c;
  if (o.op) c = `<select id="${id}" name="${id}">${o.op.map(x => { const [v, t] = Array.isArray(x) ? x : [x, x]; return `<option value="${esc(v)}" ${v === o.v ? 'selected' : ''}>${esc(t)}</option>`; }).join('')}</select>`;
  else if (o.ta) c = `<textarea ${at} rows="3" maxlength="500">${esc(o.v)}</textarea>`;
  else c = `<input ${at} type="${o.t || 'text'}" value="${esc(o.v)}" ${o.t === 'number' ? `min="${o.min ?? 0}" ${o.max ? `max="${o.max}"` : ''} step="${o.step ?? 1}" inputmode="decimal"` : ''} ${o.at || ''} autocomplete="${o.ac || 'off'}">`;
  return `<label data-n="${esc(l)}"><span>${l}${w}</span>${c}${o.rp ? `<small data-rp>${o.v ? rp(o.v) : ''}</small>` : ''}${o.ket ? `<small>${o.ket}</small>` : ''}</label>`;
};
const FSandi = (id, l, ac) => `<label data-n="${l}"><span>${l}</span><span class="lihat"><input id="${id}" name="${id}" type="password" required autocomplete="${ac}" autocapitalize="none"><button type="button" data-a="lihatSandi" data-k="${id}">Lihat</button></span></label>`;
const FFoto = ada => `<div><label class="pilihfoto">${ic('kamera')}<span>${ada ? 'Ganti foto' : 'Tambah foto'}</span><input type="file" accept="image/*" id="foto"></label><div id="pratinjau"></div></div>`;
const isiSelect = (o, v) => o.map(([k, t]) => `<option value="${esc(k)}" ${k === v ? 'selected' : ''}>${esc(t)}</option>`).join('');
