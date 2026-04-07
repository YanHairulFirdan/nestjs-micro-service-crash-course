import type {ReactNode} from 'react';
import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';
import Heading from '@theme/Heading';

import styles from './index.module.css';

const buildItems = [
  'Product Service untuk data produk dan stok',
  'Order Service untuk membuat order',
  'API Gateway sebagai entry point HTTP',
  'Komunikasi gRPC, Kafka, dan Docker Compose',
];

const learnItems = [
  'Pola dasar modul, service, dan controller di NestJS',
  'Kontrak antar-service dengan Protobuf',
  'Perbedaan komunikasi sinkron dan asinkron',
  'Cara menjalankan sistem kecil secara end-to-end',
];

export default function Home(): ReactNode {
  return (
    <Layout
      title="Panduan Belajar 7 Hari"
      description="Panduan microservice NestJS yang bertahap, ringan, dan bisa diikuti dari setup sampai integrasi.">
      <main className={styles.hero}>
        <section className={styles.inner}>
          <p className={styles.eyebrow}>Course 7 Hari</p>
          <Heading as="h1" className={styles.title}>
            Panduan Belajar Microservice dengan NestJS
          </Heading>
          <p className={styles.lead}>
            Bangun sistem e-commerce sederhana dengan NestJS, Fastify, gRPC, Kafka,
            dan Docker Compose dalam urutan belajar yang lebih ringan dan mudah diikuti.
          </p>
          <div className={styles.actions}>
            <Link className="button button--primary button--lg" to="/docs/getting-started/instalasi">
              Mulai dari Instalasi
            </Link>
            <Link className="button button--secondary button--lg" to="/docs/intro">
              Lihat Struktur Course
            </Link>
          </div>
          <div className={styles.grid}>
            <article className={styles.card}>
              <h2>Yang Akan Kamu Bangun</h2>
              <ul>{buildItems.map((item) => <li key={item}>{item}</li>)}</ul>
            </article>
            <article className={styles.card}>
              <h2>Yang Akan Kamu Pelajari</h2>
              <ul>{learnItems.map((item) => <li key={item}>{item}</li>)}</ul>
            </article>
          </div>
        </section>
      </main>
    </Layout>
  );
}
