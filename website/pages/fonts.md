---
slug: arabic-fonts-pdf
number: 11
group: Fonts and languages
nav: Fonts
title: Add an Arabic font to a PDF in JavaScript
heading: Fonts
description: Use Cairo, Amiri, Noto or any other Arabic font in PDF files made with JavaScript. One line adds a font from a file, a URL or an upload.
reference: Custom fonts|fonts/custom-fonts-client-side/; Standard 14 fonts|fonts/standard-14-fonts/; Icons|fonts/icons/
---
Cairo is used for Arabic, Persian and Urdu text. Roboto is used for documents without them.

::: example fonts-styles
caption: Cairo has Latin letters and digits too.
focus: bold, fontSize
alt: Specimen of the Cairo font on an A4 page with the Arabic alphabet, Persian and Urdu letters, Latin letters, bold text and five sizes.
:::

## Your own font {#own}

```js
pdfmake.addFont("Amiri", "fonts/Amiri-Regular.ttf", { arabic: true });
```

`arabic: true` uses it for all Arabic text instead of Cairo. Without it, choose the font with `font: "Amiri"`.

| Source | Example |
| --- | --- |
| file (Node.js) | `"fonts/Amiri-Regular.ttf"` |
| URL | `"https://example.com/Amiri-Regular.ttf"` |
| upload (browser) | `await file.arrayBuffer()` |
| several styles | `{ normal: "Amiri-Regular.ttf", bold: "Amiri-Bold.ttf" }` |

TTF and OTF files work. A missing style uses the closest one. A web server of another domain has to allow the download (CORS).

## Files for the browser {#browser}

| File | Fonts | Size |
| --- | --- | --- |
| `build/fonts/Cairo.js` | Cairo | 916 KB |
| `build/fonts/Roboto.js` | Roboto | 855 KB |
| `build/vfs_fonts.js` | both, and the fonts of the examples | 2.2 MB |
