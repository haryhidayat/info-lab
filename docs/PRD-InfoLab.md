# PRD Final: InfoLab

**Aplikasi Inventaris PC, Printer, dan Tinta untuk Labkom & Kantor**

| | |
|---|---|
| Versi | 1.2 |
| Tanggal | 22 Desember 2026 |
| Pemilik produk | Kepala Labkom |
| Platform | Google Apps Script (Web App), Google Sheets, Google Drive |

---

## 1. Ringkasan Eksekutif

InfoLab adalah aplikasi web untuk mendata PC di lab komputer, PC dan perangkat di kantor, printer, riwayat kerusakan, serta stok dan pengisian tinta. Aplikasi dibuka lewat browser, diutamakan untuk HP, dan tampil penuh di desktop.

Ciri utamanya ada dua: **denah lab** berdasarkan nomor duduk PC, dan **tabung tinta CMYK** beranimasi untuk mencatat pengisian tinta printer.

## 2. Tujuan Produk & Nilai Bisnis

| Masalah saat ini | Solusi InfoLab | Ukuran keberhasilan |
|---|---|---|
| Data perangkat lab dan kantor terpencar | Satu daftar aset dengan lokasi, spesifikasi, tahun, dan harga beli | Semua aset terdata dengan kode unik |
| Riwayat kerusakan sulit dilacak | Riwayat kerusakan, tindakan, dan biaya per aset | Riwayat satu PC ditemukan dalam maksimal 3 ketukan |
| Perangkat yang sudah tidak ada membingungkan pendataan | Status **Keluar** dengan tanggal dan alasan, tanpa menghapus data | Setiap aset Keluar punya alasan tercatat |
| Tinta habis tanpa diketahui | Batas minimum dan peringatan email | Peringatan terkirim paling lambat keesokan hari |
| Harga dan toko pembelian tinta terlupa | Catatan pembelian dan perbandingan harga antartoko | Setiap pembelian mencatat harga dan toko |

**Di luar cakupan versi 1.0:** membaca level tinta langsung dari sensor printer, persetujuan pengadaan, penghitungan penyusutan aset, dan mode offline.

## 3. Pengguna Target & Matriks Hak Akses (RBAC)

- **Admin:** Kepala Labkom.
- **Teknisi:** teknisi atau asisten lab yang mencatat pekerjaan harian, umumnya dari HP.
- **Pimpinan:** hanya memantau ringkasan dan laporan.

| Fitur | Admin | Teknisi | Pimpinan |
|---|:---:|:---:|:---:|
| Dashboard | Penuh | Tanpa harga | Penuh |
| Lihat aset dan denah lab | Ya | Tanpa harga beli | Ya |
| Tambah dan ubah aset | Ya | Tidak | Tidak |
| Tandai aset Keluar | Ya | Tidak | Tidak |
| Lapor kerusakan dan catat perbaikan | Ya | Ya | Tidak |
| Isi biaya perbaikan | Ya | Ya | Lihat |
| Catat pengisian tinta | Ya | Ya | Tidak |
| Lihat jumlah stok tinta | Ya | Ya | Ya |
| Catat pembelian tinta, harga, dan toko | Ya | Tidak | Lihat |
| Penyesuaian stok | Ya | Tidak | Lihat |
| Laporan dan unduh Excel/PDF | Ya | Tidak | Ya |
| Kelola lokasi, pengguna, dan pengaturan | Ya | Tidak | Tidak |

Hak akses **wajib diperiksa di server** pada setiap permintaan. Kolom harga tidak dikirim sama sekali ke Teknisi, bukan sekadar disembunyikan di layar.

## 4. Arsitektur Data & Integrasi Google Workspace

### 4.1 Skema Google Sheets

Semua tabel memiliki `id`, `dibuat_pada`, `dibuat_oleh`, dan `diubah_pada`. Relasi memakai `id`, bukan nama.

**Lokasi**

| Kolom | Keterangan |
|---|---|
| nama | Contoh: Labkom, Kantor TU |
| jenis | Lab / Kantor |
| penanggung_jawab | Teks |
| susunan_kursi | Khusus Lab, contoh `A:5,B:6,C:5,D:5,E:6,F:6,Guru:1` |
| aktif | Ya / Tidak |

