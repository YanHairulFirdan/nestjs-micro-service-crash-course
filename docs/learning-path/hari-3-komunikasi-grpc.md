---
title: "Hari 3 — Komunikasi gRPC"
sidebar_position: 3
---

# Hari 3 — Komunikasi gRPC

Sekarang kita punya dua service dan satu kontrak bersama. Baru pada tahap ini gRPC masuk akal untuk diperkenalkan, karena Order Service memang perlu bertanya ke Product Service sebelum membuat order.

## 3.1 Tujuan Hari Ini

- membuka gRPC server di `product-service`
- menyiapkan gRPC client di `order-service`
- memakai `CheckStock` dan `GetProduct` sebelum order dibuat

## 3.2 Kenapa HTTP saja belum cukup

Order Service bisa menerima request HTTP dari client, tetapi ia tidak memiliki data produk sendiri. Saat order dibuat, setidaknya ada dua hal yang perlu dicek:

- apakah stok masih tersedia?
- berapa harga produk saat ini?

Kalau Order Service menebak sendiri dua hal itu, datanya akan cepat meleset. Karena itu, Order Service perlu meminta data langsung ke Product Service.

Di sinilah gRPC dipakai: bukan karena lebih keren dari HTTP, tetapi karena ada kebutuhan sinkron antar-service.

## 3.3 Membuka gRPC server di `product-service`

Tambahkan dependency yang memang baru relevan hari ini:

```bash
cd ../product-service
npm install @nestjs/microservices
```

Hari sebelumnya kita sudah membuat `proto/` tersedia di dalam service. Pastikan file ini benar-benar ada:

```text
product-service/proto/product/product.proto
order-service/proto/product/product.proto
```

Itulah alasan snippet hari ini bisa memakai `join(process.cwd(), 'proto/product/product.proto')`.

Lalu gunakan file proto yang sudah disiapkan kemarin.

**File: `src/modules/product/product.grpc.controller.ts`**

```typescript
import { Controller } from "@nestjs/common";
import { GrpcMethod } from "@nestjs/microservices";
import { ProductService } from "./product.service";

@Controller()
export class ProductGrpcController {
  constructor(private readonly productService: ProductService) {}

  @GrpcMethod("ProductService", "CheckStock")
  checkStock(data: { productId: number; quantity: number }) {
    return this.productService.checkStock(data.productId, data.quantity);
  }

  @GrpcMethod("ProductService", "GetProduct")
  async getProduct(data: { productId: number }) {
    const product = await this.productService.findOne(data.productId);
    return {
      id: product.id,
      name: product.name,
      price: Number(product.price),
      stock: product.stock,
    };
  }
}
```

Karena gRPC butuh method di level service, tambahkan dua method kecil berikut:

**File: `src/modules/product/product.service.ts`**

```typescript
import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectModel } from "@nestjs/sequelize";
import { Product } from "./product.model";
import { CreateProductDto } from "./dto/create-product.dto";

@Injectable()
export class ProductService {
  constructor(
    @InjectModel(Product) private readonly productModel: typeof Product,
  ) {}

  create(dto: CreateProductDto) {
    return this.productModel.create({ ...dto });
  }

  findAll() {
    return this.productModel.findAll({ order: [["id", "ASC"]] });
  }

  async findOne(id: number) {
    const product = await this.productModel.findByPk(id);
    if (!product) throw new NotFoundException("Produk tidak ditemukan");
    return product;
  }

  async checkStock(productId: number, quantity: number) {
    const product = await this.findOne(productId);
    return {
      available: product.stock >= quantity,
      message: product.stock >= quantity ? "Stok tersedia" : "Stok tidak cukup",
      currentStock: product.stock,
    };
  }
}
```

Bedanya dengan Hari 1: HTTP endpoint tetap ada, tetapi sekarang Product Service juga membuka pintu kedua untuk konsumsi internal.

## 3.4 Mendaftarkan gRPC controller ke module Product

Controller gRPC tidak akan aktif kalau belum didaftarkan ke `ProductModule`.

**File: `src/modules/product/product.module.ts`**

```typescript
import { Module } from "@nestjs/common";
import { SequelizeModule } from "@nestjs/sequelize";
import { Product } from "./product.model";
import { ProductController } from "./product.controller";
import { ProductGrpcController } from "./product.grpc.controller";
import { ProductService } from "./product.service";

@Module({
  imports: [SequelizeModule.forFeature([Product])],
  controllers: [ProductController, ProductGrpcController],
  providers: [ProductService],
  exports: [ProductService],
})
export class ProductModule {}
```

## 3.5 Menambahkan config minimum untuk gRPC

Tambahkan env yang memang dipakai hari ini.

**File: `product-service/.env`**

```env
PORT=3001
GRPC_URL=0.0.0.0:50051
DB_HOST=localhost
DB_PORT=5432
DB_NAME=product_db
DB_USER=postgres
DB_PASSWORD=secret
```

**File: `order-service/.env`**

```env
PORT=3002
PRODUCT_GRPC_URL=localhost:50051
DB_HOST=localhost
DB_PORT=5432
DB_NAME=order_db
DB_USER=postgres
DB_PASSWORD=secret
```

Untuk tahap belajar lokal, `localhost:50051` cukup jelas. Jika nanti dijalankan lewat Docker Compose, nilainya bisa diganti menjadi hostname service.

## 3.6 Menghubungkan proto ke bootstrap Product Service

