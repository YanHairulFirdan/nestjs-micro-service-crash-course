---
title: "Hari 2 — Order Service dan Proto"
sidebar_position: 2
---

# Hari 2 — Order Service dan Proto

Hari kedua belum membahas banyak komunikasi. Fokusnya adalah menyiapkan service kedua dan memahami kenapa contract antar-service perlu eksplisit.

## 2.1 Tujuan Hari Ini

- membuat `order-service`
- mengenal struktur data order
- menyiapkan repository `proto-definitions`
- memahami kenapa `.proto` disimpan terpisah

## 2.2 Posisi kita setelah Hari 1

Sekarang kita sudah punya satu Product Service yang bekerja via HTTP. Itu penting, karena hari ini kita tidak mulai dari nol. Kita hanya menambahkan satu service baru di sampingnya.

Target hari ini bukan langsung menghubungkan semuanya. Targetnya adalah menyiapkan pondasi agar besok komunikasi antar-service terasa masuk akal.

## 2.3 Membuat workspace yang lebih lengkap

Tambahkan folder yang belum kita butuhkan kemarin:

```bash
cd ../

mkdir proto-definitions
mkdir order-service
```

Dengan begitu workspace Anda akan terlihat seperti ini:

```text
microservices-nest/
├── product-service/
├── order-service/
└── proto-definitions/
```

Tiga folder ini cukup untuk dua hari pertama. Kita belum perlu API Gateway.

## 2.4 Membuat `order-service`

```bash
cd order-service

nest new . --package-manager npm
npm install @nestjs/config @nestjs/sequelize sequelize sequelize-typescript pg pg-hstore
npm install class-validator class-transformer
nest g module modules/order --no-spec
nest g controller modules/order --no-spec
nest g service modules/order --no-spec
```

Perhatikan bahwa dependency hari ini masih sederhana. Kita belum memasang Kafka client, dan gRPC belum dipakai di kode aplikasi.

Sama seperti Hari 1, file Nest yang umum kita generate lewat `nest` CLI. Yang tetap ditulis manual hanya file yang bentuknya sangat bergantung pada desain domain, seperti `dto` dan `model`.

## 2.5 Struktur direktori `order-service`

```text
order-service/
├── src/
│   ├── main.ts
│   ├── app.module.ts
│   └── modules/
│       └── order/
│           ├── order.enum.ts
│           ├── dto/
│           │   └── create-order.dto.ts
│           ├── order.controller.ts
│           ├── order.model.ts
│           ├── order.module.ts
│           └── order.service.ts
└── .env
```

Strukturnya sengaja meniru Product Service. Tujuannya agar Anda melihat pola yang sama, bukan mempelajari bentuk project baru dari nol.

## 2.6 Menyiapkan model order

Order cukup menyimpan data minimum berikut:

- `productId` untuk menunjuk produk yang dibeli
- `quantity` untuk jumlah item
- `totalPrice` untuk total harga saat order dibuat
- `status` untuk status order

Supaya status tidak di-hardcode di banyak tempat, kita definisikan dulu tipe status yang valid.

**File: `src/modules/order/order.enum.ts`**

```typescript
export type Status = 'pending' | 'approved' | 'cancelled';
```

**File: `src/modules/order/order.model.ts`**

```typescript
import type { Status } from './order.enum';
import { Table, Column, Model, DataType } from 'sequelize-typescript';

@Table({ tableName: 'orders' })
export class Order extends Model<Order> {
  @Column({ primaryKey: true, autoIncrement: true, type: DataType.INTEGER })
  declare id: number;

  @Column({ allowNull: false, type: DataType.INTEGER })
  declare productId: number;

  @Column({ allowNull: false, type: DataType.INTEGER })
  declare quantity: number;

  @Column({ allowNull: false, type: DataType.DECIMAL(14, 2) })
  declare totalPrice: number;

  @Column({ allowNull: false, type: DataType.STRING(30), defaultValue: 'pending' })
  declare status: Status;
}
```

Untuk sementara, `totalPrice` boleh diisi manual atau dengan nilai dummy. Besok baru kita hitung memakai data dari Product Service.