**PC**

| Kolom | Keterangan |
|---|---|
| kode_aset | Unik, otomatis, contoh `PC-0001` |
| lokasi_id | Relasi ke Lokasi |
| nomor_duduk | Contoh `A1`, atau `Guru` untuk PC Guru. Wajib jika lokasi Lab dan harus ada di susunan kursi, kosong jika Kantor |
| pengguna_pc | Opsional, untuk PC kantor |
| merek_tipe, prosesor, os, monitor | Teks |
| ram_gb | Angka |
| jenis_penyimpanan | SSD SATA / SSD NVMe / HDD / SSD + HDD |
| kapasitas_gb | Angka total |
| tahun_beli, harga_awal | Angka |
| status | Baik / Rusak / Diperbaiki / Keluar |
| tanggal_keluar, alasan_keluar | Wajib jika status Keluar |
| foto_id, catatan | Opsional |

**Printer**

| Kolom | Keterangan |
|---|---|
| kode_aset | Unik, otomatis, contoh `PR-0001` |
| lokasi_id, merek_tipe | Lokasi dan tipe printer |
| jenis_tinta | Botol / Cartridge / Toner |
| warna_aktif | `CMYK` atau `K` untuk printer hitam-putih |
| level_c, level_m, level_y, level_k | 0–100 persen, perkiraan petugas |
| level_diperbarui | Waktu pembaruan terakhir |
| tahun_beli, harga_awal | Angka |
| status, tanggal_keluar, alasan_keluar, foto_id, catatan | Sama seperti PC |

**Perangkat_Lain**

| Kolom | Keterangan |
|---|---|
| kode_aset | Unik, otomatis, contoh `PL-0001` |
| jenis | Proyektor, switch, router, UPS, scanner, dan lainnya |
| lokasi_id, merek_tipe, spesifikasi | Teks/relasi |
| tahun_beli, harga_awal | Angka |
| status, tanggal_keluar, alasan_keluar, foto_id, catatan | Sama seperti PC |

**Riwayat_Kerusakan**

| Kolom | Keterangan |
|---|---|
| jenis_aset, aset_id | Aset yang rusak |
| tanggal_lapor, pelapor, keluhan | Wajib |
| tindakan, teknisi, biaya | Diisi saat perbaikan |
| tanggal_selesai | Diisi saat selesai |
| hasil | Menunggu / Diperbaiki / Selesai / Tidak bisa diperbaiki |
| foto_id | Opsional |

**Stok_Tinta**

| Kolom | Keterangan |
|---|---|
| merek_tipe, warna | Contoh: Epson 003, C/M/Y/K |
| satuan | Botol / Cartridge / Toner |
| printer_cocok | Daftar id printer |
| stok | Hasil hitungan dari Mutasi_Tinta |
| stok_minimum | Batas peringatan |
| aktif | Ya / Tidak |

**Mutasi_Tinta**

| Kolom | Keterangan |
|---|---|
| tanggal, tinta_id | Wajib |
| jenis | Stok awal / Masuk / Keluar / Penyesuaian / Pembatalan |
| jumlah | Positif atau negatif, boleh desimal (contoh: -0,5 botol) |
| harga_satuan, toko | Wajib untuk Masuk |
| alasan | Wajib untuk Penyesuaian dan Pembatalan |
| pengisian_id | Terisi jika berasal dari pengisian printer |

**Pengisian_Tinta**

| Kolom | Keterangan |
|---|---|
| tanggal, printer_id, petugas | Wajib |
| tinta_id, warna, jumlah | Satu baris per warna |
| level_sebelum, level_sesudah | 0–100 persen |
| dibatalkan | Ya / Tidak |

**Pengguna:** `nama`, `username`, `peran`, `hash_sandi`, `salt`, `aktif`.

**Log_Aktivitas:** `waktu`, `pengguna`, `aksi`, `tabel`, `data_id`, `ringkasan`. Mencatat perpindahan lokasi, perubahan status, penyesuaian stok, dan pembatalan.

### 4.2 Aturan Data Penting

