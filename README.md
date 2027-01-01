# pdfmake-rtl

[![npm](https://img.shields.io/npm/v/pdfmake-rtl.svg?colorB=0E7FBF)](https://www.npmjs.com/package/pdfmake-rtl)
[![Node.js CI](https://github.com/aysnet1/pdfmake-rtl/actions/workflows/node.js.yml/badge.svg?branch=master)](https://github.com/aysnet1/pdfmake-rtl/actions)

Create PDF files with Arabic, Persian and Urdu text, in Node.js and in the browser.

The direction of text, tables and lists is found for you, and numbers, brackets and maths stay in the right order.

> **No right-to-left text in your documents?** Use the official [pdfmake](https://github.com/bpampuch/pdfmake) instead.

![A page with an Arabic title, a table, a list and maths](docs/images/example.png)

[Live demo](https://pdfmake-rtl.netlify.app) · [Examples](examples) · [Changelog](CHANGELOG.md)

## Install

```bash
npm install pdfmake-rtl
```

Node.js 22.13 or newer is needed. Browsers: Chrome or Edge 109, Firefox 102, Safari 14, or newer.

## Node.js

```js
const pdfmake = require("pdfmake-rtl");

pdfmake.addFonts(require("pdfmake-rtl/fonts/Cairo"));

pdfmake.createPdf({
	content: [
		{ text: "نتائج القسم", fontSize: 22, bold: true, margin: [0, 0, 0, 10] },
		{
			table: {
				widths: ["*", "*", "*"],
				body: [
					["التلميذ", "المادة", "العدد"],
					["أحمد", "الرياضيات", "15,5"],
					["سارة", "العربية", "18"],
				],
			},
		},
	],
}).write("results.pdf");
```

## Browser

```html
<script src="https://unpkg.com/pdfmake-rtl@3/build/pdfmake.min.js"></script>
<script src="https://unpkg.com/pdfmake-rtl@3/build/fonts/Cairo.js"></script>

<script>
	pdfMake.createPdf({ content: "مرحبا بكم" }).download("hello.pdf");
</script>
```

Use `open()` or `print()` instead of `download()` to show or print the PDF.

## What you can write

| You want | You write |
| --- | --- |
| Arabic text, tables and lists | nothing, it is automatic |
| The whole page from right to left | `rtl: true` in the document |
| Your own font | `pdfmake.addFont("Amiri", "Amiri.ttf", { arabic: true })` |
| A list with أ ب ت ث | `{ type: "arabic-alpha", ol: [...] }` |
| A list with أ ب ج د | `{ type: "arabic-abjad", ol: [...] }` |
| Maths from right to left | `mathDirection: "rtl"` |
| Markdown | `{ markdown: "# درس" }` with the [extension](docs/extensions.md) |
| HTML | `{ html: "<h1>درس</h1>" }` with the [extension](docs/extensions.md) |
| Formulas | `{ latex: "\\frac{1}{2}" }` with the [extension](docs/extensions.md) |

## Documentation

- [Right-to-left text](docs/right-to-left.md): direction, tables, lists and maths
- [Fonts](docs/fonts.md): included fonts and your own
- [Markdown, HTML and LaTeX](docs/extensions.md)
- [Security](SECURITY.md): read it if the content comes from users
- [Document definition](https://pdfmake.github.io/docs/): the format is the one of pdfmake, for everything else such as images, columns, headers, footers and styles

## Upgrade from version 2

Version 3 fixes the order of numbers, brackets and table columns. Remove workarounds for these problems, then compare your PDF files. The [changelog](CHANGELOG.md) has the complete list.

## Development

```bash
git clone https://github.com/aysnet1/pdfmake-rtl.git
cd pdfmake-rtl
npm ci --ignore-scripts
npm test
```

`npm test` builds the library, runs the tests and checks the code style.

## License

[MIT](LICENSE). Made by [@aysnet1](https://github.com/aysnet1), based on [pdfmake](https://github.com/bpampuch/pdfmake) by [@bpampuch](https://github.com/bpampuch) and [@liborm85](https://github.com/liborm85), and on [PDFKit](https://github.com/foliojs/pdfkit).
