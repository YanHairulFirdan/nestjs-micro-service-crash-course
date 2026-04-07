---
title: "Hari 7 — Integrasi dan Testing"
sidebar_position: 7
---

# Hari 7 — Integrasi dan Testing

Hari terakhir dipakai untuk memastikan semua komponen benar-benar bekerja bersama. Fokusnya adalah urutan pengujian, apa yang harus dicek, dan masalah apa yang paling sering muncul.

## 7.1 Prinsip pengujian hari terakhir

Jangan mengetes semuanya sekaligus tanpa urutan. Lebih aman kalau kita memeriksa sistem dari lapisan terluar ke konsekuensi terdalam:

1. gateway menerima request
2. HTTP di service tujuan merespons
3. gRPC dipakai saat order dibuat
4. event Kafka terkirim
5. stok benar-benar berubah setelah consumer berjalan

Urutan ini membantu Anda cepat tahu letak masalah. Kalau langkah kedua sudah gagal, Anda tidak perlu buru-buru memeriksa Kafka.

## 7.2 Menjalankan stack

Dari root project:

```bash
docker compose up --build
```

Kalau ingin mode background:

```bash
docker compose up --build -d
```

Untuk investigasi, tiga log yang paling sering dipakai:

```bash
docker compose logs -f api-gateway
docker compose logs -f order-service
docker compose logs -f product-service
```

## 7.3 Skenario verifikasi end-to-end

Pakai urutan berikut agar alurnya mudah dibaca:

1. buat produk lewat gateway
2. ambil ulang daftar produk
3. buat order dengan quantity valid
4. cek ulang detail produk untuk memastikan stok berkurang
5. coba order dengan quantity berlebih untuk memastikan validasi gagal di tempat yang benar

Kalau urutan ini berhasil, berarti jalur HTTP, gRPC, dan Kafka sudah tersambung.

## 7.4 Contoh request minimum

### Membuat product

```bash
curl -X POST http://localhost:8080/api/products \
  -H "Content-Type: application/json" \
  -d '{"name":"Laptop","description":"Belajar Nest microservices","price":15000000,"stock":10}'
```

### Melihat daftar product

```bash
curl http://localhost:8080/api/products
```

### Membuat order

```bash
curl -X POST http://localhost:8080/api/orders \
  -H "Content-Type: application/json" \
  -d '{"productId":1,"quantity":2}'
```

### Mengecek stok setelah order

```bash
curl http://localhost:8080/api/products/1
```

### Menguji order yang seharusnya gagal

```bash
curl -X POST http://localhost:8080/api/orders \
  -H "Content-Type: application/json" \
  -d '{"productId":1,"quantity":999}'
```

Request terakhir penting karena menunjukkan bahwa `order-service` masih menghormati data stok dari `product-service`, bukan menebak sendiri.

## 7.5 Checklist cepat hasil yang diharapkan

| Yang dicek | Hasil yang diharapkan |
| --- | --- |
| `GET /api/products` via gateway | gateway dan Product HTTP sama-sama hidup |
| `POST /api/orders` dengan stok cukup | order tersimpan dan respons berhasil |
| log `order-service` | terlihat panggilan gRPC dan publish event |
| log `product-service` | consumer menerima event `order.created` |
| `GET /api/products/:id` setelah order | stok produk berkurang |
| `POST /api/orders` dengan stok berlebih | request gagal dengan pesan validasi stok |

## 7.6 Masalah yang paling sering muncul

| Masalah | Kemungkinan penyebab | Cek cepat |
| --- | --- | --- |
| Gateway gagal meneruskan request | URL downstream salah | periksa `PRODUCT_SERVICE_URL` dan `ORDER_SERVICE_URL` |
| Order gagal validasi stok | `PRODUCT_GRPC_URL` salah atau Product gRPC belum listen | pastikan formatnya `host:port` |
| Stok tidak berubah setelah order | Kafka broker atau consumer belum siap | lihat log `order-service`, `product-service`, dan `kafka` |
| Proto tidak ditemukan di container | folder `proto` tidak ikut di-copy | cek isi image/container runtime |
| Service hidup tapi DB error | host DB atau kredensial salah | cocokkan env Compose dengan config Nest |

Kalau perlu masuk ke container untuk cek langsung:

```bash
docker compose exec product-service sh
docker compose exec order-service sh
```

Beberapa perintah kecil ini biasanya cukup membantu:

```bash
# cek apakah file proto benar-benar ada di container
docker compose exec product-service ls /app/proto/product

# restart satu service tanpa rebuild seluruh stack
docker compose restart product-service

# rebuild dan nyalakan ulang satu service
docker compose up --build product-service
```

## 7.7 Penutup alur belajar

Dalam tujuh hari ini, urutannya sengaja dibangun bertahap:

- mulai dari satu Product Service sederhana
- tambah Order Service dan contract proto
- sambungkan sinkron lewat gRPC
- tambahkan event async lewat Kafka
- rapikan akses client lewat API Gateway
- kemas semuanya dengan Docker Compose
- tutup dengan verifikasi dan troubleshooting

Itu membuat setiap komponen muncul karena ada kebutuhan yang jelas, bukan sekadar karena arsitektur microservice biasanya punya komponen tersebut.

## Hasil hari ini

- Anda punya urutan verifikasi end-to-end yang jelas
- Anda tahu gejala paling umum saat integrasi gagal
- seluruh alur microservice kini sudah lengkap dari HTTP masuk sampai side effect async selesai

Ringkasnya, kursus ini selesai ketika sistem bisa dijalankan, diuji, dan dijelaskan dari ujung ke ujung dengan percaya diri.