1. **Mutasi_Tinta adalah sumber kebenaran stok.** Kolom `stok` hanya ringkasan yang dapat dihitung ulang.
2. Pengisian tinta menyimpan catatan pengisian, mutasi keluar, dan level printer dalam **satu proses terkunci**.
3. Kesalahan pengisian diperbaiki dengan **Pembatalan**, bukan menghapus catatan. Stok kembali otomatis. Level printer dikembalikan hanya jika itu pengisian terakhir untuk warna tersebut; selain itu petugas diminta memeriksa level.
4. Stok tidak boleh negatif.
5. Aset tidak dihapus permanen dari aplikasi. Aset yang sudah tidak ada ditandai **Keluar**.
6. Nomor duduk unik di antara PC aktif dalam satu lab. Nomor PC yang Keluar dapat dipakai PC pengganti.

### 4.3 Integrasi

- **Google Drive:** folder `InfoLab/Foto` untuk foto aset dan kerusakan. Folder tetap privat, dan foto dikirim melalui server setelah login diperiksa.
- **Gmail:** pemicu harian mengirim **satu email rangkuman** ke Admin berisi tinta yang mencapai batas minimum. Tidak ada email jika stok aman.
- **Excel dan PDF:** laporan dibuat sesuai filter. Data aset dapat diimpor dan diekspor dalam format `.xlsx`.
- **Script Properties:** menyimpan ID spreadsheet, ID folder, dan nilai rahasia. Tidak ada rahasia di kode atau Sheets.

## 5. Persyaratan Fungsional

### 5.1 Login
- Masuk dengan username dan kata sandi. Sandi disimpan sebagai hash dengan salt.
- Sesi berlaku maksimal 6 jam, lalu pengguna masuk kembali.
- Percobaan gagal 5 kali mengunci akun tersebut selama 15 menit.
- Admin pertama dibuat saat setup awal dan wajib mengganti sandi.

### 5.2 Dashboard
- Kartu ringkasan: total aset aktif, Baik, Rusak, Diperbaiki, Keluar, dan total harga beli aset aktif.
- Peringatan stok tinta minimum dan kerusakan yang belum selesai.
- Grafik kerusakan per bulan, pemakaian tinta per warna, dan aset per lokasi.
- Setiap kartu dan grafik dapat diketuk untuk membuka daftar terkait.

### 5.3 Denah Lab
- Denah mengikuti posisi ruangan: utara di atas, selatan di bawah, timur di kanan.
- Nomor 1 di setiap baris berada paling selatan, lalu naik ke utara.

| Posisi (barat ke timur) | F | E | D | C | B | A |
|---|---|---|---|---|---|---|
| Nomor duduk | F1–F6 | E1–E6 | D1–D5 | C1–C5 | B1–B6 | A1–A5 |

- **PC Guru** berada di sisi selatan, di depan D1 dan E1.
- Total 34 posisi: 33 kursi siswa dan 1 PC Guru. Kursi tanpa PC tampil bergaris putus-putus, dan Admin dapat mengetuknya untuk mengisi PC baru.
- Setiap kotak menampilkan nomor, ikon, dan warna status, sehingga tetap terbaca tanpa mengandalkan warna.
- Ketuk kotak untuk membuka spesifikasi, riwayat kerusakan, dan tombol **Lapor Kerusakan**.
- PC Keluar tidak tampil di denah, tetapi tetap ada di daftar aset.

### 5.4 Aset
- Empat tab terpisah: **PC Lab**, **PC Kantor**, Printer, dan Perangkat Lain.
- Tab PC Lab memiliki dua tampilan: **Denah duduk** dan **Daftar** dengan filter baris A–F dan PC Guru.
- Tab PC Kantor memakai filter lokasi dan menampilkan nama pengguna PC.
- Pencarian menurut kode, merek, lokasi, atau nomor duduk. Filter menurut lokasi, status, tahun, dan jenis penyimpanan.
- Form menyesuaikan lokasi: nomor duduk untuk Lab, nama pengguna untuk Kantor.
- Tombol **Duplikat PC** menyalin spesifikasi ke kursi kosong berikutnya, agar pendataan satu lab cepat.
- **Tandai Keluar** meminta tanggal, alasan (dihibahkan, dijual, hilang, rusak total, lainnya), dan konfirmasi.

