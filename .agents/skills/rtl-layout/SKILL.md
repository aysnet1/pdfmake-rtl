---
name: rtl-layout
description: How right-to-left layout works in pdfmake-rtl and how to change it safely. Use it for any bug or feature about Arabic, Persian, Urdu or Hebrew text, digits, bidi order, brackets, alignment, table column order, RTL lists, the Cairo font or the `rtl` and `direction` properties, even when the request only says "the text comes out wrong" or "the columns are flipped".
---

# RTL layout

RTL support is what this fork adds to pdfmake. It is spread over the whole pipeline, so find the stage that causes a problem before changing code.

## Pipeline

| Stage | File | What RTL adds |
| --- | --- | --- |
| Default font | `src/Printer.js` | `_containsRTLContent()` picks Cairo 14 or Roboto 12, only when the document has no `defaultStyle` |
| Preprocess | `src/DocPreprocessor.js`, `src/rtlUtils.js` | sets `alignment`, reverses table columns, marks `table._rtl` |
| Measure | `src/TextInlines.js`, `src/DocMeasure.js` | font per text, `isRTL` and `direction` per inline, list markers |
| Build | `src/LayoutBuilder.js`, `src/TableProcessor.js` | shifts RTL tables to the right, puts list markers on the right |
| Write line | `src/ElementWriter.js` `adjustRTLInlines()` | reorders the inlines of a line (simplified bidi) |
| Draw | `fontkit` through `pdfkit` | shapes letters, and reverses the glyphs of a whole Arabic inline |

Two facts explain most bugs:

- **Order is decided twice.** `adjustRTLInlines()` orders inlines, then `fontkit` reverses every glyph inside an inline whose script is Arabic. Digits inside such an inline are reversed too, so digits need an inline of their own.
- **Preprocessing changes the document definition of the user.** Running it twice on the same object must give the same result. Anything that reverses or replaces has to leave a mark and check it.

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
- Brackets, a dot after a number, a slash between scripts
- A paragraph that wraps, with every `alignment`, `justify` included
- Tables: automatic, `rtl: true` on the node, on `table` and on a parent `stack` or `columns`, `colSpan`, `rowSpan`, `widths`
- The same document definition used for two PDFs, and a header function that returns the same object for every page
- Text only in `header`, `footer` or a nested `text` array
- Emoji and Hindi, which use the zero width joiner without being RTL

Read [references/known-issues.md](references/known-issues.md) before you start: the problem may be listed there with its cause. Remove an entry when you fix it.
