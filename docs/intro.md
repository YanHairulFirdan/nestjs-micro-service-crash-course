---
title: Pendahuluan
sidebar_position: 1
slug: /intro
---

# Pendahuluan & Arsitektur

## Gambaran Sistem

Panduan ini membangun sistem e-commerce sederhana dengan tiga service utama dan satu repository proto bersama. Fokusnya bukan mengejar fitur sebanyak mungkin, tetapi memahami kenapa tiap komponen muncul dan bagaimana mereka saling terhubung.

## Tentang Proyek Ini

- `product-service` menyimpan data produk dan stok
- `order-service` membuat order dan memvalidasi stok
- `api-gateway` menjadi pintu masuk request dari client
- `proto-definitions` menyimpan kontrak `.proto` yang dipakai bersama

## Hasil Akhir Yang Diharapkan

1. Client mengirim request ke API Gateway.
2. Gateway meneruskan request ke service yang sesuai.
3. Order Service memanggil Product Service via gRPC untuk cek stok dan ambil harga.
4. Setelah order dibuat, event diterbitkan ke Kafka.
5. Product Service mengonsumsi event itu untuk mengurangi stok.
6. Semua komponen dijalankan bersama melalui Docker Compose.

## Alur Komunikasi

```text
Client HTTP
    |
    v
API Gateway :8080
    |---------------------------> Product Service HTTP :3001
    |                                 |-- gRPC server :50051
    |
    |---------------------------> Order Service HTTP :3002
                                      |-- gRPC client -> Product Service :50051
                                      |-- Kafka producer -> topic: order.created

Kafka broker
    ^
    |
Product Service Kafka consumer <- topic: order.created
```

## Roadmap 7 Hari

| Hari | Fokus |
| --- | --- |
| 1 | Product Service HTTP |
| 2 | Order Service dan Proto |
| 3 | Komunikasi gRPC |
| 4 | Event dengan Kafka |
| 5 | API Gateway |
| 6 | Docker dan Orkestrasi |
| 7 | Integrasi dan Testing |
