---
name: rtl-layout
description: How right-to-left layout works in pdfmake-rtl and how to change it safely. Use it for any bug or feature about Arabic, Persian, Urdu or Hebrew text, digits, bidi order, brackets, alignment, table column order, RTL lists, the Cairo font or the `rtl` and `direction` properties, even when the request only says "the text comes out wrong" or "the columns are flipped".
---

# RTL layout

RTL support is what this fork adds to pdfmake. It is spread over the whole pipeline, so find the stage that causes a problem before changing code.

## Pipeline

| Stage | File | What RTL adds |
| --- | --- | --- |
| Default font | `src/Printer.js` | without `defaultStyle`, the Arabic font in size 14 for documents with Arabic text, if it is registered. `getArabicFont()` in `src/rtlUtils.js` gives its name: Cairo, or the one set by `setArabicFont()` |
| Preprocess | `src/DocPreprocessor.js`, `src/rtlUtils.js` | decides the direction of tables and reverses their columns, marks `_rtl` |
| Measure text | `src/TextInlines.js`, `src/bidi.js` `splitByDirection()` | direction of the paragraph, one embedding level per inline, font and default alignment |
| Measure lists | `src/DocMeasure.js` `setListDirection()` | direction of lists, markers, table of contents |
| Build | `src/LayoutBuilder.js`, `src/TableProcessor.js` | RTL tables are on the right (`alignTable()`, the default of `tableAlignment`), puts list markers on the right |
| Write line | `src/ElementWriter.js` `alignLine()`, `src/bidi.js` `reorderLine()` | puts the inlines of a finished line into visual order |
| Draw | `fontkit` through `pdfkit` | shapes letters, and reverses the glyphs of a whole Arabic inline |

`src/3rd-party/bidi-js` is a copy of the package `bidi-js` (Unicode Bidirectional Algorithm). Do not write rules for brackets or punctuation by hand, the algorithm has them.

Facts that explain most bugs:

- **Levels belong to the paragraph, order belongs to the line.** `splitByDirection()` sees the whole paragraph and stores `_bidi.level` in each inline. `reorderLine()` runs after line breaking and only sorts. A rule that needs the text around belongs to the first one.
- **`fontkit` reverses every glyph of an inline with Arabic letters**, digits included, and depending on its Unicode data also inlines with only Arabic digits. `getDrawnText()` compensates for it, so numbers always have an inline of their own.
- **Numbers and maths are an exception to the algorithm.** `findNumericParts()` isolates phone numbers, grouped numbers and maths with Latin digits as left-to-right. `mathDirection: 'rtl'` turns the maths: numbers are units with an even level, everything between them has an odd level. `isSum()` decides what is maths and what is a date or a range. `direction` on a part without letters is stronger than `mathDirection`.
- **Preprocessing changes the document definition of the user** and runs more than once on it: for the next document, for every page of a header, and again with `pageBreakBefore`. Reversed rows are remembered in a `WeakSet`, so each row is reversed once.
- **`rtl` is what the user asked for, `_rtl` is what was detected.** An explicit `rtl` of the closest parent wins, `alignment` wins over both.

## Workflow

1. Reproduce the problem as positions, not by eye. The script prints every line in the order it is drawn, from left to right:

   ```bash
   npm run build:node
   node .agents/skills/rtl-layout/scripts/print-lines.js "{ content: ['السنة 2026'] }"
   ```

   Its output shows inlines, not glyphs. For digits and letter shapes also create a PDF and look at it, for example with `pdftoppm -png`.
2. Compare with the expected order of the [Unicode Bidirectional Algorithm](https://www.unicode.org/reports/tr9/). A browser with `dir="rtl"` is a quick reference.
3. Write a failing test first. Use a new document definition for each case.
4. Fix the earliest stage that has the information. A fix in `ElementWriter` cannot see the paragraph, only one line.
5. Check the cases below, because a fix for one often breaks another.

## Cases to check

- Arabic only, Latin only, one Arabic word in a Latin sentence, one Latin word in an Arabic sentence
- Latin, Arabic-Indic (`٢٠٢٦`) and Persian (`۱۲۳`) digits: alone, next to letters (`بـ50`), dates, phone numbers, percent
- Brackets, a dot after a number, a slash between scripts, maths with brackets and `=`, all of them also with `mathDirection: 'rtl'`
- A paragraph that wraps, with every `alignment`, `justify` included
- Tables: automatic, `rtl: true` on the node, on `table` and on a parent `stack` or `columns`, `colSpan`, `rowSpan`, `widths`
- The same document definition used for two PDFs, and a header function that returns the same object for every page
- Text only in `header`, `footer` or a nested `text` array
- Emoji and Hindi, which use the zero width joiner without being RTL

Read [references/known-issues.md](references/known-issues.md) before you start: the problem may be a known limit. `tests/integration/rtl.spec.js` has a test for every case above, add yours there. `examples/arabic-mixed.js` creates one PDF with all of them, look at it before you finish.