#### Impor dan Ekspor Excel
- Tersedia di setiap tab aset. Impor hanya untuk Admin. Ekspor untuk Admin dan Pimpinan.
- **Templat** mengikuti tab yang dibuka. Templat PC Lab sudah berisi nomor duduk A1 sampai F6 serta Guru, dan kolom berpilihan memakai daftar tarik.
- Setelah berkas dipilih, aplikasi menampilkan jumlah data **Baru**, **Diperbarui**, dan **Bermasalah** beserta nomor baris dan sebabnya. Data baru disimpan setelah Admin menekan **Impor**.
- Kode Aset kosong berarti data baru. Kode Aset terisi memperbarui data tersebut. Untuk PC Lab tanpa kode, nomor duduk yang sudah terisi akan memperbarui PC di kursi itu.
- Mengganti fisik PC di satu kursi dilakukan dengan menandai PC lama Keluar terlebih dahulu, agar riwayatnya tidak tercampur.
- Status Keluar tidak dapat diubah lewat impor karena membutuhkan tanggal dan alasan.
- Server memeriksa ulang semua baris, lalu menyimpan sekaligus dalam satu proses terkunci. Satu berkas maksimal 1.000 baris.

### 5.5 Kerusakan
1. Petugas memilih aset, menulis keluhan, dan dapat menambahkan foto. Status aset menjadi **Rusak**.
2. Saat pengerjaan dimulai, status menjadi **Diperbaiki**.
3. Petugas mengisi tindakan, biaya, dan hasil:
   - **Selesai:** aset kembali **Baik**, kecuali masih ada kerusakan lain yang terbuka.
   - **Tidak bisa diperbaiki:** aset tetap **Rusak**, dan Admin memutuskan apakah ditandai Keluar.

### 5.6 Pengisian Tinta CMYK
1. Petugas memilih printer.
2. Tampil empat tabung Cyan, Magenta, Yellow, dan Black sesuai level terakhir. Printer hitam-putih hanya menampilkan tabung Black.
3. Petugas mengetuk satu atau beberapa warna, memeriksa level sebelum, lalu memilih tinta, jumlah, dan level sesudah.
4. Tabung menunjukkan pratinjau cairan naik saat level digeser.
5. Aplikasi menampilkan sisa stok setelah pengisian, lalu petugas menekan **Simpan Pengisian**.

- Hanya tinta yang cocok dengan printer dan warnanya yang dapat dipilih.
- Level sesudah tidak boleh lebih rendah dari level sebelum.
- **Perbarui Level** tersedia untuk mencatat sisa tinta tanpa mengisi dan tidak mengubah stok.
- Keterangan "Perkiraan petugas" dan waktu pembaruan selalu ditampilkan.

### 5.7 Stok Tinta
- **Pembelian:** tinta, jumlah, harga satuan, toko, dan tanggal. Stok bertambah otomatis.
- **Penyesuaian:** Admin mengisi jumlah hasil hitung fisik. Aplikasi menghitung selisih dan mewajibkan alasan.
- **Riwayat:** seluruh mutasi per tinta dengan saldo berjalan.
- **Perbandingan harga:** harga terakhir dan terendah tiap toko untuk tinta yang sama.

### 5.8 Laporan

| Laporan | Filter | Isi |
|---|---|---|
| Aset per lokasi | Lokasi, jenis, status, tahun | Spesifikasi, tahun, harga, dan total |
| Kerusakan | Periode, lokasi, aset | Keluhan, tindakan, dan total biaya |
| Pemakaian tinta | Periode, printer, warna | Jumlah pengisian per printer dan warna |
| Pembelian dan stok tinta | Periode, tinta, toko | Pembelian, penyesuaian, dan stok akhir |

Setiap laporan memiliki tabel, grafik ringkas, serta tombol **Unduh Excel** dan **Unduh PDF**.

