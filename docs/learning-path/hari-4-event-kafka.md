---
title: "Hari 4 — Event dengan Kafka"
sidebar_position: 4
---

# Hari 4 — Event dengan Kafka

Setelah komunikasi sinkron via gRPC berjalan, kita bisa menambahkan komunikasi asinkron. Tujuannya bukan mengganti gRPC, tetapi menangani side effect yang tidak perlu memblokir response ke client.

## 4.1 Tujuan Hari Ini

- publish event `order.created` dari `order-service`
- consume event itu di `product-service`
- mengurangi stok setelah order dikonfirmasi

## 4.2 Kapan gRPC saja tidak cukup

Pada Hari 3, Order Service sudah bisa:

- mengecek stok
- mengambil detail produk
- menghitung total harga
- menyimpan order

Tetapi masih ada satu konsekuensi lanjutan: stok produk perlu dikurangi.

Konsekuensi seperti ini cocok dijadikan event karena client tidak perlu menunggu seluruh proses internal selesai untuk menerima respons order. Order cukup dikonfirmasi dulu, lalu service lain menangani side effect setelahnya.

## 4.3 Cara berpikir sederhana: gRPC vs Kafka

Pakai aturan praktis ini:

- gRPC dipakai ketika service A butuh jawaban langsung dari service B
- Kafka dipakai ketika service A hanya ingin memberi tahu bahwa sesuatu sudah terjadi

Dalam alur order:

- `CheckStock` dan `GetProduct` tetap sinkron via gRPC
- `order.created` dikirim sebagai event async setelah order tersimpan

Jadi Kafka di sini adalah pelengkap, bukan pengganti.

## 4.4 Menambahkan Kafka producer di `order-service`

Baru di tahap ini dependency Kafka dipasang, karena baru sekarang ada use case yang jelas.

```bash
cd ../order-service
npm install kafkajs
```

Tambahkan env minimum untuk Kafka agar snippet config berikut punya sumber nilai yang jelas.

**File: `order-service/.env`**

```env
PORT=3002
PRODUCT_GRPC_URL=localhost:50051
KAFKA_BROKERS=localhost:9092
DB_HOST=localhost
DB_PORT=5432
DB_NAME=order_db
DB_USER=postgres
DB_PASSWORD=secret
```

**File: `src/modules/order/order.module.ts`**

```typescript
import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { SequelizeModule } from '@nestjs/sequelize';
import { join } from 'path';
import { Order } from './order.model';
import { OrderController } from './order.controller';
import { OrderService } from './order.service';

@Module({
  imports: [
    ConfigModule,
    SequelizeModule.forFeature([Order]),
    ClientsModule.registerAsync([
      {
        name: 'PRODUCT_PACKAGE',
        imports: [ConfigModule],
        inject: [ConfigService],
        useFactory: (config: ConfigService) => ({
          transport: Transport.GRPC,
          options: {
            package: 'product',
            protoPath: join(process.cwd(), 'proto/product/product.proto'),
            url: config.get('PRODUCT_GRPC_URL'),
          },
        }),
      },
      {
        name: 'ORDER_KAFKA',
        imports: [ConfigModule],
        inject: [ConfigService],
        useFactory: (config: ConfigService) => ({
          transport: Transport.KAFKA,
          options: {
            client: {
              clientId: 'order-service',
              brokers: (config.get('KAFKA_BROKERS') || 'localhost:9092').split(','),
            },
            producerOnlyMode: true,
          },
        }),
      },
    ]),
  ],
  controllers: [OrderController],
  providers: [OrderService],
})
export class OrderModule {}
```

Lalu emit event setelah order berhasil dibuat.

**File: `src/modules/order/order.service.ts`**

