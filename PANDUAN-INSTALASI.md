# Panduan Instalasi InfoLab

Ada tiga bagian: **A** menyiapkan server di Google, **B** menyalakan situs di GitHub, **C** menguji. Perlu sekitar 20 menit, dari komputer.

Pakai **akun Google lembaga** untuk bagian A. Semua data tersimpan di Drive akun tersebut.

---

## A. Server (Google Apps Script)

### A1. Buat proyek
1. Buka <https://script.google.com>, klik **New project**.
2. Ganti nama proyek di kiri atas menjadi `InfoLab`.
3. Di berkas `Code.gs`, hapus semua isinya, lalu tempel seluruh isi **Kode.gs**. Simpan dengan **Ctrl+S**.
4. Klik ikon gerigi **Project Settings**, centang **Show "appsscript.json" manifest file in editor**.
5. Kembali ke **Editor**, buka `appsscript.json`, ganti isinya dengan **appsscript.json** dari paket ini. Simpan.

> Zona waktu bawaan adalah WIB. Untuk WITA ganti `Asia/Jakarta` menjadi `Asia/Makassar`, untuk WIT menjadi `Asia/Jayapura`.

### A2. Jalankan setup
1. Di atas editor, pilih fungsi **setupAppEnvironment**, lalu klik **Run**.
2. Klik **Review permissions** dan pilih akun Anda. Jika muncul "Google hasn't verified this app", klik **Advanced**, lalu **Go to InfoLab (unsafe)**. Peringatan ini wajar untuk skrip buatan sendiri.
3. Klik **Allow**.
4. Tunggu sampai **Execution log** menampilkan "Setup InfoLab selesai".
5. **Catat kata sandi admin** yang muncul di log. Sandi ini tampil sekali saja dan wajib diganti saat pertama masuk.

Setup aman dijalankan ulang. Data dan sandi yang sudah ada tidak ditimpa.

### A3. Terbitkan
1. Klik **Deploy**, lalu **New deployment**.
2. Klik ikon gerigi, pilih **Web app**.
3. Isi **Execute as: Me** dan **Who has access: Anyone**.
4. Klik **Deploy**, lalu salin **Web app URL** yang berakhiran `/exec`.

Uji cepat: buka URL itu di browser. Hasil yang benar: `{"success":true,"message":"API InfoLab aktif."}`

---

## B. Situs (GitHub Pages)

Pilih salah satu. **B1** lebih mudah karena berkasnya sudah ada di repository `haryhidayat/info-lab`.

### B1. Memakai repository yang sudah ada

**Isi alamat server**
1. Buka <https://github.com/haryhidayat/info-lab/blob/claude/jolly-cannon-5o4r8y/js/config.js>.
2. Klik ikon **pensil** (Edit this file).
3. Ganti seluruh alamat di antara tanda petik `GAS_URL` dengan URL `/exec` dari langkah A3.
4. Klik **Commit changes**.

**Nyalakan Pages**
1. Buka **Settings**, lalu **Pages**.
2. **Source:** Deploy from a branch.
3. **Branch:** `claude/jolly-cannon-5o4r8y`, folder **/ (root)**. Klik **Save**.
4. Centang **Enforce HTTPS** bila pilihannya sudah muncul.
5. Tunggu 1 sampai 2 menit, lalu muat ulang halaman. Alamat situs biasanya <https://haryhidayat.github.io/info-lab/>.

### B2. Memakai repository baru dari komputer

1. Pasang Git dari <https://git-scm.com/download/win> dengan pengaturan bawaan.
2. Ekstrak **InfoLab-frontend.zip**. Folder hasil ekstraksi, `InfoLab-frontend`, adalah folder yang dipakai. Jangan masuk lebih dalam dan jangan naik satu tingkat.
3. Buka `js/config.js` dengan Notepad, tempel URL `/exec` ke `GAS_URL`, simpan.
4. Di GitHub, klik **+**, **New repository**. Isi nama, pilih **Public**, dan jangan centang README.
5. Buka folder `InfoLab-frontend` di File Explorer, klik kolom alamat, ketik `powershell`, tekan Enter.
6. Ketik `dir`. **`index.html` harus terlihat.** Jika tidak, Anda berada di folder yang salah.
7. Sekali saja di komputer itu, isi identitas Git:

   ```bash
   git config --global user.name "Nama Anda"
   ```
   ```bash
   git config --global user.email "email-akun-github@contoh.com"
   ```
8. Jalankan satu per satu. Ganti `USERNAME` dan `NAMA-REPO`:

   ```bash
   git init
   ```
   ```bash
   git add .
   ```
   ```bash
   git commit -m "Upload pertama"
   ```
   ```bash
   git branch -M main
   ```
   ```bash
   git remote add origin https://github.com/USERNAME/NAMA-REPO.git
   ```
   ```bash
   git push -u origin main
   ```
9. Biasanya browser terbuka untuk masuk ke GitHub. Jika terminal meminta password, isi dengan **Personal Access Token** dari <https://github.com/settings/tokens> (scope **repo**), bukan password GitHub. Token tidak terlihat saat ditempel, itu normal.
10. Nyalakan Pages seperti di B1, dengan Branch **main** dan folder **/ (root)**.

