---
title: "Hari 2 — Product Service dengan NestJS, Sequelize, HTTP, gRPC, dan Kafka Consumer"
sidebar_position: 2
---

# Hari 2 — Product Service dengan NestJS, Sequelize, HTTP, gRPC, dan Kafka Consumer

---

## 2.1 Membuat project NestJS

```bash
cd ../product-service

npx @nestjs/cli new . --package-manager npm

npm install @nestjs/config @nestjs/sequelize sequelize sequelize-typescript pg pg-hstore

npm install @nestjs/microservices kafkajs

npm install class-validator class-transformer

mkdir -p src/modules/product src/common

git init
git submodule add ../proto-definitions proto
```

---

## 2.2 Struktur direktori Product Service

```text
product-service/
├── src/
│   ├── main.ts
│   ├── app.module.ts
│   ├── common/
│   │   └── env.validation.ts
│   └── modules/
│       └── product/
│           ├── dto/
│           ├── product.controller.ts
│           ├── product.grpc.controller.ts
│           ├── product.kafka.controller.ts
│           ├── product.model.ts
│           ├── product.module.ts
│           └── product.service.ts
├── proto/        # submodule
├── Dockerfile
└── .env
```

---

## 2.3 Environment variables

File: `.env`

```env
PORT=3001
GRPC_URL=0.0.0.0:50051
KAFKA_BROKERS=kafka:9092
DB_HOST=postgres-product
DB_PORT=5432
DB_NAME=product_db
DB_USER=postgres
DB_PASSWORD=secret
```

---

## 2.4 Sequelize model

**File: `src/modules/product/product.model.ts`**

```typescript
import { Table, Column, Model, DataType } from 'sequelize-typescript';

@Table({ tableName: 'products' })
export class Product extends Model<Product> {
  @Column({ primaryKey: true, autoIncrement: true, type: DataType.INTEGER })
  declare id: number;

  @Column({ allowNull: false, type: DataType.STRING(150) })
  declare name: string;

  @Column({ allowNull: true, type: DataType.TEXT })
  declare description: string;

  @Column({ allowNull: false, type: DataType.DECIMAL(14, 2) })
  declare price: number;

  @Column({ allowNull: false, defaultValue: 0, type: DataType.INTEGER })
  declare stock: number;
}
```

---

## 2.5 DTO dan service inti

**File: `src/modules/product/dto/create-product.dto.ts`**

```typescript
import { IsInt, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';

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
import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Product } from './product.model';
import { CreateProductDto } from './dto/create-product.dto';

@Injectable()
export class ProductService {
  constructor(@InjectModel(Product) private readonly productModel: typeof Product) {}

  create(dto: CreateProductDto) {
    return this.productModel.create({ ...dto });
  }

  findAll() {
    return this.productModel.findAll({ order: [['id', 'ASC']] });
  }

  async findOne(id: number) {
    const product = await this.productModel.findByPk(id);
    if (!product) throw new NotFoundException('Produk tidak ditemukan');
    return product;
  }

  async checkStock(productId: number, quantity: number) {
    const product = await this.findOne(productId);
    return {
      available: product.stock >= quantity,
      message: product.stock >= quantity ? 'Stok tersedia' : 'Stok tidak cukup',
      currentStock: product.stock,
    };
  }

  async decreaseStock(productId: number, quantity: number) {
    const product = await this.findOne(productId);
    if (product.stock < quantity) {
      throw new BadRequestException('Stok tidak mencukupi');
    }
    product.stock = product.stock - quantity;
    await product.save();
    return product;
  }
}
```

---

## 2.6 HTTP controller

**File: `src/modules/product/product.controller.ts`**

```typescript
import { Body, Controller, Get, Param, ParseIntPipe, Post } from '@nestjs/common';
import { ProductService } from './product.service';
import { CreateProductDto } from './dto/create-product.dto';

@Controller('products')
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @Get()
  findAll() {
    return this.productService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.productService.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateProductDto) {
    return this.productService.create(dto);
  }
}
```

