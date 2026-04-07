---
title: "Hari 1 — Setup Workspace, Shared Proto, dan Fondasi Project"
sidebar_position: 1
---

# Hari 1 — Setup Workspace, Shared Proto, dan Fondasi Project

Hari pertama dipakai untuk menyiapkan kerangka yang benar. Di microservice, struktur awal sangat penting karena kesalahan di sini akan terasa di semua langkah berikutnya.

---

## 1.1 Membuat workspace lokal

```bash
mkdir microservices-nest
cd microservices-nest

mkdir proto-definitions
mkdir product-service
mkdir order-service
mkdir api-gateway
```

---

## 1.2 Inisialisasi repo proto-definitions

Repository ini hanya menyimpan kontrak `.proto`. Pada contoh ini kita buat dua file: `product.proto` untuk RPC terkait produk, dan `order.proto` bila kelak order juga ingin expose gRPC.

```bash
cd proto-definitions
git init
mkdir -p product order
```

**File: `proto-definitions/product/product.proto`**

```protobuf
syntax = "proto3";

package product;

option go_package = "product";
option java_multiple_files = true;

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

**File: `proto-definitions/order/order.proto`**

```protobuf
syntax = "proto3";

package order;

option go_package = "order";

service OrderService {
  rpc GetOrder (GetOrderRequest) returns (GetOrderResponse);
}

message GetOrderRequest {
  int32 orderId = 1;
}

message GetOrderResponse {
  int32 id = 1;
  int32 productId = 2;
  int32 quantity = 3;
  double totalPrice = 4;
  string status = 5;
}
```

---

## 1.3 Kenapa Git submodules dipakai di sini

Git submodules bukan keharusan mutlak, tetapi untuk studi kasus ini submodule sangat masuk akal karena Anda memang ingin mempelajari project terpisah tanpa monorepo, sambil tetap berbagi contract proto yang sama.

Jadi di panduan ini submodule dianggap penting, walaupun pada project nyata beberapa tim memilih package registry internal atau codegen pipeline terpusat.

---

## Hasil hari ini

Di akhir Hari 1, Anda memiliki:

- Struktur folder workspace `microservices-nest/`
- Repository `proto-definitions` dengan file `.proto` untuk Product dan Order
- Pemahaman mengapa shared contract penting dalam arsitektur microservice

---

➡️ Lanjut ke **[Hari 2 — Product Service](./hari-2-product-service.md)**
