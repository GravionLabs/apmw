/** The pages, relative to `docs`: all but the text for coding agents. */
export const PAGE_PATTERN = ['**/*.md', '!agents-md-refs/**'];

/** `docs/guide/README.md` is what GitHub shows for the folder, and the home of the guide here. */
export function pageId(entry: string): string {
  return entry.replace(/\.md$/, '').replace(/^guide\/README$/, 'guide/index');
}

/** The path of the page of a file below the `base`: `/`, `/guide/`, `/guide/development`. */
export function routeOf(entry: string): string {
  return `/${pageId(entry).replace(/(^|\/)index$/, '$1')}`;
}

/** The title of a page without one in its front matter: its first `# ` heading. */
export function titleOf(markdown: string): string | undefined {
  return /^#\s+(.+?)\s*$/m.exec(markdown)?.[1]?.replaceAll('`', '');
}
