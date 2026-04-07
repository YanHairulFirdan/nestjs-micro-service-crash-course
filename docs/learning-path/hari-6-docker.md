---
title: "Hari 6: Docker"
sidebar_position: 6
---

# Hari 6: Docker

Hari keenam mengubah kumpulan service lokal menjadi stack yang bisa dijalankan konsisten dengan container.

## Target Hari Ini

- Menulis Dockerfile untuk tiap service
- Menyusun `docker-compose.yml`
- Memastikan infrastruktur pendukung seperti PostgreSQL, Zookeeper, dan Kafka ikut terorkestrasi

## Inti Dockerfile

Pola yang dipakai:

- tahap builder untuk install dependency dan build
- tahap runtime yang lebih ramping
- file `proto` ikut disalin agar gRPC tetap menemukan kontraknya saat runtime

Contoh perintah yang wajib ada:

```dockerfile
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
COPY proto ./proto
```

## Inti Compose

Compose file akan menjalankan:

- `postgres-product`
- `postgres-order`
- `zookeeper`
- `kafka`
- `product-service`
- `order-service`
- `api-gateway`

Koneksi inti yang perlu dijaga:

- `product-service` ke `postgres-product` dan `kafka`
- `order-service` ke `postgres-order`, `product-service`, dan `kafka`
- `api-gateway` ke `product-service` dan `order-service`

## Catatan Tentang Submodule

Hari ini juga saat yang tepat untuk membiasakan diri dengan `git submodule`, karena repo shared proto adalah dependency nyata bagi service lain.

Perintah yang sering dipakai:

```bash
git submodule add <url-repo-proto> proto
git clone --recurse-submodules <url-repo>
git submodule update --remote --merge
```

## Hasil Akhir Hari 6

- Semua komponen punya cara jalan yang seragam
- Dependensi lokal tidak lagi diurus manual satu per satu
- Stack siap diuji sebagai satu kesatuan

Lanjut ke [Hari 7: Integrasi](./hari-7-integrasi.md).
