# apmw

## Checks

```bash
uv sync
uv run pytest
```

For a change under `apps/site/` or `docs/`, or to `.github/workflows/pages.yml`:

```bash
pnpm install
pnpm --filter @apmw/site test
pnpm --filter @apmw/site build
```

## Repo rules

- No linter or formatter is configured in `pyproject.toml` — don't introduce one speculatively.
- To add a rule to `AGENTS.md`, don't edit it: write the rule under "Suggested AGENTS.md additions" in the
  pull request description; a person decides.

## Code style

No docstrings and minimal comments (only where a non-obvious rationale needs capturing). Keep additions
flat and terse — match what's already there rather than adding documentation blocks.

## Read before

- Before changing user-facing documentation (`README.md`, `docs/`), read `docs/agents-md-refs/documentation.md`.
- Before creating or retitling an issue, read `docs/agents-md-refs/issues.md`.
