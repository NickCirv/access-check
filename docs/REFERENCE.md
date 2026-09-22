# access-check — implementation reference

Source revision: `6cbc1d6fe2571dccabf0494e6a6856ef1d8d2ddf`. This reference records source declarations; it is not a transcript of a successful run.

## Entrypoint and runtime

[package.json](https://github.com/NickCirv/access-check/blob/6cbc1d6fe2571dccabf0494e6a6856ef1d8d2ddf/package.json) declares `bin/check.js`. Node.js `>=18.0.0` and npm.

Executable mapping: `access-check` → `./bin/check.js`.

## Supported workflow

WCAG-level filtering; severity filtering; terminal, Markdown and JSON reports; --strict exits nonzero on reported violations.

Static rules do not evaluate rendered layout, keyboard interaction or the full accessibility experience. A clean result does not establish WCAG conformance. URL mode makes a network request.

## Declared command interface

Options belong to the preceding command in the linked source; they are not necessarily global.

| Kind | Declaration | Source description | Source |
| --- | --- | --- | --- |
| argument | `<target>` | HTML file path, directory, or URL to audit | [bin/check.js](https://github.com/NickCirv/access-check/blob/6cbc1d6fe2571dccabf0494e6a6856ef1d8d2ddf/bin/check.js) |
| option | `-l, --level <level>` | WCAG conformance level (A, AA, AAA) | [bin/check.js](https://github.com/NickCirv/access-check/blob/6cbc1d6fe2571dccabf0494e6a6856ef1d8d2ddf/bin/check.js) |
| option | `-f, --format <format>` | Output format: terminal, md, json | [bin/check.js](https://github.com/NickCirv/access-check/blob/6cbc1d6fe2571dccabf0494e6a6856ef1d8d2ddf/bin/check.js) |
| option | `--json` | Alias for --format json | [bin/check.js](https://github.com/NickCirv/access-check/blob/6cbc1d6fe2571dccabf0494e6a6856ef1d8d2ddf/bin/check.js) |
| option | `--strict` | Exit with code 1 on any violation (CI mode) | [bin/check.js](https://github.com/NickCirv/access-check/blob/6cbc1d6fe2571dccabf0494e6a6856ef1d8d2ddf/bin/check.js) |
| option | `--min-severity <level>` | Minimum severity to report (critical, serious, warning, info) | [bin/check.js](https://github.com/NickCirv/access-check/blob/6cbc1d6fe2571dccabf0494e6a6856ef1d8d2ddf/bin/check.js) |

## Option defaults

These are literal defaults or parsers declared by the command builder; flags belong to their command as shown above.

| Option | Declared default / parser |
| --- | --- |
| `-l, --level <level>` | `'AA'` |
| `-f, --format <format>` | `'terminal'` |
| `--min-severity <level>` | `'info'` |

## Exit status and CI

The default mode exits `1` if any retained finding has severity `critical` or `serious`. Warning/info findings alone do not fail that default mode. `--strict` exits `1` for any retained violation, including warning/info findings. No qualifying failure returns `0`. Invalid level/format, loading errors and exceptions return `1`. Filtering by level and minimum severity happens before these decisions.

To make every finding in the supplied HTML fixture fail a CI step:

```sh
node bin/check.js example.html --level AA --strict --format json > access-report.json
```

Run this after dependency installation and after creating the fixture shown in the README. Preserve the command's exit status in your CI runner; report redirection does not itself suppress failure. The `--level AAA` setting selects the rules tagged for that level; it does not certify AAA conformance.

## Package scripts

| Script | Exact command |
| --- | --- |
| `test` | `node bin/check.js --help` |

## Implementation sources

[src/index.js](https://github.com/NickCirv/access-check/blob/6cbc1d6fe2571dccabf0494e6a6856ef1d8d2ddf/src/index.js).

## Verification boundary

No repository code, tests, network operation, hook installer or migration was executed for this review. Source inspection supports the documented interface; runtime correctness and external-service compatibility remain unverified.
