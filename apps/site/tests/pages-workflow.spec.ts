import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = resolve(import.meta.dirname, '../../..');
const workflow = readFileSync(resolve(root, '.github/workflows/pages.yml'), 'utf8');

describe('the Pages workflow', () => {
  it('calls the shared workflow for this site', () => {
    expect(workflow).toContain('uses: GravionLabs/ci/.github/workflows/pages.yml@v1');
    expect(workflow).toMatch(/^\s+site-path: apps\/site$/m);
    expect(workflow).toMatch(/^\s+package-manager: pnpm$/m);
  });

  it('has the .nvmrc the shared workflow reads the Node version from', () => {
    expect(readFileSync(resolve(root, '.nvmrc'), 'utf8')).toMatch(/^\d+(\.\d+)*\n?$/);
  });

  it('leaves concurrency to the shared workflow: the same group in both deadlocks the run', () => {
    expect(workflow).not.toMatch(/^\s*concurrency:/m);
  });
});
