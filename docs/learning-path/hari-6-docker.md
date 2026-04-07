---
title: "Hari 6 — Dockerfile, Docker Compose, dan Orkestrasi Lokal"
sidebar_position: 6
---

# Hari 6 — Dockerfile, Docker Compose, dan Orkestrasi Lokal

---

## 6.1 Dockerfile standar untuk setiap service

Dockerfile ini berlaku untuk `product-service`, `order-service`, maupun `api-gateway`. Perbedaan hanya ada pada konten direktori masing-masing.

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

> **Catatan:** Baris `COPY proto ./proto` wajib ada agar file `.proto` ikut masuk ke image. Tanpa ini, NestJS gRPC tidak akan bisa menemukan file proto saat runtime di container.

---

## 6.2 docker-compose.yml

**File: `docker-compose.yml`** (di root folder `microservices-nest/`)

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
      KAFKA_BROKERS: kafka:9092
      PRODUCT_GRPC_URL: product-service:50051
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

---

## 6.3 Perintah Git submodule yang wajib dipahami

```bash
# Menambahkan submodule
git submodule add <url-repo-proto> proto

# Clone project berikut submodule-nya sekaligus
git clone --recurse-submodules <url-repo>

# Jika sudah terlanjur clone biasa (tanpa --recurse-submodules)
git submodule init
git submodule update

# Update submodule ke commit terbaru dari branch remote
git submodule update --remote --merge
```

---

## 6.4 Kenapa submodule terasa ribet tapi tetap berguna

Submodule memang menambah disiplin kerja. Tim harus sadar bahwa update proto berarti update pointer commit di repository consumer. Namun justru di situ nilainya: perubahan contract menjadi eksplisit.

Untuk panduan belajar, ini bagus karena memaksa Anda memahami bahwa contract lintas service adalah dependency yang perlu dikontrol — bukan sesuatu yang bisa diubah sembarangan.

---

## Hasil hari ini

- Dockerfile multi-stage siap untuk setiap service
- `docker-compose.yml` lengkap dengan semua infrastruktur (PostgreSQL x2, Zookeeper, Kafka, 3 service)
- Perintah Git submodule sudah dikuasai

---

➡️ Lanjut ke **[Hari 7 — Integrasi & Testing](./hari-7-integrasi.md)**
