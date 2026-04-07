---
title: "Hari 3 — Order Service dengan NestJS, Sequelize, gRPC Client, dan Kafka Producer"
sidebar_position: 3
---

# Hari 3 — Order Service dengan NestJS, Sequelize, gRPC Client, dan Kafka Producer

---

## 3.1 Setup dependency

```bash
cd ../order-service

npx @nestjs/cli new . --package-manager npm

npm install @nestjs/config @nestjs/sequelize sequelize sequelize-typescript pg pg-hstore

npm install @nestjs/microservices kafkajs

npm install class-validator class-transformer

git init
git submodule add ../proto-definitions proto
```

---

## 3.2 Environment variables

File: `.env`

```env
PORT=3002
KAFKA_BROKERS=kafka:9092
PRODUCT_GRPC_URL=product-service:50051
DB_HOST=postgres-order
DB_PORT=5432
DB_NAME=order_db
DB_USER=postgres
DB_PASSWORD=secret
```

---

## 3.3 Model order

**File: `src/modules/order/order.model.ts`**

```typescript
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
  declare status: string;
}
```

---

## 3.4 Register gRPC client dan Kafka client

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
              brokers: (config.get('KAFKA_BROKERS') || 'kafka:9092').split(','),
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

---

## 3.5 Service order

**File: `src/modules/order/order.service.ts`**

```typescript
import { Inject, Injectable, OnModuleInit, BadRequestException } from '@nestjs/common';
import { ClientGrpc, ClientKafka } from '@nestjs/microservices';
import { InjectModel } from '@nestjs/sequelize';
import { lastValueFrom } from 'rxjs';
import { Order } from './order.model';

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

  findOne(id: number) {
    return this.orderModel.findByPk(id);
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

    const order = await this.orderModel.create({
      productId: payload.productId,
      quantity: payload.quantity,
      totalPrice: Number(product.price) * payload.quantity,
      status: 'confirmed',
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

---

## 3.6 Controller order

**File: `src/modules/order/order.controller.ts`**

```typescript
import { Body, Controller, Get, Param, ParseIntPipe, Post } from '@nestjs/common';
import { IsInt, Min } from 'class-validator';
import { OrderService } from './order.service';

class CreateOrderDto {
  @IsInt()
  productId: number;

  @IsInt()
  @Min(1)
  quantity: number;
}

@Controller('orders')
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @Get()
  findAll() {
    return this.orderService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.orderService.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateOrderDto) {
    return this.orderService.create(dto);
  }
}
```

---

## 3.7 Bootstrap Order Service

**File: `src/main.ts`**

```typescript
import { NestFactory } from '@nestjs/core';
import { FastifyAdapter, NestFastifyApplication } from '@nestjs/platform-fastify';
import { ValidationPipe } from '@nestjs/common';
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

---

## Hasil hari ini

- Order Service terhubung ke Product Service via gRPC untuk validasi stok
- Order Service menerbitkan event `order.created` ke Kafka setelah order dibuat
- Database order terpisah dari database product

---

➡️ Lanjut ke **[Hari 4 — gRPC Server & Kafka](./hari-4-grpc-kafka.md)**
