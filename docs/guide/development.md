# Development

Working on `apmw` itself.

```bash
uv sync
uv run pytest
```

## Tests

`uv run pytest` is offline. The plugin tests use the fixture project in `tests/fixtures/plugins`.
`tests/test_agents_md.py` fails when an `AGENTS.md` or a file under `docs/agents-md-refs/` has more
than 8,000 characters, or when no `AGENTS.md` names such a reference file.

No linter or formatter is configured — don't introduce one speculatively.

## Documentation site

The guide in `docs/` is published with Astro Starlight (`apps/site`):

```bash
pnpm install
pnpm --filter @apmw/site dev     # preview with hot reload
pnpm --filter @apmw/site test    # pages, links and paths of the built site, Pages workflow call
pnpm --filter @apmw/site build   # fails on broken internal links
```

A push to `main` deploys the site through the shared Pages workflow of
[GravionLabs/ci](https://github.com/GravionLabs/ci) (`.github/workflows/pages.yml`), with the Node
version of `.nvmrc`. Pull requests and manual runs only build it.
