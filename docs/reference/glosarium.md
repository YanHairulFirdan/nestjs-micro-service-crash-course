---
title: Glosarium
sidebar_position: 1
---

# Glosarium

Kumpulan istilah teknis yang digunakan dalam panduan ini, diurutkan secara alfabetis.

---

## A

**API Gateway**
Komponen yang menjadi satu-satunya pintu masuk (_single entry point_) dari luar sistem ke dalam jaringan microservice. Client tidak perlu mengetahui alamat masing-masing service — cukup memanggil gateway, yang kemudian meneruskan request ke service yang sesuai.

**AppModule**
Module utama NestJS yang menjadi akar dari seluruh dependency tree aplikasi. Semua module lain diimpor ke sini.

**async / await**
Sintaks JavaScript/TypeScript untuk menangani operasi asinkron (seperti query database atau request HTTP) secara lebih mudah dibaca dibanding callback atau `.then()`.

---

## B

**Broker (Kafka Broker)**
Server Kafka yang bertugas menerima, menyimpan, dan mendistribusikan pesan (_message_) antar producer dan consumer. Pada panduan ini, satu broker sudah cukup untuk kebutuhan lokal.

**Bootstrap**
Proses inisialisasi awal aplikasi NestJS, biasanya dilakukan di file `main.ts` dengan memanggil `NestFactory.create()` dan `app.listen()`.

---

## C

**Class Validator**
Library untuk memvalidasi DTO menggunakan dekorator TypeScript seperti `@IsString()`, `@IsInt()`, `@Min()`, dll. Digunakan bersama `ValidationPipe` di NestJS.

**Class Transformer**
Library pendamping class-validator untuk mengubah (_transform_) objek plain JavaScript menjadi instance class TypeScript dan sebaliknya.

**Consumer (Kafka Consumer)**
Proses yang berlangganan ke satu atau lebih Kafka topic dan memproses pesan yang masuk. Pada panduan ini, Product Service bertindak sebagai consumer untuk topic `order.created`.

**Consumer Group**
Kumpulan consumer Kafka yang bekerja bersama untuk memproses pesan dari sebuah topic. Setiap consumer group menjamin bahwa setiap pesan hanya diproses oleh satu anggota group.

**Controller**
Kelas NestJS yang bertugas menerima request HTTP (atau event microservice) dan mendelegasikannya ke service. Ditandai dengan dekorator `@Controller()`.

---

## D

**DTO (Data Transfer Object)**
Kelas TypeScript yang mendefinisikan bentuk data yang diterima atau dikembalikan oleh suatu endpoint. Digunakan untuk validasi input dan dokumentasi kontrak API.

**Docker**
Platform untuk menjalankan aplikasi dalam container yang terisolasi. Memastikan aplikasi berjalan konsisten di semua lingkungan (lokal, staging, production).

**Docker Compose**
Tool untuk mendefinisikan dan menjalankan multi-container Docker menggunakan satu file konfigurasi `docker-compose.yml`.

**Dockerfile**
File teks berisi instruksi untuk membangun Docker image sebuah aplikasi. Panduan ini menggunakan Dockerfile multi-stage untuk menghasilkan image yang lebih kecil dan efisien.

---

## E

**Event (Kafka Event)**
Pesan yang dikirim ke Kafka topic untuk memberi tahu sistem bahwa sesuatu telah terjadi. Berbeda dengan RPC yang membutuhkan respons, event bersifat _fire and forget_.

**EventPattern**
Dekorator NestJS (`@EventPattern('nama.event')`) yang menandai sebuah method sebagai handler untuk event Kafka tertentu.

---

## F

**Fastify**
Framework HTTP Node.js yang sangat cepat dan ringan, digunakan sebagai pengganti Express di panduan ini. NestJS mendukung Fastify melalui `@nestjs/platform-fastify`.

---

## G

**Git Submodule**
Fitur Git untuk menyertakan satu repository di dalam repository lain sebagai dependensi. Pada panduan ini, digunakan agar file `.proto` dari `proto-definitions` bisa dipakai oleh setiap service tanpa copy-paste.

**gRPC (gRPC Remote Procedure Call)**
Framework komunikasi antar service yang dikembangkan oleh Google. Menggunakan Protocol Buffers sebagai format serialisasi dan HTTP/2 sebagai transport. Cocok untuk komunikasi sinkron antar microservice karena performa tinggi dan kontrak yang ketat.

**GrpcMethod**
Dekorator NestJS (`@GrpcMethod('ServiceName', 'MethodName')`) yang menandai sebuah method sebagai handler untuk panggilan gRPC tertentu.

---

## I

**Injectable**
Dekorator NestJS (`@Injectable()`) yang menandai sebuah kelas sebagai provider yang bisa di-inject ke kelas lain melalui Dependency Injection.

**InjectModel**
Dekorator NestJS Sequelize (`@InjectModel(NamaModel)`) untuk menyuntikkan instance model Sequelize ke dalam service.

---

## K

**Kafka**
Platform streaming terdistribusi open-source yang digunakan untuk komunikasi asinkron antar service melalui sistem publish-subscribe. Sangat scalable dan tahan terhadap kegagalan.

**KafkaJS**
Library Node.js untuk berinteraksi dengan Apache Kafka. Digunakan oleh NestJS untuk koneksi producer dan consumer.

