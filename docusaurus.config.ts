import {themes as prismThemes} from 'prism-react-renderer';
import type {Config} from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';

const config: Config = {
  title: 'Panduan Microservice NestJS',
  tagline: 'Jalur belajar bertahap untuk membangun sistem microservice sederhana dengan NestJS.',
  favicon: 'img/favicon.ico',

  future: {
    v4: true,
  },

  url: 'https://yanhairulfirdan.github.io',
  baseUrl: '/nestjs-micro-service-crash-course/',

  organizationName: 'YanHairulFirdan',
  projectName: 'nestjs-micro-service-crash-course',

  onBrokenLinks: 'throw',
  markdown: {
    hooks: {
      onBrokenMarkdownLinks: 'warn',
    },
  },

  i18n: {
    defaultLocale: 'id',
    locales: ['id'],
  },

  presets: [
    [
      'classic',
      {
        docs: {
          sidebarPath: './sidebars.ts',
          exclude: ['superpowers/**'],
        },
        blog: false,
        theme: {
          customCss: './src/css/custom.css',
        },
      } satisfies Preset.Options,
    ],
  ],

  themeConfig: {
    image: 'img/docusaurus-social-card.jpg',
    colorMode: {
      defaultMode: 'light',
      disableSwitch: true,
      respectPrefersColorScheme: false,
    },
    navbar: {
      title: 'Panduan Microservice NestJS',
      logo: {
        alt: 'Panduan Microservice NestJS',
        src: 'img/logo.svg',
      },
      items: [
        {
          type: 'doc',
          docId: 'intro',
          position: 'left',
          label: 'Mulai Belajar',
        },
        {
          to: '/docs/category/learning-path',
          position: 'left',
          label: 'Learning Path',
        },
        {
          to: '/docs/reference/glosarium',
          position: 'left',
          label: 'Glosarium',
        },
        {
          href: 'https://github.com/YanHairulFirdan/nestjs-micro-service-crash-course',
          position: 'right',
          label: 'GitHub',
        },
      ],
    },
    footer: {
      style: 'dark',
      links: [
        {
          title: 'Belajar',
          items: [
            {
              label: 'Mulai dari Intro',
              to: '/docs/intro',
            },
            {
              label: 'Hari 1: Setup',
              to: '/docs/learning-path/hari-1-setup',
            },
          ],
        },
        {
          title: 'Referensi',
          items: [
            {
              label: 'Glosarium',
              to: '/docs/reference/glosarium',
            },
            {
              label: 'Repository GitHub',
              href: 'https://github.com/YanHairulFirdan/nestjs-micro-service-crash-course',
            },
          ],
        },
      ],
      copyright: `Copyright © ${new Date().getFullYear()} Panduan Microservice NestJS. Dibangun dengan Docusaurus.`,
    },
    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.dracula,
    },
  } satisfies Preset.ThemeConfig,
};

export default config;
