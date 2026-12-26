# 🐔 Smart Farm Analytics
### Sistem Analisis dan Prediksi Penjualan Telur Ayam Menggunakan Metode Fuzzy Mamdani

Smart Farm Analytics merupakan aplikasi berbasis web yang dikembangkan untuk membantu pengelolaan peternakan ayam petelur melalui pencatatan data harian, pemantauan harga, pengolahan data menggunakan metode Fuzzy Mamdani, serta penyajian hasil evaluasi dalam bentuk dashboard dan laporan.

Aplikasi ini dikembangkan sebagai implementasi metode **Fuzzy Mamdani** untuk membantu menentukan kategori rekomendasi berdasarkan jumlah panen, harga pakan, dan harga jual telur.

---

## 📌 Daftar Isi

1. Deskripsi Proyek
2. Tujuan Pengembangan
3. Fitur Aplikasi
4. Teknologi yang Digunakan
5. Metode Fuzzy Mamdani
6. Struktur Folder
7. Persyaratan Sistem
8. Konfigurasi Environment
9. Cara Menjalankan Aplikasi di VS Code
10. Cara Mengakses Aplikasi
11. Akun Login
12. Database
13. Menghentikan Aplikasi
14. Troubleshooting
15. Catatan Keamanan
16. Pengembangan Selanjutnya

---

## 1. Deskripsi Proyek

Smart Farm Analytics adalah aplikasi pengelolaan dan analisis peternakan ayam petelur yang mengintegrasikan teknologi web dengan sistem kecerdasan komputasi.

Aplikasi menggunakan metode Fuzzy Mamdani untuk mengolah tiga variabel input, yaitu:

- Jumlah panen telur.
- Harga pakan ayam.
- Harga jual telur.

Ketiga variabel tersebut diproses melalui fungsi keanggotaan fuzzy dan aturan IF–THEN untuk menghasilkan rekomendasi kategori berdasarkan kondisi data peternakan.

Hasil pengolahan dapat digunakan sebagai bahan pertimbangan dalam pengelolaan peternakan.

## 2. Tujuan Pengembangan

Tujuan pengembangan aplikasi ini adalah:

1. Membantu pencatatan data harian peternakan ayam petelur.
2. Mempermudah pengelolaan data harga pakan dan harga jual telur.
3. Menerapkan metode Fuzzy Mamdani dalam proses analisis data.
4. Menghasilkan rekomendasi berdasarkan kombinasi variabel input.
5. Menyediakan informasi melalui dashboard yang mudah dipahami.
6. Mempermudah pembuatan laporan dan evaluasi data peternakan.

## 3. Fitur Aplikasi

### A. Dashboard

Menampilkan ringkasan informasi peternakan, seperti:

- Total produksi telur.
- Populasi ayam.
- Estimasi nilai produksi berdasarkan harga jual.
- Biaya pakan.
- Grafik perkembangan data.
- Ringkasan hasil evaluasi.

### B. Data Harian

Digunakan untuk mencatat aktivitas peternakan setiap hari, meliputi:

- Tanggal pencatatan.
- Jumlah populasi ayam.
- Jumlah panen telur.
- Jumlah pakan.
- Keterangan tambahan sesuai kolom yang tersedia.

### C. Data Harga

Digunakan untuk mengelola informasi harga:

- Harga pakan.
- Harga jual telur.
- Tanggal berlakunya harga.

### D. Proses Fuzzy

Digunakan untuk menjalankan proses perhitungan menggunakan metode Fuzzy Mamdani berdasarkan data input yang tersedia.

### E. Hasil Evaluasi

Menampilkan hasil perhitungan dan riwayat evaluasi yang telah dilakukan.

### F. Catatan

Digunakan untuk menyimpan catatan atau informasi tambahan mengenai kegiatan peternakan.

### G. Laporan Excel

Digunakan untuk membantu menghasilkan laporan data dalam format Excel sesuai fitur yang tersedia pada aplikasi.

### H. Pengaturan

Digunakan untuk mengatur informasi peternakan dan parameter yang digunakan dalam sistem, termasuk rentang variabel fuzzy.

---

## 4. Teknologi yang Digunakan

