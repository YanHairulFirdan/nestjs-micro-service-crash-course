---
title: "Hari 5: API Gateway"
sidebar_position: 5
---

# Hari 5: API Gateway

Hari kelima menyatukan akses publik lewat satu entry point agar client tidak perlu mengetahui detail setiap service downstream.

## Tanggung Jawab Gateway

- Menerima request dari client
- Meneruskan request ke Product Service atau Order Service
- Menyederhanakan alamat akses publik

## Setup Dasar

```bash
cd ../api-gateway
npx @nestjs/cli new . --package-manager npm
npm install @nestjs/config @nestjs/axios @nestjs/platform-fastify
git init
```

## Environment Variables

```env
PORT=8080
PRODUCT_SERVICE_URL=http://product-service:3001
ORDER_SERVICE_URL=http://order-service:3002
```

## Rute Yang Umum Disediakan

- `POST /api/products`
- `GET /api/products`
- `GET /api/products/:id`
- `POST /api/orders`
- `GET /api/orders`
- `GET /api/orders/:id`

## Prinsip Yang Dipakai

Gateway sengaja dibuat tipis. Ia tidak menyentuh database dan tidak memegang logika domain produk atau order. Fokusnya adalah routing dan proxy agar lapisan publik tetap sederhana.

## Manfaat Praktis

- client hanya tahu satu alamat akses
- downstream service bisa tetap berkembang tanpa mengubah pola akses publik
- auth, rate limiting, dan observability nanti bisa ditambahkan di satu titik yang jelas

## Hasil Akhir Hari 5

- Client cukup memanggil satu port publik
- Akses ke endpoint produk dan order terasa konsisten
- Sistem mulai tampak sebagai satu platform, bukan kumpulan service terpisah

Lanjut ke [Hari 6: Docker](./hari-6-docker.md).
