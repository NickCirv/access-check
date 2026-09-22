# access-check — documentation research

Reviewed 21 September 2026. Public GitHub source only.

## Revision and scope

- Commit: [`6cbc1d6fe2571dccabf0494e6a6856ef1d8d2ddf`](https://github.com/NickCirv/access-check/commit/6cbc1d6fe2571dccabf0494e6a6856ef1d8d2ddf).
- Tree: `cbe6b498cb0cd39bcd4f22bc3fafd59c2d176c76`; truncated: `false`.
- Capture: 12 of 12 eligible text files; all eligible text files.
- Method: package and entrypoint inspection, implementation-interface review, targeted behavior/limitation inspection, and test-source review. This is not an exhaustive correctness or security audit.
- Commands run against repository code: **none**. External services, deployment and npm publication were not verified.

## Claim and evidence map

| Documentation claim | Pinned evidence | Assessment |
| --- | --- | --- |
| Runtime, executable and development commands | [package.json](https://github.com/NickCirv/access-check/blob/6cbc1d6fe2571dccabf0494e6a6856ef1d8d2ddf/package.json) | Source declaration inspected; runtime unverified |
| Checks HTML files, directories and fetched pages for a defined set of accessibility issues without launching a browser. | [bin/check.js](https://github.com/NickCirv/access-check/blob/6cbc1d6fe2571dccabf0494e6a6856ef1d8d2ddf/bin/check.js) · [src/index.js](https://github.com/NickCirv/access-check/blob/6cbc1d6fe2571dccabf0494e6a6856ef1d8d2ddf/src/index.js) | Implementation interfaces inspected; behavior not executed |
| WCAG-level filtering; severity filtering; terminal, Markdown and JSON reports; --strict exits nonzero on reported violations. | [bin/check.js](https://github.com/NickCirv/access-check/blob/6cbc1d6fe2571dccabf0494e6a6856ef1d8d2ddf/bin/check.js), [src/auditor.js](https://github.com/NickCirv/access-check/blob/6cbc1d6fe2571dccabf0494e6a6856ef1d8d2ddf/src/auditor.js), [src/formatter.js](https://github.com/NickCirv/access-check/blob/6cbc1d6fe2571dccabf0494e6a6856ef1d8d2ddf/src/formatter.js), [src/index.js](https://github.com/NickCirv/access-check/blob/6cbc1d6fe2571dccabf0494e6a6856ef1d8d2ddf/src/index.js), [src/loader.js](https://github.com/NickCirv/access-check/blob/6cbc1d6fe2571dccabf0494e6a6856ef1d8d2ddf/src/loader.js), [src/parser.js](https://github.com/NickCirv/access-check/blob/6cbc1d6fe2571dccabf0494e6a6856ef1d8d2ddf/src/parser.js), [src/reporter.js](https://github.com/NickCirv/access-check/blob/6cbc1d6fe2571dccabf0494e6a6856ef1d8d2ddf/src/reporter.js), [src/rules.js](https://github.com/NickCirv/access-check/blob/6cbc1d6fe2571dccabf0494e6a6856ef1d8d2ddf/src/rules.js) | Source-backed scope, not a test result |
| Static rules do not evaluate rendered layout, keyboard interaction or the full accessibility experience. A clean result does not establish WCAG conformance. URL mode makes a network request. | [bin/check.js](https://github.com/NickCirv/access-check/blob/6cbc1d6fe2571dccabf0494e6a6856ef1d8d2ddf/bin/check.js), [src/auditor.js](https://github.com/NickCirv/access-check/blob/6cbc1d6fe2571dccabf0494e6a6856ef1d8d2ddf/src/auditor.js), [src/formatter.js](https://github.com/NickCirv/access-check/blob/6cbc1d6fe2571dccabf0494e6a6856ef1d8d2ddf/src/formatter.js), [src/index.js](https://github.com/NickCirv/access-check/blob/6cbc1d6fe2571dccabf0494e6a6856ef1d8d2ddf/src/index.js), [src/loader.js](https://github.com/NickCirv/access-check/blob/6cbc1d6fe2571dccabf0494e6a6856ef1d8d2ddf/src/loader.js), [src/parser.js](https://github.com/NickCirv/access-check/blob/6cbc1d6fe2571dccabf0494e6a6856ef1d8d2ddf/src/parser.js), [src/reporter.js](https://github.com/NickCirv/access-check/blob/6cbc1d6fe2571dccabf0494e6a6856ef1d8d2ddf/src/reporter.js), [src/rules.js](https://github.com/NickCirv/access-check/blob/6cbc1d6fe2571dccabf0494e6a6856ef1d8d2ddf/src/rules.js) | Material limits documented; service compatibility remains open |

## Documentation inventory and disposition

| Existing document | Decision |
| --- | --- |
| [README.md](https://github.com/NickCirv/access-check/blob/6cbc1d6fe2571dccabf0494e6a6856ef1d8d2ddf/README.md) | Rewritten with source-specific purpose, direct checkout setup, limitations and verification status. Old section fragments retained where practical. |

Added `docs/REFERENCE.md` for the observed implementation and command surface, and this research record. Protected license and attribution files remain in their original locations without edits. No source or product UI was changed.

## Quality dimensions

| Dimension | Status | Evidence / next step |
| --- | --- | --- |
| Pinned provenance | Verified | Captured commit, tree and per-file hashes recorded below |
| Interface documentation | Partially verified | Source inspection only; run clean-checkout quickstart |
| Runtime behavior | Unverified | No repository execution in this review |
| Test results | Unverified | Existing tests were not run |
| Deployment / package availability | Unverified | No remote publish or live-service check |
| Visual / link checks | Unverified | Portfolio renderer and independent QA are separate from this authoring step |

## Editorial follow-up

Default failure is driven by critical/serious retained findings; strict fails any retained violation. Added CI command and precise filtering/exit semantics.

## Unresolved issues

Static rules do not evaluate rendered layout, keyboard interaction or the full accessibility experience. A clean result does not establish WCAG conformance. URL mode makes a network request.

A meaningful behavioral test suite was not established from the capture.

## Captured source inventory

This lists captured provenance, not a claim that every line received a full audit. Binary/generated/excluded files are outside the eligible text capture.

| File | SHA-256 | Bytes |
| --- | --- | --- |
| [LICENSE](https://github.com/NickCirv/access-check/blob/6cbc1d6fe2571dccabf0494e6a6856ef1d8d2ddf/LICENSE) | `68729cab364d82364078b08d8580ccfa51dc69c81a7d64e8d8d47a1da6c9349d` | 1072 |
| [README.md](https://github.com/NickCirv/access-check/blob/6cbc1d6fe2571dccabf0494e6a6856ef1d8d2ddf/README.md) | `843ff740f91669eb1cf3335871b8291d03c283ca8e85ac150e6ce1f27447dc0f` | 1964 |
| [package.json](https://github.com/NickCirv/access-check/blob/6cbc1d6fe2571dccabf0494e6a6856ef1d8d2ddf/package.json) | `024591fc299e240563ddc29676793f50708a6a7adf51350f32ffc2fd3452168c` | 624 |
| [.github/workflows/ci.yml](https://github.com/NickCirv/access-check/blob/6cbc1d6fe2571dccabf0494e6a6856ef1d8d2ddf/.github/workflows/ci.yml) | `433fbf65635a767ef5cd787147104c248d0cea6bbd6523c6c862f915e0e3206a` | 384 |
| [bin/check.js](https://github.com/NickCirv/access-check/blob/6cbc1d6fe2571dccabf0494e6a6856ef1d8d2ddf/bin/check.js) | `bf1328e2718db54d44f0042f8e1655e5a8b818cc90d25e5a9ec0f803cd53c23b` | 1747 |
| [src/auditor.js](https://github.com/NickCirv/access-check/blob/6cbc1d6fe2571dccabf0494e6a6856ef1d8d2ddf/src/auditor.js) | `cdbdbee4792df585d9d90266a3e9a1978c72ca2c4cdb81655a8ae4bed1b7d094` | 2797 |
| [src/formatter.js](https://github.com/NickCirv/access-check/blob/6cbc1d6fe2571dccabf0494e6a6856ef1d8d2ddf/src/formatter.js) | `31e2f11a00ecceaa1246fa1ff1e5166b14b6b9ee05479093b57a0b3e1a227e6e` | 5868 |
| [src/index.js](https://github.com/NickCirv/access-check/blob/6cbc1d6fe2571dccabf0494e6a6856ef1d8d2ddf/src/index.js) | `5af1918fa842c4dd10cc68f98ea4d378a5d6c9dcc2612b3b7f23cb06181c6ad8` | 1499 |
| [src/loader.js](https://github.com/NickCirv/access-check/blob/6cbc1d6fe2571dccabf0494e6a6856ef1d8d2ddf/src/loader.js) | `b33c95cf4ae29655fa7b4ea17d6911a21618ef16085bf7aa2d0935f9445ba268` | 2430 |
| [src/parser.js](https://github.com/NickCirv/access-check/blob/6cbc1d6fe2571dccabf0494e6a6856ef1d8d2ddf/src/parser.js) | `012165b3f716398abe4fa921b68e900faac285af1ad5ea40e1ba7a356ec0a244` | 2559 |
| [src/reporter.js](https://github.com/NickCirv/access-check/blob/6cbc1d6fe2571dccabf0494e6a6856ef1d8d2ddf/src/reporter.js) | `748d9f3da732c06bb0208e45ffe86e562716d452d156b708fdda5e979abd5aae` | 4530 |
| [src/rules.js](https://github.com/NickCirv/access-check/blob/6cbc1d6fe2571dccabf0494e6a6856ef1d8d2ddf/src/rules.js) | `ea89fb02057476def5bb031ba2df660fdb4aa1850a38a0e9bbcd7b6baddde826` | 32053 |