| Teknologi | Kegunaan |
|---|---|
| Next.js | Framework frontend |
| React.js | Pembuatan antarmuka |
| TypeScript | Pengembangan kode frontend |
| Tailwind CSS | Styling antarmuka |
| Lucide React | Ikon aplikasi |
| Python | Bahasa pemrograman backend |
| FastAPI | Framework REST API |
| Supabase | Database PostgreSQL |
| Fuzzy Mamdani | Metode pengambilan keputusan |

---

## 5. Metode Fuzzy Mamdani

Aplikasi ini menerapkan metode Fuzzy Mamdani dengan tiga variabel input.

### A. Variabel Input

| Variabel | Himpunan Fuzzy |
|---|---|
| Jumlah Panen | Rendah, Normal, Tinggi |
| Harga Pakan | Murah, Normal, Mahal |
| Harga Jual Telur | Rendah, Normal, Tinggi |

### B. Variabel Output

Variabel output digunakan untuk menghasilkan kategori rekomendasi:

- Rendah
- Normal
- Tinggi

### C. Aturan Fuzzy

Sistem menggunakan 27 aturan fuzzy yang diperoleh dari kombinasi tiga himpunan fuzzy pada masing-masing dari tiga variabel input.

Jumlah aturan:

3 × 3 × 3 = 27 aturan.

Aturan fuzzy menggunakan struktur IF–THEN.

### D. Tahapan Perhitungan

Proses Fuzzy Mamdani terdiri dari:

1. **Fuzzifikasi**  
   Mengubah nilai input numerik menjadi derajat keanggotaan fuzzy.

2. **Pembentukan aturan fuzzy**  
   Menggunakan 27 aturan IF–THEN.

3. **Implikasi**  
   Menggunakan operator MIN.

4. **Agregasi**  
   Menggabungkan hasil aturan menggunakan operator MAX.

5. **Defuzzifikasi**  
   Menggunakan metode Centroid untuk memperoleh nilai tegas (crisp).

### E. Pengaturan Parameter

Rentang variabel fuzzy dapat disesuaikan melalui halaman pengaturan aplikasi.

Perubahan parameter digunakan untuk perhitungan baru. Hasil evaluasi yang sudah tersimpan tidak otomatis berubah ketika parameter diedit.

---

## 6. Struktur Folder

Struktur utama proyek:

```text
FUZZY-MAMDANI-WEB/
│
├── frontend/
│   │
│   ├── public/
│   │   └── logo.jpeg
│   │
│   ├── src/
│   │   ├── app/
│   │   │   ├── components/
│   │   │   │   └── AppShell.tsx
│   │   │   │
│   │   │   ├── login/
│   │   │   │   └── page.tsx
│   │   │   │
│   │   │   ├── data-harian/
│   │   │   ├── data-harga/
│   │   │   ├── proses-fuzzy/
│   │   │   ├── hasil-evaluasi/
│   │   │   ├── catatan/
│   │   │   ├── laporan-excel/
│   │   │   ├── pengaturan/
│   │   │   │
│   │   │   ├── page.tsx
│   │   │   ├── layout.tsx
│   │   │   └── globals.css
│   │   │
│   │   └── lib/
│   │       └── supabase.ts
│   │
│   ├── .env.local
│   ├── package.json
│   └── next.config.ts
│
├── backend/
│   │
│   ├── .venv/
│   ├── main.py
│   └── .env
│
└── README.md
```

Catatan: Struktur di atas merupakan gambaran direktori utama. Beberapa file dan folder lain dapat tersedia sesuai pengembangan aplikasi.

---

## 7. Persyaratan Sistem

Sebelum menjalankan aplikasi, pastikan perangkat telah memiliki:

1. Windows 10 atau Windows 11.
2. Visual Studio Code.
3. Node.js dan npm.
4. Python.
5. Ekstensi Python pada VS Code (disarankan).
6. Koneksi internet untuk mengakses Supabase.

Untuk memeriksa instalasi Node.js dan npm, buka terminal VS Code lalu jalankan:

```powershell
node -v
npm -v
```

Untuk memeriksa Python:

```powershell
python --version
```

Jika perintah tersebut menampilkan nomor versi, berarti instalasi dapat dikenali oleh terminal.

---

## 8. Konfigurasi Environment

Aplikasi membutuhkan konfigurasi koneksi ke Supabase.

### A. Frontend

File:

```text
frontend/.env.local
```

