![Nicholas Ashkar — access-check](assets/nicholas-ashkar/banner.png)

# access-check

Checks HTML files, directories and fetched pages for a defined set of accessibility issues without launching a browser.






<a id="usage"></a>

<a id="audit-a-single-html-file"></a>

<a id="audit-all-html-files-in-a-directory"></a>

<a id="audit-a-live-url"></a>

<a id="github-actions"></a>

## What it does

- WCAG-level filtering.
- Severity filtering.
- Terminal, Markdown and JSON reports.
- --strict exits nonzero on reported violations.


<a id="install"></a>

## Quickstart

Prerequisites: Node.js `>=18.0.0` and npm. The checkout below pins the source used for this documentation.

```sh
git clone https://github.com/NickCirv/access-check.git
cd access-check
git checkout 6cbc1d6fe2571dccabf0494e6a6856ef1d8d2ddf
npm install
```

In the cloned directory:

Create `example.html` with this deliberately incomplete image markup:

```html
<!doctype html>
<html lang="en"><head><title>Image check</title></head>
<body><main><h1>Product</h1><img src="product.png"></main></body></html>
```

```sh
node bin/check.js example.html --format json
```

**Expected behavior (illustrative, not captured):** Prints structured accessibility findings for the HTML fixture above, including any implemented rules triggered by the unlabeled image.

Examples are source-inspected, **not runtime-tested**. See the research record for verification gaps.

## Boundaries and data

Static rules do not evaluate rendered layout, keyboard interaction or the full accessibility experience. A clean result does not establish WCAG conformance. URL mode makes a network request.

By default, critical or serious findings cause exit `1`; warning/info findings alone do not. Add `--strict` to fail on any retained violation. See [exit status and CI](docs/REFERENCE.md#exit-status-and-ci) for the exact behavior and an example.


<a id="ci-integration"></a>

## Development

The manifest defines `npm test` as:

```sh
node bin/check.js --help
```

No separate behavioral test file was captured. Tests were not run for this documentation revision.

See [implementation and command reference](docs/REFERENCE.md) for the package scripts and inspected interfaces, and [research record](docs/RESEARCH.md) for the pinned source, document decisions and unresolved checks.

## License and contact

See [LICENSE](LICENSE) for the original terms and attribution. Legal text is unchanged.

[Nicholas Ashkar](https://nicholashkar.com/) · [Discuss a project](https://nicholashkar.com/#oxblood-contact)
