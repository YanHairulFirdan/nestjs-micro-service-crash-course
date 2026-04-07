---
title: Glosarium
sidebar_position: 1
---

# Glosarium

Kumpulan istilah teknis yang sering muncul sepanjang panduan.

## Istilah Inti

**API Gateway**  
Satu pintu masuk publik ke sistem. Client tidak perlu tahu alamat masing-masing service.

**gRPC**  
Protokol komunikasi antar service berbasis Protocol Buffers dan HTTP/2 yang cocok untuk kebutuhan sinkron.

**Kafka**  
Message broker untuk pola publish-subscribe yang dipakai saat service ingin mengirim event asynchronous.

**Protobuf**  
Format serialisasi dan bahasa kontrak yang dipakai gRPC melalui file `.proto`.

**DTO**  
Struktur data yang mendefinisikan payload masuk atau keluar dari endpoint.

**Sequelize**  
ORM untuk menghubungkan model TypeScript/JavaScript dengan database relasional.

**Fastify**  
HTTP adapter yang ringan dan cepat, dipakai di panduan ini sebagai fondasi HTTP server.

**Git Submodule**  
Cara menyertakan repository lain di dalam repository utama. Di panduan ini dipakai untuk shared proto.

**Single Entry Point**  
Pola di mana semua request eksternal masuk lewat satu komponen, biasanya API Gateway.

**Shared Contract**  
Kontrak yang digunakan lintas service, misalnya file `.proto`, agar integrasi tetap konsisten.
