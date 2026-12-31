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
| `build/fonts`, `build/standard-fonts`, `build/vfs_fonts.js` | `fonts/`, `standard-fonts/`, `examples/fonts/` | yes | yes |

The tests load `js/`, not `src/`. If a change has no effect, `js/` is old.

## While you work

```bash
npm ci --ignore-scripts
npm run build:node && npx mocha tests/unit/LayoutBuilder.spec.js
```

Before you finish, run everything as CI does. `npm test` deletes `js/` and `build/` and creates them again:

```bash
npm test
```

- `tests/unit` covers single classes, `tests/integration` covers positions on a page.
- `tests/integration/browserBundle.spec.js` creates a PDF with the browser files. It exists because every other test passed while the browser files were broken by a new version of `core-js`.
- Examples write to `examples/pdfs`, so run them from the root: `node examples/tables-rtl.js`. Some need internet access.

## webpack.config.js

- `sourceType: 'unambiguous'` and the anchored `include` pattern are needed. Without them babel adds polyfills to `core-js` itself, or turns the CommonJS file of `svg-to-pdfkit` into a module without exports.
- `build-tools/string-replace-loader.js` replaces strings in `pdfkit`. After an update of `pdfkit`, check that the strings still exist, because a missing string gives no error.

## Dependencies

Everything in `dependencies` is installed by every user of the library. Put tools in `devDependencies`, and commit `package-lock.json` with the change. Run `npm audit` and `npm audit --omit=dev`.

## Release

Publishing cannot be undone, so the owner decides when to push, tag and publish. Prepare:

1. Move the entries of `[Unreleased]` in `CHANGELOG.md` to the new version.
2. Update `version` with `npm version <version> --no-git-tag-version`. The version is written to the browser files, so do this before the build.
3. Run `npm test` and commit `build/` as its own commit.
4. Check the content with `npm pack --dry-run`. Only `js`, `src`, `build`, `fonts`, `standard-fonts` and the documents belong there.
5. Install the packed file in an empty folder and create one Arabic PDF with it.

A change of the default output, such as the column order of tables, breaks documents that already work around it. Say so in the changelog and use a major version.
