---
title: "Hari 6 — Docker dan Orkestrasi"
sidebar_position: 6
---

# Hari 6 — Docker dan Orkestrasi

Hari keenam bukan tentang menambah konsep bisnis baru. Kita hanya mengemas semua komponen yang sudah dipahami supaya seluruh stack bisa dijalankan dengan satu perintah.

## 6.1 Apa yang sebenarnya sedang dikemas

Sebelum masuk Docker, pastikan gambaran sistemnya sudah stabil:

- `product-service` melayani HTTP, gRPC, dan consumer Kafka
- `order-service` menerima HTTP lalu memanggil Product via gRPC dan publish event Kafka
- `api-gateway` menjadi pintu masuk HTTP untuk client
- masing-masing service punya database dan konfigurasi sendiri

Docker tidak mengubah arsitektur itu. Docker hanya membuat cara menjalankannya menjadi konsisten.

## 6.2 Dockerfile ringkas untuk setiap service

Untuk panduan ini, satu pola Dockerfile sudah cukup dipakai ulang di `product-service`, `order-service`, dan `api-gateway`.

```dockerfile
FROM node:22-alpine AS builder

WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

FROM node:22-alpine

WORKDIR /app
COPY package*.json ./
RUN npm install --omit=dev
COPY --from=builder /app/dist ./dist
COPY proto ./proto

CMD ["node", "dist/main.js"]
```

Dua hal penting dari snippet ini:

- build dilakukan terpisah agar image runtime lebih kecil
- folder `proto` ikut disalin supaya gRPC tetap menemukan contract saat berjalan di container

Jika `api-gateway` tidak memiliki folder `proto`, baris `COPY proto ./proto` cukup dipakai pada service yang memang membutuhkannya.

## 6.3 Compose sebagai peta sistem

`docker-compose.yml` bukan sekadar daftar container. File ini mendokumentasikan bagaimana seluruh komponen saling terhubung.

Contoh ringkas:

```yaml
services:
  postgres-product:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: product_db
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: secret

  postgres-order:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: order_db
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: secret

  kafka:
    image: confluentinc/cp-kafka:7.5.0

  product-service:
    build: ./product-service
    environment:
      PORT: 3001
      GRPC_URL: 0.0.0.0:50051
      KAFKA_BROKERS: kafka:9092
      DB_HOST: postgres-product

  order-service:
    build: ./order-service
    environment:
      PORT: 3002
      PRODUCT_GRPC_URL: product-service:50051
      KAFKA_BROKERS: kafka:9092
      DB_HOST: postgres-order

  api-gateway:
    build: ./api-gateway
    environment:
      PORT: 8080
      PRODUCT_SERVICE_URL: http://product-service:3001
      ORDER_SERVICE_URL: http://order-service:3002
    ports:
      - "8080:8080"
```

Intinya bukan menghafal semua opsi Compose, tetapi memahami perubahan konteks ini:

- `localhost` di env lokal berubah menjadi hostname service di network Compose
- dependency infrastruktur dipindahkan dari mesin lokal ke container
- seluruh stack sekarang bisa dibawa dan dijalankan dengan bentuk yang sama

## 6.4 Urutan kerja yang praktis

Setelah file Docker dan Compose siap, urutan minimalnya:

1. build image setiap service
2. jalankan PostgreSQL, Kafka, dan service aplikasi
3. cek log untuk memastikan semua service berhasil start

Perintah yang paling sering dipakai:

```bash
docker compose up --build
docker compose logs -f api-gateway
docker compose logs -f order-service
docker compose logs -f product-service
```

Kalau satu service gagal start, jangan langsung menyalahkan Docker. Biasanya masalahnya tetap sama seperti saat lokal:

- env salah
- host service salah
- port gRPC salah
- file proto tidak ikut masuk image

## 6.5 Apa yang perlu diverifikasi hari ini

Sebelum lanjut ke integrasi akhir, pastikan:

1. semua container penting berhasil start
2. gateway bisa mengakses `product-service` dan `order-service` lewat hostname internal Compose
3. `order-service` bisa menghubungi `product-service` di `product-service:50051`
4. Kafka broker bisa diakses oleh producer dan consumer

Kalau poin-poin ini lolos, berarti Docker sudah berhasil mengemas sistem yang memang sudah Anda pahami sebelumnya.

## Hasil hari ini

- seluruh komponen sudah punya bentuk container yang konsisten
- `docker-compose.yml` sudah menjadi peta runtime untuk stack lengkap
- sistem sekarang bisa dijalankan sebagai satu paket, bukan service terpisah yang dihidupkan manual

➡️ Lanjut ke **[Hari 7 — Integrasi dan Testing](./hari-7-integrasi.md)**
