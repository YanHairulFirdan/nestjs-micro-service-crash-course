---
title: Instalasi
sidebar_position: 2
---

# Instalasi

Sebelum masuk ke Hari 1, pastikan software dasar untuk menjalankan NestJS, Docker, dan workflow multi-repository sudah tersedia.

## Daftar Software

- Node.js 20 atau 22 LTS
- npm
- NestJS CLI
- Docker dan Docker Compose
- Git
- `protoc` opsional bila ingin code generation manual
- Editor kode seperti VS Code

## Rekomendasi Instalasi Node.js

Gunakan NVM agar versi Node mudah diganti:

```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash
nvm install 20
nvm use 20
nvm alias default 20
```

Verifikasi:

```bash
node -v
npm -v
```

## Tool Pendukung Penting

### NestJS CLI

```bash
npm install -g @nestjs/cli
nest --version
```

### Docker

Pastikan engine dan Compose plugin aktif:

```bash
docker --version
docker compose version
docker run hello-world
```

### Git

```bash
git --version
git config --global user.name "Nama Anda"
git config --global user.email "email@anda.com"
```

## Checklist Sebelum Lanjut

```bash
node -v
npm -v
nest --version
docker --version
docker compose version
git --version
```

Jika semua perintah di atas berjalan tanpa error, lanjutkan ke [Hari 1: Setup](../learning-path/hari-1-setup.md).
