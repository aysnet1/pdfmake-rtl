# Markdown, HTML and LaTeX

Three optional extensions of pdfmake-rtl. They are part of the package, so there is nothing else to install, and nothing is loaded until you use them.

| Extension | Adds | Browser file | Size (gzip) |
| --- | --- | --- | --- |
| `pdfmake-rtl/html` | `{ html: '<h1>...</h1>' }` | `build/extensions/html.js` | 28 KB (11 KB) |
| `pdfmake-rtl/markdown` | `{ markdown: '# ...' }` and `{ html }` | `build/extensions/markdown.js` | 107 KB (36 KB) |
| `pdfmake-rtl/latex` | `{ latex: '\\frac{1}{2}' }`, and `$...$` in Markdown | `build/extensions/latex.js` | 1.9 MB (700 KB) |

The result is made of normal pdfmake nodes: real text that can be selected and searched, tables that continue on the next page with their header, links and page breaks. Formulas are vector graphics.

See [`examples/markdown-html-latex.js`](../examples/markdown-html-latex.js) for one document with all of them.

## Node.js

```js
const pdfmake = require('pdfmake-rtl');
const markdown = require('pdfmake-rtl/markdown');
const latex = require('pdfmake-rtl/latex'); // only if you need formulas

pdfmake.addFonts(require('pdfmake-rtl/fonts/Cairo'));
pdfmake.addFonts(require('pdfmake-rtl/fonts/Roboto'));

pdfmake.use(markdown());
pdfmake.use(latex());

pdfmake.createPdf({
	content: [
		{ markdown: '# درس الكسور\n\nنصف التفاحة هو $\\frac{1}{2}$.' },
		{ html: '<table><tr><th>التلميذ</th><th>العدد</th></tr><tr><td>أحمد</td><td>15</td></tr></table>' },
		'You can mix them with any other content'
	]
}).write('lesson.pdf');
```

## Browser

```html
<script src="https://unpkg.com/pdfmake-rtl@3/build/pdfmake.min.js"></script>
<script src="https://unpkg.com/pdfmake-rtl@3/build/fonts/Cairo.js"></script>
<script src="https://unpkg.com/pdfmake-rtl@3/build/extensions/markdown.js"></script>
<script src="https://unpkg.com/pdfmake-rtl@3/build/extensions/latex.js"></script>

<script>
	pdfMake.use(pdfMakeMarkdown());
	pdfMake.use(pdfMakeLatex());

	pdfMake.createPdf({ content: { markdown: '# مرحبا' } }).download('hello.pdf');
</script>
```

- Load `extensions/html.js` and use `pdfMakeHtml()` if you need only HTML.
- Cairo has Arabic and Latin letters, so for Arabic documents `build/fonts/Cairo.js` (916 KB) is enough. `build/vfs_fonts.js` (2.2 MB) has Cairo and Roboto.
- Webpack, Vite and similar tools choose the browser files by themselves with `import markdown from 'pdfmake-rtl/markdown'`. To load formulas only when they are needed, use `await import('pdfmake-rtl/latex')`.
- The browser files use the HTML parser of the browser. Web workers have none, use `build/extensions/node/markdown.js` or `build/extensions/node/html.js` there.
- Markdown needs Safari 15.4 or later.

## What is supported

**Markdown:** headings, bold, italics, ~~strikethrough~~, lists, task lists, tables, quotes, code, links, images, horizontal rules and HTML inside of Markdown (GitHub Flavored Markdown). Links to headings (`[Goals](#goals)`) work.

**HTML:** headings, paragraphs, `div` and other containers, lists (`start`, `type`, `reversed`, `value`), tables (`thead`, `caption`, `colspan`, `rowspan`, widths in percent), `blockquote`, `pre`, `hr`, `figure`, `dl`, `b`, `i`, `u`, `s`, `mark`, `small`, `sub`, `sup`, `code`, `q`, `a`, `br` and `img`.

**CSS** in the attribute `style`: `color`, `background`, `font-size`, `font-weight`, `font-style`, `text-decoration`, `text-align`, `vertical-align` (tables), `border` (containers and tables), `width` (tables, columns, images), `height` (images), `list-style-type`, `break-before`, `break-after`, `break-inside`. Style sheets (`<style>`, classes) and layouts such as flexbox are not supported. To print a web page exactly as it looks, use a real browser, for example with Puppeteer.

**Lists with Arabic letters:** `list-style-type: arabic-alpha` (أ ب ت ث) and `list-style-type: arabic-abjad` (أ ب ج د), also in nested lists and as attribute `type`. In Markdown write these lists as HTML.

