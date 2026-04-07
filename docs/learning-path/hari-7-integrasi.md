---
title: "Hari 7: Integrasi"
sidebar_position: 7
---

# Hari 7: Integrasi

Hari ketujuh adalah hari validasi. Semua bagian yang dibangun di hari-hari sebelumnya sekarang harus terbukti bekerja bersama.

## Langkah Uji Dasar

```bash
docker compose up --build
```

Lalu uji alur berikut:

1. Buat product lewat gateway.
2. Ambil daftar product.
3. Buat order yang stoknya masih tersedia.
4. Cek ulang product untuk melihat stok berkurang.
5. Coba buat order melebihi stok untuk memverifikasi validasi gagal.

## Contoh Request

```bash
curl -X POST http://localhost:8080/api/products \
  -H "Content-Type: application/json" \
  -d '{"name":"Laptop","description":"Belajar Nest microservices","price":15000000,"stock":10}'
```

```bash
curl -X POST http://localhost:8080/api/orders \
  -H "Content-Type: application/json" \
  -d '{"productId":1,"quantity":2}'
```

## Checklist Verifikasi

- Gateway merespons di port `8080`
- Product Service merespons endpoint produk
- Order Service bisa memanggil gRPC ke Product Service
- Event Kafka terkirim dan stok berkurang
- Database product dan order tetap terpisah

## Troubleshooting Yang Paling Sering

| Masalah | Kemungkinan penyebab | Solusi singkat |
| --- | --- | --- |
| Order gagal cek stok | `PRODUCT_GRPC_URL` salah | Pastikan format `host:port` tanpa `http://` |
| Gateway error 500/502 | URL downstream salah | Cek `PRODUCT_SERVICE_URL` dan `ORDER_SERVICE_URL` |
| Stok tidak berkurang | Kafka atau consumer belum siap | Periksa log `product-service` dan `kafka` |
| Nest tidak menemukan proto | Path proto salah di container | Pastikan folder `proto` ikut di-copy ke image |
| Model tidak terbentuk | Konfigurasi Sequelize salah | Verifikasi host, port, user, password, dan `synchronize` |

Tips cepat:

```bash
docker compose logs -f
docker compose logs -f product-service
docker compose exec product-service sh
ls /app/proto/product/
```

## Setelah Panduan Selesai

Beberapa kelanjutan yang masuk akal:

- authentication dan authorization di gateway
- idempotency untuk Kafka consumer
- outbox pattern
- observability dan health checks
- deployment ke Kubernetes
