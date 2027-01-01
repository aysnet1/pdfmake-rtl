---
slug: react-vue-angular
number: 14
group: Use it with
nav: React, Vue and Angular
title: Arabic PDF in React, Next.js, Vue and Angular
heading: React, Vue and Angular
description: Create Arabic PDF files in React, Next.js, Vue or Angular with pdfmake-rtl, loaded only when the user exports a document. With an invoice example.
---
```js
async function exportPdf(rows) {
  const { default: pdfMake } = await import("pdfmake-rtl/build/pdfmake");
  const { default: cairo } = await import("pdfmake-rtl/build/fonts/Cairo");
  pdfMake.addFontContainer(cairo);

  const body = [["الاسم", "العدد"], ...rows.map(row => [row.name, row.mark])];
  await pdfMake.createPdf({ content: [{ table: { body } }] }).download("marks.pdf");
}
```

Call it from a button. The library is then a separate file that loads with the first export. In Next.js put it in a component with `"use client"`.

## An invoice from data {#invoice}

::: example invoice
caption: Rows, sums, tax and a QR code from an array.
focus: items, sum, tax
alt: Arabic invoice of a print shop on an A4 page with a QR code, a table of services with quantity, price and total, and the tax.
:::
