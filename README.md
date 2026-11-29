# Sistem Manajemen Kost API

REST API untuk mengelola operasional kost, mulai dari data kamar, penyewa, booking, penyewaan, pembayaran, hingga laporan pendapatan bulanan.

## Teknologi

- NestJS
- TypeScript
- PostgreSQL
- Supabase
- TypeORM
- JWT Authentication
- Swagger
- Class Validator

## Fitur Aplikasi

1. **Authentication** — Login menggunakan email dan password dengan JWT.
2. **Properties** — Mengelola data properti kost.
3. **Room Types** — Mengelola jenis kamar, seperti AC dan Kipas.
4. **Rooms** — Mengelola data kamar, harga, kapasitas, dan status kamar.
5. **Tenants** — Mengelola data penyewa.
6. **Bookings** — Mengelola pemesanan kamar, konfirmasi, dan pembatalan.
7. **Rentals** — Mengelola penyewaan kamar dan penyelesaian masa sewa.
8. **Payments** — Mencatat pembayaran dan melihat riwayat transaksi.
9. **Reports** — Menampilkan laporan pendapatan bulanan berdasarkan metode pembayaran.

## Instalasi

Clone repository:

```bash
git clone URL_REPOSITORY
```

Masuk ke folder project:

```bash
cd sistem-manajement-kost
```

Install dependencies:

```bash
npm install
```

## Konfigurasi Environment

Buat file `.env` di folder utama project.

Isi konfigurasi berikut sesuai pengaturan database Supabase:

```env
DB_HOST=
DB_PORT=5432
DB_USERNAME=
DB_PASSWORD=
DB_DATABASE=postgres
JWT_SECRET=
```

Jangan mengunggah file `.env` yang berisi informasi rahasia ke GitHub.

## Menjalankan Aplikasi

Mode development:

```bash
npm run start:dev
```

Aplikasi berjalan di:

```text
http://localhost:3000
```

## Dokumentasi API

Dokumentasi dan pengujian API menggunakan Swagger dapat diakses melalui:

```text
http://localhost:3000/api
```

Endpoint dilindungi menggunakan JWT Authentication, kecuali endpoint login.

## Database

Database menggunakan PostgreSQL yang dikelola melalui Supabase dan dihubungkan ke aplikasi menggunakan TypeORM.

## Author

## Author

Nama: Filzia Zaafarani
Kelas: XI RPL 1
Sekolah: SMK Telkom Malang
Project: Sistem Manajemen Kost