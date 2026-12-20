# @farryq/evalschema

[![npm version](https://img.shields.io/npm/v/@farryq/evalschema.svg)](https://www.npmjs.com/package/@farryq/evalschema)
[![CI](https://github.com/farryq/evalschema/actions/workflows/ci.yml/badge.svg)](https://github.com/farryq/evalschema/actions)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

Zero-dependency JSONL eval dataset validator for CI/CD. Checks required fields, non-empty strings, unique IDs, enum constraints & JSON syntax before spending API credits.

## Quick Start

```bash
npx @farryq/evalschema --demo
npx @farryq/evalschema evals.jsonl --require prompt,expected --unique-id id --enum difficulty=easy,medium,hard --ci
npx @farryq/evalschema evals.jsonl --format markdown
```

## GitHub Actions

```yaml
- uses: farryq/evalschema@v0.1.0
  with:
    file: evals/suite.jsonl
    require: prompt,expected
    unique-id: id
```

## Related Tools

- [`@farryq/evaldedupe`](https://github.com/farryq/evaldedupe) — JSONL eval dataset deduplicator (exact/norm/Jaccard)
- [`@farryq/evalsplit`](https://github.com/farryq/evalsplit) — Deterministic eval dataset splitter & leakage checker
- [`@farryq/jsonldiff`](https://github.com/farryq/jsonldiff) — Keyed JSONL diff CLI for evals & logs

## License

MIT © farryq
