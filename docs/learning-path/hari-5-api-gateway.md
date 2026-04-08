---
title: "Hari 5 — API Gateway"
sidebar_position: 5
---

# Hari 5 — API Gateway

Sampai titik ini, client masih bisa memanggil Product Service dan Order Service secara langsung. Hari ini kita menambahkan satu pintu masuk supaya akses HTTP menjadi lebih rapi.

## 5.1 Tujuan Hari Ini

- membuat `api-gateway`
- meneruskan request produk dan order ke service yang sesuai
- menjaga gateway tetap tipis dan mudah dipahami

## 5.2 Kenapa gateway baru masuk sekarang

Pada Hari 3 dan Hari 4, alur internal sistem sudah jelas:

- client mengirim request order lewat HTTP
- `order-service` meminta data produk lewat gRPC
- `product-service` mengurangi stok setelah menerima event Kafka

Karena cerita antar-service sudah dipahami, sekarang lebih mudah melihat fungsi gateway dengan tepat: gateway bukan otak bisnis baru. Ia hanya menjadi pintu masuk HTTP yang menyatukan akses dari client ke service yang sudah ada.

## 5.3 Batas tanggung jawab gateway

Pegang aturan sederhana ini:

- gateway menerima request HTTP dari client
- gateway meneruskan request ke downstream yang tepat
- validasi bisnis utama tetap hidup di service tujuan
- database tetap hanya disentuh oleh service pemiliknya

Kalau gateway mulai menghitung stok, membuat order, atau membaca database sendiri, berarti desainnya sudah bergeser terlalu jauh.

## 5.4 Scaffold project `api-gateway`

Karena file gateway di hari ini masih berupa file Nest standar, lebih cepat kalau kita buat dulu lewat CLI.

```bash
cd ../

mkdir api-gateway
cd api-gateway

nest new . --package-manager npm
npm install @nestjs/config @nestjs/axios
nest g module modules/product --no-spec
nest g controller modules/product --no-spec
nest g module modules/order --no-spec
nest g controller modules/order --no-spec
```

Di tahap ini, Nest CLI cukup dipakai untuk file standar seperti `module` dan `controller`. File seperti `.env`, wiring `AppModule`, dan isi controller proxy tetap kita tulis manual karena itu bagian yang memang perlu dipahami.

## 5.5 Struktur minimum setelah scaffold

Setelah command di atas dijalankan, bentuk minimumnya akan terlihat seperti ini:

```text
api-gateway/
├── src/
│   ├── main.ts
│   ├── app.module.ts
│   └── modules/
│       ├── product/
│       │   ├── product.controller.ts
│       │   └── product.module.ts
│       └── order/
│           ├── order.controller.ts
│           └── order.module.ts
└── .env
```

Dengan struktur ini, setiap controller gateway hanya bertugas sebagai proxy HTTP.

## 5.6 Environment yang dibutuhkan

Gateway cukup tahu ke mana request harus diteruskan.

**File: `.env`**

```env
PORT=8080
PRODUCT_SERVICE_URL=http://localhost:3001
ORDER_SERVICE_URL=http://localhost:3002
```

Nanti pada Docker Compose, hostname ini akan berubah menjadi nama service container.

## 5.7 Konfigurasi module minimum

Module dan controller dasar tadi sudah dibuat oleh CLI. Sekarang kita hanya melengkapi `AppModule` supaya gateway punya akses ke env dan HTTP client.

**File: `src/app.module.ts`**

```typescript
import { Module } from "@nestjs/common";
import { ProductModule } from "./modules/product/product.module";
import { OrderModule } from "./modules/order/order.module";
import { ConfigModule } from "@nestjs/config";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ProductModule,
    OrderModule,
  ],
  controllers: [],
})
export class AppModule {}
```

**File: `src/modules/order/order.module.ts`**