```typescript
import { Inject, Injectable, OnModuleInit, BadRequestException } from '@nestjs/common';
import { ClientGrpc, ClientKafka } from '@nestjs/microservices';
import { InjectModel } from '@nestjs/sequelize';
import { lastValueFrom } from 'rxjs';
import { Order } from './order.model';
import type { Status } from './order.enum';

interface ProductGrpcService {
  CheckStock(data: { productId: number; quantity: number }): any;
  GetProduct(data: { productId: number }): any;
}

@Injectable()
export class OrderService implements OnModuleInit {
  private productGrpcService: ProductGrpcService;

  constructor(
    @InjectModel(Order) private readonly orderModel: typeof Order,
    @Inject('PRODUCT_PACKAGE') private readonly productGrpcClient: ClientGrpc,
    @Inject('ORDER_KAFKA') private readonly kafkaClient: ClientKafka,
  ) {}

  async onModuleInit() {
    this.productGrpcService =
      this.productGrpcClient.getService<ProductGrpcService>('ProductService');
    await this.kafkaClient.connect();
  }

  findAll() {
    return this.orderModel.findAll({ order: [['id', 'ASC']] });
  }

  async create(payload: { productId: number; quantity: number }) {
    const stockCheck = await lastValueFrom(
      this.productGrpcService.CheckStock(payload),
    );

    if (!stockCheck.available) {
      throw new BadRequestException(stockCheck.message);
    }

    const product = await lastValueFrom(
      this.productGrpcService.GetProduct({ productId: payload.productId }),
    );

    const status: Status = 'approved';

    const order = await this.orderModel.create({
      productId: payload.productId,
      quantity: payload.quantity,
      totalPrice: Number(product.price) * payload.quantity,
      status,
    });

    this.kafkaClient.emit('order.created', {
      orderId: order.id,
      productId: order.productId,
      quantity: order.quantity,
      totalPrice: Number(order.totalPrice),
      status: order.status,
    });

    return order;
  }
}
```

## 4.5 Menambahkan Kafka consumer di `product-service`

Sekarang Product Service mendengarkan event tersebut dan mengurangi stok.

```bash
cd ../product-service
npm install kafkajs
```

Tambahkan env yang sesuai di Product Service:

**File: `product-service/.env`**

```env
PORT=3001
GRPC_URL=0.0.0.0:50051
KAFKA_BROKERS=localhost:9092
DB_HOST=localhost
DB_PORT=5432
DB_NAME=product_db
DB_USER=postgres
DB_PASSWORD=secret
```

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

Method `decreaseStock` sekarang memang diperlukan.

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

Controller Kafka juga harus didaftarkan ke module supaya Nest benar-benar memuat handler event-nya.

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

## 4.6 Menjalankan beberapa transport di Product Service

Karena Product Service sekarang punya HTTP, gRPC, dan Kafka consumer, bootstrap-nya menampung lebih dari satu transport.

Contoh ringkasnya seperti ini:

**File: `src/main.ts`**

```typescript
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { Transport } from '@nestjs/microservices';
import { FastifyAdapter, NestFastifyApplication } from '@nestjs/platform-fastify';
import { join } from 'path';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter(),
  );

  app.connectMicroservice({
    transport: Transport.GRPC,
    options: {
      package: 'product',
      protoPath: join(process.cwd(), 'proto/product/product.proto'),
      url: process.env.GRPC_URL || '0.0.0.0:50051',
    },
  });

  app.connectMicroservice({
    transport: Transport.KAFKA,
    options: {
      client: {
        clientId: 'product-service',
        brokers: (process.env.KAFKA_BROKERS || 'localhost:9092').split(','),
      },
      consumer: {
        groupId: 'product-service-consumer',
      },
    },
  });

  app.setGlobalPrefix('api');
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));

  await app.startAllMicroservices();
  await app.listen(Number(process.env.PORT || 3001), '0.0.0.0');
}

bootstrap();
```

Yang penting untuk dipahami bukan detail syntax-nya, tetapi bahwa satu service bisa punya beberapa interface:

- HTTP untuk client eksternal
- gRPC untuk request sinkron antar-service
- Kafka untuk event async

Begitu melihatnya sebagai tiga pintu masuk berbeda, arsitektur ini biasanya terasa jauh lebih sederhana.

## 4.7 Hasil akhir alur order

Setelah empat hari pertama, alurnya menjadi:

1. client memanggil HTTP `POST /orders`
2. Order Service memanggil Product Service via gRPC
3. order tersimpan jika stok valid
4. Order Service publish `order.created`
5. Product Service consume event dan mengurangi stok

Ini lebih ringan dipelajari karena tiap lapisan muncul saat memang dibutuhkan.

## Hasil hari ini

- Anda sudah melihat perbedaan komunikasi sinkron dan asinkron
- `order-service` menerbitkan event `order.created`
- `product-service` memproses event itu untuk mengurangi stok

➡️ Lanjut ke **[Hari 5 — API Gateway](./hari-5-api-gateway.md)**