Contoh bootstrap yang paling penting adalah menambahkan microservice gRPC tanpa menghilangkan HTTP server yang sudah ada.

**File: `src/main.ts`**

```typescript
import { ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { Transport } from "@nestjs/microservices";
import {
  FastifyAdapter,
  NestFastifyApplication,
} from "@nestjs/platform-fastify";
import { join } from "path";
import { AppModule } from "./app.module";

async function bootstrap() {
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter(),
  );

  app.connectMicroservice({
    transport: Transport.GRPC,
    options: {
      package: "product",
      protoPath: join(process.cwd(), "proto/product/product.proto"),
      url: process.env.GRPC_URL || "0.0.0.0:50051",
    },
  });

  app.setGlobalPrefix("api");
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));

  await app.startAllMicroservices();
  await app.listen(Number(process.env.PORT || 3001), "0.0.0.0");
}

bootstrap();
```

Kalau Anda memakai submodule atau salinan lokal untuk proto, sesuaikan `protoPath` dengan struktur project Anda.

## 3.7 Menyiapkan gRPC client di `order-service`

Sekarang pindah ke consumer.

```bash
cd ../order-service
npm install @nestjs/microservices
```

Di module Order, register gRPC client untuk Product Service.

**File: `src/modules/order/order.module.ts`**

```typescript
import { Module } from "@nestjs/common";
import { SequelizeModule } from "@nestjs/sequelize";
import { OrderController } from "./order.controller";
import { Order } from "./order.model";
import { OrderService } from "./order.service";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { ClientsModule, GrpcOptions, Transport } from "@nestjs/microservices";
import { join } from "path";

@Module({
  imports: [
    ConfigModule,
    SequelizeModule.forFeature([Order]),
    ClientsModule.registerAsync([
      {
        name: "PRODUCT_PACKAGE",
        imports: [ConfigModule],
        inject: [ConfigService],
        useFactory: (config: ConfigService): GrpcOptions => ({
          transport: Transport.GRPC,
          options: {
            package: "product",
            protoPath: join(process.cwd(), "proto/product/product.proto"),
            url: config.get("PRODUCT_GRPC"),
          },
        }),
      },
    ]),
  ],
  controllers: [OrderController],
  providers: [OrderService],
  exports: [OrderService],
})
export class OrderModule {}
```

## 3.8 Memakai `CheckStock` dan `GetProduct`

Sekarang alur order menjadi lebih realistis:

1. client memanggil `POST /orders`
2. Order Service memeriksa stok ke Product Service
3. Order Service mengambil detail produk
4. total harga dihitung dari data produk
5. order disimpan bila validasi lolos

**File: `src/modules/order/order.service.ts`**

```typescript
import {
  BadRequestException,
  Inject,
  Injectable,
  OnModuleInit,
} from "@nestjs/common";
import { InjectModel } from "@nestjs/sequelize";
import { Order } from "./order.model";
import { CreateOrderDto } from "./dto/create-order.dto";
import type { ClientGrpc } from "@nestjs/microservices";
import { lastValueFrom } from "rxjs";

interface CheckStockrResponse {
  available: boolean;
  currentStock: number;
  message: string;
}

interface GetProductResponse {
  id: number;
  name: string;
  price: number;
  stock: number;
}

interface ProductGrpcService {
  CheckStock(data: { productId: number; quantity: number }): any;
  GetProduct(data: { productId: number }): any;
}

@Injectable()
export class OrderService implements OnModuleInit {
  private productGrpcService: ProductGrpcService;

  constructor(
    @InjectModel(Order) private readonly orderModel: typeof Order,
    @Inject("PRODUCT_PACKAGE") private readonly productGrpcClient: ClientGrpc,
  ) {}

  onModuleInit() {
    this.productGrpcService =
      this.productGrpcClient.getService<ProductGrpcService>("ProductService");
  }

  findAll() {
    return this.orderModel.findAll();
  }

  async create(dto: CreateOrderDto) {
    const stockCheck: CheckStockrResponse = await lastValueFrom(
      this.productGrpcService.CheckStock({
        productId: dto.product_id,
        quantity: dto.quantity,
      }),
    );

    if (!stockCheck.availability) {
      throw new BadRequestException(stockCheck.message);
    }

    const product: GetProductResponse = await lastValueFrom(
      this.productGrpcService.GetProduct({ productId: dto.product_id }),
    );

    return this.orderModel.create({
      productId: dto.product_id,
      quantity: dto.quantity,
      totalPrice: Number(product.price) * dto.quantity,
      status: "approved",
    });
  }
}
```

Perubahan pentingnya bukan pada banyaknya kode, tetapi pada alasan bisnisnya: order tidak lagi menyimpan data dummy.

## 3.9 Apa yang belum kita lakukan

Pada titik ini, stok belum dikurangi. Itu sengaja.

Kalau pengurangan stok dilakukan langsung di tengah request sync yang sama, kita memang bisa menyelesaikan semuanya hari ini. Namun kita akan menahannya sampai besok supaya Anda melihat perbedaan peran:

- gRPC untuk request sinkron yang dibutuhkan segera
- event untuk side effect yang bisa diproses terpisah

## Hasil hari ini

- Product Service sekarang melayani HTTP dan gRPC
- Order Service memakai gRPC untuk validasi stok dan ambil data produk
- Alur create order sudah lebih realistis tanpa menambah event lebih awal

➡️ Lanjut ke **[Hari 4 — Event dengan Kafka](./hari-4-event-kafka.md)**