### 5.9 Validasi Umum
- Tahun beli antara 1990 dan tahun berjalan. Harga dan biaya tidak boleh negatif.
- Harga ditampilkan dalam format Rupiah, contoh `Rp 6.500.000`.
- Pesan kesalahan muncul di dekat kolomnya, dan isian tidak hilang saat gagal menyimpan.
- Teks yang diawali `=`, `+`, `-`, atau `@` disimpan sebagai teks biasa agar tidak dijalankan sebagai rumus.

## 6. Batasan Teknis & Mitigasi Kuota GAS

| Batasan | Mitigasi |
|---|---|
| Eksekusi maksimal 6 menit | Baca dan tulis data sekaligus dengan `getValues()` dan `setValues()`, bukan per sel |
| Respons server GAS dapat terasa lambat | Halaman tunggal (SPA), kerangka pemuatan, dan data referensi disimpan sementara di perangkat |
| `CacheService` maksimal 100 KB per kunci dan 6 jam | Data dipecah per tabel, dan cache dihapus setelah ada perubahan |
| Dua petugas menyimpan bersamaan | `LockService` pada semua penulisan. Stok diperiksa ulang di dalam kunci |
| Pengiriman ganda karena sinyal buruk | Tombol nonaktif saat menyimpan dan setiap kiriman memiliki id unik |
| Foto HP berukuran besar | Diperkecil di HP menjadi maksimal 1280 px dan sekitar 300 KB |
| Kuota email harian | Satu email rangkuman per hari |
| Data terus bertambah | Tabel per halaman, dan riwayat dimuat menurut periode |

Data harga tidak disimpan di cache perangkat. Cache perangkat dihapus saat logout.

## 7. Spesifikasi Tampilan & Antarmuka (UI/UX)

### 7.1 Gaya: Modern Cerah
Latar putih bersih, kartu membulat, dan bayangan tipis. Warna antarmuka dibuat tenang agar tabung CMYK paling menonjol.

| Penggunaan | Warna |
|---|---|
| Latar halaman | `#F7F9FC` |
| Kartu | `#FFFFFF` |
| Teks utama | `#172033` |
| Teks sekunder | `#5B6579` |
| Aksi utama | `#2457D6` |
| Status Baik | `#15803D` |
| Status Diperbaiki | `#B45309` |
| Status Rusak | `#C62828` |
| Status Keluar | `#64748B` |
| Tinta Cyan | `#00AEEF` |
| Tinta Magenta | `#EC008C` |
| Tinta Yellow | `#FFE600` |
| Tinta Black | `#1F1F1F` |

- **Font:** Plus Jakarta Sans, dengan font bawaan perangkat sebagai cadangan. Teks isi 15 px di HP dan 16 px di desktop.
- **Sudut kartu:** 16 px. **Area sentuh:** minimal 44 × 44 px.

### 7.2 Tabung CMYK
- Tabung transparan dengan permukaan cairan bergelombang halus, kilau kaca, dan garis ukur 25/50/75 persen.
- Cairan naik sekitar 0,8 detik ketika level berubah.
- Huruf C/M/Y/K dan angka persen selalu terlihat. Label ditempatkan di luar cairan agar terbaca pada warna kuning.
- Level 20 persen ke bawah menampilkan ikon dan tulisan **Hampir habis**.
- Animasi dimatikan jika perangkat memakai pengaturan kurangi gerakan.

### 7.3 Tata Letak Responsif

| Layar | Tata letak |
|---|---|
| HP (di bawah 768 px) | Menu bawah: Beranda, Aset, Tinta, Kerusakan, Lainnya. Tabel menjadi daftar ringkas. Denah muat selebar layar. Empat tabung tetap satu baris |
| Tablet (768–1023 px) | Menu samping ringkas dan kartu dua kolom |
| Desktop (1024 px ke atas) | Menu samping penuh, tabel lengkap, serta daftar dan detail berdampingan |

Denah Lab dibuka dari Beranda dan tab PC Lab di menu Aset. Stok Tinta berada di dalam menu Tinta. Laporan, Pengguna, dan Pengaturan berada di Lainnya.