## 2.7 Menulis service dan controller paling dasar

Hari ini Order Service cukup bisa:

- menerima request membuat order
- menyimpan order ke database
- menampilkan daftar order

**File: `src/modules/order/dto/create-order.dto.ts`**

```typescript
import { IsInt, Min } from 'class-validator';

export class CreateOrderDto {
  @IsInt()
  productId: number;

  @IsInt()
  @Min(1)
  quantity: number;
}
```

**File: `src/modules/order/order.service.ts`**

```typescript
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Order } from './order.model';
import { CreateOrderDto } from './dto/create-order.dto';
import type { Status } from './order.enum';

@Injectable()
export class OrderService {
  constructor(@InjectModel(Order) private readonly orderModel: typeof Order) {}

  findAll() {
    return this.orderModel.findAll({ order: [['id', 'ASC']] });
  }

  create(dto: CreateOrderDto) {
    const status: Status = 'pending';

    return this.orderModel.create({
      productId: dto.productId,
      quantity: dto.quantity,
      totalPrice: 0,
      status,
    });
  }
}
```

**File: `src/modules/order/order.controller.ts`**

```typescript
import { Body, Controller, Get, Post } from '@nestjs/common';
import { OrderService } from './order.service';
import { CreateOrderDto } from './dto/create-order.dto';

@Controller('orders')
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @Get()
  findAll() {
    return this.orderService.findAll();
  }

  @Post()
  create(@Body() dto: CreateOrderDto) {
    return this.orderService.create(dto);
  }
}
```

Status `pending` dipakai untuk menandai bahwa order baru saja dibuat dan belum masuk ke proses lanjutan.

## 2.8 Kenapa kita butuh `proto-definitions`

Begitu dua service mulai berbicara satu sama lain, kita butuh contract yang eksplisit. Contract itu menjawab pertanyaan seperti:

- method apa yang tersedia?
- request apa yang dikirim?
- response apa yang diterima?

Di panduan ini, contract itu disimpan dalam repository terpisah bernama `proto-definitions`.

Alasan utamanya:

- contract bisa dibahas tanpa membuka implementasi service
- Product dan Order memakai definisi yang sama
- perubahan contract lebih mudah dilacak

## 2.9 Membuat repository `proto-definitions`

```bash
cd ../
mkdir proto-definitions
cd proto-definitions

git init
git branch -M main
mkdir -p product
```

Setelah itu, buat repository kosong bernama `proto-definitions` di GitHub, lalu hubungkan folder lokal ini ke remote tersebut:

```bash
git remote add origin git@github.com:USERNAME/proto-definitions.git
```

Untuk tahap ini, satu file proto untuk Product Service sudah cukup.

**File: `proto-definitions/product/product.proto`**

```protobuf
syntax = "proto3";

package product;

service ProductService {
  rpc CheckStock (CheckStockRequest) returns (CheckStockResponse);
  rpc GetProduct (GetProductRequest) returns (GetProductResponse);
}

message CheckStockRequest {
  int32 productId = 1;
  int32 quantity = 2;
}

message CheckStockResponse {
  bool available = 1;
  string message = 2;
  int32 currentStock = 3;
}

message GetProductRequest {
  int32 productId = 1;
}

message GetProductResponse {
  int32 id = 1;
  string name = 2;
  double price = 3;
  int32 stock = 4;
}
```

Hari ini kita belum menghubungkan file ini ke aplikasi. Cukup pahami dulu bahwa contract sudah disiapkan sebelum dipakai.

Begitu file proto sudah dibuat, commit dan push ke GitHub supaya dua service nanti mengambil contract dari sumber online yang sama:

```bash
git add .
git commit -m "feat: add product service contract"
git push -u origin main
```

## 2.10 Kenapa `.proto` tidak disimpan di salah satu service saja

Kalau file proto hanya disimpan di `product-service`, maka `order-service` harus menyalin atau mengambil definisi dari sana. Itu cepat membuat contract dan implementasi bercampur.

Repository terpisah membuat batasnya lebih jelas:

