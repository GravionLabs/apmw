import { readFileSync } from 'node:fs';
import { docsSchema } from '@astrojs/starlight/schema';
import { helixSchema } from '@gravionlabs/helix-starlight/schema';
import { glob, type Loader } from 'astro/loaders';
import { defineCollection } from 'astro:content';
import { PAGE_PATTERN, pageId, titleOf } from './lib/pages.mts';

const pages = glob({
  base: '../../docs',
  pattern: PAGE_PATTERN,
  generateId: ({ entry }) => pageId(entry),
});

// The Markdown of `docs` has no front matter, so that it reads well on GitHub: the title of a page is
// its first heading.
const docs: Loader = {
  name: 'apmw-docs',
  load: (context) =>
    pages.load({
      ...context,
      parseData: (props) =>
        context.parseData({
          ...props,
          data: {
            ...props.data,
            title: props.data['title'] ?? titleOf(readFileSync(props.filePath!, 'utf8')),
          },
        }),
    }),
};

export const collections = {
  docs: defineCollection({ loader: docs, schema: docsSchema({ extend: helixSchema }) }),
};