Jangan memakai "Upload files" di web GitHub, karena susunan folder `css` dan `js` mudah rusak.

---

## C. Uji setelah terpasang

1. Buka alamat situs. Halaman **Masuk** harus muncul.
2. Masuk dengan username `admin` dan sandi dari log, lalu buat sandi baru.
3. Buka **Tinta**, tambah jenis tinta, misalnya Epson 003.
4. Buka **Aset**, **PC Lab**, lalu **Impor Excel** (di HP: **Excel**). Unduh templat, isi beberapa baris, dan impor.
5. Tambah satu printer, lalu coba **Isi tinta**. Stok harus berkurang.
6. Batalkan pengisian itu dari **Riwayat**. Stok harus kembali.
7. Buka **Pengaturan**, tambahkan akun Teknisi. Masuk dengan akun itu dan pastikan harga tidak tampil.
8. Di HP: buka situs, menu browser, **Tambahkan ke layar utama**.

---

## Kata sandi dan nilai rahasia

| Nilai | Diisi oleh | Lokasi |
|---|---|---|
| Kunci sesi, ID spreadsheet, ID folder | Otomatis saat setup | Script Properties |
| Sandi pengguna, dalam bentuk hash | Otomatis | Script Properties |
| Sandi admin pertama | Otomatis, tampil sekali di log | Wajib diganti saat pertama masuk |
| URL `/exec` | Anda | `js/config.js`. Bukan rahasia |
| Kunci Gemini, opsional | Anda, lewat aplikasi, **Pengaturan** | Script Properties. Tidak pernah ditampilkan lagi |
| Email peringatan stok | Otomatis, dapat diubah | Aplikasi, **Pengaturan** |

- **Lupa sandi admin:** di Apps Script, pilih fungsi `resetSandiAdmin`, klik **Run**, lihat log.
- **Lupa sandi pengguna lain:** aplikasi, **Pengaturan**, pilih orangnya, **Reset kata sandi**.
- **HP hilang:** **Pengaturan**, **Keluar dari semua perangkat**.
- **Keluarkan semua orang:** jalankan `rotasiSecretSesi` di Apps Script.
- **Jangan menambah editor proyek Apps Script** dan jangan membagikan spreadsheet. Editor proyek dapat membaca Script Properties.

## Kas dan Analisa AI

**Kas** hanya terbuka untuk satu akun, yaitu admin pertama. Admin lain, Teknisi, dan Pimpinan tidak melihatnya. Catatannya berada di sheet `Kas`, jadi siapa pun yang diberi akses ke spreadsheet tetap bisa membacanya. Untuk memindahkan kepemilikan, ubah Script Property `KAS_PEMILIK` menjadi ID pengguna, misalnya `US-0002`. ID terlihat di sheet `Pengguna`, dan perannya harus Admin.

**Nilai PC** berjalan tanpa AI. **Analisa AI** bersifat opsional:
1. Buka <https://aistudio.google.com/apikey>, klik **Create API key**, salin kuncinya.
2. Di aplikasi, buka **Pengaturan**, **Kunci Gemini**, tempel, simpan.
3. Buka **Kondisi PC**, klik **Analisa sekarang**.

Data yang dikirim ke Google hanya spesifikasi, tahun beli, jumlah PC, dan jumlah kerusakan. Jika Google mengganti nama model AI-nya, isi Script Property `GEMINI_MODEL` dengan nama model yang baru.

## Memperbarui aplikasi

- **Server berubah:** tempel `Kode.gs` yang baru, simpan, dan jalankan `setupAppEnvironment` sekali. Izinkan akses baru bila diminta. Data dan sandi tidak berubah. Setelah itu, **Deploy**, **Manage deployments**, ikon pensil, **Version: New version**, **Deploy**. Cara ini menjaga URL tetap sama. Jangan pilih New deployment.
- **Situs berubah:** setelah berkas di GitHub berubah, tunggu 1 sampai 2 menit, lalu tekan **Ctrl+Shift+R**.

## Bila ada masalah

| Yang terlihat | Penyebab dan solusi |
|---|---|
| "Hubungkan ke Apps Script" | `GAS_URL` belum diisi, atau URL tidak berakhiran `/exec` |
| "Tidak dapat menghubungi server" | Akses deployment belum **Anyone**, atau URL salah. Ulangi uji cepat A3 |
| "Backend belum disiapkan" | `setupAppEnvironment` belum dijalankan |
| Situs 404 | Branch atau folder di Settings, Pages salah, atau `index.html` tidak berada di folder teratas |
| Halaman tanpa warna | Folder `css` dan `js` tidak ikut terunggah |
| Versi lama masih tampil | Tekan **Ctrl+Shift+R** |
| "Akun dikunci sementara" | Lima kali salah sandi. Tunggu 15 menit atau reset sandinya |
| Pilihan "Anyone" tidak ada | Dibatasi admin Google Workspace lembaga. Minta dibuka, atau pakai akun Google lain |
| Data yang diubah langsung di spreadsheet belum tampil | Tekan tombol muat ulang di aplikasi |
