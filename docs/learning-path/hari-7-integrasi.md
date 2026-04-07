---
title: "Hari 7 — Integrasi, Pengujian End-to-End, dan Troubleshooting"
sidebar_position: 7
---

# Hari 7 — Integrasi, Pengujian End-to-End, dan Troubleshooting

---

## 7.1 Menjalankan seluruh stack

Dari folder root `microservices-nest/`, jalankan:

```bash
docker compose up --build
```

Perintah ini akan:
1. Build image untuk `product-service`, `order-service`, dan `api-gateway`
2. Menjalankan PostgreSQL (x2), Zookeeper, Kafka, dan ketiga service sesuai urutan `depends_on`

Untuk menjalankan di background:

```bash
docker compose up --build -d
```

Untuk melihat log semua service:

```bash
docker compose logs -f
```

Untuk log service tertentu saja:

```bash
docker compose logs -f product-service
docker compose logs -f order-service
docker compose logs -f api-gateway
```

---

## 7.2 Skenario pengujian

Lakukan pengujian berurutan agar Anda bisa melihat setiap lapisan bekerja.

1. **Buat product** lewat gateway.
2. **Ambil daftar product** lewat gateway.
3. **Buat order** lewat gateway dengan quantity yang masih tersedia.
4. **Lihat stok product lagi** — stok seharusnya berkurang setelah event Kafka dikonsumsi.
5. **Coba buat order** dengan quantity melebihi stok untuk memastikan validasi gRPC berjalan.

---

## 7.3 Contoh curl

### Buat product baru

```bash
curl -X POST http://localhost:8080/api/products \
  -H "Content-Type: application/json" \
  -d '{"name":"Laptop","description":"Belajar Nest microservices","price":15000000,"stock":10}'
```

### Ambil semua product

```bash
curl http://localhost:8080/api/products
```

### Buat order (akan memicu validasi gRPC + Kafka event)

```bash
curl -X POST http://localhost:8080/api/orders \
  -H "Content-Type: application/json" \
  -d '{"productId":1,"quantity":2}'
```

### Cek stok product setelah order dibuat

```bash
curl http://localhost:8080/api/products/1
```

### Simulasi order gagal (quantity melebihi stok)

```bash
curl -X POST http://localhost:8080/api/orders \
  -H "Content-Type: application/json" \
  -d '{"productId":1,"quantity":999}'
```

---

## 7.4 Checklist verifikasi

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| Gateway hidup | Port 8080 merespons |
| Product HTTP hidup | Port 3001 merespons `/api/products` |
| Product gRPC hidup | Order service bisa `CheckStock` |
| Order HTTP hidup | Order berhasil dibuat |
| Kafka aktif | Event `order.created` terkirim |
| Consumer aktif | Stok produk berkurang |
| Database terpisah | Product dan order punya schema sendiri |

---

## 7.5 Troubleshooting yang paling sering muncul

| Masalah | Kemungkinan penyebab | Solusi singkat |
|---|---|---|
| Order gagal cek stok | `PRODUCT_GRPC_URL` salah | Pastikan pakai `host:port` tanpa `http://` |
| Gateway 500/502 | URL downstream salah | Periksa `PRODUCT_SERVICE_URL` dan `ORDER_SERVICE_URL` |
| Stok tidak berkurang | Kafka broker/consumer belum siap | Cek log `product-service` dan `kafka` |
| Nest tidak menemukan proto | Path proto salah di container | Pastikan folder `proto` ikut di-copy di Dockerfile |
| Model tidak terbentuk | Sequelize config salah | Periksa host, port, user, password, dan `synchronize` |

### Tips debugging

```bash
# Masuk ke shell container
docker compose exec product-service sh

# Cek apakah file proto ada
ls /app/proto/product/

# Restart service tertentu tanpa rebuild
docker compose restart product-service

# Rebuild satu service
docker compose up --build product-service
```

---

## 7.6 Pengembangan lanjutan setelah panduan ini selesai

Setelah sistem end-to-end ini berjalan, beberapa langkah yang bisa dilanjutkan:

- **Authentication & Authorization** — Tambahkan JWT atau API Key di API Gateway agar tidak semua request bisa masuk.
- **Idempotency pada Kafka consumer** — Agar aman terhadap duplicate event; stok tidak berkurang dua kali untuk event yang sama.
- **Outbox pattern** — Untuk reliabilitas event lebih tinggi: pastikan event tersimpan ke database sebelum dikirim ke Kafka.
- **Separation of concerns** — Pisahkan use case dan repository agar kode domain makin rapi (Clean Architecture / Hexagonal).
- **Observability** — Tambahkan health checks (`/health`), structured logging (Pino/Winston), distributed tracing (OpenTelemetry), dan metrics (Prometheus).
- **Deployment ke Kubernetes** — Setelah paham Docker Compose, migrasi ke Kubernetes adalah langkah natural berikutnya.

---

## Ringkasan akhir

Dengan menyelesaikan panduan ini, Anda sudah membangun sebuah sistem microservice NestJS sederhana namun lengkap:

- Dua service bisnis (Product & Order)
- Satu API Gateway
- Satu shared proto repository
- Komunikasi sinkron via **gRPC**
- Komunikasi asinkron via **Kafka**
- Akses data via **Sequelize**
- Orkestrasi lokal via **Docker Compose**

Susunannya sengaja dibuat tanpa monorepo agar Anda sekaligus belajar dependency antar repository dan pentingnya contract sharing yang disiplin.

Untuk kebutuhan belajar satu minggu, desain ini cukup seimbang: tidak terlalu kecil sampai kehilangan konteks, dan tidak terlalu besar sampai sulit selesai.
