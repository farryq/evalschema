# @farryq/evalschema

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

## License

MIT © farryq
