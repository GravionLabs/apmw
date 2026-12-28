import { describe, expect, it } from 'vitest';
import { PAGE_PATTERN, pageId, routeOf, titleOf } from '../src/lib/pages.mts';

describe('the pages of the site', () => {
  it('do not include the reference files of AGENTS.md', () => {
    expect(PAGE_PATTERN).toContain('!agents-md-refs/**');
  });

  it('have the home of the guide in its README', () => {
    expect(pageId('guide/README.md')).toBe('guide/index');
    expect(pageId('guide/development.md')).toBe('guide/development');
    expect(routeOf('index.md')).toBe('/');
    expect(routeOf('guide/README.md')).toBe('/guide/');
    expect(routeOf('guide/development.md')).toBe('/guide/development');
  });

  it('take their title from the first heading', () => {
    expect(titleOf('text\n## Sub\n# `apmw` user guide \n# Second')).toBe('apmw user guide');
    expect(titleOf('')).toBeUndefined();
  });
});
