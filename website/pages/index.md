---
slug: 
number: 1
nav: Getting started
title: Create Arabic PDF files with JavaScript
heading: Arabic PDF files with JavaScript
description: pdfmake-rtl creates PDF files with Arabic, Persian and Urdu text, tables and lists in Node.js and in the browser. Install it and try it live.
reference: Document definition|document-definition-object/; Client-side|getting-started/client-side/; Server-side|getting-started/server-side/
---
You describe the document as a JavaScript object. pdfmake-rtl prints it with joined letters, tables that start on the right, and numbers in their place.

**No right-to-left text in your document?** Use the official [pdfmake](https://github.com/bpampuch/pdfmake).

::: example start-first
caption: Change a name or a mark and look at the page.
alt: PDF page with an Arabic title and a table of pupils, subjects and marks that starts on the right.
:::

## Node.js {#node}

```bash
npm install pdfmake-rtl
```

```js
const pdfmake = require("pdfmake-rtl");

pdfmake.addFonts(require("pdfmake-rtl/fonts/Cairo"));
pdfmake.addFonts(require("pdfmake-rtl/fonts/Roboto"));

pdfmake.createPdf(doc).write("results.pdf");
```

Node.js 22.13 or newer.

## Browser {#browser}

```html
<script src="https://unpkg.com/pdfmake-rtl@3/build/pdfmake.min.js"></script>
<script src="https://unpkg.com/pdfmake-rtl@3/build/fonts/Cairo.js"></script>

<script>
  pdfMake.createPdf(doc).download("results.pdf");
</script>
```

Chrome and Edge 109, Firefox 102, Safari 14, or newer. Cairo has Arabic and Latin letters. A document without any Arabic needs `defaultStyle: { font: "Cairo" }` if only Cairo is loaded.

## Output {#output}

| Method | Where | Result |
| --- | --- | --- |
| `download("file.pdf")` | browser | saves the file |
| `open()`, `print()` | browser | opens or prints it in a new tab |
| `getBlob()` | browser | `Blob`, for an upload |
| `write("file.pdf")` | Node.js | writes the file |
| `getBuffer()`, `getBase64()`, `getDataUrl()` | both | the content, for a server response or an e-mail |
| `getStream()` | both | PDFKit document |

All of them return a promise.

```js
app.get("/results.pdf", async (request, response) => {
  response.type("pdf").send(await pdfmake.createPdf(doc).getBuffer());
});
```

## New in version 3 {#new}

| Feature | Write |
| --- | --- |
| [Whole page from right to left](arabic-rtl-text/#direction) | `rtl: true` |
| [Maths from right to left](arabic-rtl-text/#maths) | `mathDirection: "rtl"` |
| [Lists with أ ب ت or أ ب ج](arabic-rtl-text/#lists) | `type: "arabic-alpha"`, `"arabic-abjad"` |
| [Your own font in one line](arabic-fonts-pdf/) | `addFont("Amiri", file, { arabic: true })` |
| [Markdown and HTML](markdown-html-to-pdf/) | `{ markdown }`, `{ html }` |
| [LaTeX formulas](latex-formulas-pdf/) | `{ latex }` |
| [Columns like in a newspaper](page-layout/#snaking) | `snakingColumns: true` |
| [Table in the middle of the page](arabic-tables-pdf/#position) | `tableAlignment: "center"` |
| [Bookmarks](headers-footers-contents/#outlines) | `outline: true` |
| [SVG inside a sentence](images-svg-qr/#svg) | `text: ["…", { svg }]` |

Coming from version 2: remove code that reverses words, digits or columns, then compare your files. The [changelog](https://github.com/aysnet1/pdfmake-rtl/blob/master/CHANGELOG.md) has every change.
