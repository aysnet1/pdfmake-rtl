---
slug: fix-arabic-pdf
number: 15
group: Help
nav: Common problems
title: Arabic text reversed or disconnected in a PDF: the fix
heading: Arabic text is reversed, disconnected or shows boxes
description: Why Arabic letters are disconnected, words are reversed or boxes appear in a PDF made with JavaScript, and how to fix each problem.
---
## Boxes or empty space instead of letters {#boxes}

The font has no Arabic letters. Roboto, Helvetica and Times have none. Use Cairo or [your own Arabic font](../arabic-fonts-pdf/#own).

::: example fix-boxes
caption: Cairo is used for Arabic text, if its file is loaded.
focus: font
alt: Arabic notice on an A4 page with joined letters and an English line in the same font.
:::

## Words or numbers in the wrong order {#reversed}

Code that reverses the words, often copied for libraries without right-to-left support, now breaks the sentence. Remove it and write the text in reading order.

::: example fix-reversed
caption: The same sentences with and without the workaround.
focus: reverse
alt: Comparison on an A4 page of reversed Arabic sentences in red with the correct sentences in green.
:::

## Letters are not joined {#joined}

The text contains letter shapes instead of letters, for example `ﻣﺮﺣﺒﺎ` copied from another PDF or made by a reshaper. Convert it back:

```js
text = text.normalize("NFKC");
```

## Columns in the wrong order {#columns}

- Few Arabic cells: set `rtl: true` on the table.
- Columns reversed twice: remove code that reverses the rows.

## Sums in the wrong order {#sums}

Sums are printed from left to right. For the other direction use [`mathDirection: "rtl"`](../arabic-rtl-text/#maths).

## A file or URL is refused {#refused}

Your [access policy](../server-security/) returned something other than `true`.
