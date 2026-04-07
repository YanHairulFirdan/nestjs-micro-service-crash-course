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
        description: 'Perjalanan belajar 7 hari untuk menyusun fondasi microservice NestJS.',
      },
      items: [
        'learning-path/hari-1-setup',
        'learning-path/hari-2-product-service',
        'learning-path/hari-3-order-service',
        'learning-path/hari-4-grpc-kafka',
        'learning-path/hari-5-api-gateway',
        'learning-path/hari-6-docker',
        'learning-path/hari-7-integrasi',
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
