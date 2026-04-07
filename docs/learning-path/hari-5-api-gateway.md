---
title: "Hari 5 — AppModule Lengkap, package.json, dan Script Build"
sidebar_position: 5
---

# Hari 5 — AppModule Lengkap, package.json, dan Script Build

Hari kelima dipakai untuk menyatukan semua file penting agar setiap service benar-benar terasa seperti aplikasi yang utuh, bukan sekadar snippet.

---

## 5.1 package.json Product Service

**File: `product-service/package.json`**

```json
{
  "name": "product-service",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "start:dev": "nest start --watch",
    "start": "node dist/main",
    "build": "nest build"
  },
  "dependencies": {
    "@nestjs/common": "^11.0.0",
    "@nestjs/config": "^4.0.0",
    "@nestjs/core": "^11.0.0",
    "@nestjs/microservices": "^11.0.0",
    "@nestjs/platform-fastify": "^11.0.0",
    "@nestjs/sequelize": "^11.0.0",
    "class-transformer": "^0.5.1",
    "class-validator": "^0.14.1",
    "kafkajs": "^2.2.4",
    "pg": "^8.13.1",
    "pg-hstore": "^2.3.4",
    "reflect-metadata": "^0.2.2",
    "rxjs": "^7.8.1",
    "sequelize": "^6.37.5",
    "sequelize-typescript": "^2.1.6"
  }
}
```

---

## 5.2 package.json Order Service

**File: `order-service/package.json`**

```json
{
  "name": "order-service",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "start:dev": "nest start --watch",
    "start": "node dist/main",
    "build": "nest build"
  },
  "dependencies": {
    "@nestjs/common": "^11.0.0",
    "@nestjs/config": "^4.0.0",
    "@nestjs/core": "^11.0.0",
    "@nestjs/microservices": "^11.0.0",
    "@nestjs/platform-fastify": "^11.0.0",
    "@nestjs/sequelize": "^11.0.0",
    "class-transformer": "^0.5.1",
    "class-validator": "^0.14.1",
    "kafkajs": "^2.2.4",
    "pg": "^8.13.1",
    "pg-hstore": "^2.3.4",
    "reflect-metadata": "^0.2.2",
    "rxjs": "^7.8.1",
    "sequelize": "^6.37.5",
    "sequelize-typescript": "^2.1.6"
  }
}
```

---

## 5.3 package.json API Gateway

**File: `api-gateway/package.json`**

```json
{
  "name": "api-gateway",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "start:dev": "nest start --watch",
    "start": "node dist/main",
    "build": "nest build"
  },
  "dependencies": {
    "@nestjs/axios": "^4.0.0",
    "@nestjs/common": "^11.0.0",
    "@nestjs/config": "^4.0.0",
    "@nestjs/core": "^11.0.0",
    "@nestjs/platform-fastify": "^11.0.0",
    "axios": "^1.7.8",
    "reflect-metadata": "^0.2.2",
    "rxjs": "^7.8.1"
  }
}
```

---

## 5.4 Alasan desain yang dipilih

- **Gateway tidak mengakses database.** Tugasnya hanya menerima dan meneruskan request.
- **Product Service memegang otoritas stok.** Order Service tidak boleh mengubah stok langsung ke database Product Service.
- **gRPC dipakai hanya untuk kebutuhan sinkron** yang butuh jawaban segera, yaitu validasi stok dan baca harga.
- **Kafka dipakai untuk side effect asynchronous**, yaitu pengurangan stok setelah order dibuat.
- **Sequelize dipakai** karena requirement meminta ORM Sequelize. Pada project nyata, Anda tetap bisa memisahkan entity, repository, dan use case supaya kode tidak menumpuk di service.

---

## Hasil hari ini

- Semua `package.json` sudah lengkap dan siap untuk `npm install`
- Alasan arsitektur sudah dipahami dan terdokumentasi
- Setiap service bisa di-build secara mandiri dengan `npm run build`

---

➡️ Lanjut ke **[Hari 6 — Docker & Orkestrasi](./hari-6-docker.md)**
