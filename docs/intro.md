---
title: Intro
sidebar_position: 1
---

# Panduan Microservice NestJS

Panduan ini dirancang sebagai jalur belajar 7 hari untuk membangun sistem microservice sederhana dengan NestJS secara bertahap dan nyambung dari awal sampai integrasi akhir.

Alih-alih hanya menumpuk snippet, materi ini menyusun beberapa komponen yang saling bergantung agar Anda melihat alasan arsitektur di balik setiap langkah.

> **Catatan penting:** Requirement awal menyebut Fiber, tetapi Fiber adalah framework Go. Di panduan ini, lapisan HTTP tetap memakai **Fastify** melalui NestJS agar ringan, cepat, dan tetap sejalan dengan stack Node/NestJS.

## Yang Akan Dipelajari

- Product Service dengan HTTP API, model Sequelize, dan logika stok
- Order Service dengan validasi stok melalui gRPC client
- API Gateway sebagai pintu masuk publik
- Kafka untuk side effect asynchronous
- Docker Compose untuk menjalankan seluruh stack lokal

## Stack Inti

| Komponen | Pilihan pada panduan ini |
|---|---|
| Bahasa | TypeScript |
| Framework utama | NestJS |
| HTTP adapter | Fastify |
| ORM | Sequelize + sequelize-typescript |
| Komunikasi sinkron | gRPC + Protobuf |
| Komunikasi asinkron | Kafka |
| Orkestrasi | Docker Compose |
| Shared contract | Repository proto + Git submodules |

## Target Hasil Akhir

- **Product Service** menyediakan HTTP API untuk CRUD produk, gRPC server untuk validasi stok, dan Kafka consumer untuk mengurangi stok ketika order dikonfirmasi.
- **Order Service** menyediakan HTTP API untuk membuat order, gRPC client ke Product Service, serta Kafka producer untuk menerbitkan event order.
- **API Gateway** menjadi satu entry point publik dan meneruskan request ke service downstream.
- Semua komponen berjalan lewat **Docker Compose**, dengan struktur multi-repository tanpa monorepo.

## Peta Belajar

| Langkah | Tujuan |
|---|---|
| [Getting Started](./getting-started/pengenalan.md) | Memahami konteks, arsitektur, dan tujuan akhir panduan |
| [Instalasi](./getting-started/instalasi.md) | Menyiapkan software dan tool yang dibutuhkan |
| [Learning Path](./category/learning-path) | Mengikuti implementasi bertahap dari Hari 1 sampai Hari 7 |
| [Glosarium](./reference/glosarium.md) | Mengecek istilah teknis saat membaca materi |

## Arsitektur Akhir

Sistem akhir yang dituju sengaja cukup kecil untuk selesai dipelajari, tetapi cukup realistis untuk memperlihatkan pola penting:

- Client hanya memanggil API Gateway.
- Gateway meneruskan request ke Product Service atau Order Service.
- Order Service memakai gRPC ke Product Service untuk validasi stok dan pengambilan harga.
- Setelah order dibuat, event diterbitkan ke Kafka.
- Product Service mengonsumsi event itu untuk mengurangi stok.

```text
Client HTTP
    |
    v
API Gateway (NestJS + Fastify) :8080
    |-----------------------------> Product Service HTTP :3001
    |                                   |-- gRPC server :50051
    |
    |-----------------------------> Order Service HTTP :3002
                                        |-- gRPC client -> Product Service :50051
                                        |-- Kafka producer -> topic: order.created

Kafka broker
    ^
    |
Product Service Kafka consumer <- topic: order.created
```

## Cara Membaca Panduan

- Ikuti materi secara berurutan jika ini pertama kali Anda membangun sistem seperti ini.
- Gunakan tiap halaman hari sebagai checkpoint, bukan sekadar referensi potongan kode.
- Buka [Pengenalan](./getting-started/pengenalan.md) jika Anda ingin konteks penuh tentang struktur repo, prasyarat, dan peta materi.
- Jika menemukan istilah yang belum familiar, buka [Glosarium](./reference/glosarium.md).
- Setelah seluruh stack selesai, lanjutkan ke hari integrasi untuk pengujian end-to-end.

## Mulai Dari Sini

1. Baca [Pengenalan](./getting-started/pengenalan.md).
2. Lanjut ke [Instalasi](./getting-started/instalasi.md).
3. Masuk ke [Hari 1: Setup Workspace](./learning-path/hari-1-setup.md).
