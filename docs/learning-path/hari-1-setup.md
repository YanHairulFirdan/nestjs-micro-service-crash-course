---
title: "Hari 1: Setup"
sidebar_position: 1
---

# Hari 1: Setup

Hari pertama dipakai untuk menyiapkan fondasi yang benar. Di arsitektur microservice, susunan awal sangat menentukan apakah langkah berikutnya terasa konsisten atau justru berantakan.

## Fokus Hari Ini

- Membuat workspace lokal multi-repo
- Menentukan shared contract dengan file `.proto`
- Memahami kenapa submodule atau shared contract perlu dipikirkan sejak awal

## Langkah Inti

```bash
mkdir microservices-nest
cd microservices-nest

mkdir proto-definitions
mkdir product-service
mkdir order-service
mkdir api-gateway
```

Setelah workspace dibuat, inisialisasi repository khusus kontrak:

```bash
cd proto-definitions
git init
mkdir -p product order
```

## Shared Contract

Repository `proto-definitions` dipakai untuk menyimpan kontrak gRPC seperti `product.proto` dan `order.proto`. Dengan kontrak terpisah, perubahan interface antar service menjadi eksplisit dan bisa dilacak.

Contoh susunan kontrak:

```text
proto-definitions/
├── product/
│   └── product.proto
└── order/
    └── order.proto
```

Di tahap ini, `product.proto` biasanya memuat RPC seperti `CheckStock` dan `GetProduct`, sedangkan `order.proto` disiapkan bila nanti service order juga ingin mengekspos kontrak gRPC.

## Kenapa Memisahkan Repo Proto

- kontrak lintas service tidak bercampur dengan implementasi salah satu service
- perubahan interface bisa direview sebagai dependency yang nyata
- setiap service dapat menarik versi kontrak yang sama tanpa copy-paste file

## Catatan Tentang Git Submodule

Panduan ini sengaja memakai submodule agar Anda memahami bahwa shared contract adalah dependency yang harus dikelola secara sadar. Di project nyata, alternatifnya bisa berupa package registry internal atau pipeline code generation tersentralisasi.

## Hasil Akhir Hari 1

- Workspace `microservices-nest/` siap
- Repository shared proto siap diisi
- Batas tanggung jawab antar service mulai jelas

Lanjut ke [Hari 2: Product Service](./hari-2-product-service.md).
