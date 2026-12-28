// The documentation site of the repository: its pages are the files of `docs`, read in place.
import { mkdirSync, readFileSync, renameSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { unified } from '@astrojs/markdown-remark';
import starlight from '@astrojs/starlight';
import helixStarlight from '@gravionlabs/helix-starlight';
import { defineConfig } from 'astro/config';
import starlightLinksValidator from 'starlight-links-validator';
import { remarkPages } from './src/lib/remark-pages.mts';
import { sidebarOf } from './src/lib/sidebar.mts';

const REPO_URL = 'https://github.com/GravionLabs/apmw';
const docs = fileURLToPath(new URL('../../docs', import.meta.url));
// `/<repository>/` on GitHub Pages; the workflow sets SITE_BASE.
const base = process.env['SITE_BASE'] ?? '/';
const readme = readFileSync(new URL('../../docs/guide/README.md', import.meta.url), 'utf8');

// The home of the guide is built as `guide.html`, but its published address is `/guide/`. Listed
// before Starlight, so that the file is in place when the search index is made.
const guideIndex = {
  name: 'apmw-guide-index',
  hooks: {
    'astro:build:done': ({ dir }) => {
      mkdirSync(new URL('guide/', dir), { recursive: true });
      renameSync(new URL('guide.html', dir), new URL('guide/index.html', dir));
    },
  },
};

export default defineConfig({
  base,
  // `guide/development.html` as before. Not `format: "file"`: it writes `.html` into every link.
  build: { format: 'preserve' },
  markdown: {
    // Astro 7 defaults to Sätteri; remark plugins need the unified processor.
    processor: unified({ remarkPlugins: [[remarkPages, { docs, base }]] }),
  },
  integrations: [
    guideIndex,
    starlight({
      title: 'apmw',
      description:
        'Cross-platform wrapper for the apm CLI: one agent source file, sanitized frontmatter for Claude Code, OpenCode, GitHub Copilot, Cursor and Codex.',
      social: [{ icon: 'github', label: 'GitHub', href: REPO_URL }],
      // Starlight appends the path of a page from this folder: `../../docs/…`.
      editLink: { baseUrl: `${REPO_URL}/edit/main/apps/site/` },
      sidebar: sidebarOf(readme),
      plugins: [
        // No `brand` and no `logo`: the site keeps the VitePress indigo and its title without a logo.
        helixStarlight({
          nav: [
            { text: 'Guide', link: '/guide/' },
            { text: 'PyPI', link: 'https://pypi.org/project/apmw/' },
            { text: 'GitHub', link: REPO_URL },
          ],
          footer: 'Released under the MIT license.',
        }),
        // A link that leads nowhere fails the build; `localhost` addresses are examples of a local run.
        starlightLinksValidator({ errorOnLocalLinks: false }),
      ],
    }),
  ],
});
