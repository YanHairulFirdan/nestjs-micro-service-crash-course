---
title: "Hari 1 — Product Service HTTP"
sidebar_position: 1
---

# Hari 1 — Product Service HTTP

Hari pertama sengaja dibuat sesederhana mungkin. Kita hanya membangun satu service, satu database, dan satu jalur komunikasi: HTTP.

## 1.1 Tujuan Hari Ini

- membuat project `product-service`
- menyiapkan model produk
- menulis service inti
- membuka endpoint HTTP untuk melihat dan menambah produk

## 1.2 Kenapa kita mulai dari sini

Sebelum membahas gRPC, Kafka, atau API Gateway, kita perlu punya satu service yang benar-benar dipahami alurnya. Dengan begitu, saat protokol baru muncul di hari berikutnya, Anda tahu komponen mana yang sedang diperluas.

## 1.3 Gambaran alur yang akan dibangun

Untuk hari ini, alurnya hanya ini:

1. client mengirim request HTTP
2. controller menerima request
3. service menjalankan logika
4. data produk disimpan ke database

Belum ada service lain. Belum ada event. Fokus kita hanya memahami bentuk dasar satu service NestJS.

## 1.4 Membuat project `product-service`

```bash
mkdir microservices-nest
cd microservices-nest

mkdir product-service
cd product-service

nest new . --package-manager npm
npm install @nestjs/config @nestjs/sequelize sequelize sequelize-typescript pg pg-hstore
npm install class-validator class-transformer
nest g module modules/product --no-spec
nest g controller modules/product --no-spec
nest g service modules/product --no-spec
```

Dependensi di atas sudah cukup untuk kebutuhan hari pertama:

- NestJS untuk HTTP API
- Sequelize untuk akses database Postgres
- `class-validator` untuk validasi request body

Untuk file Nest yang standar, pakai CLI global supaya struktur awalnya konsisten. File seperti `dto` dan `model` tetap kita tulis manual karena isinya spesifik ke kebutuhan Sequelize dan latihan hari ini.

## 1.5 Struktur direktori yang kita butuhkan

Tidak perlu terlalu banyak folder dulu. Struktur minimum seperti ini sudah cukup:

```text
product-service/
├── src/
│   ├── main.ts
│   ├── app.module.ts
│   └── modules/
│       └── product/
│           ├── dto/
│           │   └── create-product.dto.ts
│           ├── product.controller.ts
│           ├── product.model.ts
│           ├── product.module.ts
│           └── product.service.ts
└── .env
```

Dengan struktur kecil seperti ini, Anda bisa langsung melihat batas tanggung jawab setiap file:

- `model` untuk representasi tabel
- `service` untuk logika bisnis
- `controller` untuk HTTP endpoint

## 1.6 Menyiapkan environment variables

**File: `.env`**

```env
PORT=3001
DB_HOST=localhost
DB_PORT=5432
DB_NAME=product_db
DB_USER=postgres
DB_PASSWORD=secret
```

Pada tahap ini kita belum perlu variabel untuk gRPC atau Kafka. Simpan hanya yang benar-benar dipakai.

## 1.7 Membuat model produk

Model ini cukup menyimpan data yang dibutuhkan untuk latihan awal: nama, deskripsi, harga, dan stok.

**File: `src/modules/product/product.model.ts`**

```typescript
import { InferAttributes, InferCreationAttributes } from "sequelize";
import type { CreationOptional } from "sequelize";
import { Column, DataType, Model, Table } from "sequelize-typescript";

@Table({ tableName: "products" })
export class Product extends Model<
  InferAttributes<Product>,
  InferCreationAttributes<Product>
> {
  @Column({ primaryKey: true, autoIncrement: true, type: DataType.INTEGER })
  declare id: CreationOptional<number>;

  @Column({ allowNull: false, type: DataType.STRING })
  declare name: string;

  @Column({ allowNull: true, type: DataType.STRING })
  declare description: CreationOptional<string | null>;

  @Column({ allowNull: false, type: DataType.DECIMAL(14, 2) })
  declare price: number;

  @Column({ allowNull: false, defaultValue: 0, type: DataType.INTEGER })
  declare stock: number;
}
```

## 1.8 Menulis DTO dan service inti

Mulailah dari operasi yang paling mudah diverifikasi: membuat produk dan melihat daftar produk.

**File: `src/modules/product/dto/create-product.dto.ts`**

```typescript
import {
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from "class-validator";

export class CreateProductDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsNumber()
  @Min(1)
  price: number;

  @IsInt()
  @Min(0)
  stock: number;
}
```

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
}
```

Perhatikan bahwa kita belum menulis `checkStock` atau `decreaseStock`. Method itu baru relevan ketika service lain mulai bergantung pada Product Service.

## 1.9 Membuka endpoint HTTP

Sekarang kita expose logika tadi lewat controller biasa.

**File: `src/modules/product/product.controller.ts`**

```typescript
import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
} from "@nestjs/common";
import { ProductService } from "./product.service";
import { CreateProductDto } from "./dto/create-product.dto";

@Controller("products")
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @Get()
  findAll() {
    return this.productService.findAll();
  }

  @Get(":id")
  findOne(@Param("id", ParseIntPipe) id: number) {
    return this.productService.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateProductDto) {
    return this.productService.create(dto);
  }
}
```

HTTP endpoint ini cukup untuk membuktikan bahwa satu service sudah hidup dan bisa dipakai client.

## 1.10 Merakit module dan bootstrap

**File: `src/modules/product/product.module.ts`**

```typescript
import { Module } from "@nestjs/common";
import { ProductController } from "./product.controller";
import { ProductService } from "./product.service";
import { SequelizeModule } from "@nestjs/sequelize";
import { Product } from "./product.model";

@Module({
  imports: [SequelizeModule.forFeature([Product])],
  controllers: [ProductController],
  providers: [ProductService],
  exports: [ProductService],
})
export class ProductModule {}
```

**File: `src/app.module.ts`**

```typescript
import { Module } from "@nestjs/common";
import { AppController } from "./app.controller";
import { AppService } from "./app.service";
import { ProductModule } from "./modules/product/product.module";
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
    ProductModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
```

**File: `src/main.ts`**

```typescript
import { ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import {
  FastifyAdapter,
  NestFastifyApplication,
} from "@nestjs/platform-fastify";
import { AppModule } from "./app.module";

async function bootstrap() {
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter(),
  );

  app.setGlobalPrefix("api");
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));

  await app.listen(Number(process.env.PORT || 3001), "0.0.0.0");
}

bootstrap();
```

## 1.11 Cara mencoba hasilnya

Jalankan service, lalu kirim request sederhana:

```bash
curl -X POST http://localhost:3001/api/products \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Mechanical Keyboard",
    "description": "Layout 75 persen",
    "price": 1250000,
    "stock": 10
  }'
```

Lalu cek daftar produk:

```bash
curl http://localhost:3001/api/products
```

Jika dua request ini berhasil, berarti pondasi service pertama sudah benar.

## Hasil hari ini

- Anda punya satu `product-service` yang bisa dijalankan sendiri
- Produk bisa dibuat dan dibaca lewat HTTP
- Alur controller → service → database sudah terlihat jelas

➡️ Lanjut ke **[Hari 2 — Order Service dan Proto](./hari-2-order-service-proto.md)**