Contoh konfigurasi:

```env
NEXT_PUBLIC_SUPABASE_URL=https://PROJECT_ID.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY
```

Ganti nilai tersebut menggunakan URL dan publishable/anon key milik proyek Supabase.

### B. Backend

File:

```text
backend/.env
```

Contoh:

```env
SUPABASE_URL=https://PROJECT_ID.supabase.co
SUPABASE_KEY=YOUR_SUPABASE_SECRET_KEY
```

Gunakan kredensial Supabase yang sesuai dengan konfigurasi backend.

**Penting:** Jangan mengunggah file `.env` atau `.env.local` yang berisi kredensial asli ke GitHub.

---

## 9. Cara Menjalankan Aplikasi di Visual Studio Code

Berikut langkah menjalankan aplikasi dari awal.

### LANGKAH 1 — Membuka Folder Proyek

1. Buka Visual Studio Code.
2. Pilih menu **File**.
3. Pilih **Open Folder**.
4. Cari folder:

```text
E:\FUZZY-MAMDANI-WEB
```

5. Klik **Select Folder**.

Pastikan pada panel Explorer terlihat folder `frontend` dan `backend`.

### LANGKAH 2 — Membuka Terminal VS Code

Pada bagian atas VS Code:

1. Klik menu **Terminal**.
2. Pilih **New Terminal**.

Atau gunakan shortcut:

