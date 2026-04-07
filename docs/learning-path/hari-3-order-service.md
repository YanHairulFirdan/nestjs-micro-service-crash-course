---
title: "Hari 3: Order Service"
sidebar_position: 3
---

# Hari 3: Order Service

Hari ketiga memperkenalkan service kedua yang akan membuat order sambil bergantung pada Product Service untuk validasi stok dan harga.

## Tujuan

- Menyusun model `Order`
- Mendaftarkan gRPC client ke Product Service
- Menambahkan Kafka producer untuk event order
- Menyediakan endpoint pembuatan order

## Inti Alur

Saat request order masuk:

1. Order Service memanggil `CheckStock`.
2. Jika stok tersedia, service mengambil detail harga lewat `GetProduct`.
3. Order disimpan ke database sendiri.
4. Event `order.created` diterbitkan ke Kafka.

## Dependency Dasar

```bash
cd ../order-service
npx @nestjs/cli new . --package-manager npm
npm install @nestjs/config @nestjs/sequelize sequelize sequelize-typescript pg pg-hstore
npm install @nestjs/microservices kafkajs
npm install class-validator class-transformer
git init
git submodule add ../proto-definitions proto
```

## Environment Variables

```env
PORT=3002
KAFKA_BROKERS=kafka:9092
PRODUCT_GRPC_URL=product-service:50051
DB_HOST=postgres-order
DB_PORT=5432
DB_NAME=order_db
DB_USER=postgres
DB_PASSWORD=secret
```

## Komponen Penting

- `order.model.ts` untuk tabel order
- `order.module.ts` untuk mendaftarkan Sequelize, gRPC client, dan Kafka client
- `order.service.ts` untuk orkestrasi validasi stok, hitung total, simpan order, dan emit event
- `order.controller.ts` untuk endpoint HTTP order

## Urutan Eksekusi Create Order

```text
Client -> API Order
       -> CheckStock(productId, quantity) via gRPC
       -> GetProduct(productId) via gRPC
       -> Simpan order ke database
       -> Emit event order.created ke Kafka
```

## Kenapa Tidak Mengubah Stok Langsung

Order Service tidak boleh menulis langsung ke database Product Service. Ia hanya membuat keputusan bisnis order lalu mengirimkan event. Dengan begitu batas tanggung jawab service tetap rapi.

## Hasil Yang Perlu Terlihat

Di akhir hari ini, database order sudah terpisah dari database product, tetapi sistem tetap bisa menyusun alur bisnis yang nyambung berkat gRPC dan Kafka.

## Hasil Akhir Hari 3

- Order bisa dibuat setelah lolos validasi stok
- Komunikasi sinkron via gRPC sudah berjalan
- Event pertama untuk alur asynchronous sudah siap

Lanjut ke [Hari 4: gRPC dan Kafka](./hari-4-grpc-kafka.md).
