---
title: "Hari 4 — API Gateway NestJS + Fastify"
sidebar_position: 4
---

# Hari 4 — API Gateway NestJS + Fastify

Gateway di sini sengaja dibuat sederhana: fokus utamanya adalah routing dan proxy ke service downstream. Untuk project belajar satu minggu, ini jauh lebih mudah dipahami dibanding langsung menambah auth, rate limiting, dan observability yang kompleks.

---

## 4.1 Setup dependency

```bash
cd ../api-gateway

npx @nestjs/cli new . --package-manager npm

npm install @nestjs/config @nestjs/axios @nestjs/platform-fastify

git init
```

---

## 4.2 Environment variables

File: `.env`

```env
PORT=8080
PRODUCT_SERVICE_URL=http://product-service:3001
ORDER_SERVICE_URL=http://order-service:3002
```

---

## 4.3 Service proxy generik

**File: `src/proxy/proxy.service.ts`**

```typescript
import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class ProxyService {
  constructor(private readonly httpService: HttpService) {}

  async forward(
    method: string,
    url: string,
    body?: unknown,
    headers: Record<string, string> = {},
    params?: Record<string, any>,
  ) {
    const response = await firstValueFrom(
      this.httpService.request({
        method: method as any,
        url,
        data: body,
        params,
        headers,
      }),
    );
    return response.data;
  }
}
```

---

## 4.4 Controller gateway untuk product dan order

**File: `src/proxy/proxy.controller.ts`**

```typescript
import { All, Body, Controller, Headers, Param, Query, Req } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ProxyService } from './proxy.service';

@Controller('api')
export class ProxyController {
  constructor(
    private readonly proxyService: ProxyService,
    private readonly configService: ConfigService,
  ) {}

  @All('products')
  handleProductsRoot(@Req() req: any, @Body() body: any, @Headers() headers: any, @Query() query: any) {
    const base = this.configService.get('PRODUCT_SERVICE_URL');
    return this.proxyService.forward(req.method, `${base}/api/products`, body, headers, query);
  }

  @All('products/:id')
  handleProductsById(@Req() req: any, @Param('id') id: string, @Body() body: any, @Headers() headers: any, @Query() query: any) {
    const base = this.configService.get('PRODUCT_SERVICE_URL');
    return this.proxyService.forward(req.method, `${base}/api/products/${id}`, body, headers, query);
  }

  @All('orders')
  handleOrdersRoot(@Req() req: any, @Body() body: any, @Headers() headers: any, @Query() query: any) {
    const base = this.configService.get('ORDER_SERVICE_URL');
    return this.proxyService.forward(req.method, `${base}/api/orders`, body, headers, query);
  }

  @All('orders/:id')
  handleOrdersById(@Req() req: any, @Param('id') id: string, @Body() body: any, @Headers() headers: any, @Query() query: any) {
    const base = this.configService.get('ORDER_SERVICE_URL');
    return this.proxyService.forward(req.method, `${base}/api/orders/${id}`, body, headers, query);
  }
}
```

---

## 4.5 Module dan bootstrap gateway

**File: `src/app.module.ts`**

```typescript
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { HttpModule } from '@nestjs/axios';
import { ProxyController } from './proxy/proxy.controller';
import { ProxyService } from './proxy/proxy.service';

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true }), HttpModule],
  controllers: [ProxyController],
  providers: [ProxyService],
})
export class AppModule {}
```

**File: `src/main.ts`**

```typescript
import { NestFactory } from '@nestjs/core';
import { FastifyAdapter, NestFastifyApplication } from '@nestjs/platform-fastify';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter(),
  );

  await app.listen(Number(process.env.PORT || 8080), '0.0.0.0');
}

bootstrap();
```

Pada tahap ini, client cukup memanggil gateway. Misalnya `POST /api/products` atau `POST /api/orders` pada port **8080**.

---

## Hasil hari ini

- API Gateway berjalan di port 8080 sebagai single entry point
- Semua request diteruskan ke service yang sesuai
- Gateway tidak menyentuh database — hanya routing

---

➡️ Lanjut ke **[Hari 5 — Package.json & Build Scripts](./hari-5-api-gateway.md)**
