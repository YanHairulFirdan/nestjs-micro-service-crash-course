---
title: Pengenalan
sidebar_position: 1
---

# Pengenalan

Panduan ini membantu Anda memahami microservice lewat sistem mini yang terdiri dari Product Service, Order Service, dan API Gateway, lengkap dengan komunikasi sinkron dan asinkron.

## Kenapa Panduan Ini Disusun Bertahap

Kesalahan umum saat belajar microservice adalah terlalu cepat memecah sistem tanpa memahami alur dependensi antar service. Di panduan ini, setiap hari hanya menambah kompleksitas yang memang dibutuhkan untuk hari berikutnya.

## Stack Yang Dipakai

| Komponen | Pilihan |
| --- | --- |
| Bahasa | TypeScript |
| Framework | NestJS |
| HTTP adapter | Fastify |
| ORM | Sequelize + sequelize-typescript |
| Komunikasi sinkron | gRPC + Protobuf |
| Komunikasi asinkron | Kafka |
| Gateway | NestJS API Gateway |
| Orkestrasi | Docker Compose |
| Struktur repo | Multi-repository tanpa monorepo |

## Target Hasil Akhir

- Product Service menyediakan API produk dan otoritas stok.
- Order Service memvalidasi produk melalui gRPC lalu menerbitkan event order.
- API Gateway menjadi single entry point untuk client.
- Seluruh stack dapat dijalankan lokal dengan Docker Compose.

## Peta 7 Hari

| Hari | Fokus | Output |
| --- | --- | --- |
| 1 | Setup workspace dan shared proto | Fondasi multi-repo siap |
| 2 | Product Service | CRUD produk + database |
| 3 | Order Service | Order dengan validasi stok |
| 4 | gRPC dan Kafka | Kontrak antar service dan event flow |
| 5 | API Gateway | Entry point publik |
| 6 | Docker | Stack lokal lengkap |
| 7 | Integrasi | Verifikasi end-to-end |

Lanjutkan ke [Instalasi](./instalasi.md) untuk memastikan semua tool lokal sudah siap.
