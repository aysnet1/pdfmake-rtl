---
name: upstream-sync
description: How to compare pdfmake-rtl with the original pdfmake and bring its fixes here without losing RTL code. Use it when someone asks to update to a newer pdfmake, to port a fix or feature from it, to update pdfkit or svg-to-pdfkit, or asks whether a bug comes from pdfmake or from this fork.
---

# Sync with pdfmake

This repository is a copy of pdfmake with changes, without a shared git history. The code is based on pdfmake **0.3.16**, plus fixes from its master up to `eff0fb92` (December 29, 2026). Update this line after each sync.

## Merge a new version

The two repositories have no common commit, so make one. Take the trees without `build/` and `examples/pdfs/`, both are generated:

```bash
git fetch https://github.com/bpampuch/pdfmake.git refs/tags/0.3.16:refs/upstream/old refs/tags/<new>:refs/upstream/new
base=$(git commit-tree refs/upstream/old^{tree} -m base)
ours=$(git commit-tree HEAD^{tree} -p $base -m ours)
theirs=$(git commit-tree refs/upstream/new^{tree} -p $base -m theirs)
git worktree add --detach ../sync $ours && cd ../sync
git -c merge.conflictStyle=diff3 merge --no-commit $theirs
```

Copy the result to a branch of the repository and commit it there, these helper commits must not be pushed.

For a fix which is not released yet, use its commit: `git show --format= <commit> -- src tests | git apply --3way`.

Rules for conflicts:

- Where pdfmake solved the same problem as this fork, take its code and its names, then add only what is better here. Every private solution makes the next sync harder.
- Files only here: `src/rtlUtils.js`, `src/bidi.js`, `src/3rd-party/bidi-js`, `src/browser-extensions/fonts/Cairo.js`, `src/extensions`, and the tests `extensions/`, `inlineSvg`, `rtl`, `movedRows`, `AccessPolicy`, `addFont` and `browserBundle`.
- Test files of pdfmake are taken as they are. Different on purpose: two tests in `verticalAlignment.spec.js`, because a table used twice is complete in both places here, and a cell whose row moves to the next page stays aligned.

## Differences which have to stay

| File | What |
| --- | --- |
| `TextInlines.js`, `ElementWriter.js`, `DocMeasure.js`, `DocPreprocessor.js` | order of text, direction and markers of lists, order of table columns, copies of nodes which are used more times |
| `LayoutBuilder.js` | markers on the right, Arabic watermark, `trackVerticalAlignmentStart()`, `measureRest()` for very long words |
| `TableProcessor.js` | right alignment of RTL tables, bottom of the last part of a broken row |
| `Printer.js`, `base.js` | default font of Arabic text, `rtl` and `mathDirection` of the document, `addFont()`, `setArabicFont()`, one warning about policies instead of one for every document |
| `PDFDocument.js` | names of fonts are cleaned, size of PNG images is checked |
| `URLResolver.js` | no header is sent to another origin, pdfmake removes only `Authorization` and `Cookie` |

Not taken from its master: Rolldown and the ESM entry, removal of FileSaver, and `81b8da8c`, which measures the style once for a text, while the font here depends on every word.

## Check

1. All tests of both, `npm test`.
2. Create the PDF of every example with the published pdfmake and with this code, and compare the pages as pictures. Examples without Arabic text must be identical, or the difference needs a reason.
3. The RTL cases of the skill `rtl-layout`, with the code before the sync and after it.

A bug that also happens with the same version of the original pdfmake, with an RTL font and `alignment: 'right'`, belongs to pdfmake, pdfkit or fontkit.

`src/3rd-party/bidi-js/bidi.js` is an unchanged copy of `dist/bidi.mjs` of the package, replace it as a whole. `webpack.config.js` replaces strings in the browser build of `pdfkit`, see the skill `build-test-release`.