**Prinsip tampilan HP:** ringkas, bersih, dan satu tujuan per layar.
- Latar putih dengan garis tipis tanpa bayangan. Judul 21 px, isi 15 px, kolom isian 16 px.
- Beranda dibuka dengan tiga tombol cepat: Lapor rusak, Isi tinta, dan Denah lab.
- Denah memuat semua kursi selebar layar tanpa digeser.
- Daftar aset maksimal tiga baris teks per item. Harga dan tahun tampil di rincian.
- Stok tinta tampil sebagai empat botol sebaris per merek. Ketuk botol untuk membeli atau menyesuaikan stok.

### 7.4 Grafik
- Batang untuk kerusakan per bulan dan aset per lokasi.
- Batang berkelompok warna CMYK untuk pemakaian tinta, dengan label huruf dan garis tepi pada warna kuning.
- Angka pasti muncul saat grafik diketuk. Kondisi tanpa data menampilkan keterangan dan tombol aksi.

## 8. Rencana Deployment & Tahapan Pengujian

### 8.1 Deployment
1. Buat proyek Apps Script dengan akun Google milik lembaga, bukan akun pribadi petugas.
2. Jalankan fungsi `setup()` untuk membuat spreadsheet, folder Drive, dan Admin pertama.
3. Pasang pemicu harian untuk peringatan stok.
4. Deploy sebagai Web App: **Execute as: Me**, **Who has access: Anyone**.
5. Bagikan tautan dan tambahkan ke layar utama HP petugas.
6. Untuk pembaruan, perbarui deployment yang sama agar tautan tidak berubah.

Spreadsheet hanya dibagikan kepada Admin. Salinan cadangan spreadsheet dibuat otomatis setiap minggu.

### 8.2 Tahap Pembangunan

| Tahap | Hasil |
|---|---|
| 1. Fondasi | Setup, login, hak akses, lokasi, dan pengguna |
| 2. Aset | PC, printer, perangkat lain, dan denah lab |
| 3. Kerusakan | Laporan, perbaikan, foto, dan riwayat |
| 4. Tinta | Tabung CMYK, pengisian, pembelian, dan penyesuaian |
| 5. Laporan | Dashboard, grafik, Excel/PDF, dan email |

### 8.3 Kriteria Penerimaan
- [ ] PC lab tidak dapat disimpan tanpa nomor duduk atau dengan nomor yang sedang dipakai.
- [ ] Denah menampilkan 33 kursi dan 1 PC Guru, dengan A1 di kanan bawah, F6 di kiri atas, dan PC Guru di selatan dekat D1 dan E1.
- [ ] Berkas hasil ekspor dapat diimpor kembali tanpa mengubah data atau membuat data ganda.
- [ ] Baris impor yang bermasalah tidak tersimpan dan alasannya ditampilkan.
- [ ] PC yang ditandai Keluar hilang dari denah, tetapi riwayatnya tetap dapat dibuka.
- [ ] Mengisi 1 botol Cyan dari stok 5 menghasilkan stok 4 dan satu mutasi keluar.
- [ ] Membatalkan pengisian tersebut mengembalikan stok menjadi 5.
- [ ] Dua pengisian bersamaan atas botol terakhir hanya berhasil satu kali.
- [ ] Penyesuaian stok tanpa alasan ditolak.
- [ ] Respons server untuk Teknisi tidak memuat harga beli aset maupun tinta.
- [ ] Pimpinan tidak dapat mengubah data, termasuk melalui pemanggilan server langsung.
- [ ] Semua halaman dapat dipakai pada lebar 360 px tanpa geser horizontal, termasuk denah.
- [ ] Isi Excel dan PDF sama dengan laporan yang difilter.
- [ ] Email terkirim hanya jika ada tinta yang mencapai batas minimum.

---
🎨 **Tahapan Khusus: Penentuan Visual UI/UX**
1. Unggah Referensi: Silakan unggah referensi tangkapan layar, warna, dan gaya antarmuka yang diinginkan.
2. Jika Belum Ada Referensi Visual:
   - Salin seluruh teks dokumen PRD Final di atas.
   - Buka Google Stitch, lalu tempelkan teks PRD ke dalamnya.
   - Unduh hasil pratinjau desain visual yang dihasilkan oleh Google Stitch.
   - Unggah gambar hasil desain tersebut ke percakapan ini untuk diimplementasikan ke dalam kode HTML/CSS.
