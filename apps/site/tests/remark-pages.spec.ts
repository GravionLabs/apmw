import { describe, expect, it } from 'vitest';
import { remarkPages, siteLink } from '../src/lib/remark-pages.mts';

const link = (href: string) => siteLink(href, 'guide/README.md', '/apmw/');

describe('siteLink', () => {
  it('turns a link to another page into its route below the base', () => {
    expect(link('development.md')).toBe('/apmw/guide/development');
    expect(link('development.md#tests')).toBe('/apmw/guide/development#tests');
    expect(link('README.md')).toBe('/apmw/guide/');
    expect(link('../index.md')).toBe('/apmw/');
    expect(link('/guide/')).toBe('/apmw/guide/');
    expect(link('/apmw/guide/')).toBe('/apmw/guide/');
  });

  it('keeps links that are no page', () => {
    for (const href of ['https://example.org/a.md', '#tests', '../../README.md', 'missing.png'])
      expect(link(href)).toBe(href);
  });
});

describe('remarkPages', () => {
  it('drops the first heading, rewrites links and prepares the front matter', () => {
    const tree = {
      type: 'root',
      children: [
        { type: 'heading', depth: 1 },
        { type: 'paragraph', children: [{ type: 'link', url: 'development.md' }] },
        { type: 'definition', url: 'global-install.md' },
      ],
    };
    const frontmatter: Record<string, unknown> = { hero: { actions: [{ link: '/guide/' }] } };
    remarkPages({ docs: '/repo/docs', base: '/apmw/' })(tree, {
      path: '/repo/docs/guide/README.md',
      data: { astro: { frontmatter } },
    });
    expect(tree.children).toEqual([
      { type: 'paragraph', children: [{ type: 'link', url: '/apmw/guide/development' }] },
      { type: 'definition', url: '/apmw/guide/global-install' },
    ]);
    expect(frontmatter).toEqual({
      slug: 'guide/',
      hero: { actions: [{ link: '/apmw/guide/' }] },
    });
  });
});
