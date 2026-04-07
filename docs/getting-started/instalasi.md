---
title: Instalasi
sidebar_position: 2
---

# Instalasi Software yang Dibutuhkan

Sebelum memulai hari pertama, pastikan semua software berikut sudah terinstal dan berjalan dengan benar di mesin Anda.

---

## 1. Node.js (v20 atau v22 LTS)

Node.js adalah runtime utama untuk menjalankan NestJS.

### Rekomendasi: Gunakan NVM (Node Version Manager)

**Linux / macOS:**
```bash
# Install nvm
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash

# Restart terminal, lalu install Node.js 20 LTS
nvm install 20
nvm use 20
nvm alias default 20
```

**Windows:**
Gunakan [nvm-windows](https://github.com/coreybutler/nvm-windows/releases) — download installer `.exe`, instal, lalu:
```powershell
nvm install 20
nvm use 20
```

### Verifikasi
```bash
node -v   # harus menampilkan v20.x.x atau v22.x.x
npm -v    # harus menampilkan 10.x.x atau lebih baru
```

---

## 2. npm atau pnpm

npm sudah ikut terinstal bersama Node.js. Jika ingin menggunakan pnpm (lebih cepat):

```bash
npm install -g pnpm
pnpm -v
```

> Panduan ini menggunakan **npm** agar lebih universal. Semua perintah `npm install` bisa diganti `pnpm install` jika Anda lebih suka pnpm.

---

## 3. NestJS CLI

NestJS CLI digunakan untuk membuat project dan generate file boilerplate.

```bash
npm install -g @nestjs/cli
nest --version
```

---

## 4. Docker & Docker Compose

Docker digunakan untuk menjalankan PostgreSQL, Kafka, Zookeeper, dan seluruh service secara terisolasi.

### Linux (Ubuntu/Debian)
```bash
# Install Docker Engine
sudo apt update
sudo apt install -y docker.io docker-compose-plugin

# Tambahkan user ke group docker agar tidak perlu sudo
sudo usermod -aG docker $USER
newgrp docker

# Verifikasi
docker --version
docker compose version
```

### macOS
Install [Docker Desktop for Mac](https://www.docker.com/products/docker-desktop/) — Docker Compose sudah termasuk di dalamnya.

### Windows
Install [Docker Desktop for Windows](https://www.docker.com/products/docker-desktop/) — pastikan WSL2 backend diaktifkan untuk performa terbaik.

### Verifikasi
```bash
docker --version          # Docker version 24.x.x atau lebih baru
docker compose version    # Docker Compose version v2.x.x
docker run hello-world    # harus muncul pesan "Hello from Docker!"
```

---

## 5. Git

Git diperlukan untuk mengelola multi-repository dan Git submodules.

### Linux
```bash
sudo apt install -y git
```

### macOS
```bash
# Git biasanya sudah ada. Jika belum:
brew install git
```

### Windows
Download [Git for Windows](https://git-scm.com/download/win).

### Konfigurasi awal
```bash
git config --global user.name "Nama Anda"
git config --global user.email "email@anda.com"
git --version
```

---

## 6. protoc (Protocol Buffer Compiler) — Opsional

`protoc` diperlukan jika Anda ingin melakukan codegen Protobuf secara manual. Untuk panduan ini, NestJS menggunakan library `@grpc/grpc-js` yang membaca file `.proto` langsung pada runtime, sehingga `protoc` bersifat opsional.

### Linux
```bash
sudo apt install -y protobuf-compiler
protoc --version
```

### macOS
```bash
brew install protobuf
protoc --version
```

### Windows
Download binary dari [GitHub Releases protoc](https://github.com/protocolbuffers/protobuf/releases), ekstrak, dan tambahkan ke PATH.

---

## 7. Editor Kode — Visual Studio Code (Rekomendasi)

Download [VS Code](https://code.visualstudio.com/) dan instal ekstensi berikut untuk pengalaman terbaik:

| Ekstensi | Kegunaan |
|---|---|
| **ESLint** | Linting TypeScript otomatis |
| **Prettier** | Format kode otomatis |
| **NestJS Snippets** | Snippet kode NestJS |
| **vscode-proto3** | Syntax highlighting file `.proto` |
| **Docker** | Kelola container dari VS Code |
| **Thunder Client** | Testing HTTP API langsung di VS Code |

---

## 8. Alat testing HTTP — Opsional

Untuk menguji API endpoint, Anda bisa menggunakan:

- **curl** — sudah tersedia di Linux/macOS, tersedia via Git Bash di Windows
- **[Postman](https://www.postman.com/)** — GUI, mudah digunakan
- **[Insomnia](https://insomnia.rest/)** — alternatif Postman yang ringan
- **Thunder Client** — ekstensi VS Code (tanpa perlu aplikasi terpisah)

---

## Checklist Sebelum Mulai

Jalankan perintah berikut untuk memastikan semua siap:

```bash
node -v          # v20.x.x atau v22.x.x ✓
npm -v           # 10.x.x ✓
nest --version   # 10.x.x ✓
docker --version # 24.x.x ✓
docker compose version # v2.x.x ✓
git --version    # 2.x.x ✓
```

Jika semua perintah di atas menampilkan versi tanpa error, Anda siap melanjutkan ke **[Hari 1](../learning-path/hari-1-setup.md)**.