- `product-service` bertanggung jawab pada implementasi
- `order-service` bertanggung jawab pada konsumsi
- `proto-definitions` bertanggung jawab pada contract

Pemisahan ini mungkin terasa lebih formal, tetapi justru membantu saat jumlah service mulai bertambah.

## 2.11 Membuat folder `proto/` tersedia di tiap service

Mulai Hari 3, snippet akan memakai path seperti `proto/product/product.proto` dari dalam masing-masing service. Jadi sebelum lanjut, buat folder itu tersedia dengan cara yang konsisten.

Untuk panduan ini, pakai pendekatan yang lebih realistis: kedua service mengambil contract dari repository GitHub yang sama.

```bash
cd ../product-service
git submodule add git@github.com:USERNAME/proto-definitions.git proto

cd ../order-service
git submodule add git@github.com:USERNAME/proto-definitions.git proto
```

Kalau repository GitHub Anda memakai URL HTTPS, perintahnya bisa seperti ini:

```bash
git submodule add https://github.com/USERNAME/proto-definitions.git proto
```

Dengan pola ini, setiap perubahan contract bisa di-push sekali ke `proto-definitions`, lalu `product-service` dan `order-service` tinggal menarik commit submodule terbaru. Itu lebih dekat dengan workflow tim nyata dibanding mengambil submodule langsung dari folder lokal.

Yang penting, struktur akhirnya cocok dengan snippet berikut:

```text
product-service/
└── proto/
    └── product/
        └── product.proto

order-service/
└── proto/
    └── product/
        └── product.proto
```

Dengan begitu, pada Hari 3 kita bisa langsung memakai `join(process.cwd(), 'proto/product/product.proto')` tanpa lompatan konteks.

## 2.12 Menyiapkan bootstrap minimal Order Service

Agar klaim "dua service yang sama-sama bisa dijalankan" benar-benar masuk akal, Nest masih butuh registrasi module yang memuat controller order dan koneksi Sequelize.

**File: `.env`**

```env
PORT=3002
DB_HOST=localhost
DB_PORT=5432
DB_NAME=order_db
DB_USER=postgres
DB_PASSWORD=secret
```

**File: `src/main.ts`**

```typescript
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { FastifyAdapter, NestFastifyApplication } from '@nestjs/platform-fastify';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter(),
  );

  app.setGlobalPrefix('api');
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));

  await app.listen(Number(process.env.PORT || 3002), '0.0.0.0');
}

bootstrap();
```

**File: `src/modules/order/order.module.ts`**

```typescript
import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { OrderController } from './order.controller';
import { Order } from './order.model';
import { OrderService } from './order.service';

@Module({
  imports: [SequelizeModule.forFeature([Order])],
  controllers: [OrderController],
  providers: [OrderService],
  exports: [OrderService],
})
export class OrderModule {}
```

**File: `src/app.module.ts`**

```typescript
import { Module } from "@nestjs/common";
import { AppController } from "./app.controller";
import { AppService } from "./app.service";
import { OrderModule } from "./modules/order/order.module";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { SequelizeModule } from "@nestjs/sequelize";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    SequelizeModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        console.log("DB HOST:  " + config.get("DB_HOST"));
        console.log("DB HOST process:  " + process.env.DB_HOST);
        return {
          dialect: "postgres",
          host: String(config.get("DB_HOST")),
          port: Number(config.get("DB_PORT")),
          database: String(config.get("DB_NAME")),
          username: String(config.get("DB_USER")),
          password: String(config.get("DB_PASSWORD")),
          autoLoadModels: true,
          synchronize: true,
        };
      },
    }),
    OrderModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
```

Sampai di sini, Anda punya dua service yang sama-sama bisa dijalankan. Besok kita sambungkan secara sinkron.

## Hasil hari ini

- Anda punya `order-service` dengan struktur yang familiar
- Data order sudah bisa disimpan tanpa komunikasi lintas service
- Repository `proto-definitions` sudah siap sebagai contract bersama

➡️ Lanjut ke **[Hari 3 — Komunikasi gRPC](./hari-3-komunikasi-grpc.md)**