```text
Ctrl + Shift + `
```

Terminal akan muncul di bagian bawah VS Code.

### LANGKAH 3 — Menjalankan Backend FastAPI

Backend harus dijalankan terlebih dahulu.

Pada terminal pertama, ketik perintah berikut satu per satu:

**Masuk ke folder backend:**

```powershell
cd E:\FUZZY-MAMDANI-WEB\backend
```

**Aktifkan virtual environment:**

```powershell
.\.venv\Scripts\Activate.ps1
```

Jika berhasil, biasanya muncul tanda `(.venv)` di awal baris terminal.

**Jalankan FastAPI:**

```powershell
uvicorn main:app --reload
```

Jika berhasil, terminal akan menampilkan informasi bahwa server berjalan di:

```text
http://127.0.0.1:8000
```

Biarkan terminal backend tetap terbuka. Jangan menekan `Ctrl + C` selama aplikasi masih digunakan.

### LANGKAH 4 — Menjalankan Frontend Next.js

Selanjutnya buka terminal kedua.

Caranya:

1. Klik ikon tanda `+` pada panel terminal VS Code.
2. Terminal baru akan terbuka.
3. Jalankan perintah berikut.

**Masuk ke folder frontend:**

```powershell
cd E:\FUZZY-MAMDANI-WEB\frontend
```

**Instal dependensi jika belum tersedia atau baru pertama kali menjalankan proyek:**

```powershell
npm install
```

**Jalankan aplikasi Next.js:**

```powershell
npm run dev
```

Jika berhasil, terminal akan menampilkan alamat:

```text
http://localhost:3000
```

Biarkan terminal frontend tetap terbuka.

### LANGKAH 5 — Membuka Aplikasi

Buka browser seperti Google Chrome.

Masukkan alamat:

```text
http://localhost:3000
```

Halaman login Smart Farm Analytics akan ditampilkan.

Masukkan akun login yang digunakan pada aplikasi.

**Selesai!** Backend dan frontend sekarang berjalan secara bersamaan.

### Ringkasan Dua Terminal

Saat aplikasi digunakan, VS Code akan memiliki dua terminal aktif:

| Terminal | Perintah utama | Fungsi |
|---|---|---|
| Terminal 1 | `uvicorn main:app --reload` | Menjalankan backend |
| Terminal 2 | `npm run dev` | Menjalankan frontend |

Kedua terminal harus tetap berjalan agar aplikasi dapat digunakan secara normal.

---

## 10. Cara Mengakses Aplikasi

| Layanan | Alamat |
|---|---|
| Aplikasi utama | http://localhost:3000 |
| Backend API | http://127.0.0.1:8000 |
| Dokumentasi API FastAPI | http://127.0.0.1:8000/docs |

Dokumentasi FastAPI dapat digunakan untuk melihat endpoint API dan mencoba permintaan API yang tersedia.

---

## 11. Akun Login

Aplikasi saat ini menggunakan akun login sementara untuk keperluan pengujian.

| Keterangan | Nilai |
|---|---|
| Email | admin@smartfarm.test |
| Password | 12345678 |

Catatan: Akun tersebut merupakan mekanisme login sementara yang diterapkan pada frontend, bukan autentikasi produksi yang aman.

---

## 12. Database

Aplikasi menggunakan Supabase sebagai layanan database berbasis PostgreSQL.

Beberapa tabel yang digunakan dalam aplikasi:

| Nama Tabel | Kegunaan |
|---|---|
| data_harian | Menyimpan pencatatan peternakan harian |
| data_harga | Menyimpan data harga pakan dan harga jual |
| hasil_evaluasi | Menyimpan hasil evaluasi Fuzzy Mamdani |
| catatan | Menyimpan catatan peternakan |
| pengaturan | Menyimpan informasi dan parameter aplikasi |

Database dikelola melalui dashboard Supabase.

---

## 13. Menghentikan Aplikasi

Jika ingin menghentikan aplikasi:

1. Kembali ke Visual Studio Code.
2. Klik terminal backend.
3. Tekan:

```text
Ctrl + C
```

4. Klik terminal frontend.
5. Tekan:

```text
Ctrl + C
```

Server backend dan frontend akan berhenti.

Ketika ingin menjalankan aplikasi kembali, ulangi langkah pada bagian 9.

---

## 14. Troubleshooting

### A. Perintah uvicorn tidak dikenali

Jika muncul:

```text
uvicorn is not recognized
```

Pastikan virtual environment sudah aktif:

```powershell
.\.venv\Scripts\Activate.ps1
```

Kemudian jalankan kembali:

```powershell
uvicorn main:app --reload
```

Jika dependensi belum terpasang, periksa file `requirements.txt` jika tersedia, kemudian instal dependensi yang tercantum di dalamnya.

### B. Perintah npm tidak dikenali

Jika muncul:

```text
npm is not recognized
```

Periksa instalasi Node.js:

```powershell
node -v
npm -v
```

Jika belum dikenali, instal Node.js dan buka kembali VS Code.

### C. Frontend tidak dapat terhubung ke backend

Periksa hal berikut:

- Backend sudah berjalan.
- Alamat API frontend sesuai konfigurasi.
- Tidak ada kesalahan pada terminal backend.
- Tidak ada kesalahan pada konfigurasi environment.

### D. Data tidak muncul

Periksa:

- Koneksi internet.
- URL Supabase.
- API key Supabase.
- Nama tabel pada database.
- Konfigurasi backend dan frontend.

### E. Port sudah digunakan

Jika port 3000 atau 8000 sedang digunakan aplikasi lain, hentikan proses yang menggunakan port tersebut atau sesuaikan port server.

---

## 15. Catatan Keamanan

Beberapa hal yang perlu diperhatikan:

1. Jangan membagikan secret key Supabase.
2. Jangan mengunggah file `.env` dan `.env.local` ke repositori publik.
3. Login saat ini masih berupa mekanisme sementara berbasis browser.
4. Sebelum aplikasi dipublikasikan untuk penggunaan umum, sistem autentikasi perlu ditingkatkan menggunakan autentikasi server-side, misalnya Supabase Auth.
5. Pengaturan akses database dan Row Level Security perlu diperiksa sebelum aplikasi digunakan secara publik.

---

## 16. Pengembangan Selanjutnya

Pengembangan aplikasi Smart Farm Analytics dapat dilanjutkan dengan beberapa peningkatan, seperti:

- Penguatan sistem autentikasi dan otorisasi.
- Pengembangan tampilan dashboard.
- Peningkatan visualisasi hasil analisis.
- Pengembangan laporan evaluasi.
- Deployment aplikasi agar dapat diakses secara online.
- Pengujian sistem dan evaluasi hasil metode Fuzzy Mamdani.

---

## 👨‍💻 Developer

**Smart Farm Analytics**

Sistem Analisis dan Prediksi Penjualan Telur Ayam Menggunakan Metode Fuzzy Mamdani.

Dikembangkan sebagai proyek implementasi teknologi web dan kecerdasan komputasi pada bidang peternakan ayam petelur.

---

© 2026 Smart Farm Analytics. All Rights Reserved.