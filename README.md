# pdfmake-RTL [![Node.js CI][githubactions_img]][githubactions_url] [![GitHub][github_img]][github_url] [![npm][npm_img]][npm_url]

[githubactions_img]: https://github.com/aysnet1/pdfmake-rtl/actions/workflows/node.js.yml/badge.svg?branch=master
[githubactions_url]: https://github.com/aysnet1/pdfmake-rtl/actions
[github_img]: https://img.shields.io/github/release/aysnet1/pdfmake-rtl.svg?colorB=0E7FBF
[github_url]: https://github.com/aysnet1/pdfmake-rtl/releases/latest
[npm_img]: https://img.shields.io/npm/v/pdfmake-rtl.svg?colorB=0E7FBF
[npm_url]: https://www.npmjs.com/package/pdfmake-rtl

**PDFMake RTL** is an enhanced version of [PDFMake](https://www.npmjs.com/package/pdfmake) with **automatic RTL (Right-to-Left) language support** for Arabic, Persian (Farsi) and Urdu. No manual configuration needed, just write your content and the library automatically detects and handles RTL text!

Documents written for PDFMake work here too, with automatic RTL support added. The code is based on pdfmake **0.3.16**.

> Coming from version 2? Version 3 fixes the order of digits, brackets and table columns, so remove workarounds for these bugs. See the [changelog](CHANGELOG.md).

## 🚀 Key Features

- ✅ **Automatic RTL Detection** - No need to set `rtl` flags
- ✅ **Smart Table Column Reversal** - Arabic/Persian/Urdu tables automatically reverse columns
- ✅ **Unicode Script Detection** - Supports Arabic, Persian, Urdu, and extensions
- ✅ **Automatic Font Selection** - Uses appropriate fonts per language
- ✅ **Proper Text Alignment** - RTL text aligns right, LTR text aligns left
- ✅ **List Bullet Positioning** - Bullets positioned correctly for RTL lists
- ✅ **Mixed Content Support** - Handles Arabic/Persian/Urdu/English mixed content
- ✅ **Fonts in One Line** - `addFont()` accepts a URL, a file or binary data
- ✅ **PDFMake Compatible** - Same document definition as PDFMake

## 🌐 Live Demo

👉 [View Live Demo on Netlify](https://pdfmake-rtl.netlify.app)

PDF document generation library for server-side and client-side in pure JavaScript.

Check out [the playground](http://aysnet1.github.io/pdfmake-rtl/playground.html) and [examples](https://github.com/aysnet1/pdfmake-rtl/tree/master/examples).

## Documentation

The document definition is the one of pdfmake, see its documentation at [pdfmake.github.io/docs](https://pdfmake.github.io/docs/). This page describes what pdfmake-rtl adds.

### Features

#### 🔤 RTL Language Support

- **Automatic RTL detection** for Arabic, Persian (Farsi) and Urdu
- **Smart table column reversal** — columns automatically reverse for RTL content
- **Automatic font selection** — uses the Cairo font, or [your own font](#fonts), for Arabic, Persian and Urdu text
- **Proper text alignment** — RTL text automatically aligns right, LTR aligns left
- **List bullet positioning** — bullets and numbers positioned correctly for RTL lists
- **Mixed content handling** — Arabic, Latin text, numbers and brackets in one paragraph are ordered with the [Unicode Bidirectional Algorithm](https://www.unicode.org/reports/tr9/)
- **Numbers and maths** — phone numbers, amounts and expressions such as `(5 + 3) × 2 = 16` stay readable inside of Arabic text, and [`mathDirection`](#maths-from-right-to-left) writes maths from right to left
- **Unicode script detection** — supports Arabic, Persian, Urdu characters and extensions

#### 🗒️ Supported RTL Languages

| Language          | Script  | Auto Font |
| ----------------- | ------- | --------- |
| Arabic            | العربية | Cairo     |
| Persian (Farsi)   | فارسی   | Cairo     |
| Urdu              | اردو    | Cairo     |

#### 📄 General Features

- line-wrapping,
- text-alignments (left, right, centered, justified),
- numbered and bulleted lists (with RTL-aware bullet positioning),
- tables and columns
  - auto/fixed/star-sized widths,
  - col-spans and row-spans,
  - headers automatically repeated in case of a page-break,
  - horizontal and vertical alignment (`tableAlignment`, `verticalAlignment`),
  - **automatic column reversal for RTL content**,
- images and vector graphics,
- convenient styling and style inheritance,
- page headers and footers:
  - static or dynamic content,
  - access to current page number and page count,
- background-layer,
- page dimensions and orientations,
- margins,
- document sections,
- columns with text that continues in the next one (`snakingColumns`),
- outlines (bookmarks),
- custom page breaks,
- font embedding (Cairo font included for RTL support),
- support for complex, multi-level (nested) structures,
- table of contents,
- optional [Markdown, HTML and LaTeX](docs/extensions.md),
- helper methods for opening/printing/downloading the generated PDF,
- setting of PDF metadata (e.g. author, subject).

## 📦 Installation

```bash
npm install pdfmake-rtl
```

The same code is also published as `@digicole/pdfmake-rtl`.

| Where | What is needed |
| --- | --- |
| Server | Node.js 22.13 or newer |
| Browser | Chrome or Edge 109, Firefox 102, Safari 14, or newer |

`build/pdfmake.min.js` has 975 KB (339 KB compressed). Fonts are separate: `build/fonts/Cairo.js` has 895 KB and `build/vfs_fonts.js`, with all the fonts of the examples, has 2.1 MB.

## ⚡ Quick Start — Browser (Client-Side)

```html
<!-- Load pdfmake-rtl + fonts -->
<script src="https://unpkg.com/pdfmake-rtl/build/pdfmake.min.js"></script>
<script src="https://unpkg.com/pdfmake-rtl/build/vfs_fonts.js"></script>
<!-- <script src="https://unpkg.com/pdfmake-rtl/build/fonts/Cairo.js"></script> -->

<script>
	var dd = {
		rtl: true, // the whole document is right-to-left, also its Latin text and tables
		content: [
			// RTL paragraph — auto-detected, no configuration needed
			{ text: "مرحباً بكم في مكتبة pdfmake-rtl", fontSize: 20, bold: true },
			{
				text: "هذه المكتبة تدعم اللغة العربية تلقائياً",
				margin: [0, 0, 0, 15],
			},

			// RTL table — write columns in reading order, the first one is drawn on the right
			{
				table: {
					widths: ["*", "*", "*"],
					body: [
						[
							{ text: "الاسم", bold: true },
							{ text: "القسم", bold: true },
							{ text: "الراتب", bold: true },
						],
						["أحمد محمد", "تكنولوجيا", "5000"],
						["فاطمة علي", "تسويق", "6000"],
					],
				},
			},

			// Force RTL on any table with rtl: true
			{
				table: {
					rtl: true,
					widths: ["*", "*", "*"],
					body: [
						[
							{ text: "#", bold: true },
							{ text: "Name", bold: true },
							{ text: "Status", bold: true },
						],
						["1", "Ali Hassan", "Active"],
						["2", "Sara Ahmed", "Active"],
					],
				},
			},
		],
	};

	pdfMake.createPdf(dd).open();
</script>
```

> 📄 See the full working example: [`examples/simple-rtl-table.html`](examples/simple-rtl-table.html)

## ⚡ Quick Start — Node.js (Server-Side)

```js
var pdfmake = require("pdfmake-rtl");

// Add fonts
// Cairo is the default font for RTL languages (Arabic, Persian, Urdu)
// Roboto is the default font for LTR/Latin text
var Roboto = require("pdfmake-rtl/fonts/Roboto");
pdfmake.addFonts(Roboto);

var Cairo = require("pdfmake-rtl/fonts/Cairo");
pdfmake.addFonts(Cairo);

var dd = {
	rtl: true, // the whole document is right-to-left, also its Latin text and tables
	content: [
		{ text: "مرحباً بكم في مكتبة pdfmake-rtl", fontSize: 20, bold: true },
		{
			table: {
				widths: ["*", "*", "*"],
				body: [
					[
						{ text: "الاسم", bold: true },
						{ text: "القسم", bold: true },
						{ text: "الراتب", bold: true },
					],
					["أحمد محمد", "تكنولوجيا", "5000"],
					["فاطمة علي", "تسويق", "6000"],
				],
			},
		},
	],
};

var pdf = pdfmake.createPdf(dd);
pdf.write("output.pdf").then(() => console.log("PDF created!"));
```

### Fonts

One line is enough to add a font. The second parameter is a URL, a path of a file (Node.js), binary data (`Buffer`, `Uint8Array` or `ArrayBuffer`), or an object with one of these for each style:

```js
pdfmake.addFont("Amiri", "https://example.com/fonts/Amiri-Regular.ttf");
pdfmake.addFont("Amiri", {
	normal: "fonts/Amiri-Regular.ttf",
	bold: "fonts/Amiri-Bold.ttf",
});

var dd = { content: [{ text: "مرحباً", font: "Amiri" }] };
```

The styles are `normal`, `bold`, `italics` and `bolditalics`. A missing style uses the closest one, so bold text does not fail when only `normal` is defined.

Arabic, Persian and Urdu text without a font of its own uses Cairo. To use your font instead, everywhere, add `arabic: true`:

```js
pdfmake.addFont("Amiri", "fonts/Amiri-Regular.ttf", { arabic: true });
pdfmake.setArabicFont("Amiri"); // the same for a font which is already defined, null for Cairo again
```

In a browser use `pdfMake` instead of `pdfmake`. For a file selected by the user:

```js
pdfMake.addFont("MyFont", await file.arrayBuffer(), { arabic: true });
```

`addFonts()` and `setFonts()` of pdfmake work as before, and the [access policies](#untrusted-document-definitions) apply to fonts too. A font needs Arabic letters to show Arabic text.

### Direction

The direction is detected from the content. Use these properties when you need another result:

| Property | Where | Effect |
| --- | --- | --- |
| `rtl: true` or `rtl: false` | the document, or any node, also a parent `stack` or `columns` | default alignment, order of table columns, side of list markers and the first column of `snakingColumns` |
| `rtl: true` or `rtl: false` | `table` | order of columns of this table |
| `alignment` | any node or style | always wins over the automatic alignment |
| `direction: 'rtl'` or `'ltr'` | text or a part of it | order of words in the text |

```js
{ rtl: false, table: { body: [["1", "الأول"], ["2", "الثاني"]] } } // columns from left to right
{ text: "سلام pdfmake", direction: "ltr" } // the sentence begins on the left
```

A paragraph is right-to-left if its first letter is Arabic or if most of its letters are Arabic. A table or a list is right-to-left if at least 30% of its cells or items have Arabic text.

See [`examples/arabic-mixed.js`](examples/arabic-mixed.js) for tables with `colSpan` and `rowSpan`, numbers, brackets and maths.

### Maths from right to left

Maths with Latin digits is written from left to right, also inside of Arabic text. In countries where pupils write it from right to left, set `mathDirection` for the document, a style, a node or a part of the text:

```js
pdfmake.createPdf({
	mathDirection: "rtl",
	content: [
		"ناتج 3 + 5 = 8", //            8 = 5 + 3 ناتج
		"-2,5 + 4 = 1,5", //            1,5 = 4 + 2,5-
		{ text: "3 + 5 = 8", mathDirection: "ltr" },
	],
});
```

- Only the order of numbers and operators changes. Digits of a number stay as they are: `3,5`, `1 250,50`, `50%`, `3/4`, `2x²`.
- The sign of a negative number is on its right, and `<` and brackets are mirrored.
- Dates, times, phone numbers, page ranges (`10-15`) and scores (`3-2`) do not change. Write a division with spaces, `15 / 3`, because `3/4` is a fraction.
- A paragraph with nothing but maths begins on the right. Maths in a Latin sentence does not change.
- Without `mathDirection`, maths with Arabic digits (`٣ + ٥ = ٨`) and equations with Arabic letters (`س + 3 = 7`) are written from right to left. `mathDirection: "ltr"` changes the first of them.

See [`examples/math-direction.js`](examples/math-direction.js).

### Lists with Arabic letters

Ordered lists have two more types than pdfmake, also in nested lists and as `listType` of one item:

| `type` | Markers |
| --- | --- |
| `arabic-alpha` | أ ب ت ث ج ح خ … |
| `arabic-abjad` | أ ب ج د هـ و ز … |

```js
{
	type: "arabic-alpha",
	ol: [
		"السؤال الأول",
		{ type: "arabic-abjad", separator: ["(", ")"], ol: ["الجزء الأول", "الجزء الثاني"] },
		"السؤال الثاني",
	],
}
```

After the last letter it continues with أأ, أب and so on. `start`, `reversed`, `counter` and `separator` work as for the other types.

### Markdown, HTML and LaTeX

Optional extensions turn Markdown, HTML and formulas into formatted, right-to-left pages. They are included in the package and loaded only when you use them:

```js
const pdfmake = require("pdfmake-rtl");
pdfmake.addFonts(require("pdfmake-rtl/fonts/Cairo"));

pdfmake.use(require("pdfmake-rtl/markdown")()); // { markdown } and { html }
pdfmake.use(require("pdfmake-rtl/latex")()); // { latex }, and $...$ in Markdown

pdfmake.createPdf({
	content: [
		{ markdown: "# درس الكسور\n\n- نصف: $\\frac{1}{2}$\n- ربع: $\\frac{1}{4}$" },
		{ html: "<table><tr><th>التلميذ</th><th>العدد</th></tr><tr><td>أحمد</td><td>15</td></tr></table>" },
	],
}).write("lesson.pdf");
```

The text can come from users: it cannot read files or URLs. See [docs/extensions.md](docs/extensions.md) for the browser, styles, supported elements and limits.

### Untrusted document definitions

A document definition can read local files and URLs. If any part of it comes from users, restrict both:

```js
const path = require('path');
const pdfmake = require('pdfmake-rtl');

const allowedFolders = [
	path.resolve('assets'),
	path.dirname(require.resolve('pdfmake-rtl/fonts/Cairo')) // fonts of the package
];

pdfmake.setUrlAccessPolicy(url => new URL(url).origin === 'https://cdn.example.com');
pdfmake.setLocalAccessPolicy(file => allowedFolders.some(folder => path.resolve(file).startsWith(folder + path.sep)));
```

See [SECURITY.md](SECURITY.md) for details.

## Building from sources

Node.js 22.13 or newer is needed.

```bash
git clone https://github.com/aysnet1/pdfmake-rtl.git
cd pdfmake-rtl
npm ci --ignore-scripts
npm run build
```

`npm test` builds the library, runs the tests and checks the code style.

## License

MIT

## Credits

### pdfmake-rtl

- [@aysnet1](https://github.com/aysnet1) — Creator & Maintainer

### pdfmake (Original Library)

- [@bpampuch](https://github.com/bpampuch) — Founder
- [@liborm85](https://github.com/liborm85) — Maintainer

pdfmake is based on a truly amazing library [pdfkit](https://github.com/devongovett/pdfkit) (credits to [@devongovett](https://github.com/devongovett)).

Thanks to all contributors.
