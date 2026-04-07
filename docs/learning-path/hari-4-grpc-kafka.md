---
title: "Hari 4: gRPC dan Kafka"
sidebar_position: 4
---

# Hari 4: gRPC dan Kafka

Hari keempat menegaskan dua pola komunikasi utama dalam sistem: RPC untuk jawaban segera, dan event untuk side effect yang tidak perlu menahan request utama.

## Peran gRPC

gRPC dipakai saat Order Service perlu jawaban sinkron dari Product Service:

- apakah stok cukup
- berapa harga produk yang berlaku

Kontraknya didefinisikan di file `.proto`, sehingga bentuk request dan response tidak dibiarkan samar.

## Peran Kafka

Kafka dipakai setelah order berhasil dibuat. Event `order.created` memungkinkan Product Service mengurangi stok tanpa membuat Order Service menunggu proses tersebut selesai.

## Pembagian Tanggung Jawab

- `CheckStock` dan `GetProduct` menjawab kebutuhan sinkron yang harus langsung diketahui Order Service.
- `order.created` membawa side effect yang boleh berjalan terpisah selama kontraknya konsisten.
- Product Service bertindak sebagai consumer untuk menurunkan stok saat event order diterima.

## Kenapa Kombinasi Ini Masuk Akal

- gRPC menjaga validasi bisnis tetap cepat dan ketat
- Kafka menjaga side effect tetap terpisah dan lebih mudah diskalakan
- Dua pola ini membuat sistem lebih realistis dibanding hanya HTTP antar service

## Hal Yang Perlu Diverifikasi

- file `.proto` dapat dibaca kedua service
- Order Service berhasil memanggil RPC Product Service
- event `order.created` benar-benar keluar dari Order Service
- Product Service menerima event dan mengeksekusi pengurangan stok

## Hasil Akhir Hari 4

- Kontrak sinkron dan asynchronous sudah jelas
- Product Service tahu kapan harus menjawab RPC dan kapan harus memproses event
- Alur order menjadi lebih mendekati sistem produksi sederhana

Lanjut ke [Hari 5: API Gateway](./hari-5-api-gateway.md).
