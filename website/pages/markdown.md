---
slug: markdown-html-to-pdf
number: 9
group: Convert
nav: Markdown and HTML
title: Convert Arabic Markdown and HTML to PDF in JavaScript
heading: Markdown and HTML to PDF
description: Turn Arabic Markdown or HTML into a PDF with real text, tables, lists and links, in Node.js or in the browser, without a headless browser. Live examples.
---
Two extensions of the package. The result is real text that can be selected and searched, mixed with any other content.

::: example md-markdown
caption: A lesson plan in GitHub Flavored Markdown.
focus: markdown
alt: Arabic lesson plan on an A4 page made from Markdown with headings, lists, a quote, a table and check boxes.
:::

## HTML {#html}

::: example md-html
caption: Merged cells, colours and lists with Arabic letters.
focus: html
alt: Arabic follow-up card on an A4 page made from HTML with a table with merged cells, a list with Arabic letters and a quote.
:::

`style` attributes work for colours, sizes, alignment, borders and widths. Style sheets, classes and flexbox do not. To print a web page exactly as it looks, use a browser such as Puppeteer. [All tags and properties](https://github.com/aysnet1/pdfmake-rtl/blob/master/docs/extensions.md#what-is-supported).

## Loading {#loading}

| | Node.js and bundlers | Browser | Size (gzip) |
| --- | --- | --- | --- |
| Markdown and HTML | `require("pdfmake-rtl/markdown")` | `build/extensions/markdown.js`, `pdfMakeMarkdown()` | 36 KB |
| only HTML | `require("pdfmake-rtl/html")` | `build/extensions/html.js`, `pdfMakeHtml()` | 11 KB |

## Colours and styles {#look}

::: example md-look
caption: One colour for the headings, and styles for single elements.
focus: color, styles
alt: Arabic week plan on an A4 page with green headings, a centred title and a light green table header.
:::

## Images and texts from users {#users}

The text cannot read files or URLs. Images are printed if they are data URLs, or if your function returns them:

```js
pdfmake.use(markdown({ resolveImage: src => images[src] }));
```

## Your own content type {#own}

::: example md-own
caption: A new kind of content is a function which returns normal content.
focus: contentTypes, note
alt: Arabic maths test on an A4 page with three blue note boxes made by a custom content type.
:::
