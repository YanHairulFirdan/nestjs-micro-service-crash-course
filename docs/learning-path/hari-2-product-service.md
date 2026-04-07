---
title: "Hari 2: Product Service"
sidebar_position: 2
---

# Hari 2: Product Service

Hari kedua fokus pada service pertama yang memegang otoritas data produk dan stok.

## Tujuan

- Membuat project NestJS untuk Product Service
- Menambahkan Sequelize dan model `Product`
- Menyediakan HTTP controller untuk CRUD dasar
- Menyiapkan handler gRPC dan Kafka consumer

## Dependency Dasar

```bash
cd ../product-service
npx @nestjs/cli new . --package-manager npm
npm install @nestjs/config @nestjs/sequelize sequelize sequelize-typescript pg pg-hstore
npm install @nestjs/microservices kafkajs
npm install class-validator class-transformer
git init
git submodule add ../proto-definitions proto
```

## Environment Variables

```env
PORT=3001
GRPC_URL=0.0.0.0:50051
KAFKA_BROKERS=kafka:9092
DB_HOST=postgres-product
DB_PORT=5432
DB_NAME=product_db
DB_USER=postgres
DB_PASSWORD=secret
```

## Struktur Direktori Yang Disarankan

```text
product-service/
├── src/
│   ├── main.ts
│   ├── app.module.ts
│   └── modules/
│       └── product/
│           ├── dto/
│           ├── product.controller.ts
│           ├── product.grpc.controller.ts
│           ├── product.kafka.controller.ts
│           ├── product.model.ts
│           ├── product.module.ts
│           └── product.service.ts
├── proto/
├── Dockerfile
└── .env
```

## Struktur Service

Komponen penting yang perlu ada:

- `product.model.ts` untuk skema tabel produk
- `product.service.ts` untuk logika bisnis stok
- `product.controller.ts` untuk HTTP API
- `product.grpc.controller.ts` untuk RPC `CheckStock` dan `GetProduct`
- `product.kafka.controller.ts` untuk menangani event `order.created`

## Alasan Desain

Product Service menjadi satu-satunya sumber kebenaran untuk stok. Service lain boleh bertanya atau meminta side effect, tetapi tidak menulis langsung ke database produk.

## Bootstrap Yang Perlu Dipasang

Saat `main.ts` disusun, satu aplikasi NestJS ini melayani tiga peran sekaligus:

- HTTP API di port `3001`
- gRPC server untuk `CheckStock` dan `GetProduct`
- Kafka consumer untuk event `order.created`

Dengan susunan itu, Product Service siap menjadi pemilik data produk sekaligus pintu integrasi bagi service lain.

## Hasil Akhir Hari 2

- API produk bisa dibuat
- Logika cek stok dan pengurangan stok sudah punya rumah yang jelas
- Fondasi gRPC dan Kafka di Product Service sudah siap

Lanjut ke [Hari 3: Order Service](./hari-3-order-service.md).