---

## 2.7 gRPC controller untuk Product Service

**File: `src/modules/product/product.grpc.controller.ts`**

```typescript
import { Controller } from '@nestjs/common';
import { GrpcMethod } from '@nestjs/microservices';
import { ProductService } from './product.service';

@Controller()
export class ProductGrpcController {
  constructor(private readonly productService: ProductService) {}

  @GrpcMethod('ProductService', 'CheckStock')
  checkStock(data: { productId: number; quantity: number }) {
    return this.productService.checkStock(data.productId, data.quantity);
  }

  @GrpcMethod('ProductService', 'GetProduct')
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

---

## 2.8 Kafka consumer di Product Service

**File: `src/modules/product/product.kafka.controller.ts`**

```typescript
import { Controller } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { ProductService } from './product.service';

@Controller()
export class ProductKafkaController {
  constructor(private readonly productService: ProductService) {}

  @EventPattern('order.created')
  async handleOrderCreated(
    @Payload() payload: { productId: number; quantity: number; orderId: number },
  ) {
    await this.productService.decreaseStock(payload.productId, payload.quantity);
  }
}
```

---

## 2.9 Module dan bootstrap Product Service

**File: `src/modules/product/product.module.ts`**

```typescript
import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { Product } from './product.model';
import { ProductController } from './product.controller';
import { ProductGrpcController } from './product.grpc.controller';
import { ProductKafkaController } from './product.kafka.controller';
import { ProductService } from './product.service';

@Module({
  imports: [SequelizeModule.forFeature([Product])],
  controllers: [ProductController, ProductGrpcController, ProductKafkaController],
  providers: [ProductService],
  exports: [ProductService],
})
export class ProductModule {}
```

**File: `src/app.module.ts`**

```typescript
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { SequelizeModule } from '@nestjs/sequelize';
import { ProductModule } from './modules/product/product.module';
import { Product } from './modules/product/product.model';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    SequelizeModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        dialect: 'postgres',
        host: config.get('DB_HOST'),
        port: Number(config.get('DB_PORT')),
        database: config.get('DB_NAME'),
        username: config.get('DB_USER'),
        password: config.get('DB_PASSWORD'),
        autoLoadModels: true,
        synchronize: true,
        models: [Product],
      }),
    }),
    ProductModule,
  ],
})
export class AppModule {}
```

**File: `src/main.ts`**

```typescript
import { NestFactory } from '@nestjs/core';
import { FastifyAdapter, NestFastifyApplication } from '@nestjs/platform-fastify';
import { AppModule } from './app.module';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { ValidationPipe } from '@nestjs/common';
import { join } from 'path';

async function bootstrap() {
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter(),
  );

  app.setGlobalPrefix('api');
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));

  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.GRPC,
    options: {
      package: 'product',
      protoPath: join(process.cwd(), 'proto/product/product.proto'),
      url: process.env.GRPC_URL || '0.0.0.0:50051',
    },
  });

  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.KAFKA,
    options: {
      client: {
        clientId: 'product-service',
        brokers: (process.env.KAFKA_BROKERS || 'kafka:9092').split(','),
      },
      consumer: { groupId: 'product-service-consumer' },
    },
  });

  await app.startAllMicroservices();
  await app.listen(Number(process.env.PORT || 3001), '0.0.0.0');
}

bootstrap();
```

Sampai titik ini **Product Service** sudah siap menerima request HTTP, panggilan gRPC, dan event Kafka.

---

## Hasil hari ini

- Product Service lengkap dengan HTTP API, gRPC server, dan Kafka consumer
- Database PostgreSQL terhubung via Sequelize
- Shared proto dari submodule sudah digunakan

---

➡️ Lanjut ke **[Hari 3 — Order Service](./hari-3-order-service.md)**