---

## M

**Message Broker**
Perantara yang memfasilitasi komunikasi asinkron antar aplikasi. Kafka adalah contoh message broker yang digunakan dalam panduan ini.

**Microservice**
Gaya arsitektur perangkat lunak di mana sebuah aplikasi dibangun sebagai kumpulan layanan kecil yang independen, masing-masing berjalan di prosesnya sendiri dan berkomunikasi melalui protokol ringan.

**Module (NestJS)**
Unit organisasi kode dalam NestJS. Setiap module mengenkapsulasi sekumpulan controller, provider, dan import yang terkait.

**Monorepo**
Pendekatan di mana semua service disimpan dalam satu repository besar. Panduan ini sengaja **tidak** menggunakan monorepo agar pelajar memahami tantangan multi-repository.

---

## N

**NestJS**
Framework Node.js yang terstruktur untuk membangun aplikasi server-side yang scalable dan maintainable, menggunakan TypeScript dan pola arsitektur yang terinspirasi dari Angular.

---

## O

**ORM (Object-Relational Mapper)**
Library yang memetakan objek TypeScript/JavaScript ke tabel database relasional. Sequelize adalah ORM yang digunakan dalam panduan ini.

---

## P

**Payload**
Data yang dikirimkan dalam sebuah request atau event. Dekorator `@Payload()` di NestJS digunakan untuk mengambil data dari pesan Kafka.

**Port Mapping**
Konfigurasi Docker yang memetakan port di dalam container ke port di mesin host. Contoh: `"3001:3001"` berarti port 3001 container dapat diakses melalui port 3001 di localhost.

**Producer (Kafka Producer)**
Proses yang mengirimkan pesan ke Kafka topic. Pada panduan ini, Order Service bertindak sebagai producer untuk topic `order.created`.

**Protobuf (Protocol Buffers)**
Format serialisasi data biner yang dikembangkan oleh Google. Lebih cepat dan lebih kecil dibanding JSON, digunakan sebagai format pesan dalam gRPC.

**Proto file (`.proto`)**
File teks yang mendefinisikan struktur pesan dan service dalam format Protocol Buffers. Berfungsi sebagai kontrak antara gRPC server dan client.

---

## R

**Repository Pattern**
Pola desain yang memisahkan logika akses data dari logika bisnis. Pada panduan ini belum diterapkan penuh — `findByPk`, `findAll`, dll. masih ada di service langsung — namun disarankan untuk dikembangkan.

**RPC (Remote Procedure Call)**
Mekanisme di mana sebuah program memanggil fungsi yang berjalan di mesin atau proses lain seolah-olah fungsi tersebut bersifat lokal.

**rxjs**
Library reactive programming untuk JavaScript. Digunakan oleh NestJS gRPC client; `lastValueFrom()` dari rxjs dipakai untuk mengkonversi Observable menjadi Promise.

---

## S

**Sequelize**
ORM JavaScript/TypeScript populer untuk database relasional seperti PostgreSQL, MySQL, dan SQLite.

**sequelize-typescript**
Ekstensi Sequelize yang menambahkan dukungan dekorator TypeScript (`@Table`, `@Column`, `@Model`, dll.) untuk mendefinisikan model dengan cara yang lebih deklaratif.

**Service (NestJS)**
Kelas NestJS yang berisi logika bisnis. Ditandai dengan `@Injectable()` dan biasanya di-inject ke controller.

**Shared Contract**
Kontrak (seperti file `.proto` atau interface TypeScript) yang digunakan bersama oleh beberapa service untuk memastikan komunikasi yang konsisten.

**Single Entry Point**
Lihat _API Gateway_.

**Submodule**
Lihat _Git Submodule_.

**Synchronize (Sequelize)**
Opsi `synchronize: true` pada konfigurasi Sequelize yang membuat tabel secara otomatis berdasarkan model saat aplikasi pertama kali dijalankan. **Hanya untuk development** — jangan gunakan di production.

---

## T

**Topic (Kafka Topic)**
Kategori atau nama saluran di mana pesan Kafka dipublikasikan. Pada panduan ini, topic yang digunakan adalah `order.created`.

**Transport**
Mekanisme komunikasi yang digunakan NestJS untuk microservice. Pilihan yang tersedia antara lain: `Transport.KAFKA`, `Transport.GRPC`, `Transport.TCP`, `Transport.REDIS`, dll.

**TypeScript**
Superset JavaScript yang menambahkan sistem tipe statis. Digunakan sebagai bahasa utama dalam panduan ini.

---

## V

**ValidationPipe**
Pipe bawaan NestJS yang secara otomatis memvalidasi body request menggunakan class-validator. Diaktifkan dengan `app.useGlobalPipes(new ValidationPipe(...))`.

---

## W

**Whitelist (ValidationPipe)**
Opsi `whitelist: true` pada `ValidationPipe` yang secara otomatis menghapus properti yang tidak ada di DTO, mencegah data yang tidak diinginkan masuk ke service.

---

## Z

**Zookeeper**
Layanan koordinasi terdistribusi yang digunakan oleh Kafka untuk manajemen cluster, leader election, dan konfigurasi. Diperlukan oleh versi Kafka yang digunakan dalam panduan ini (Confluent Platform 7.5).
