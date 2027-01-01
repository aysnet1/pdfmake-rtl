---
name: build-test-release
description: How to build, test, lint and prepare a release of pdfmake-rtl. Use it before running tests, after any change in `src`, when tests seem to ignore a change, when `build/` or `js/` is involved, when webpack or babel fails, when adding a dependency, and for every version bump or npm publish.
---

# Build, test and release

## What is generated from what

| Folder | Comes from | In git | On npm |
| --- | --- | --- | --- |
| `js/` | `src/` by babel, `npm run build:node` | no | yes, `main` |
| `build/pdfmake*.js` | `src/` and `node_modules` by webpack, `npm run build:browser` | yes | yes, `browser` |
| `build/extensions/*.js` | `src/extensions/` and its packages by webpack. `node/` has its own HTML parser, the other files use the parser of the browser | yes | yes, through `html.js`, `markdown.js` and `latex.js` |
| `build/fonts`, `build/standard-fonts`, `build/vfs_fonts.js` | `src/browser-extensions/fonts`, `src/browser-extensions/standard-fonts` with metrics from `pdfkit`, `examples/fonts/` | yes | yes |

The tests of `unit` and `integration` load `src/`, the tests of `browser` load `build/`. Examples and the dev playground load `js/`, so if a change has no effect there, `js/` is old.

## While you work

```bash
npm ci --ignore-scripts
npx vitest run tests/unit/LayoutBuilder.spec.js
npm run test:src # all tests which do not need a build
```

Before you finish, run everything as CI does. `npm test` deletes `js/` and `build/` and creates them again:

```bash
npm test
```

- `tests/unit` covers single classes, `tests/integration` covers positions on a page. Most files are the ones of pdfmake, so put tests for this fork into files of their own (`extensions/`, `inlineSvg`, `rtl`, `movedRows`, `AccessPolicy`, `addFont`, `browserBundle`): the next sync replaces the others.
- `tests/browser/browserBundle.spec.js` creates a PDF with the browser files. It exists because every other test passed while the browser files were broken by a new version of `core-js`.
- Examples write to `examples/pdfs`, so run them from the root: `node examples/tables-rtl.js`. Some need internet access.

## webpack.config.js

- `sourceType: 'unambiguous'` and the anchored `include` pattern are needed. Without them babel adds polyfills to `core-js` itself, or turns CommonJS packages into modules without exports.
- `build-tools/string-replace-loader.js` replaces strings in `pdfkit.browser.mjs`. The build fails if a string is missing, for example after an update of `pdfkit`.
- `pdfkit` has a build of its own for browsers with a simple stream: only the events `data` and `end` work in both, not `readable` and `read()`.

To build only one part: `npx webpack --config-name markdown` (`library`, `html`, `markdown`, `latex`, `node/html`, `node/markdown`).

## Dependencies

Everything in `dependencies` is installed by every user of the library. Put tools in `devDependencies`, and commit `package-lock.json` with the change. Run `npm audit` and `npm audit --omit=dev`.

Node.js 22.13 is the oldest version which can load `xmldoc` 3 and Babel 8. Keep `engines` in `package.json`, the versions in `.github/workflows` and `README.md` equal.

## Release

Publishing cannot be undone, so the owner decides when to push, tag and publish. Prepare:

1. Move the entries of `[Unreleased]` in `CHANGELOG.md` to the new version.
2. Update `version` with `npm version <version> --no-git-tag-version`. The version is written to the browser files, so do this before the build.
3. Run `npm test` and commit `build/` as its own commit.
4. Run the spell checker [typos](https://github.com/crate-ci/typos), it is one of the checks on GitHub.
5. Check the content with `npm pack --dry-run`. Only `js`, `src`, `build`, `fonts`, `standard-fonts` and the documents belong there.
6. Install the packed file in an empty folder and create one Arabic PDF with it.

A release on GitHub with the tag `<version>` starts `.github/workflows/release.yml`, which tests again and publishes both names on npm. The same workflow started by hand is only a rehearsal and publishes nothing.

A change of the default output, such as the column order of tables, breaks documents that already work around it. Say so in the changelog and use a major version.