```typescript
import { Module } from "@nestjs/common";
import { OrderController } from "./order.controller";
import { HttpModule } from "@nestjs/axios";

@Module({
  imports: [HttpModule],
  controllers: [OrderController],
})
export class OrderModule {}
```

**File: `src/modules/product/product.module.ts`**

```typescript
import { Module } from "@nestjs/common";
import { ProductController } from "./product.controller";
import { HttpModule } from "@nestjs/axios";

@Module({
  imports: [HttpModule],
  controllers: [ProductController],
})
export class ProductModule {}
```

Tidak ada model, repository, atau Kafka client di gateway karena memang bukan itu tugasnya.

## 5.8 Contoh proxy untuk produk

Snippet ini cukup untuk menunjukkan pola dasarnya: baca base URL dari env, lalu forward request ke Product Service.

**File: `src/modules/product/product.controller.ts`**

```typescript
import { Body, Controller, Get, Param, Post } from "@nestjs/common";
import { HttpService } from "@nestjs/axios";
import { ConfigService } from "@nestjs/config";
import { firstValueFrom } from "rxjs";

@Controller("api/products")
export class ProductController {
  constructor(
    private readonly http: HttpService,
    private readonly config: ConfigService,
  ) {}

  @Get()
  async findAll() {
    const baseUrl = this.config.get<string>("PRODUCT_SERVICE_URL");
    const response = await firstValueFrom(
      this.http.get(`${baseUrl}/api/products`),
    );
    return response.data;
  }

  @Get(":id")
  async findOne(@Param("id") id: string) {
    const baseUrl = this.config.get<string>("PRODUCT_SERVICE_URL");
    const response = await firstValueFrom(
      this.http.get(`${baseUrl}/api/products/${id}`),
    );
    return response.data;
  }

  @Post()
  async create(@Body() body: Record<string, unknown>) {
    const baseUrl = this.config.get<string>("PRODUCT_SERVICE_URL");
    const response = await firstValueFrom(
      this.http.post(`${baseUrl}/api/products`, body),
    );
    return response.data;
  }
}
```

Pola untuk `OrderController` sama: ganti base URL dan path downstream-nya.

**File: `src/modules/order/order.controller.ts`**

```typescript
import { Body, Controller, Get, Post } from "@nestjs/common";
import { HttpService } from "@nestjs/axios";
import { ConfigService } from "@nestjs/config";
import { firstValueFrom } from "rxjs";

@Controller("api/orders")
export class OrderController {
  constructor(
    private readonly http: HttpService,
    private readonly config: ConfigService,
  ) {}

  @Get()
  async findAll() {
    const baseUrl = this.config.get<string>("ORDER_SERVICE_URL");
    const response = await firstValueFrom(
      this.http.get(`${baseUrl}/api/orders`),
    );
    return response.data;
  }

  @Post()
  async create(@Body() body: Record<string, unknown>) {
    const baseUrl = this.config.get<string>("ORDER_SERVICE_URL");
    const response = await firstValueFrom(
      this.http.post(`${baseUrl}/api/orders`, body),
    );
    return response.data;
  }
}
```

## 5.9 Hal minimum yang perlu diverifikasi

Setelah gateway hidup, cek tiga hal ini:

1. `GET /api/products` lewat port gateway mengembalikan daftar produk.
2. `POST /api/orders` lewat gateway tetap memicu alur gRPC dan Kafka di service belakang.
3. Tidak ada logic bisnis baru yang pindah ke gateway.

Kalau ketiganya benar, berarti gateway sudah melakukan tugasnya dengan benar: menyederhanakan entry point tanpa mengambil alih tanggung jawab service lain.

## Hasil hari ini

- client sekarang cukup mengenal satu entry point HTTP
- `api-gateway` sudah bisa meneruskan request produk dan order
- batas antara gateway dan service bisnis tetap jelas

➡️ Lanjut ke **[Hari 6 — Docker dan Orkestrasi](./hari-6-docker.md)**
