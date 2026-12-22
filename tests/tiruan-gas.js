// Tiruan layanan Google Apps Script untuk menguji backend/Kode.gs di Node.
const crypto = require('crypto'), fs = require('fs'), path = require('path'), vm = require('vm');
module.exports = function buat() {
  const props = {}, cache = {}, files = {}, log = [], email = [], pemicu = [], ai = { kirim: [], kode: 200, teks: JSON.stringify({ ringkasan: 'Sebagian besar PC layak.', prioritas: [{ kelompok: 'PC <b>HDD</b>', jumlah: 6, tindakan: 'Ganti ke SSD', alasan: 'Penyimpanan lambat' }] }) };
  let n = 0;
  const bt = b => [...b].map(x => (x > 127 ? x - 256 : x)), buf = x => (typeof x === 'string' ? Buffer.from(x) : Buffer.from(x.map(v => v & 255)));
  const sheet = nama => {
    let d = [[]], maks = 1000, kol = 26;
    return {
      nama, d: () => d, getLastRow: () => { let i = d.length; while (i && !(d[i - 1] || []).some(v => v !== '' && v !== undefined)) i--; return i; },
      getMaxRows: () => maks, getMaxColumns: () => kol, insertRowsAfter: (_, k) => { maks += k; }, insertColumnsAfter: (_, k) => { kol += k; }, setFrozenRows() {}, clear() { d = [[]]; },
      getRange(r, c, h = 1, w = 1) {
        if (r < 1 || h < 1 || r + h - 1 > maks || c + w - 1 > kol) throw Error('Rentang di luar sheet ' + nama);
        const o = { setNumberFormat: () => o, setFontWeight: () => o, setBackground: () => o, setFontColor: () => o,
          getValues: () => Array.from({ length: h }, (_, i) => Array.from({ length: w }, (_, j) => d[r - 1 + i]?.[c - 1 + j] ?? '')),
          setValues(v) { if (v.length !== h || v.some(x => x.length !== w)) throw Error('Ukuran data tidak cocok'); v.forEach((x, i) => { d[r - 1 + i] ??= []; x.forEach((y, j) => { if (y === undefined) throw Error('undefined'); if (typeof y === 'string' && y[0] === '=') throw Error('RUMUS ' + y); d[r - 1 + i][c - 1 + j] = y; }); }); return o; } };
        return o;
      } };
  };
  const buku = {};
  const mkBuku = () => { const id = 'ss' + ++n, s = {}; return (buku[id] = { id, s, getId: () => id, getUrl: () => 'url', getSheetByName: x => s[x] || null, insertSheet: x => (s[x] = sheet(x)), deleteSheet: x => delete s[x.nama] }); };
  const berkas = (nama, blob) => { const id = 'f' + ++n; return (files[id] = { id, nama, getId: () => id, getBlob: () => blob, setTrashed() { delete files[id]; }, moveTo() {}, makeCopy: (nm, f) => f.createFile({ nm }), getDateCreated: () => n }); };
  const folder = () => { const id = 'd' + ++n, isi = []; return (files[id] = { getId: () => id, createFolder: folder, createFile: b => { const f = berkas('x', b); isi.push(f); return f; }, getFiles: () => { let i = 0; return { hasNext: () => i < isi.length, next: () => isi[i++] }; } }); };
  const c = { get: k => cache[k] ?? null, put: (k, v) => { if (Buffer.byteLength(v) > 1e5) throw Error('cache besar'); cache[k] = v; }, remove: k => delete cache[k], getAll: ks => Object.fromEntries(ks.filter(k => k in cache).map(k => [k, cache[k]])), putAll: o => Object.entries(o).forEach(([k, v]) => c.put(k, v)) };
  const g = { console, Date, JSON, Math,
    PropertiesService: { getScriptProperties: () => ({ getProperties: () => ({ ...props }), setProperty: (k, v) => { props[k] = v; }, deleteProperty: k => { delete props[k]; } }) },
    CacheService: { getScriptCache: () => c }, LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock() {} }) },
    Session: { getScriptTimeZone: () => 'Asia/Jakarta', getEffectiveUser: () => ({ getEmail: () => 'admin@contoh.id' }) },
    Utilities: { DigestAlgorithm: { SHA_256: 1 }, Charset: { UTF_8: 'utf8' }, getUuid: () => crypto.randomUUID(), sleep() {}, computeDigest: (_, s) => bt(crypto.createHash('sha256').update(s).digest()), computeHmacSha256Signature: (v, k, cs = 'ascii') => { if (cs === 'ascii' && /[^\x00-\x7f]/.test(v)) throw Error('perlu UTF_8'); return bt(crypto.createHmac('sha256', k).update(v).digest()); },
      base64Encode: b => buf(b).toString('base64'), base64EncodeWebSafe: b => buf(b).toString('base64').replace(/\+/g, '-').replace(/\//g, '_'), base64Decode: s => bt(Buffer.from(s, 'base64')), base64DecodeWebSafe: s => bt(Buffer.from(s, 'base64url')),
      newBlob: b => ({ getDataAsString: () => buf(b).toString(), getBytes: () => b }), formatDate: d => new Date(d.getTime() + 7 * 36e5).toISOString().slice(0, 10) },
    SpreadsheetApp: { openById: id => buku[id], create: () => { const b = mkBuku(); b.insertSheet('Sheet1'); berkas('ss', {}); files[b.id] = berkas('db', {}); return b; }, flush() {} },
    DriveApp: { createFolder: folder, getFolderById: id => files[id], getFileById: id => files[id] || (() => { throw Error('tidak ada'); })() },
    UrlFetchApp: { fetch: (u, o) => { ai.kirim.push({ u, o }); return { getResponseCode: () => ai.kode, getContentText: () => JSON.stringify({ candidates: [{ content: { parts: [{ text: ai.teks }] } }] }) }; } },
    MailApp: { sendEmail: (...a) => email.push(a) }, Logger: { log: s => log.push(s) },
    ScriptApp: { WeekDay: { SUNDAY: 7 }, getProjectTriggers: () => pemicu.map(h => ({ getHandlerFunction: () => h })), newTrigger: h => { const o = { timeBased: () => o, everyDays: () => o, atHour: () => o, onWeekDay: () => o, create: () => pemicu.push(h) }; return o; } },
    ContentService: { MimeType: { JSON: 1 }, createTextOutput: s => ({ s, setMimeType() { return this; } }) } };
  vm.createContext(g);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../backend/Kode.gs'), 'utf8'), g);
  g.setupAppEnvironment();
  const db = () => buku[props.SPREADSHEET_ID].s;
  return { g, ai, cache, props, log, email, pemicu, files, db, sandiAwal: log.find(l => l.startsWith('Kata sandi')).split(': ')[1], kirim: body => JSON.parse(g.doPost({ postData: { contents: typeof body === 'string' ? body : JSON.stringify(body) } }).s) };
};
