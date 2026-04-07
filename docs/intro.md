---
title: Intro
sidebar_position: 1
---

# Panduan Microservice NestJS

Panduan ini dirancang sebagai jalur belajar 7 hari untuk membangun sistem microservice sederhana dengan NestJS secara bertahap dan nyambung dari awal sampai integrasi akhir.

Alih-alih hanya menumpuk snippet, materi ini menyusun beberapa komponen yang saling bergantung agar Anda melihat alasan arsitektur di balik setiap langkah.

## Yang Akan Dipelajari

- Product Service dengan HTTP API, model Sequelize, dan logika stok
- Order Service dengan validasi stok melalui gRPC client
- API Gateway sebagai pintu masuk publik
- Kafka untuk side effect asynchronous
- Docker Compose untuk menjalankan seluruh stack lokal

## Peta Belajar

1. [Getting Started](./getting-started/pengenalan.md) untuk memahami konteks, stack, dan prasyarat.
2. [Instalasi](./getting-started/instalasi.md) untuk menyiapkan tool lokal.
3. [Learning Path](./category/learning-path) dari Hari 1 sampai Hari 7 untuk membangun sistem secara bertahap.
4. [Glosarium](./reference/glosarium.md) saat butuh cek istilah teknis.

## Arsitektur Akhir

Sistem akhir yang dituju sengaja cukup kecil untuk selesai dipelajari, tetapi cukup realistis untuk memperlihatkan pola penting:

- Client hanya memanggil API Gateway.
- Gateway meneruskan request ke Product Service atau Order Service.
- Order Service memakai gRPC ke Product Service untuk validasi stok dan pengambilan harga.
- Setelah order dibuat, event diterbitkan ke Kafka.
- Product Service mengonsumsi event itu untuk mengurangi stok.

## Cara Membaca Panduan

- Ikuti materi secara berurutan jika ini pertama kali Anda membangun sistem seperti ini.
- Gunakan tiap halaman hari sebagai checkpoint, bukan sekadar referensi potongan kode.
- Jika menemukan istilah yang belum familiar, buka [Glosarium](./reference/glosarium.md).
- Setelah seluruh stack selesai, lanjutkan ke hari integrasi untuk pengujian end-to-end.
