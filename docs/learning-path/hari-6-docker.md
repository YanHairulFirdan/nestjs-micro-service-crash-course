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

Contoh minimal yang masih masuk akal untuk course ini:

```yaml
services:
  postgres-product:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: product_db
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: secret
    ports:
      - "5433:5432"

  postgres-order:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: order_db
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: secret
    ports:
      - "5434:5432"

  zookeeper:
    image: confluentinc/cp-zookeeper:7.5.0
    environment:
      ZOOKEEPER_CLIENT_PORT: 2181

  kafka:
    image: confluentinc/cp-kafka:7.5.0
    depends_on:
      - zookeeper
    ports:
      - "29092:29092"
    environment:
      KAFKA_BROKER_ID: 1
      KAFKA_ZOOKEEPER_CONNECT: zookeeper:2181
      KAFKA_ADVERTISED_LISTENERS: PLAINTEXT://kafka:9092,PLAINTEXT_HOST://localhost:29092
      KAFKA_LISTENER_SECURITY_PROTOCOL_MAP: PLAINTEXT:PLAINTEXT,PLAINTEXT_HOST:PLAINTEXT
      KAFKA_INTER_BROKER_LISTENER_NAME: PLAINTEXT
      KAFKA_OFFSETS_TOPIC_REPLICATION_FACTOR: 1

  product-service:
    build: ./product-service
    depends_on:
      - postgres-product
      - kafka
    environment:
      PORT: 3001
      GRPC_URL: 0.0.0.0:50051
      KAFKA_BROKERS: kafka:9092
      DB_HOST: postgres-product
      DB_PORT: 5432
      DB_NAME: product_db
      DB_USER: postgres
      DB_PASSWORD: secret
    ports:
      - "3001:3001"
      - "50051:50051"

  order-service:
    build: ./order-service
    depends_on:
      - postgres-order
      - product-service
      - kafka
    environment:
      PORT: 3002
      PRODUCT_GRPC_URL: product-service:50051
      KAFKA_BROKERS: kafka:9092
      DB_HOST: postgres-order
      DB_PORT: 5432
      DB_NAME: order_db
      DB_USER: postgres
      DB_PASSWORD: secret
    ports:
      - "3002:3002"

  api-gateway:
    build: ./api-gateway
    depends_on:
      - product-service
      - order-service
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

Susunan di atas memang belum membahas healthcheck, volume, atau hardening. Namun untuk alur belajar ini, contoh tersebut sudah cukup self-consistent untuk menjelaskan kenapa `docker compose up --build` di Hari 7 bisa menjalankan seluruh stack dengan bentuk yang masuk akal.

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
