import { describe, expect, it } from 'vitest';
import config from '../.vitepress/config';

describe('the site config', () => {
  it('does not publish the reference files of AGENTS.md', () => {
    expect(config.srcExclude).toContain('agents-md-refs/**');
  });
});
