---
name: upstream-sync
description: How to compare pdfmake-rtl with the original pdfmake and bring its fixes here without losing RTL code. Use it when someone asks to update to a newer pdfmake, to port a fix or feature from it, to update pdfkit or svg-to-pdfkit, or asks whether a bug comes from pdfmake or from this fork.
---

# Sync with pdfmake

This repository is a copy of pdfmake with changes, without a shared git history. The code is closest to pdfmake **0.3.4**, plus the security fixes of later versions, which were written again and are not identical. Update this line after each sync.

## Compare

Download the packages instead of guessing. `npm pack` runs no scripts:

```bash
mkdir -p /tmp/upstream && cd /tmp/upstream
npm pack pdfmake@0.3.4 && mkdir -p 0.3.4 && tar xzf pdfmake-0.3.4.tgz -C 0.3.4
diff -ru --strip-trailing-cr 0.3.4/package/src <repository>/src
```

This difference is the RTL layer. Keep it in view while you merge:

- Only here: `src/rtlUtils.js`, `src/bidi.js`, `src/3rd-party/bidi-js`, `src/browser-extensions/fonts/Cairo.js`
- Changed most: `ElementWriter.js`, `LayoutBuilder.js`, `DocMeasure.js`
- Changed a little: `TextInlines.js`, `Printer.js`, `TableProcessor.js`, `DocPreprocessor.js`, `Line.js`

## Port a fix

1. Read the changelog of pdfmake from the base version to the target and list what applies.
2. Port one fix at a time: compare two pdfmake versions with each other, then apply that difference here. Copying whole files removes RTL code silently.
3. After each file, compare again with the base. Every remaining difference must be RTL code or a known security fix. A check for `null` in `LayoutBuilder` was lost this way, and documents that start with a `section` stopped working.
4. Add the test for the fix, then run the RTL cases of the skill `rtl-layout`.

A bug that also happens with the same version of the original pdfmake, with an RTL font and `alignment: 'right'`, belongs to pdfmake, pdfkit or fontkit.

## Copied and patched code

`src/3rd-party/svg-to-pdfkit/source.js` is a copy with local patches in the same folder. `npm run build:3rdparty` copies the original again and applies them, so change the file only together with a patch. `src/3rd-party/bidi-js/bidi.js` is an unchanged copy of `dist/bidi.mjs` of the package, replace it as a whole. pdfmake replaced this copy with the package `@pdfmake/svg-to-pdfkit` in 0.3.15.

`pdfkit` is at 0.17 here and 0.21 there. The newer one has a different import and file layout, so `src/PDFDocument.js`, `webpack.config.js` and the standard fonts must change with it.
