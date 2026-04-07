# Pengenalan: Panduan Microservice NestJS 7 Hari

## Tentang panduan ini

Dokumen ini disusun untuk membantu Anda mempelajari arsitektur microservice sederhana berbasis NestJS secara berurutan selama satu minggu. Seluruh materi dibangun sebagai satu rangkaian yang saling terhubung, sehingga hasil akhirnya bukan sekadar kumpulan potongan kode, tetapi sebuah sistem mini yang benar-benar masuk akal untuk dipelajari, dijalankan, dan dikembangkan lagi.

> **Catatan penting:** Requirement menyebut Fiber, tetapi Fiber adalah framework Go. Pada versi NestJS ini, gateway HTTP menggunakan adapter **Fastify** agar tetap ringan, cepat, dan paling mendekati semangat penggunaan Fiber pada stack Node/NestJS.

---

## Stack teknologi

| Komponen | Pilihan pada panduan ini |
|---|---|
| Bahasa | TypeScript |
| Framework utama | NestJS |
| HTTP adapter | Fastify |
| ORM | Sequelize + sequelize-typescript |
| Komunikasi sinkron | gRPC + Protobuf |
| Komunikasi asinkron | Kafka |
| Gateway | Repository terpisah |
| Struktur repo | Tanpa monorepo |
| Orkestrasi | Docker Compose |
| Shared contract | Repository proto + Git submodules |

---

## Target hasil akhir

- **Product Service** menyediakan HTTP API untuk CRUD produk, gRPC server untuk validasi stok, dan Kafka consumer untuk mengurangi stok ketika order dikonfirmasi.
- **Order Service** menyediakan HTTP API untuk membuat order, gRPC client ke Product Service, serta Kafka producer untuk menerbitkan event order.
- **API Gateway** menjadi satu entry point publik dan meneruskan request ke service downstream.
- Semua komponen berjalan lewat **Docker Compose**, dengan struktur multi-repository tanpa monorepo.

---

## Peta belajar 7 hari

| Hari | Fokus | Output utama |
|---|---|---|
| Hari 1 | Arsitektur, setup repo, proto repository | Workspace multi-repo siap |
| Hari 2 | Product Service dengan NestJS + Sequelize | CRUD produk + database |
| Hari 3 | Order Service + gRPC client | Order bisa validasi stok |
| Hari 4 | gRPC server product + Kafka | Order event mengurangi stok |
| Hari 5 | API Gateway NestJS + Fastify | Single entry point |
| Hari 6 | Docker Compose + Git Submodules | Semua service jalan bersama |
| Hari 7 | Integrasi, test, troubleshooting | Sistem end-to-end siap diuji |

---

## Arsitektur sistem

Alur komunikasinya sengaja dibuat sederhana tetapi realistis. Client hanya memanggil API Gateway. Gateway meneruskan request HTTP ke Product Service atau Order Service. Ketika Order Service menerima permintaan membuat order, ia memanggil Product Service via gRPC untuk mengecek stok dan mengambil harga produk. Setelah order tersimpan, Order Service menerbitkan event ke Kafka. Product Service mengonsumsi event itu untuk mengurangi stok.

```
Client HTTP
    |
    v
API Gateway (NestJS + Fastify) :8080
    |-----------------------------> Product Service HTTP :3001
    |                                   |-- gRPC server :50051
    |
    |-----------------------------> Order Service HTTP :3002
                                        |-- gRPC client -> Product Service :50051
                                        |-- Kafka producer -> topic: order.created

Kafka broker
    ^
    |
Product Service Kafka consumer <- topic: order.created
```

---

## Struktur repository

```
microservices-nest/
├── proto-definitions/     # repo terpisah untuk file .proto
├── product-service/       # repo NestJS service produk
│   └── proto/             # git submodule -> proto-definitions
├── order-service/         # repo NestJS service order
│   └── proto/             # git submodule -> proto-definitions
├── api-gateway/           # repo NestJS gateway
└── docker-compose.yml     # orkestrasi lokal
```

> **Kenapa proto dipisah?** Karena kontrak gRPC sebaiknya dianggap sebagai _shared contract_. Dengan repo tersendiri, perubahan contract menjadi lebih jelas, versionable, dan bisa dipakai lintas service tanpa copy-paste manual.

---

## Prasyarat

- Node.js 20 atau 22 LTS
- npm atau pnpm (contoh panduan ini menggunakan npm)
- Docker dan Docker Compose
- `protoc` untuk generate TypeScript definitions jika ingin memisahkan step codegen
- Git untuk mengelola multi repository dan submodule

---

## Navigasi Dokumen

| File | Konten |
|---|---|
| `00-pengenalan.md` | Dokumen ini — gambaran umum & arsitektur |
| `01-instalasi.md` | Instalasi semua software yang dibutuhkan |
| `02-hari1-setup.md` | Hari 1: Setup workspace & proto repository |
| `03-hari2-product-service.md` | Hari 2: Product Service (NestJS + Sequelize) |
| `04-hari3-order-service.md` | Hari 3: Order Service + gRPC client |
| `05-hari4-grpc-kafka.md` | Hari 4: gRPC server & Kafka integration |
| `06-hari5-api-gateway.md` | Hari 5: API Gateway (NestJS + Fastify) |
| `07-hari6-docker.md` | Hari 6: Dockerfile, Docker Compose & Git Submodules |
| `08-hari7-integrasi.md` | Hari 7: Integrasi, testing & troubleshooting |
| `09-glosarium.md` | Glosarium istilah teknis |
