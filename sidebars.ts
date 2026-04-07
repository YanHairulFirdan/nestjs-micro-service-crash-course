import type {SidebarsConfig} from '@docusaurus/plugin-content-docs';

const sidebars: SidebarsConfig = {
  tutorialSidebar: [
    'intro',
    {
      type: 'category',
      label: 'Getting Started',
      link: {
        type: 'generated-index',
        title: 'Getting Started',
        description: 'Orientasi awal sebelum masuk ke jalur belajar utama.',
      },
      items: [
        'getting-started/pengenalan',
        'getting-started/instalasi',
      ],
    },
    {
      type: 'category',
      label: 'Learning Path',
      link: {
        type: 'generated-index',
        title: 'Learning Path',
        description:
          'Perjalanan belajar 7 hari yang dibangun bertahap dari service pertama sampai integrasi akhir.',
      },
      items: [
        {
          type: 'doc',
          id: 'learning-path/hari-1-setup',
          label: 'Hari 1 — Product Service HTTP',
        },
        {
          type: 'doc',
          id: 'learning-path/hari-2-order-service-proto',
          label: 'Hari 2 — Order Service dan Proto',
        },
        {
          type: 'doc',
          id: 'learning-path/hari-3-komunikasi-grpc',
          label: 'Hari 3 — Komunikasi gRPC',
        },
        {
          type: 'doc',
          id: 'learning-path/hari-4-event-kafka',
          label: 'Hari 4 — Event dengan Kafka',
        },
        {
          type: 'doc',
          id: 'learning-path/hari-5-api-gateway',
          label: 'Hari 5 — API Gateway',
        },
        {
          type: 'doc',
          id: 'learning-path/hari-6-docker',
          label: 'Hari 6 — Docker dan Orkestrasi',
        },
        {
          type: 'doc',
          id: 'learning-path/hari-7-integrasi',
          label: 'Hari 7 — Integrasi dan Testing',
        },
      ],
    },
    {
      type: 'category',
      label: 'Reference',
      link: {
        type: 'generated-index',
        title: 'Reference',
        description: 'Rujukan istilah dan konsep yang dipakai sepanjang panduan.',
      },
      items: ['reference/glosarium'],
    },
  ],
};

export default sidebars;
