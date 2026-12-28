import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const site = resolve(import.meta.dirname, '..');

describe('the built site', () => {
  const out = mkdtempSync(join(tmpdir(), 'apmw-site-'));
  const read = (file: string) => readFileSync(join(out, file), 'utf8');

  beforeAll(() => {
    execFileSync(resolve(site, 'node_modules/.bin/astro'), ['build', '--outDir', out], {
      cwd: site,
      // Vitest sets `BASE_URL` and friends, which would win over the config of the build.
      env: { PATH: process.env['PATH'], HOME: process.env['HOME'], SITE_BASE: '/apmw/' },
      stdio: 'pipe',
    });
  }, 120_000);

  afterAll(() => rmSync(out, { recursive: true, force: true }));

  it('has every published page at its path, and no reference file of AGENTS.md', () => {
    const html = readdirSync(out, { recursive: true, encoding: 'utf8' })
      .map((f) => f.replaceAll('\\', '/'))
      .filter((f) => f.endsWith('.html'));
    expect(html).toEqual(
      expect.arrayContaining([
        '404.html',
        'index.html',
        'guide/index.html',
        'guide/development.html',
        'guide/getting-started.html',
        'guide/global-install.html',
      ]),
    );
    expect(html.filter((f) => f.startsWith('agents-md-refs'))).toEqual([]);
  });

  it('has nav, sidebar, hero, feature cards, search index and edit links', () => {
    const home = read('index.html');
    expect(home).toContain('href="/apmw/guide/"');
    expect(home).toContain('href="https://pypi.org/project/apmw/"');
    expect(home).toContain('apm, plus OpenCode plugins');
    expect(home).toContain('Single-file executables');
    const page = read('guide/development.html');
    expect(page).toContain('href="/apmw/guide/getting-started"');
    expect(page).toContain(
      'href="https://github.com/GravionLabs/apmw/edit/main/docs/guide/development.md"',
    );
    expect(readdirSync(join(out, 'pagefind'))).toContain('pagefind.js');
  });
});