```html
<ol style="list-style-type: arabic-alpha">
  <li>السؤال الأول
    <ol style="list-style-type: arabic-abjad"><li>الجزء الأول</li><li>الجزء الثاني</li></ol>
  </li>
  <li>السؤال الثاني</li>
</ol>
```

**Alignment in tables** works as in browsers. Set `text-align` for a cell, a row, `<thead>`/`<tbody>`/`<tfoot>`, the table or a parent of the table, the closest one is used. Set `vertical-align` (`top`, `middle`, `bottom`) for a cell, a row or a section, the default is `middle`. Header cells are centered by default. A table with `align="center"` or `margin: 0 auto` is in the middle of the page.

```html
<table style="text-align: center">
  <tr><th>Student</th><th>Mark</th></tr>
  <tr><td>Ahmed</td><td style="vertical-align: top">15</td></tr>
</table>
```

**LaTeX:** everything in the packages `base`, `ams`, `boldsymbol`, `cancel`, `color` and `mhchem` of [MathJax](https://docs.mathjax.org/en/latest/input/tex/macros/index.html). Arabic words can be written directly or in `\text{...}`. A formula with a mistake is printed as its source in red. In Markdown use `$...$` or `\(...\)` in a sentence, and `$$...$$` or `\[...\]` on a separate line. In HTML use `\(...\)`, `\[...\]` and `$$...$$`. In other content put it into a text:

```js
{ text: ['The area is ', { latex: '\\pi r^2' }, '.'] }
```

**Direction** is found for every paragraph, list and table. Set it with `dir="rtl"` or `dir="ltr"` in HTML, or with the option `rtl`.

## Look

```js
pdfmake.use(markdown({
	color: '#00695c', // headings and header rows of tables
	styles: {
		h1: { fontSize: 26, alignment: 'center' },
		p: { margin: [0, 0, 0, 10] },
		th: { fillColor: '#eeeeee', color: 'black' },
		table: { borderColor: '#cccccc', stripeColor: null }
	}
}));
```

Names of styles: `h1` to `h6`, `p`, `ul`, `ol`, `li`, `dt`, `dd`, `a`, `strong`, `em`, `emArabic`, `mark`, `small`, `code`, `pre`, `blockquote`, `table`, `th`, `td`, `caption`, `figcaption`, `hr`, `img`, `math`. The default values are in [`src/extensions/html/styles.js`](../src/extensions/html/styles.js).

`color`, `styles`, `rtl` and `fontSize` can also be set for one node: `{ markdown: '...', color: 'red', fontSize: 11 }`. Other properties of the node, such as `margin` or `pageBreak`, work as usual.

| Option | Default | Meaning |
| --- | --- | --- |
| `color`, `styles`, `rtl`, `fontSize` | | see above |
| `breaks` | `false` | the end of a line in Markdown is a new line in the PDF |
| `resolveImage` | | function which returns the image for `<img src>`, see below |
| `maxLength` | 5,000,000 | longest text, images inside of it included |
| `maxElements` | 50,000 | most HTML elements and table cells |
| `maxDepth` | 60 | most nested elements |
| `maxTime` | 5,000 | milliseconds to read one Markdown text |

## Content from users

The text can come from people you do not trust:

- Nothing in it can read a file or a URL. Paths and addresses in images, CSS and embedded elements are ignored, on a server and in a browser.
- Scripts, styles, forms, frames and SVG are ignored. Links can only be `http:`, `https:`, `mailto:` and `tel:`.
- Only PNG and JPEG images inside of the text (`data:image/png;base64,...`) are printed, after their real size is checked.
- Formulas cannot define macros, load packages or create links.
- The limits in the table above stop texts which are made to block a server. When a limit is reached, `createPdf` fails with an error. Lower them if your texts are short.

These rules are for the text only. A whole document definition from a user can read files and URLs, see [SECURITY.md](../SECURITY.md).

To print images from your own server, decide about each of them and return its content:

```js
pdfmake.use(markdown({
	resolveImage: src => images[src] // data URL of a PNG or JPEG, or undefined to print its alternative text
}));
```

## Your own content types

An extension is an object with functions which convert a value to pdfmake nodes:

```js
pdfmake.use({
	contentTypes: {
		note: text => ({ text: text, italics: true, margin: [0, 5] })
	}
});

pdfmake.createPdf({ content: [{ note: 'Remember' }] });
```

SVG can also be a part of a text. `descent` is the part below the baseline, and `unit: 'em'` makes dimensions relative to the font size:

```js
{ text: ['Done ', { svg: '<svg ...>...</svg>', width: 1, height: 1, descent: 0.2, unit: 'em' }] }
```
