import { posix, relative } from 'node:path';
import { routeOf } from './pages.mts';

/**
 * The address of a link of a page on the built site: a link to another page (`development.md`) or a
 * root link gets its route below `base`. Any other link stays as it is, so a relative one that leads
 * to no page fails the link check. `page` is relative to `docs`.
 */
export function siteLink(href: string, page: string, base: string): string {
  const prefix = base.replace(/\/$/, '');
  if (/^([a-z][a-z0-9+.-]*:|\/\/|#)/i.test(href)) return href;
  if (href.startsWith('/')) return href.startsWith(`${prefix}/`) ? href : `${prefix}${href}`;
  const [target = '', ...rest] = href.split(/(?=[?#])/);
  const path = posix.join(posix.dirname(page), target);
  if (!path.endsWith('.md') || path.startsWith('../')) return href;
  return `${prefix}${routeOf(path)}${rest.join('')}`;
}

interface Node {
  type: string;
  depth?: number;
  url?: string;
  children?: Node[];
}

interface File {
  path?: string;
  data?: { astro?: { frontmatter?: Record<string, unknown> } };
}

/**
 * Rewrites the links of a page, drops its first `# ` heading (Starlight renders the title), and
 * prepares the front matter that starlight-links-validator reads: `slug`, because these pages are not
 * below `src/content/docs`, and the hero links with `base`.
 */
export function remarkPages({ docs, base }: { docs: string; base: string }) {
  return (tree: Node, file: File) => {
    if (!file.path) return;
    const page = relative(docs, file.path).replaceAll('\\', '/');
    if (page.startsWith('../')) return;
    const frontmatter = file.data?.astro?.frontmatter;
    if (frontmatter) {
      frontmatter['slug'] = routeOf(page).slice(1) || '/';
      const hero = frontmatter['hero'] as { actions?: { link: string }[] } | undefined;
      if (hero?.actions) {
        const actions = hero.actions.map((a) => ({ ...a, link: siteLink(a.link, page, base) }));
        frontmatter['hero'] = { ...hero, actions };
      }
    }
    const title = tree.children?.findIndex((n) => n.type === 'heading' && n.depth === 1) ?? -1;
    if (title !== -1) tree.children?.splice(title, 1);
    const walk = (node: Node) => {
      // `definition` is the target of a reference link (`[text][name]`).
      if ((node.type === 'link' || node.type === 'definition') && node.url) {
        node.url = siteLink(node.url, page, base);
      }
      node.children?.forEach(walk);
    };
    walk(tree);
  };
}
