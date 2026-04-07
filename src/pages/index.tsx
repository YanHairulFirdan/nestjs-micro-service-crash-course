import type {ReactNode} from 'react';
import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';
import Heading from '@theme/Heading';

import styles from './index.module.css';

const learningDays = [
  {
    day: 'Hari 1',
    title: 'Setup Workspace',
    description: 'Menyusun workspace multi-repo, shared proto, dan fondasi struktur project.',
    href: '/docs/learning-path/hari-1-setup',
  },
  {
    day: 'Hari 2',
    title: 'Product Service',
    description: 'Membangun CRUD produk, model Sequelize, HTTP API, dan fondasi service pertama.',
    href: '/docs/learning-path/hari-2-product-service',
  },
  {
    day: 'Hari 3',
    title: 'Order Service',
    description: 'Menambahkan validasi stok lewat gRPC client dan alur pembuatan order.',
    href: '/docs/learning-path/hari-3-order-service',
  },
  {
    day: 'Hari 4',
    title: 'API Gateway',
    description: 'Membangun single entry point berbasis NestJS + Fastify untuk meneruskan request ke service downstream.',
    href: '/docs/learning-path/hari-4-grpc-kafka',
  },
  {
    day: 'Hari 5',
    title: 'Package.json dan Build Scripts',
    description: 'Merapikan file inti setiap service agar dependensi, script, dan keputusan arsitekturnya terdokumentasi.',
    href: '/docs/learning-path/hari-5-api-gateway',
  },
  {
    day: 'Hari 6',
    title: 'Docker',
    description: 'Menyiapkan Dockerfile, Compose, dan orkestrasi lokal untuk seluruh stack.',
    href: '/docs/learning-path/hari-6-docker',
  },
  {
    day: 'Hari 7',
    title: 'Integrasi',
    description: 'Menjalankan end-to-end flow, verifikasi layanan, dan troubleshooting utama.',
    href: '/docs/learning-path/hari-7-integrasi',
  },
];

const quickLinks = [
  {
    title: 'Mulai dari Intro',
    description: 'Ringkasan kursus, arsitektur sistem, dan peta belajar 7 hari.',
    href: '/docs/intro',
  },
  {
    title: 'Getting Started',
    description: 'Pahami prasyarat, software yang dibutuhkan, dan cara membaca panduan.',
    href: '/docs/category/getting-started',
  },
  {
    title: 'Glosarium',
    description: 'Cek istilah penting yang dipakai di NestJS, gRPC, Kafka, dan Docker.',
    href: '/docs/reference/glosarium',
  },
];

export default function Home(): ReactNode {
  return (
    <Layout
      title="Panduan Belajar 7 Hari"
      description="Panduan publik untuk membangun sistem microservice sederhana dengan NestJS, gRPC, Kafka, dan Docker.">
      <main className={styles.page}>
        <section className={styles.hero}>
          <div className={styles.heroContent}>
            <p className={styles.eyebrow}>Crash Course Microservice NestJS</p>
            <Heading as="h1" className={styles.heroTitle}>
              Belajar menyusun sistem microservice yang kecil, masuk akal, dan bisa dijalankan end-to-end.
            </Heading>
            <p className={styles.heroLead}>
              Panduan ini membawa Anda dari setup workspace sampai integrasi Product Service,
              Order Service, API Gateway, gRPC, Kafka, dan Docker Compose dalam jalur belajar 7 hari.
            </p>
            <div className={styles.heroActions}>
              <Link className="button button--primary button--lg" to="/docs/intro">
                Mulai Belajar
              </Link>
              <Link className={styles.secondaryAction} to="/docs/category/learning-path">
                Lihat Learning Path
              </Link>
            </div>
          </div>
          <div className={styles.heroPanel}>
            <p className={styles.panelTitle}>Yang akan Anda bangun</p>
            <ul className={styles.panelList}>
              <li>Product Service dengan HTTP API dan validasi stok</li>
              <li>Order Service dengan gRPC client dan Kafka producer</li>
              <li>API Gateway sebagai single entry point</li>
              <li>Stack lokal lengkap dengan Docker Compose</li>
            </ul>
          </div>
        </section>

        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <p className={styles.sectionLabel}>Untuk Siapa</p>
            <Heading as="h2">Materi ini cocok untuk pengembang yang ingin paham alur nyambung, bukan sekadar snippet.</Heading>
          </div>
          <div className={styles.audienceGrid}>
            <article className={styles.infoCard}>
              <h3>Backend engineer pemula-menengah</h3>
              <p>Fokus ke susunan service, kontrak antar komponen, dan alur request sampai event.</p>
            </article>
            <article className={styles.infoCard}>
              <h3>Belajar NestJS secara praktis</h3>
              <p>Anda melihat Fastify, Sequelize, gRPC, dan Kafka dalam konteks satu sistem yang konsisten.</p>
            </article>
            <article className={styles.infoCard}>
              <h3>Butuh fondasi sebelum scale-up</h3>
              <p>Materinya cukup kecil untuk selesai, tapi cukup realistis untuk menjadi batu loncatan ke production patterns.</p>
            </article>
          </div>
        </section>

        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <p className={styles.sectionLabel}>Learning Path</p>
            <Heading as="h2">Urutan belajar dibuat eksplisit supaya tiap hari membangun bagian yang dibutuhkan hari berikutnya.</Heading>
          </div>
          <div className={styles.timeline}>
            {learningDays.map((item) => (
              <Link key={item.href} className={styles.timelineCard} to={item.href}>
                <span className={styles.timelineDay}>{item.day}</span>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </Link>
            ))}
          </div>
        </section>

        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <p className={styles.sectionLabel}>Shortcut</p>
            <Heading as="h2">Masuk ke bagian yang Anda butuhkan tanpa kehilangan konteks.</Heading>
          </div>
          <div className={styles.linkGrid}>
            {quickLinks.map((item) => (
              <Link key={item.href} className={styles.linkCard} to={item.href}>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </Link>
            ))}
          </div>
        </section>
      </main>
    </Layout>
  );
}
