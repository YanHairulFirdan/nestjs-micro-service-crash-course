# Panduan Microservice NestJS

Situs dokumentasi publik berbasis Docusaurus untuk materi belajar microservice NestJS selama 7 hari.

## Stack

- Docusaurus 3
- React 19
- TypeScript
- GitHub Pages untuk hosting statis

## Menjalankan Lokal

Pastikan Node.js 20+ tersedia, lalu install dependency:

```bash
npm install
```

Jalankan mode development:

```bash
npm run start
```

## Build Production

```bash
npm run build
```

Hasil build akan dibuat di folder `build/`.

Untuk menguji hasil production build secara lokal:

```bash
npm run serve
```

## Struktur Konten

- `docs/intro.md` untuk pintu masuk kursus
- `docs/getting-started/` untuk orientasi awal
- `docs/learning-path/` untuk materi Hari 1 sampai Hari 7
- `docs/reference/` untuk glosarium

## Deploy Ke GitHub Pages

Project ini dikonfigurasi untuk GitHub Pages repository:

- organisasi: `YanHairulFirdan`
- repository: `nestjs-micro-service-crash-course`
- site URL: `https://yanhairulfirdan.github.io/nestjs-micro-service-crash-course/`

Deploy otomatis dilakukan lewat workflow GitHub Actions di `.github/workflows/deploy.yml`.

## Catatan

- Folder `build/`, `node_modules/`, `.docusaurus/`, dan artefak workspace lokal diabaikan lewat `.gitignore`.
- Baseline repo ini memakai branch `master`.
